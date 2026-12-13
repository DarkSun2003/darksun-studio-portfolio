import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Rigged Shiba Inu Guide Dog (loads ./assets/shiba.glb with embedded skeletal animations)
 * - Leads visitors through a 5-stop interactive studio tour with real Walk, Idle,
 *   Idle_2 (attentive look-around), and Jump_ToIdle (excited hop) animations.
 * - Outside the tour, trots nearby as a studio companion while avoiding furniture.
 */

const DOG_OBSTACLES = [
  { minX: -3.14, maxX: -0.76, minZ: 0.56, maxZ: 1.58 },   // Sofa
  { minX: -2.54, maxX: -1.36, minZ: -1.5, maxZ: -0.34 },  // Coffee table
  { minX: -0.74, maxX: 0.1, minZ: 0.66, maxZ: 1.5 },      // Contact side table
  { minX: -0.5, maxX: 1.2, minZ: -3.02, maxZ: -2.32 },    // Trophy alcove
  { minX: 1.34, maxX: 3.58, minZ: -2.56, maxZ: -1.48 },   // Executive desk
  { minX: 3.26, maxX: 3.96, minZ: -2.18, maxZ: -1.45 },   // Server tower
];

const DOG_CENTER_LANE = new THREE.Vector2(0.45, 0.08);
const DOG_LOUNGE_LANE = new THREE.Vector2(-0.62, 0.08);

export const GUIDE_TOUR_STEPS = [
  {
    station: 'tv',
    title: 'TV / Bio Broadcast',
    pos: { x: -1.18, z: -1.58 },
    lookAt: { x: -1.95, z: -2.4 },
    text: "Start here! Click the TV to watch Dare's bio as a live news broadcast. He'll grab the remote right from the sofa.",
  },
  {
    station: 'desk',
    title: 'Work Desk / Projects',
    pos: { x: 1.28, z: -0.52 },
    lookAt: { x: 2.45, z: -1.8 },
    text: "This is the workstation. Click the desk and Dare will walk over, pull out his chair, and open all 17 public and private projects.",
  },
  {
    station: 'cabinet',
    title: 'Trophy Alcove / Certificates',
    pos: { x: 0.92, z: -1.38 },
    lookAt: { x: 0.35, z: -2.5 },
    text: "Check out this shelf for Dare's freelance experience, verified Udemy and freeCodeCamp certificates, and UNILAG degree.",
  },
  {
    station: 'rack',
    title: 'Skills Wall / Tech Stack',
    pos: { x: 1.62, z: -0.82 },
    lookAt: { x: 2.52, z: -2.6 },
    text: "Look up on the wall for the Skills Matrix. Click any language or framework inside to filter matching projects at the desk.",
  },
  {
    station: 'contact',
    title: 'Contact Table / Direct Inbox',
    pos: { x: 0.16, z: 0.36 },
    lookAt: { x: -0.32, z: 1.08 },
    text: "Last stop! Click the side table to copy Dare's email, grab his GitHub and LinkedIn, or send a message straight to his inbox.",
  },
];

const COMPANION_SPOTS = {
  overview: { x: -0.98, z: -0.08, rotY: 0.55 },
  tv: { x: -0.96, z: -0.22, rotY: 2.65 },
  desk: { x: 1.15, z: -0.45, rotY: 1.15 },
  cabinet: { x: 0.96, z: -1.18, rotY: -0.75 },
  rack: { x: 1.55, z: -0.42, rotY: 0.35 },
  contact: { x: 0.22, z: 0.32, rotY: -0.85 },
};

function resolveDogCollisions(pos, radius = 0.22) {
  for (const box of DOG_OBSTACLES) {
    const cx = Math.max(box.minX, Math.min(pos.x, box.maxX));
    const cz = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        pos.x += (dx / dist) * push;
        pos.z += (dz / dist) * push;
      } else {
        pos.x += 0.1;
        pos.z -= 0.1;
      }
    }
  }
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(current, target, factor) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * factor;
}

function buildDogWaypoints(fromPos, destX, destZ) {
  const pts = [];
  const startLeft = fromPos.x < -0.5;
  const endLeft = destX < -0.5;

  if (startLeft && !endLeft) {
    pts.push(DOG_LOUNGE_LANE.clone());
    pts.push(DOG_CENTER_LANE.clone());
  } else if (!startLeft && endLeft) {
    pts.push(DOG_CENTER_LANE.clone());
    pts.push(DOG_LOUNGE_LANE.clone());
  } else if (Math.hypot(destX - fromPos.x, destZ - fromPos.z) > 1.8) {
    pts.push(DOG_CENTER_LANE.clone());
  }

  pts.push(new THREE.Vector2(destX, destZ));
  return pts;
}

export function createGuideDog() {
  const root = new THREE.Group();
  root.name = 'guide_dog';

  // Soft ground shadow + warm guide-tour floor ring
  const shadowMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 22),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.012;
  root.add(shadowMesh);

  const guideRingMat = new THREE.MeshBasicMaterial({
    color: 0xe8b974,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const guideRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.35, 32), guideRingMat);
  guideRing.rotation.x = -Math.PI / 2;
  guideRing.position.y = 0.016;
  root.add(guideRing);

  // Invisible click hitbox so clicking the Shiba feels responsive on desktop & mobile
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.64, 0.82),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 0.32, 0);
  hitBox.userData.station = 'guide_dog';
  hitBox.userData.isGuideDog = true;
  root.add(hitBox);

  const modelHolder = new THREE.Group();
  root.add(modelHolder);

  // Animation state for rigged Shiba Inu GLB
  let mixer = null;
  const actions = {};
  let activeActionName = null;
  let playingOneShot = false;

  function fadeTo(nextName, duration = 0.22, timeScale = 1.0) {
    if (!actions[nextName] || (activeActionName === nextName && !playingOneShot)) {
      if (actions[nextName]) actions[nextName].setEffectiveTimeScale(timeScale);
      return;
    }
    const prev = activeActionName ? actions[activeActionName] : null;
    const next = actions[nextName];

    next.reset();
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.setEffectiveTimeScale(timeScale);
    next.setEffectiveWeight(1);
    next.play();

    if (prev && prev !== next) {
      prev.crossFadeTo(next, duration, true);
    }
    activeActionName = nextName;
    playingOneShot = false;
  }

  function playJumpOnce() {
    if (!actions.jump) return;
    const prev = activeActionName ? actions[activeActionName] : null;
    const next = actions.jump;
    next.reset();
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
    next.setEffectiveTimeScale(1.15);
    next.setEffectiveWeight(1);
    next.play();
    if (prev && prev !== next) {
      prev.crossFadeTo(next, 0.14, true);
    }
    activeActionName = 'jump';
    playingOneShot = true;
  }

  const loader = new GLTFLoader();
  loader.load(
    './assets/shiba.glb',
    (gltf) => {
      const model = gltf.scene;

      // Normalize scale to realistic Shiba Inu height (~0.56m to ear tips)
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const targetHeight = 0.56;
      const scale = targetHeight / (size.y || targetHeight);
      model.scale.setScalar(scale);

      model.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(model);
      model.position.y -= scaledBox.min.y;
      model.position.x -= (scaledBox.min.x + scaledBox.max.x) * 0.5;
      model.position.z -= (scaledBox.min.z + scaledBox.max.z) * 0.5;

      // Refine Shiba coat & eye materials for warm architectural studio lighting
      model.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          obj.frustumCulled = false;
          obj.userData.station = 'guide_dog';
          obj.userData.isGuideDog = true;

          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            if (m.name === 'Main') {
              m.color.setHex(0xcf7c34);
              m.roughness = 0.84;
              m.metalness = 0.02;
            } else if (m.name === 'Main_Light') {
              m.color.setHex(0xf3e6cf);
              m.roughness = 0.88;
              m.metalness = 0.01;
            } else if (m.name === 'Black' || m.name === 'Eyes_Pupil' || m.name === 'Eyes_Black') {
              m.roughness = 0.18;
              m.metalness = 0.1;
            } else if (m.name === 'Eyes_White') {
              m.roughness = 0.15;
            }
          });
        }
      });

      modelHolder.add(model);

      // Setup skeletal AnimationMixer and map Quaternius clips
      mixer = new THREE.AnimationMixer(model);
      mixer.addEventListener('finished', () => {
        if (playingOneShot) {
          playingOneShot = false;
          fadeTo(tourActive ? 'idle2' : 'idle', 0.2, 1.0);
        }
      });

      const clipMap = {
        idle: 'Idle',
        idle2: 'Idle_2',
        walk: 'Walk',
        gallop: 'Gallop',
        jump: 'Jump_ToIdle',
      };

      for (const clip of gltf.animations || []) {
        const shortName = clip.name.includes('|') ? clip.name.split('|').pop() : clip.name;
        for (const [key, match] of Object.entries(clipMap)) {
          if (shortName === match) {
            actions[key] = mixer.clipAction(clip);
          }
        }
      }

      if (actions.idle2) fadeTo('idle2', 0.15, 1.0);
      else if (actions.idle) fadeTo('idle', 0.15, 1.0);
    },
    undefined,
    (err) => console.error('Failed to load shiba.glb:', err)
  );

  // Start positioned beside the living room rug facing the studio
  root.position.set(COMPANION_SPOTS.overview.x, 0, COMPANION_SPOTS.overview.z);
  root.rotation.y = COMPANION_SPOTS.overview.rotY;

  let waypoints = [];
  let goalRotY = COMPANION_SPOTS.overview.rotY;
  let tourActive = false;
  let currentTourIndex = -1;
  let onArriveCallback = null;
  let waitingToNotifyArrive = false;

  const _anchorVec = new THREE.Vector3();

  function sendTo(x, z, rotY, notifyOnArrive = false) {
    waypoints = buildDogWaypoints(root.position, x, z);
    goalRotY = rotY;
    waitingToNotifyArrive = notifyOnArrive;
    playingOneShot = false;
  }

  return {
    group: root,
    setOnArrive(cb) {
      onArriveCallback = cb;
    },
    isTourActive() {
      return tourActive;
    },
    getTourIndex() {
      return currentTourIndex;
    },
    startTourStep(index) {
      const clamped = Math.max(0, Math.min(GUIDE_TOUR_STEPS.length - 1, index));
      const step = GUIDE_TOUR_STEPS[clamped];
      tourActive = true;
      currentTourIndex = clamped;
      const angle = Math.atan2(step.lookAt.x - step.pos.x, step.lookAt.z - step.pos.z);
      sendTo(step.pos.x, step.pos.z, angle * 0.45 + 0.35, true);
      return step;
    },
    endTour(returnToStation = 'overview') {
      tourActive = false;
      currentTourIndex = -1;
      waitingToNotifyArrive = false;
      const spot = COMPANION_SPOTS[returnToStation] || COMPANION_SPOTS.overview;
      sendTo(spot.x, spot.z, spot.rotY, false);
    },
    followCompanionTo(stationKey) {
      if (tourActive) return;
      const spot = COMPANION_SPOTS[stationKey] || COMPANION_SPOTS.overview;
      if (Math.hypot(root.position.x - spot.x, root.position.z - spot.z) < 0.16) return;
      sendTo(spot.x, spot.z, spot.rotY, false);
    },
    celebrate() {
      playJumpOnce();
    },
    getSpeechAnchor(outVec = _anchorVec) {
      outVec.set(root.position.x, root.position.y + 0.72, root.position.z);
      return outVec;
    },
    update(elapsed, dt, avatarPos = null) {
      let moving = false;

      if (waypoints.length > 0) {
        const wp = waypoints[0];
        const dx = wp.x - root.position.x;
        const dz = wp.y - root.position.z;
        const dist = Math.hypot(dx, dz);
        const isLast = waypoints.length === 1;
        const reachR = isLast ? 0.06 : 0.22;

        if (dist < reachR) {
          if (isLast) {
            root.position.x = wp.x;
            root.position.z = wp.y;
          }
          waypoints.shift();
          if (waypoints.length === 0 && waitingToNotifyArrive) {
            waitingToNotifyArrive = false;
            playJumpOnce();
            if (onArriveCallback) onArriveCallback(currentTourIndex);
          }
        } else {
          moving = true;
          const speed = tourActive ? 1.75 : 1.42;
          const step = Math.min(dist, speed * dt);
          root.position.x += (dx / dist) * step;
          root.position.z += (dz / dist) * step;
          resolveDogCollisions(root.position, 0.21);

          const moveAngle = Math.atan2(dx, dz);
          root.rotation.y = lerpAngle(root.rotation.y, moveAngle, Math.min(1, dt * 10));
        }
      } else {
        let targetYaw = goalRotY;
        if (tourActive && avatarPos) {
          targetYaw = Math.atan2(avatarPos.x - root.position.x, avatarPos.z - root.position.z);
        }
        root.rotation.y = lerpAngle(root.rotation.y, targetYaw, Math.min(1, dt * 5.2));
      }

      // Guide ring glow while actively guiding a tour stop
      const targetRingOp = tourActive ? 0.42 + Math.sin(elapsed * 4.2) * 0.16 : 0.0;
      guideRingMat.opacity = lerp(guideRingMat.opacity, targetRingOp, Math.min(1, dt * 6));
      if (tourActive) {
        guideRing.scale.setScalar(1 + Math.sin(elapsed * 4.2) * 0.07);
      }

      // Update skeletal animations smoothly
      if (mixer) {
        if (moving) {
          fadeTo('walk', 0.18, tourActive ? 1.45 : 1.15);
        } else if (!playingOneShot) {
          const idleKey = tourActive ? 'idle2' : Math.sin(elapsed * 0.22) > 0.2 ? 'idle2' : 'idle';
          fadeTo(actions[idleKey] ? idleKey : 'idle', 0.28, 1.0);
        }
        mixer.update(dt);
      }
    },
  };
}
