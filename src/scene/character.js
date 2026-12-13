import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PROFILE } from '../data/portfolioData.js?v=13';

/**
 * Physically Grounded Studio Character Controller:
 * - Sofa faces straight at the TV (-Z); physical TV remote rests visibly on the right sofa armrest!
 * - Clicking TV: avatar reaches over to the armrest, physically picks up the remote (armrest -> hand),
 *   and aims/clicks it at the OLED TV! Returning or standing sets the remote physically back down first!
 * - Clicking Desk: desk chair stays 100% STILL while avatar walks over; ONLY AFTER arriving beside the
 *   chair does he reach onto the backrest ('chair_pull') and physically pull/swivel the chair out,
 *   sit down, and tuck it back in! On exit, he pushes the chair back as he rises and pushes it neatly in!
 */
const SOFA_SEAT = { x: -1.95, z: 0.94 };
const SOFA_FRONT = { x: -1.95, z: 0.16 };

const LOUNGE_EXIT = new THREE.Vector2(-0.55, 0.16);
const CENTER_LANE = new THREE.Vector2(0.35, 0.16);

const DESK_SEAT = { x: 2.45, z: -1.28 };
const DESK_FRONT = { x: 1.72, z: -0.92 }; // Standing right beside the cognac chair backrest within arm's reach!

const STATION_TARGETS = {
  overview: {
    seatPos: SOFA_SEAT,
    entryPos: SOFA_FRONT,
    rotY: Math.PI,
    posture: 'sit_sofa',
  },
  tv: {
    seatPos: SOFA_SEAT,
    entryPos: SOFA_FRONT,
    rotY: Math.PI,
    posture: 'sit_tv_remote',
  },
  desk: {
    seatPos: DESK_SEAT,
    entryPos: DESK_FRONT,
    rotY: Math.PI,
    posture: 'sit_desk',
  },
  cabinet: {
    entryPos: { x: 0.35, z: -1.55 },
    rotY: 0.38,
    posture: 'present',
  },
  rack: {
    entryPos: { x: 1.15, z: -0.78 },
    rotY: 0.25,
    posture: 'present',
  },
  contact: {
    entryPos: { x: 0.33, z: 1.08 },
    rotY: -Math.PI / 2,
    holdRotY: -0.35, // Natural 3/4 front view showing him holding & reading the upright portrait phone
    posture: 'hold_phone',
  },
};

const OBSTACLES = [
  { minX: -3.14, maxX: -0.76, minZ: 0.56, maxZ: 1.58 },   // Oatmeal sofa
  { minX: -2.54, maxX: -1.36, minZ: -1.5, maxZ: -0.34 },  // Round travertine coffee table
  { minX: -0.68, maxX: 0.03, minZ: 0.72, maxZ: 1.44 },    // Sofa-side walnut contact end table (true radius 0.35m around -0.32, 1.08)
  { minX: -0.5, maxX: 1.2, minZ: -3.02, maxZ: -2.32 },    // Built-in oak trophy alcove
  { minX: 1.34, maxX: 3.58, minZ: -2.56, maxZ: -1.48 },   // Executive desk
  { minX: 3.26, maxX: 3.96, minZ: -2.18, maxZ: -1.45 },   // Home-lab server tower
];

function resolveWalkCollisions(pos, radius = 0.27) {
  for (const box of OBSTACLES) {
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
        pos.x += 0.12;
        pos.z -= 0.12;
      }
    }
  }
}

function isSofa(key) {
  return key === 'overview' || key === 'tv';
}

function buildSafeWaypoints(fromStation, toStation) {
  if (isSofa(fromStation) && isSofa(toStation)) return [];
  const dest = STATION_TARGETS[toStation] || STATION_TARGETS.overview;
  const pts = [];

  if (isSofa(fromStation)) {
    pts.push(LOUNGE_EXIT.clone());
    if (toStation !== 'contact') pts.push(CENTER_LANE.clone());
  } else if (isSofa(toStation)) {
    if (fromStation !== 'contact') pts.push(CENTER_LANE.clone());
    pts.push(LOUNGE_EXIT.clone());
  } else if (
    (fromStation === 'contact' && (toStation === 'desk' || toStation === 'cabinet' || toStation === 'rack')) ||
    (toStation === 'contact' && (fromStation === 'desk' || fromStation === 'cabinet' || fromStation === 'rack')) ||
    (fromStation === 'cabinet' && toStation === 'desk') ||
    (fromStation === 'desk' && toStation === 'cabinet')
  ) {
    pts.push(CENTER_LANE.clone());
  }

  pts.push(new THREE.Vector2(dest.entryPos.x, dest.entryPos.z));
  return pts;
}

function prepareClipForAvatar(rawClip, name, avatarHipsRestPos) {
  const clip = rawClip.clone();
  clip.name = name;

  const cleanTracks = [];
  for (const track of clip.tracks) {
    if (track.name.endsWith('.scale')) continue;

    if (track.name === 'Hips.position' || track.name.endsWith('.Hips.position')) {
      if (avatarHipsRestPos && track.values.length >= 3) {
        const values = new Float32Array(track.values.length);
        let sumY = 0;
        const count = track.values.length / 3;
        for (let i = 0; i < count; i++) sumY += track.values[i * 3 + 1];
        const avgY = sumY / count;

        for (let i = 0; i < count; i++) {
          const dy = track.values[i * 3 + 1] - avgY;
          values[i * 3] = avatarHipsRestPos.x;
          values[i * 3 + 1] = avatarHipsRestPos.y + dy;
          values[i * 3 + 2] = avatarHipsRestPos.z;
        }
        cleanTracks.push(new THREE.VectorKeyframeTrack('Hips.position', track.times.slice(), values));
      }
      continue;
    }

    if (track.name.endsWith('.quaternion')) {
      const parts = track.name.split('.');
      const boneName = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
      cleanTracks.push(
        new THREE.QuaternionKeyframeTrack(
          `${boneName}.quaternion`,
          track.times.slice(),
          track.values.slice()
        )
      );
    }
  }

  clip.tracks = cleanTracks;
  return clip;
}

export function createTvRemoteMesh() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.017, 0.175),
    new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.32, metalness: 0.58 })
  );
  body.castShadow = true;
  g.add(body);

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.031, 0.005, 0.084),
    new THREE.MeshStandardMaterial({ color: 0x383f52, roughness: 0.6 })
  );
  pad.position.set(0, 0.009, 0.01);
  g.add(pad);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.011, 0.0026, 6, 14),
    new THREE.MeshBasicMaterial({ color: 0xe8b974 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.011, -0.03);
  g.add(ring);

  const irLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.0068, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff2a2a })
  );
  irLed.position.set(0, 0, -0.088);
  g.add(irLed);

  const irLight = new THREE.PointLight(0xff3333, 0, 0.9, 2);
  irLight.position.set(0, 0, -0.098);
  g.add(irLight);

  return { group: g, irLed, irLight };
}

export function createContactPhoneMesh(phoneTex = null) {
  const g = new THREE.Group();
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1a1c21, roughness: 0.32, metalness: 0.82 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9ad62, roughness: 0.24, metalness: 0.92 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.198, 0.012), darkMetal);
  chassis.castShadow = true;
  g.add(chassis);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.202, 0.009), brass);
  rim.position.z = -0.0005;
  g.add(rim);

  const screenMat = phoneTex
    ? new THREE.MeshBasicMaterial({ map: phoneTex, side: THREE.DoubleSide })
    : new THREE.MeshBasicMaterial({ color: 0x2a4570, side: THREE.DoubleSide });
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.096, 0.192), screenMat);
  display.position.z = 0.0072;
  g.add(display);

  const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.005), darkMetal);
  camBump.position.set(-0.022, 0.064, -0.0075);
  g.add(camBump);

  const screenGlow = new THREE.PointLight(0x9bc5ff, 0, 1.2, 2);
  screenGlow.position.set(0, 0, 0.08);
  screenGlow.name = 'phoneScreenGlow';
  g.add(screenGlow);

  return g;
}

export function createStudioCharacter({
  deskChair = null,
  armrestRemote = null,
  dockPhone = null,
  phoneDockSlot = null,
} = {}) {
  const root = new THREE.Group();
  root.name = 'character';
  root.userData = { station: 'tv', label: 'Ogunnowo Oludare' };
  root.rotation.y = STATION_TARGETS.overview.rotY;

  const footShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 })
  );
  footShadow.rotation.x = -Math.PI / 2;
  footShadow.position.y = 0.016;
  root.add(footShadow);

  const faceLight = new THREE.PointLight(0xffeedd, 0.85, 2.5, 2);
  faceLight.position.set(0, 1.5, 0.72);
  root.add(faceLight);

  const modelHolder = new THREE.Group();
  root.add(modelHolder);

  let mixer = null;
  const actions = {};
  let activeActionName = null;
  const rig = {};
  let handRemote = null;
  let palmSocket = null;
  const phoneScreenGlow = dockPhone ? dockPhone.getObjectByName('phoneScreenGlow') : null;
  let arrivalCallback = null;
  let onPhoneGrabStartCallback = null;

  const _dockPos = new THREE.Vector3();
  const _dockQuat = new THREE.Quaternion();
  const _palmPos = new THREE.Vector3();
  const _palmQuat = new THREE.Quaternion();
  const _readEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  let pendingArrivalStation = null;
  let settleTimer = 0;

  const _qModel = new THREE.Quaternion();
  const _qTarget = new THREE.Quaternion();
  const _qDrop = new THREE.Quaternion();
  const _qPitch = new THREE.Quaternion();
  const _qYaw = new THREE.Quaternion();
  const _axisX = new THREE.Vector3(1, 0, 0);
  const _axisY = new THREE.Vector3(0, 1, 0);
  const _axisZ = new THREE.Vector3(0, 0, 1);
  const _euler = new THREE.Euler(0, 0, 0, 'XYZ');

  function blendBoneModelSpace(name, rx, ry, rz, weight) {
    const entry = rig[name];
    if (!entry || weight <= 0.001) return;
    _euler.set(rx, ry, rz, 'XYZ');
    _qModel.setFromEuler(_euler);
    _qTarget.copy(entry.parentWorldInv).multiply(_qModel).multiply(entry.parentWorld).multiply(entry.restLocal);
    entry.bone.quaternion.slerp(_qTarget, Math.min(1, weight));
  }

  function blendBoneLocalSpace(name, rx, ry, rz, weight) {
    const entry = rig[name];
    if (!entry || weight <= 0.001) return;
    _euler.set(rx, ry, rz, 'XYZ');
    _qModel.setFromEuler(_euler);
    _qTarget.copy(entry.restLocal).multiply(_qModel);
    entry.bone.quaternion.slerp(_qTarget, Math.min(1, weight));
  }

  function blendArmModelSpace(name, rollZ, pitchX, yawY, weight) {
    const entry = rig[name];
    if (!entry || weight <= 0.001) return;
    _qDrop.setFromAxisAngle(_axisZ, rollZ);
    _qPitch.setFromAxisAngle(_axisX, pitchX);
    _qYaw.setFromAxisAngle(_axisY, yawY);
    _qModel.copy(_qYaw).multiply(_qPitch).multiply(_qDrop);
    _qTarget.copy(entry.parentWorldInv).multiply(_qModel).multiply(entry.parentWorld).multiply(entry.restLocal);
    entry.bone.quaternion.slerp(_qTarget, Math.min(1, weight));
  }

  function fadeToAction(nextName, duration = 0.25) {
    if (!actions[nextName] || activeActionName === nextName) return;
    const prev = activeActionName ? actions[activeActionName] : null;
    const next = actions[nextName];

    next.reset();
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    next.play();

    if (prev && prev !== next) {
      prev.crossFadeTo(next, duration, true);
    }
    activeActionName = nextName;
  }

  if (PROFILE.avatarGlbUrl) {
    const loader = new GLTFLoader();
    loader.load(
      PROFILE.avatarGlbUrl,
      (gltf) => {
        const model = gltf.scene;

        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = 1.76 / (size.y || 1.76);
        model.scale.setScalar(scale);

        model.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(model);
        model.position.y -= scaledBox.min.y;
        model.position.x -= (scaledBox.min.x + scaledBox.max.x) * 0.5;
        model.position.z -= (scaledBox.min.z + scaledBox.max.z) * 0.5;
        model.updateMatrixWorld(true);

        const wanted = [
          'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
          'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
          'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
          'RightHandThumb1', 'RightHandThumb2',
          'RightHandIndex1', 'RightHandIndex2',
          'RightHandMiddle1', 'RightHandMiddle2',
          'RightHandRing1', 'RightHandRing2',
          'RightHandPinky1', 'RightHandPinky2',
          'LeftUpLeg', 'LeftLeg', 'LeftFoot',
          'RightUpLeg', 'RightLeg', 'RightFoot',
        ];

        let hipsRestPos = null;
        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.frustumCulled = false;
            obj.userData.station = 'tv';
            obj.userData.isCharacter = true;
          }
          if (obj.name === 'Hips') hipsRestPos = obj.position.clone();
          if (wanted.includes(obj.name) && obj.parent) {
            const parentWorld = new THREE.Quaternion();
            obj.parent.getWorldQuaternion(parentWorld);
            rig[obj.name] = {
              bone: obj,
              restLocal: obj.quaternion.clone(),
              parentWorld,
              parentWorldInv: parentWorld.clone().invert(),
            };
          }
        });

        if (rig.RightHand) {
          handRemote = createTvRemoteMesh();
          handRemote.group.position.set(0.015, 0.085, 0.035);
          handRemote.group.rotation.set(Math.PI * 0.48, 0.1, 0);
          handRemote.group.visible = false;
          rig.RightHand.bone.add(handRemote.group);

          // Palm center anchor right inside the curled fingers
          palmSocket = new THREE.Object3D();
          palmSocket.position.set(0.0, 0.074, 0.028);
          rig.RightHand.bone.add(palmSocket);
        }

        modelHolder.add(model);
        mixer = new THREE.AnimationMixer(model);

        [
          { key: 'idle', url: './assets/animations/idle.glb' },
          { key: 'walk', url: './assets/animations/walk.glb' },
          { key: 'present', url: './assets/animations/present.glb' },
        ].forEach(({ key, url }) => {
          loader.load(
            url,
            (animGltf) => {
              if (!animGltf.animations || animGltf.animations.length === 0) return;
              const clip = prepareClipForAvatar(animGltf.animations[0], key, hipsRestPos);
              const action = mixer.clipAction(clip);
              action.setLoop(THREE.LoopRepeat, Infinity);
              actions[key] = action;
              if (key === 'idle' && !activeActionName) fadeToAction('idle', 0.12);
            },
            undefined,
            (err) => console.error(`Failed to load animation ${key}:`, err)
          );
        });
      },
      undefined,
      (err) => console.error('Failed to load avatar.glb:', err)
    );
  }

  // --- Physical State Machines ---
  // Movement states: 'seated' | 'standing' | 'rising' | 'chair_push' | 'walking' | 'chair_pull' | 'seating'
  let state = 'seated';
  let currentStation = 'overview';
  let targetStation = 'overview';
  let waypoints = [];

  let sitBlend = 1;
  let seatTransitionT = 1;
  let activeSeatDef = STATION_TARGETS.overview;

  // Physical Desk Chair Pull/Push state (chair ONLY moves when avatar's hand/body physically moves it!)
  const chairBaseZ = deskChair ? deskChair.position.z : 0.74;
  let chairSlide = 0;      // 0 = tucked in cleanly under desk, 1 = pulled back & swiveled open
  let chairPullT = 0;      // 0..1 progress of physical pull/push gesture
  let chairHandReach = 0;  // 0..1 right-arm reach onto chair backrest while pulling/pushing

  // Physical TV Remote Pickup/Put-Down state (remote sits visibly on sofa right armrest when not held!)
  // 'on_armrest' | 'reaching_grab' | 'in_hand' | 'reaching_put'
  let remoteState = 'on_armrest';
  let remoteReachT = 0;
  let wantsRemote = false;
  let pendingRiseAfterPut = false;
  let tvAimBlend = 0;
  let deskTypeBlend = 0;
  let remoteClickPulse = 0;

  // Physical MagSafe Phone Pickup / Put-Down state (single continuous phone mesh: dockSlot <-> palmSocket!)
  let phoneInHand = false;
  let phoneAttachT = 0; // 0 = locked on MagSafe stand, 1 = locked flush on avatar's right palm
  let phoneActionT = 0;
  let phoneHoldBlend = 0;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpAngle(current, target, factor) {
    let diff = target - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * factor;
  }

  function setRemoteOwnership(inHand) {
    if (handRemote) handRemote.group.visible = inHand;
    if (armrestRemote) armrestRemote.visible = !inHand;
  }

  function setPhoneOwnership(inHand) {
    phoneInHand = inHand;
  }

  function scheduleArrival(stationKey, delaySec = 0.25) {
    pendingArrivalStation = stationKey;
    settleTimer = delaySec;
  }

  return {
    group: root,
    setOnArrive(cb) {
      arrivalCallback = cb;
    },
    setOnPhoneGrabStart(cb) {
      onPhoneGrabStartCallback = cb;
    },
    isInTransit() {
      return (
        state === 'rising' ||
        state === 'chair_push' ||
        state === 'phone_put' ||
        state === 'walking' ||
        state === 'chair_pull' ||
        state === 'phone_grab' ||
        state === 'seating' ||
        pendingRiseAfterPut
      );
    },
    faceStation(stationKey) {
      const next = STATION_TARGETS[stationKey] ? stationKey : 'overview';

      // Staying on the sofa (overview <-> tv):
      if (state === 'seated' && isSofa(currentStation) && isSofa(next)) {
        currentStation = next;
        targetStation = next;
        activeSeatDef = STATION_TARGETS[next];
        pendingRiseAfterPut = false;

        if (next === 'tv') {
          wantsRemote = true;
          if (remoteState === 'on_armrest' || remoteState === 'reaching_put') {
            remoteState = 'reaching_grab';
            remoteReachT = 0;
            // Arrival panel waits until he finishes grabbing & aiming the remote (~0.95s)!
            scheduleArrival('tv', 0.95);
          } else {
            remoteClickPulse = 1.0;
            scheduleArrival('tv', 0.25);
          }
        } else {
          wantsRemote = false;
          if (remoteState === 'in_hand' || remoteState === 'reaching_grab') {
            remoteState = 'reaching_put';
            remoteReachT = 0;
          }
          scheduleArrival('overview', 0.15);
        }
        return;
      }

      if ((state === 'seated' || state === 'standing') && currentStation === next) {
        scheduleArrival(next, 0.05);
        return;
      }

      const prevStation = state === 'seated' ? currentStation : targetStation;
      targetStation = next;
      pendingArrivalStation = null;
      waypoints = buildSafeWaypoints(prevStation, next);
      wantsRemote = next === 'tv';

      if (state === 'seated' || state === 'seating') {
        // If holding the TV remote on the sofa, physically set it back down on the armrest BEFORE standing up!
        if (isSofa(currentStation) && (remoteState === 'in_hand' || remoteState === 'reaching_grab')) {
          remoteState = 'reaching_put';
          remoteReachT = 0;
          pendingRiseAfterPut = true;
        } else {
          state = 'rising';
        }
      } else if (phoneInHand || state === 'phone_grab') {
        // Physically snap the smartphone back onto the MagSafe charger BEFORE walking away!
        phoneActionT = 0;
        state = 'phone_put';
      } else {
        state = 'walking';
      }
    },
    triggerRemoteClick() {
      remoteClickPulse = 1.0;
    },
    update(elapsed, dt) {
      const targetCfg = STATION_TARGETS[targetStation] || STATION_TARGETS.overview;
      let moving = false;

      // --- 1. Physical TV Remote Reach / Grab / Put-Down State Machine ---
      let armReachArmrestWeight = 0;
      if (remoteState === 'reaching_grab') {
        remoteReachT = Math.min(1, remoteReachT + dt * 2.5);
        // Smooth bell curve: reach out to armrest (0 -> 0.5), grab physically at peak (0.5), bring forward (0.5 -> 1)
        armReachArmrestWeight = Math.sin(remoteReachT * Math.PI);
        if (remoteReachT >= 0.5 && handRemote && !handRemote.group.visible) {
          setRemoteOwnership(true); // Exact instant hand touches remote on armrest!
        }
        if (remoteReachT >= 1) {
          remoteState = 'in_hand';
          remoteClickPulse = 1.0;
        }
      } else if (remoteState === 'reaching_put') {
        remoteReachT = Math.min(1, remoteReachT + dt * 2.8);
        armReachArmrestWeight = Math.sin(remoteReachT * Math.PI);
        if (remoteReachT >= 0.5 && handRemote && handRemote.group.visible) {
          setRemoteOwnership(false); // Exact instant hand sets remote back down on armrest!
        }
        if (remoteReachT >= 1) {
          remoteState = 'on_armrest';
          if (pendingRiseAfterPut) {
            pendingRiseAfterPut = false;
            state = 'rising';
          }
        }
      }

      // --- 2. Physical Movement, Chair & MagSafe Phone State Machine ---
      let goalChairHand = 0;
      let phoneReachWeight = 0;
      let phoneLiftWeight = 0;

      if (state === 'rising') {
        seatTransitionT = Math.max(0, seatTransitionT - dt * 2.4);
        sitBlend = seatTransitionT;
        // When standing up from the desk chair, his body physically pushes the chair back as he rises!
        if (activeSeatDef === STATION_TARGETS.desk) {
          chairSlide = Math.max(chairSlide, 1 - seatTransitionT);
          goalChairHand = 0.6;
        }
        if (activeSeatDef && activeSeatDef.seatPos && activeSeatDef.entryPos) {
          root.position.x = lerp(activeSeatDef.entryPos.x, activeSeatDef.seatPos.x, seatTransitionT);
          root.position.z = lerp(activeSeatDef.entryPos.z, activeSeatDef.seatPos.z, seatTransitionT);
        }
        if (seatTransitionT <= 0.01) {
          seatTransitionT = 0;
          sitBlend = 0;
          if (activeSeatDef === STATION_TARGETS.desk) {
            // Physically push the desk chair neatly back in before walking away!
            state = 'chair_push';
            chairPullT = 0;
          } else {
            state = 'walking';
          }
        }
      } else if (state === 'chair_push') {
        // Standing right beside the desk chair, physically pushing it neatly back under the desk
        root.rotation.y = lerpAngle(root.rotation.y, 1.9, Math.min(1, dt * 8));
        chairPullT = Math.min(1, chairPullT + dt * 2.2);
        chairSlide = 1 - chairPullT;
        goalChairHand = Math.sin(chairPullT * Math.PI);
        if (chairPullT >= 1) {
          chairSlide = 0;
          state = 'walking';
        }
      } else if (state === 'phone_put') {
        // Carry phone smoothly back down onto MagSafe puck, release magnet cleanly, straighten & walk
        root.rotation.y = lerpAngle(root.rotation.y, -Math.PI / 2, Math.min(1, dt * 8.5));
        phoneActionT = Math.min(1, phoneActionT + dt * 0.85);
        if (phoneActionT < 0.44) {
          const p = phoneActionT / 0.44;
          const ease = p * p * (3 - 2 * p);
          phoneLiftWeight = 1 - ease;
          phoneReachWeight = ease;
          phoneAttachT = 1;
        } else if (phoneActionT < 0.6) {
          const p = (phoneActionT - 0.44) / 0.16;
          phoneReachWeight = 1;
          phoneLiftWeight = 0;
          phoneAttachT = 1 - p * p * (3 - 2 * p); // Smoothly seats phone onto brass MagSafe puck!
        } else {
          const p = (phoneActionT - 0.6) / 0.4;
          const ease = p * p * (3 - 2 * p);
          phoneReachWeight = 1 - ease;
          phoneLiftWeight = 0;
          phoneAttachT = 0;
          setPhoneOwnership(false);
        }
        if (phoneActionT >= 1) {
          phoneAttachT = 0;
          setPhoneOwnership(false);
          state = 'walking';
        }
      } else if (state === 'walking') {
        sitBlend = lerp(sitBlend, 0, Math.min(1, dt * 8));
        if (waypoints.length > 0) {
          const wp = waypoints[0];
          const dx = wp.x - root.position.x;
          const dz = wp.y - root.position.z;
          const dist = Math.hypot(dx, dz);

          const isLastWp = waypoints.length === 1;
          const arriveRadius = isLastWp ? 0.07 : 0.24;

          if (dist < arriveRadius) {
            if (isLastWp) {
              root.position.x = wp.x;
              root.position.z = wp.y;
            }
            waypoints.shift();
          } else {
            moving = true;
            const walkSpeed = 1.48;
            const step = Math.min(dist, walkSpeed * dt);
            root.position.x += (dx / dist) * step;
            root.position.z += (dz / dist) * step;

            resolveWalkCollisions(root.position, 0.27);

            const moveAngle = Math.atan2(dx, dz);
            root.rotation.y = lerpAngle(root.rotation.y, moveAngle, Math.min(1, dt * 8.5));
          }
        } else {
          currentStation = targetStation;
          if (targetStation === 'desk') {
            // Arrived right beside the stationary desk chair — NOW physically grab & pull it out!
            activeSeatDef = targetCfg;
            chairPullT = 0;
            state = 'chair_pull';
          } else if (targetStation === 'contact' && !phoneInHand) {
            // Arrived right beside the MagSafe charger — zoom camera in & begin deliberate 3-stage pickup!
            phoneActionT = 0;
            state = 'phone_grab';
            if (onPhoneGrabStartCallback) onPhoneGrabStartCallback();
          } else if (targetCfg.seatPos) {
            activeSeatDef = targetCfg;
            seatTransitionT = 0;
            state = 'seating';
          } else {
            state = 'standing';
            scheduleArrival(targetStation, 0.25);
          }
        }
      } else if (state === 'phone_grab') {
        // Deliberate 3-stage pickup (~1.5s): reach down onto charger -> smooth grasp transfer -> lift continuously to chest
        phoneActionT = Math.min(1, phoneActionT + dt * 0.66);
        if (phoneActionT < 0.42) {
          // Stage A: Lean & extend right hand straight DOWN to table height onto the MagSafe phone
          root.rotation.y = lerpAngle(root.rotation.y, -Math.PI / 2, Math.min(1, dt * 10));
          const p = phoneActionT / 0.42;
          phoneReachWeight = p * p * (3 - 2 * p);
          phoneLiftWeight = 0;
          phoneAttachT = 0; // Phone stays 100% still on the brass charger while hand approaches!
        } else if (phoneActionT < 0.58) {
          // Stage B: Hand is right on the phone — smoothly glide phone from dockSlot into palmSocket (zero jump!)
          root.rotation.y = lerpAngle(root.rotation.y, -Math.PI / 2, Math.min(1, dt * 10));
          const p = (phoneActionT - 0.42) / 0.16;
          phoneReachWeight = 1;
          phoneLiftWeight = 0;
          phoneAttachT = p * p * (3 - 2 * p);
          if (p > 0.5) setPhoneOwnership(true);
        } else {
          // Stage C: Phone is flush in palm — smoothly lift from table height up to comfortable chest reading height!
          const p = (phoneActionT - 0.58) / 0.42;
          const ease = p * p * (3 - 2 * p);
          root.rotation.y = lerpAngle(
            root.rotation.y,
            STATION_TARGETS.contact.holdRotY,
            Math.min(1, dt * 6.5)
          );
          phoneReachWeight = 1 - ease;
          phoneLiftWeight = ease;
          phoneAttachT = 1;
        }
        if (phoneActionT >= 1) {
          phoneAttachT = 1;
          setPhoneOwnership(true);
          phoneHoldBlend = 1;
          state = 'standing';
          scheduleArrival('contact', 0.42);
        }
      } else if (state === 'chair_pull') {
        // Turn toward chair, reach right hand onto backrest, and physically pull & swivel it open!
        root.rotation.y = lerpAngle(root.rotation.y, 2.05, Math.min(1, dt * 8.5));
        chairPullT = Math.min(1, chairPullT + dt * 1.9);
        chairSlide = chairPullT;
        goalChairHand = Math.sin(chairPullT * Math.PI);
        if (chairPullT >= 1) {
          chairSlide = 1;
          seatTransitionT = 0;
          state = 'seating';
        }
      } else if (state === 'seating') {
        root.rotation.y = lerpAngle(root.rotation.y, targetCfg.rotY, Math.min(1, dt * 8.5));
        seatTransitionT = Math.min(1, seatTransitionT + dt * 2.4);
        sitBlend = seatTransitionT;
        // As he lowers into the desk chair, he tucks the chair cleanly back toward the desk
        if (targetStation === 'desk') {
          chairSlide = Math.max(0, 1 - seatTransitionT);
        }
        root.position.x = lerp(targetCfg.entryPos.x, targetCfg.seatPos.x, seatTransitionT);
        root.position.z = lerp(targetCfg.entryPos.z, targetCfg.seatPos.z, seatTransitionT);
        if (seatTransitionT >= 0.99) {
          seatTransitionT = 1;
          sitBlend = 1;
          if (targetStation === 'desk') chairSlide = 0;
          state = 'seated';
          if (targetStation === 'tv') {
            remoteState = 'reaching_grab';
            remoteReachT = 0;
            scheduleArrival('tv', 0.9);
          } else {
            scheduleArrival(targetStation, 0.16);
          }
        }
      } else if (state === 'seated') {
        sitBlend = 1;
        root.rotation.y = lerpAngle(root.rotation.y, targetCfg.rotY, Math.min(1, dt * 5.0));
      } else {
        sitBlend = lerp(sitBlend, 0, Math.min(1, dt * 8));
        const standYaw =
          targetStation === 'contact' && phoneInHand
            ? STATION_TARGETS.contact.holdRotY
            : targetCfg.rotY;
        root.rotation.y = lerpAngle(root.rotation.y, standYaw, Math.min(1, dt * 5.2));
      }

      // Apply exact physically driven desk chair offset (NEVER moves unless avatar is pulling/pushing it!)
      if (deskChair) {
        deskChair.position.z = chairBaseZ + chairSlide * 0.34;
        deskChair.rotation.y = chairSlide * 0.58;
      }

      if (pendingArrivalStation) {
        settleTimer -= dt;
        if (settleTimer <= 0) {
          const arrived = pendingArrivalStation;
          pendingArrivalStation = null;
          if (arrivalCallback) arrivalCallback(arrived);
        }
      }

      const posture = targetCfg.posture;
      const k = Math.min(1, dt * 7);
      chairHandReach = lerp(chairHandReach, goalChairHand, k);
      tvAimBlend = lerp(
        tvAimBlend,
        state === 'seated' && posture === 'sit_tv_remote' && remoteState === 'in_hand' ? 1 : 0,
        k
      );
      deskTypeBlend = lerp(deskTypeBlend, state === 'seated' && posture === 'sit_desk' ? 1 : 0, k);
      phoneHoldBlend = lerp(
        phoneHoldBlend,
        state === 'standing' && posture === 'hold_phone' && phoneInHand ? 1 : 0,
        k
      );
      remoteClickPulse = Math.max(0, remoteClickPulse - dt * 2.6);

      if (mixer) {
        if (moving) {
          fadeToAction('walk', 0.2);
        } else if (state === 'standing' && posture === 'present' && actions.present) {
          fadeToAction('present', 0.3);
        } else {
          fadeToAction('idle', 0.25);
        }
        mixer.update(dt);
      }

      // Physical right-arm reach onto desk chair backrest while pulling/pushing the chair!
      if (chairHandReach > 0.01) {
        blendArmModelSpace('RightArm', 1.05, -0.78, -0.22, chairHandReach * 0.92);
        blendBoneModelSpace('RightForeArm', 0, 0.55, 0, chairHandReach * 0.92);
        blendBoneModelSpace('Spine', 0.12, -0.15, 0, chairHandReach * 0.45);
      }

      // Seated anatomical leg/pelvis overlay
      if (sitBlend > 0.005) {
        const isDeskSeat = activeSeatDef === STATION_TARGETS.desk;
        const seatDrop = isDeskSeat ? -0.42 : -0.43;
        modelHolder.position.y = seatDrop * sitBlend;
        footShadow.material.opacity = 0.3 * (1 - sitBlend * 0.72);

        const recline = isDeskSeat ? 0.06 : -0.09;
        blendBoneModelSpace('Spine', recline, 0, 0, sitBlend * 0.6);

        const splay = isDeskSeat ? 0.06 : 0.13;
        blendBoneModelSpace('LeftUpLeg', -1.46, splay, -0.05, sitBlend);
        blendBoneModelSpace('RightUpLeg', -1.46, -splay, 0.05, sitBlend);
        blendBoneModelSpace('LeftLeg', 1.48, 0, 0, sitBlend);
        blendBoneModelSpace('RightLeg', 1.48, 0, 0, sitBlend);
        blendBoneModelSpace('LeftFoot', -0.05, 0, 0, sitBlend * 0.8);
        blendBoneModelSpace('RightFoot', -0.05, 0, 0, sitBlend * 0.8);

        const sofaIdleW = sitBlend * (1 - tvAimBlend) * (1 - deskTypeBlend) * (1 - armReachArmrestWeight);
        if (sofaIdleW > 0.01) {
          blendArmModelSpace('LeftArm', -1.34, -0.22, 0.14, sofaIdleW * 0.88);
          blendArmModelSpace('RightArm', 1.34, -0.22, -0.14, sofaIdleW * 0.88);
          blendBoneModelSpace('LeftForeArm', 0, -0.62, 0, sofaIdleW * 0.88);
          blendBoneModelSpace('RightForeArm', 0, 0.62, 0, sofaIdleW * 0.88);
        }
      } else {
        modelHolder.position.y = 0;
        footShadow.material.opacity = 0.3;
      }

      // Physical sideways reach to the sofa's right armrest to pick up / set down the TV remote!
      if (armReachArmrestWeight > 0.01) {
        blendBoneModelSpace('Spine', 0.05, -0.22, -0.12, armReachArmrestWeight * 0.6);
        blendBoneModelSpace('Head', 0.18, -0.35, 0, armReachArmrestWeight * 0.65);
        // Right arm extends sideways & slightly down toward the right sofa armrest where the physical remote sits!
        blendArmModelSpace('RightArm', 0.62, -0.38, -0.45, armReachArmrestWeight * 0.95);
        blendBoneModelSpace('RightForeArm', 0, 0.42, 0, armReachArmrestWeight * 0.95);
      }

      // Holding & aiming the physical TV remote straight at the OLED TV!
      if (handRemote) {
        handRemote.irLight.intensity = remoteClickPulse * 2.0;
        handRemote.irLed.scale.setScalar(1 + remoteClickPulse * 0.5);
      }
      if (tvAimBlend > 0.01 && armReachArmrestWeight < 0.5) {
        const aimW = tvAimBlend * (1 - armReachArmrestWeight);
        const clickRecoil = Math.sin(remoteClickPulse * Math.PI) * 0.12;
        blendArmModelSpace('LeftArm', -1.24, -0.26, 0.12, aimW * 0.84);
        blendBoneModelSpace('LeftForeArm', 0, -0.64, 0, aimW * 0.84);

        blendArmModelSpace('RightArm', 1.12, -0.78 - clickRecoil, -0.08, aimW * 0.94);
        blendBoneModelSpace('RightForeArm', 0, 0.68 + clickRecoil * 0.6, 0, aimW * 0.94);
        blendBoneModelSpace('Head', -0.12, 0, 0, aimW * 0.5);
      }

      if (deskTypeBlend > 0.01) {
        const typeL = Math.sin(elapsed * 8.5) * 0.045;
        const typeR = Math.cos(elapsed * 9.2) * 0.045;
        blendArmModelSpace('LeftArm', -1.26, -0.78 + typeL, 0.18, deskTypeBlend * 0.94);
        blendArmModelSpace('RightArm', 1.26, -0.78 + typeR, -0.18, deskTypeBlend * 0.94);
        blendBoneModelSpace('LeftForeArm', 0, -1.16 - typeL, 0, deskTypeBlend * 0.94);
        blendBoneModelSpace('RightForeArm', 0, 1.16 + typeR, 0, deskTypeBlend * 0.94);
        blendBoneModelSpace('Head', 0.08, 0, 0, deskTypeBlend * 0.45);
      }

      // Physical DOWNWARD reach onto the 0.73m MagSafe table stand (Stage A/B of pickup & put-down)
      if (phoneReachWeight > 0.01) {
        // Slight natural lean & knee dip lowers shoulder so palm reaches straight down to table height!
        modelHolder.position.z = phoneReachWeight * 0.14;
        modelHolder.position.y = -phoneReachWeight * 0.085;
        blendBoneModelSpace('Spine', 0.46, -0.05, 0, phoneReachWeight * 0.92);
        blendBoneModelSpace('Spine1', 0.24, 0, 0, phoneReachWeight * 0.85);
        blendBoneModelSpace('Head', 0.36, 0, 0, phoneReachWeight * 0.85);
        // RightArm angled forward-and-DOWN (rollZ drops arm toward floor, pitchX swings it forward to table!)
        blendArmModelSpace('RightArm', 1.32, -0.58, 0.12, phoneReachWeight * 0.96);
        blendBoneModelSpace('RightForeArm', 0, 0.14, 0, phoneReachWeight * 0.92);
      } else {
        modelHolder.position.z = 0;
        if (sitBlend <= 0.005) modelHolder.position.y = 0;
      }

      // Natural one-handed portrait phone-reading pose: elbow tucked by ribs, forearm forward, curled grip cradling phone back
      const activeHoldW = Math.max(phoneLiftWeight, state === 'standing' ? phoneHoldBlend : 0);
      if (activeHoldW > 0.01) {
        const microSway = Math.sin(elapsed * 2.4) * 0.012;
        blendBoneModelSpace('Spine', 0.08, 0.03, 0, activeHoldW * 0.55);
        blendBoneModelSpace('Neck', 0.18, 0, 0, activeHoldW * 0.68);
        blendBoneModelSpace('Head', 0.36, -0.04, 0, activeHoldW * 0.85);

        // Elbow relaxed down by ribs, forearm bent cleanly forward in front of chest
        blendArmModelSpace('RightArm', 1.38, -0.62 + microSway, -0.22, activeHoldW * 0.95);
        blendBoneModelSpace('RightForeArm', 0, 1.26, 0, activeHoldW * 0.95);
        blendBoneModelSpace('RightHand', 0.08, 0.18, 0.12, activeHoldW * 0.72);

        // Curl fingers around LOCAL X (+Z palm normal) so his fingers genuinely wrap around the back & bottom of the phone!
        const gripW = activeHoldW * phoneAttachT;
        if (gripW > 0.05) {
          ['RightHandIndex1', 'RightHandMiddle1', 'RightHandRing1', 'RightHandPinky1'].forEach((fn) => {
            blendBoneLocalSpace(fn, 1.05, 0, 0, gripW * 0.92);
          });
          ['RightHandIndex2', 'RightHandMiddle2', 'RightHandRing2', 'RightHandPinky2'].forEach((fn) => {
            blendBoneLocalSpace(fn, 1.15, 0, 0, gripW * 0.92);
          });
          blendBoneLocalSpace('RightHandThumb1', 0.42, 0.25, -0.35, gripW * 0.8);
          blendBoneLocalSpace('RightHandThumb2', 0.45, 0, 0, gripW * 0.8);
        }
      }

      // Continuous world-space sync for the SINGLE real smartphone mesh (dockSlot <-> seated right inside his curled grip!)
      if (dockPhone && phoneDockSlot) {
        phoneDockSlot.updateWorldMatrix(true, false);
        phoneDockSlot.getWorldPosition(_dockPos);
        phoneDockSlot.getWorldQuaternion(_dockQuat);

        if (phoneAttachT > 0.001 && palmSocket) {
          root.updateMatrixWorld(true);
          palmSocket.getWorldPosition(_palmPos);
          // Raise center cleanly above the curled palm so lower half of phone sits snugly inside the grip (zero wrist overlap!)
          _palmPos.y += 0.062 * activeHoldW;

          // Compute exact UPRIGHT PORTRAIT reading orientation (screen facing back toward avatar's eyes, tilted 30° up!)
          _readEuler.set(-0.52, root.rotation.y + Math.PI, 0, 'YXZ');
          _palmQuat.setFromEuler(_readEuler);

          dockPhone.position.lerpVectors(_dockPos, _palmPos, phoneAttachT);
          dockPhone.quaternion.slerpQuaternions(_dockQuat, _palmQuat, phoneAttachT);
        } else {
          dockPhone.position.copy(_dockPos);
          dockPhone.quaternion.copy(_dockQuat);
        }

        if (phoneScreenGlow) {
          phoneScreenGlow.intensity = phoneAttachT * 0.85;
        }
      }
    },
  };
}
