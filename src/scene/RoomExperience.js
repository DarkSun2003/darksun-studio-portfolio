import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TvBroadcastScreen } from './tvBroadcast.js?v=13';
import { DynamicWindowWorld } from './windowWorld.js?v=37';
import { buildNightApartment } from './roomBuilder.js?v=41';
import { GUIDE_TOUR_STEPS } from './guideDog.js?v=37';
import { EarthSpaceIntro } from './earthIntro.js?v=16';

/**
 * Station Camera Presets & 3D Floating Pin Anchors
 */
export const STATIONS = {
  overview: {
    pos: new THREE.Vector3(5.35, 3.95, 5.15),
    target: new THREE.Vector3(-0.08, 1.12, -0.35),
    travelToast: 'Heading back to the sofa...',
    toast: 'Click any object in the room to explore.',
  },
  tv: {
    pos: new THREE.Vector3(0.45, 1.72, 1.45),
    target: new THREE.Vector3(-2.05, 1.25, -1.65),
    pin: new THREE.Vector3(-1.95, 2.65, -2.7),
    pinLabel: '01 TV',
    travelToast: 'Grabbing the remote...',
    toast: 'Switch channels to browse bio, projects, and background.',
  },
  desk: {
    pos: new THREE.Vector3(0.85, 1.88, 1.35),
    target: new THREE.Vector3(3.15, 1.15, -1.72),
    pin: new THREE.Vector3(2.45, 1.84, -2.02),
    pinLabel: '02 PROJECTS',
    travelToast: 'Walking to the desk...',
    toast: 'Click any project card for details and links.',
  },
  cabinet: {
    pos: new THREE.Vector3(0.15, 1.78, 0.95),
    target: new THREE.Vector3(0.45, 1.52, -2.5),
    pin: new THREE.Vector3(0.32, 2.98, -2.62),
    pinLabel: '03 CERTS',
    travelToast: 'Checking the trophy shelf...',
    toast: 'Work experience, verified certificates, and education.',
  },
  rack: {
    pos: new THREE.Vector3(0.75, 2.1, 1.15),
    target: new THREE.Vector3(2.75, 2.1, -2.6),
    pin: new THREE.Vector3(2.52, 3.16, -2.7),
    pinLabel: '04 SKILLS',
    travelToast: 'Walking to the skills board...',
    toast: 'Click any skill to filter projects at the desk.',
  },
  contact: {
    pos: new THREE.Vector3(2.1, 1.62, 3.05),
    target: new THREE.Vector3(0.48, 1.12, 1.02),
    pin: new THREE.Vector3(-0.32, 1.02, 1.08),
    pinLabel: '05 CONTACT',
    travelToast: 'Heading over to pick up the phone...',
    toast: 'Send a message directly or connect via my links.',
  },
};

export class RoomExperience {
  constructor(container, pinsContainer, { onStartStation, onArriveStation, onDogClick, onTourArrive, onIntroComplete }) {
    this.container = container;
    this.pinsContainer = pinsContainer;
    this.onStartStation = onStartStation;
    this.onArriveStation = onArriveStation;
    this.onDogClick = onDogClick;
    this.onTourArrive = onTourArrive;
    this.onIntroComplete = onIntroComplete;

    this.activeStation = 'overview';
    this.showPins = true;
    this.isAnimatingCamera = false;
    this.followingWalk = false;
    this.guideHighlightStation = null;
    this._pinVec = new THREE.Vector3();
    this._dogVec = new THREE.Vector3();
    this.dogBubbleEl = document.getElementById('dog-bubble');
    this.spaceHudEl = document.getElementById('space-intro-hud');
    this.spaceFlashEl = document.getElementById('space-flash');
    this.spaceAltEl = document.getElementById('space-alt');

    this.camGoalPos = STATIONS.overview.pos.clone();
    this.camGoalTarget = STATIONS.overview.target.clone();

    // Renderer (capped DPR <= 1.5 desktop / <= 1.25 mobile for guaranteed 60 FPS)
    const isNarrow = container.clientWidth < 640;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isNarrow ? 1.25 : 1.5));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.38;
    container.appendChild(this.renderer.domElement);

    // Scene, Fog & Procedural PBR RoomEnvironment IBL Reflections
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07090f);
    this.scene.fog = new THREE.FogExp2(0x07090f, 0.028);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(this._getResponsiveFov(aspect), aspect, 0.1, 55);
    const initView = this._getResponsiveView('overview');
    this.camGoalPos.copy(initView.pos);
    this.camGoalTarget.copy(initView.target);

    // Space-to-Studio 3D Earth Zoom Intro (respects prefers-reduced-motion)
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.introMode = !reduceMotion;
    this.introPhase = this.introMode ? 'space' : 'done'; // 'space' | 'swoop' | 'done'
    this.swoopT = 0;
    this.earthIntro = this.introMode ? new EarthSpaceIntro(aspect) : null;

    if (this.introMode) {
      document.body.classList.add('intro-active');
      // Pre-stage apartment camera high overhead for the seamless aerial swoop after clouds!
      this.swoopStartPos = initView.pos.clone().multiplyScalar(1.92);
      this.swoopStartPos.y += 3.6;
      this.camera.position.copy(this.swoopStartPos);
    } else {
      this.camera.position.copy(initView.pos);
      if (this.spaceHudEl) this.spaceHudEl.classList.add('hidden');
      if (this.onIntroComplete) setTimeout(() => this.onIntroComplete(), 150);
    }

    // Smooth OrbitControls constrained inside comfortable viewing angles
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(initView.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 16.5;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minPolarAngle = 0.25;
    this.controls.minAzimuthAngle = -Math.PI * 0.22;
    this.controls.maxAzimuthAngle = Math.PI * 0.65;

    // Cancel camera autopilot gracefully if user grabs & drags
    this.controls.addEventListener('start', () => {
      this.isAnimatingCamera = false;
    });

    // Live TV Broadcast + Dynamic Visitor Location/Time Window + Apartment Geometry
    this.tvBroadcast = new TvBroadcastScreen();
    this.windowWorld = new DynamicWindowWorld();
    this.room = buildNightApartment(this.scene, this.tvBroadcast.texture, this.windowWorld.texture);

    // Sync scene sky & interior room lighting immediately & whenever location/time changes!
    this._applyWorldAtmosphere(this.windowWorld.getState());
    this.windowWorld.onChange = (worldState) => {
      this._applyWorldAtmosphere(worldState);
      if (this.onWorldChange) this.onWorldChange(worldState);
    };
    this.windowWorld.detectVisitorLocation();

    // Fire station camera close-up + UI drawer ONLY AFTER avatar arrives & settles!
    this.room.character.setOnArrive((stationKey) => {
      this.followingWalk = false;
      const view = this._getResponsiveView(stationKey);
      this.camGoalPos.copy(view.pos);
      this.camGoalTarget.copy(view.target);
      this.isAnimatingCamera = true;
      if (this.onArriveStation) this.onArriveStation(stationKey);
    });

    // Zoom camera smoothly into the MagSafe side table right as the avatar begins reaching for the phone!
    this.room.character.setOnPhoneGrabStart(() => {
      this.followingWalk = false;
      const view = this._getResponsiveView('contact');
      this.camGoalPos.copy(view.pos);
      this.camGoalTarget.copy(view.target);
      this.isAnimatingCamera = true;
    });

    // Notify UI when the Guide Dog arrives at a tour stop
    this.room.guideDog.setOnArrive((stepIndex) => {
      if (this.onTourArrive) this.onTourArrive(stepIndex);
    });

    // Raycaster for direct 3D object clicks & hover cursors
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    // Build 3D-projected pin DOM buttons
    this.pinElements = {};
    this._createPins();
    this._bindEvents();

    this.clock = new THREE.Clock();
    this._raf = requestAnimationFrame(() => this._loop());
  }

  _createPins() {
    Object.entries(STATIONS).forEach(([key, cfg]) => {
      if (!cfg.pin) return;
      const btn = document.createElement('button');
      btn.className = 'pin-btn';
      btn.dataset.station = key;
      btn.innerHTML = `<span>${cfg.pinLabel}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.focusStation(key);
      });
      this.pinsContainer.appendChild(btn);
      this.pinElements[key] = btn;
    });
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener('pointermove', (e) => {
      const hit = this._raycast(e);
      dom.style.cursor = hit ? 'pointer' : 'grab';
    });

    dom.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6) return; // was an orbit drag, not a click
      const hit = this._raycast(e);
      if (hit === 'guide_dog') {
        this.room.guideDog.celebrate();
        if (this.onDogClick) this.onDogClick();
      } else if (hit) {
        this.focusStation(hit);
      }
    });

    window.addEventListener('resize', () => this.resize());
  }

  _raycast(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.room.interactives, true);
    for (const h of hits) {
      if (h.object.userData && h.object.userData.station) {
        return h.object.userData.station;
      }
    }
    return null;
  }

  _getResponsiveFov(aspect) {
    if (aspect < 0.65) return 54;
    if (aspect < 0.95) return 48;
    return 42;
  }

  _getResponsiveView(stationKey) {
    const cfg = STATIONS[stationKey] || STATIONS.overview;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;

    const pos = cfg.pos.clone();
    const target = cfg.target.clone();

    if (aspect < 0.95) {
      // Pull camera cleanly back along its viewing ray so full room width (all 5 stations!) fits inside portrait phone screens
      const pullback = stationKey === 'overview'
        ? Math.min(2.22, 1.0 + (0.95 - aspect) * 2.35)
        : Math.min(1.52, 1.0 + (0.95 - aspect) * 1.0);
      if (stationKey === 'overview' && aspect < 0.7) {
        target.x += 0.24;
      }
      const offset = pos.clone().sub(target).multiplyScalar(pullback);
      pos.copy(target).add(offset);

      // Shift look target slightly lower on mobile when a bottom-sheet station panel is open so station stays in top 42% of screen!
      if (stationKey !== 'overview') {
        target.y -= 0.42;
      }
    }
    return { pos, target };
  }

  focusStation(stationKey) {
    this.activeStation = stationKey;
    this.room.character.faceStation(stationKey);

    if (this.room.guideDog.isTourActive()) {
      const idx = this.room.guideDog.getTourIndex();
      const step = GUIDE_TOUR_STEPS[idx];
      if (step && step.station === stationKey) {
        this.room.guideDog.celebrate();
      }
    } else {
      this.room.guideDog.followCompanionTo(stationKey);
    }

    if (this.onStartStation) this.onStartStation(stationKey);

    if (this.room.character.isInTransit() && stationKey !== 'overview') {
      this.followingWalk = true;
      const ov = this._getResponsiveView('overview');
      this.camGoalPos.copy(ov.pos);
      this.camGoalTarget.copy(ov.target);
      this.isAnimatingCamera = true;
    } else {
      this.followingWalk = false;
      const view = this._getResponsiveView(stationKey);
      this.camGoalPos.copy(view.pos);
      this.camGoalTarget.copy(view.target);
      this.isAnimatingCamera = true;
    }

    Object.entries(this.pinElements).forEach(([k, el]) => {
      el.classList.toggle('active', k === stationKey);
    });
  }

  startGuideTourStep(stepIndex) {
    const step = this.room.guideDog.startTourStep(stepIndex);
    this.guideHighlightStation = step.station;

    // Frame the full studio so visitors watch Guide Dog trot ahead to the station
    this.followingWalk = false;
    const ov = this._getResponsiveView('overview');
    this.camGoalPos.copy(ov.pos);
    this.camGoalTarget.set(step.pos.x * 0.35, 1.05, step.pos.z * 0.35 - 0.15);
    this.isAnimatingCamera = true;

    Object.entries(this.pinElements).forEach(([k, el]) => {
      el.classList.toggle('guide-pulse', k === step.station);
    });
    return step;
  }

  endGuideTour() {
    this.guideHighlightStation = null;
    this.room.guideDog.endTour(this.activeStation);
    Object.values(this.pinElements).forEach((el) => el.classList.remove('guide-pulse'));
  }

  isGuideTourActive() {
    return this.room.guideDog.isTourActive();
  }

  getGuideTourIndex() {
    return this.room.guideDog.getTourIndex();
  }

  _applyWorldAtmosphere(worldState) {
    const lt = worldState.lighting;
    if (!lt) return;
    this.scene.background.setHex(lt.bg);
    this.scene.fog.color.setHex(lt.bg);
    if (lt.fogDensity) this.scene.fog.density = lt.fogDensity;
    this.renderer.toneMappingExposure = lt.exposure;
    this.room.applyAtmosphere(lt);
  }

  setWorldChangeListener(cb) {
    this.onWorldChange = cb;
    cb(this.windowWorld.getState());
  }

  setWindowLandmark(id) {
    this.windowWorld.setLandmark(id);
  }

  setWindowTimeMode(mode) {
    this.windowWorld.setTimeMode(mode);
  }

  setWindowWeatherMode(mode) {
    this.windowWorld.setWeatherMode(mode);
  }

  searchWindowCity(query) {
    return this.windowWorld.searchAnyCity(query);
  }

  setTvSegment(index) {
    this.tvBroadcast.setSegment(index);
    this.room.character.triggerRemoteClick();
  }

  togglePins() {
    this.showPins = !this.showPins;
    this.pinsContainer.style.display = this.showPins ? 'block' : 'none';
    return this.showPins;
  }

  skipIntro() {
    if (this.introPhase === 'done') return;
    if (this.earthIntro) {
      this.earthIntro.skip();
      this.earthIntro.dispose();
      this.earthIntro = null;
    }
    this.introPhase = 'done';
    this.introMode = false;
    const view = this._getResponsiveView('overview');
    this.camera.position.copy(view.pos);
    this.controls.target.copy(view.target);
    this.camGoalPos.copy(view.pos);
    this.camGoalTarget.copy(view.target);
    this.isAnimatingCamera = false;
    document.body.classList.remove('intro-active');
    if (this.spaceHudEl) this.spaceHudEl.classList.add('hidden');
    if (this.spaceFlashEl) this.spaceFlashEl.style.opacity = '0';
    if (this.onIntroComplete) this.onIntroComplete();
  }

  resize() {
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = this._getResponsiveFov(aspect);
    this.camera.updateProjectionMatrix();
    if (this.earthIntro) this.earthIntro.resize(aspect);
    this.renderer.setSize(w, h);

    // Re-fit active view cleanly when rotating phone or resizing viewport
    const view = this._getResponsiveView(this.followingWalk ? 'overview' : this.activeStation);
    this.camGoalPos.copy(view.pos);
    this.camGoalTarget.copy(view.target);
    if (this.introPhase === 'done') this.isAnimatingCamera = true;
  }

  _updatePins() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const v = this._pinVec;

    if (this.showPins) {
      Object.entries(this.pinElements).forEach(([key, el]) => {
        const cfg = STATIONS[key];
        v.copy(cfg.pin).project(this.camera);
        const visible = v.z < 1 && v.x > -1.04 && v.x < 1.04 && v.y > -0.92 && v.y < 0.92;
        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        const padX = w < 640 ? 44 : 64;
        const sx = Math.max(padX, Math.min(w - padX, (v.x * 0.5 + 0.5) * w));
        const sy = Math.max(78, Math.min(h - 36, (-v.y * 0.5 + 0.5) * h));
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
        const isActiveCloseUp = this.activeStation !== 'overview' && key === this.activeStation && key !== this.guideHighlightStation;
        el.style.opacity =
          isActiveCloseUp
            ? '0'
            : this.activeStation === 'overview' || key === this.guideHighlightStation
              ? '1'
              : '0.32';
        el.style.pointerEvents = isActiveCloseUp ? 'none' : 'auto';
      });
    }

    // Anchor floating Guide Dog speech bubble smoothly above the Shiba Inu's head
    if (this.dogBubbleEl && !this.dogBubbleEl.classList.contains('hidden')) {
      const dv = this.room.guideDog.getSpeechAnchor(this._dogVec).project(this.camera);
      const halfW = Math.min(160, (w - 24) * 0.5);
      const sx = Math.max(halfW + 12, Math.min(w - halfW - 12, (dv.x * 0.5 + 0.5) * w));
      const sy = Math.max(125, Math.min(h - 110, (-dv.y * 0.5 + 0.5) * h - 18));
      this.dogBubbleEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
    }
  }

  _loop() {
    this._raf = requestAnimationFrame(() => this._loop());

    // Pause heavy rendering when browser tab is hidden
    if (document.hidden) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // --- Space-to-Lagos 3D Earth Dive Intro ---
    if (this.introPhase === 'space' && this.earthIntro) {
      const st = this.earthIntro.update(dt);

      // Update live altitude telemetry (12,400 km -> 0.4 km)
      if (this.spaceAltEl) {
        const km = Math.max(0.4, 12400 * Math.pow(1 - st.progress, 3.1));
        this.spaceAltEl.textContent =
          km >= 10 ? `ALT ${Math.round(km).toLocaleString()} KM` : `ALT ${km.toFixed(1)} KM`;
      }

      // Soft atmospheric cloud veil builds as we punch through the atmosphere over Lagos
      if (this.spaceFlashEl) {
        this.spaceFlashEl.style.opacity = (st.fadeOut * 0.94).toFixed(3);
      }

      // Keep loading & ticking avatar/dog silently in background so they are ready on arrival
      this.room.character.update(elapsed, dt);
      this.room.guideDog.update(elapsed, dt, this.room.character.group.position);

      this.renderer.render(this.earthIntro.scene, this.earthIntro.camera);

      if (st.finished) {
        this.earthIntro.dispose();
        this.earthIntro = null;
        this.introPhase = 'swoop';
        this.swoopT = 0;
        const ov = this._getResponsiveView('overview');
        this.camGoalPos.copy(ov.pos);
        this.camGoalTarget.copy(ov.target);
        this.swoopStartPos = ov.pos.clone().multiplyScalar(1.92);
        this.swoopStartPos.y += 3.4;
        this.camera.position.copy(this.swoopStartPos);
        this.controls.target.copy(ov.target);
        if (this.spaceHudEl) this.spaceHudEl.classList.add('hidden');
      }
      return;
    }

    // --- Seamless Aerial Swoop into the Warm Japandi Apartment ---
    if (this.introPhase === 'swoop') {
      this.swoopT = Math.min(1, this.swoopT + dt * 1.18);
      const ease = 1 - Math.pow(1 - this.swoopT, 3);
      this.camera.position.lerpVectors(this.swoopStartPos, this.camGoalPos, ease);
      this.controls.target.copy(this.camGoalTarget);

      // Clear the atmospheric cloud mist smoothly over the first 45% of the aerial swoop
      if (this.spaceFlashEl) {
        const mist = Math.max(0, 1 - this.swoopT * 2.2) * 0.94;
        this.spaceFlashEl.style.opacity = mist.toFixed(3);
      }

      if (this.swoopT >= 0.45 && document.body.classList.contains('intro-active')) {
        document.body.classList.remove('intro-active');
      }

      if (this.swoopT >= 1) {
        this.introPhase = 'done';
        this.introMode = false;
        this.camera.position.copy(this.camGoalPos);
        if (this.spaceFlashEl) this.spaceFlashEl.style.opacity = '0';
        document.body.classList.remove('intro-active');
        if (this.onIntroComplete) this.onIntroComplete();
      }
    }

    if (this.followingWalk) {
      // Gently pan the overview camera look-target toward the walking avatar so every step stays centered!
      const p = this.room.character.group.position;
      this.camGoalTarget.set(p.x * 0.45, 1.05, p.z * 0.45 - 0.25);
    }

    if (this.isAnimatingCamera) {
      const ease = Math.min(1, dt * 4.0);
      this.camera.position.lerp(this.camGoalPos, ease);
      this.controls.target.lerp(this.camGoalTarget, ease);
      if (
        !this.followingWalk &&
        this.camera.position.distanceTo(this.camGoalPos) < 0.025 &&
        this.controls.target.distanceTo(this.camGoalTarget) < 0.025
      ) {
        this.isAnimatingCamera = false;
      }
    }

    this.controls.update();
    this.tvBroadcast.update(elapsed);
    this.windowWorld.update(elapsed);
    this.room.character.update(elapsed, dt);
    this.room.guideDog.update(elapsed, dt, this.room.character.group.position);
    this.room.updateDecor(elapsed);
    this._updatePins();

    this.renderer.render(this.scene, this.camera);
  }
}
