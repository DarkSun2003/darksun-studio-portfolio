import * as THREE from 'three';

/**
 * 3D Space-to-Studio Entrance Sequence
 * Renders inside the existing WebGLRenderer (zero extra contexts, zero network latency):
 * 1. Opens on a 3D Earth in space with accurate continents, twilight city lights,
 *    drifting cloud shell, GLSL Fresnel atmosphere halo, and a golden beacon on Lagos.
 * 2. Smoothly dives from orbit straight down into Lagos through atmospheric cloud streaks.
 * 3. Cross-fades seamlessly into the 3D apartment's elevated aerial swoop-in.
 */

const LAGOS_LAT = 6.5244;
const LAGOS_LON = 3.3792;

// Simplified accurate lon/lat continent polygons (degrees) for crisp equirectangular Earth rendering
const CONTINENT_POLYGONS = [
  // Africa (detailed West African coast & Gulf of Guinea around Lagos)
  {
    fill: '#3c5a3d',
    coords: [
      [-17, 15], [-16, 21], [-13, 28], [-6, 35], [10, 37], [11, 33], [20, 32],
      [25, 31], [32, 31], [35, 25], [39, 18], [43, 12], [51, 11], [49, 5],
      [41, -2], [40, -10], [35, -18], [33, -26], [28, -33], [18, -34],
      [15, -26], [12, -16], [12, -6], [9, 1], [9, 4], [5, 5], [3.4, 6.4],
      [0, 5.5], [-4, 5], [-8, 4.5], [-13, 8], [-16, 12],
    ],
  },
  // Madagascar
  { fill: '#3f5f3e', coords: [[49, -12], [50, -18], [47, -25], [44, -24], [44, -17], [47, -13]] },
  // Sahara / Sahel warm desert band overlay
  {
    fill: '#8f7954',
    alpha: 0.72,
    coords: [
      [-16, 20], [-13, 28], [-5, 34], [10, 35], [20, 31], [32, 30], [36, 22],
      [39, 16], [30, 14], [20, 14], [10, 14], [0, 14], [-10, 15], [-16, 16],
    ],
  },
  // Europe
  {
    fill: '#3a5540',
    coords: [
      [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58],
      [5, 61], [15, 69], [28, 70], [42, 67], [55, 62], [48, 48], [40, 44],
      [28, 41], [23, 37], [16, 40], [12, 44], [6, 43], [0, 40], [-5, 36],
    ],
  },
  // UK & Ireland
  { fill: '#3e5a44', coords: [[-6, 50], [-5, 58], [1, 58], [2, 52], [-1, 50]] },
  // Asia & Middle East
  {
    fill: '#475c42',
    coords: [
      [35, 37], [42, 42], [52, 45], [58, 60], [72, 71], [105, 74], [138, 70],
      [168, 65], [160, 54], [142, 52], [135, 42], [128, 35], [122, 31],
      [115, 22], [108, 12], [100, 13], [98, 20], [88, 22], [78, 8], [72, 20],
      [66, 25], [56, 26], [59, 22], [52, 16], [44, 13], [36, 28],
    ],
  },
  // Arabian Desert tint
  {
    fill: '#967f58',
    alpha: 0.72,
    coords: [[36, 28], [45, 32], [56, 26], [59, 22], [52, 16], [44, 13], [38, 21]],
  },
  // Japan
  { fill: '#476146', coords: [[130, 31], [136, 35], [142, 41], [145, 44], [140, 39], [133, 34]] },
  // Indonesia / SE Asia islands
  { fill: '#385c3a', coords: [[96, 5], [105, -6], [116, -8], [114, -3], [104, 1]] },
  { fill: '#385c3a', coords: [[110, 1], [118, 5], [119, -3], [111, -3]] },
  // Australia
  {
    fill: '#7d6849',
    coords: [
      [114, -22], [129, -14], [136, -12], [142, -11], [150, -22], [153, -28],
      [149, -37], [138, -36], [124, -33], [115, -34], [113, -26],
    ],
  },
  // North America
  {
    fill: '#3c5840',
    coords: [
      [-165, 62], [-140, 69], [-110, 68], [-82, 64], [-62, 54], [-55, 47],
      [-68, 44], [-75, 36], [-81, 25], [-88, 30], [-97, 26], [-96, 18],
      [-84, 10], [-78, 8], [-86, 12], [-104, 19], [-115, 30], [-124, 40],
      [-128, 52], [-148, 60],
    ],
  },
  // Greenland
  { fill: '#bcc7d6', coords: [[-52, 60], [-42, 61], [-22, 72], [-20, 81], [-58, 80], [-56, 68]] },
  // South America
  {
    fill: '#345838',
    coords: [
      [-78, 9], [-68, 11], [-52, 5], [-35, -6], [-38, -15], [-42, -23],
      [-52, -33], [-64, -42], [-68, -54], [-74, -50], [-72, -32], [-71, -18],
      [-81, -5], [-79, 2],
    ],
  },
  // Antarctica
  {
    fill: '#c8d2df',
    coords: [[-180, -72], [-90, -70], [0, -71], [90, -68], [180, -72], [180, -90], [-180, -90]],
  },
];

// Subtle twilight city-light clusters (lon, lat, radius, intensity)
const CITY_LIGHTS = [
  [3.38, 6.52, 6.5, 1.0],   // Lagos (brightest beacon!)
  [7.49, 9.06, 3.2, 0.65],  // Abuja
  [-0.19, 5.6, 3.0, 0.6],   // Accra
  [31.23, 30.04, 4.5, 0.85],// Cairo / Nile
  [28.04, -26.2, 3.5, 0.7], // Johannesburg
  [-0.12, 51.5, 5.0, 0.85], // London
  [2.35, 48.85, 4.5, 0.8],  // Paris
  [13.4, 52.52, 4.0, 0.7],  // Berlin
  [-3.7, 40.4, 3.8, 0.7],   // Madrid
  [12.5, 41.9, 3.5, 0.65],  // Rome
  [55.27, 25.2, 4.2, 0.8],  // Dubai
  [72.87, 19.07, 4.2, 0.75],// Mumbai
  [139.7, 35.68, 4.8, 0.85],// Tokyo
  [-74.0, 40.71, 5.0, 0.85],// New York
  [-46.6, -23.5, 4.0, 0.7], // Sao Paulo
];

function lonLatToXY(lon, lat, w, h) {
  return [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];
}

function latLonToVec3(lat, lon, r) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

function createEarthTextures() {
  const w = 1024;
  const h = 512;

  // 1. Albedo + Twilight City Lights Texture
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Deep ocean bathymetry gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#0a1930');
  ocean.addColorStop(0.2, '#0b2242');
  ocean.addColorStop(0.5, '#0c2b52');
  ocean.addColorStop(0.8, '#0b2242');
  ocean.addColorStop(1, '#0d1b30');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);

  // Subtle oceanic shelf variation
  for (let i = 0; i < 60; i++) {
    const rx = (i * 173) % w;
    const ry = ((i * 97) % (h - 80)) + 40;
    const rad = 28 + (i % 5) * 18;
    const g = ctx.createRadialGradient(rx, ry, 2, rx, ry, rad);
    g.addColorStop(0, 'rgba(32, 92, 148, 0.16)');
    g.addColorStop(1, 'rgba(12, 43, 82, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);
  }

  // Draw continents with subtle coastal glow
  ctx.lineJoin = 'round';
  for (const poly of CONTINENT_POLYGONS) {
    ctx.save();
    if (poly.alpha) ctx.globalAlpha = poly.alpha;
    ctx.beginPath();
    poly.coords.forEach(([lon, lat], i) => {
      const [x, y] = lonLatToXY(lon, lat, w, h);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = poly.fill;
    ctx.fill();
    if (!poly.alpha) {
      ctx.strokeStyle = 'rgba(72, 140, 175, 0.35)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle topographic terrain grain across landmasses
  for (let i = 0; i < 1400; i++) {
    const px = (i * 251) % w;
    const py = ((i * 139) % (h - 60)) + 30;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(px, py, 3, 2);
  }

  // Glowing golden city lights
  for (const [lon, lat, rad, alpha] of CITY_LIGHTS) {
    const [x, y] = lonLatToXY(lon, lat, w, h);
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, rad * 2.1);
    g.addColorStop(0, `rgba(255, 224, 148, ${alpha})`);
    g.addColorStop(0.4, `rgba(232, 180, 96, ${alpha * 0.45})`);
    g.addColorStop(1, 'rgba(232, 180, 96, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const earthTex = new THREE.CanvasTexture(c);
  earthTex.colorSpace = THREE.SRGBColorSpace;
  earthTex.anisotropy = 4;

  // 2. Soft Drifting Clouds Texture
  const cc = document.createElement('canvas');
  cc.width = 512;
  cc.height = 256;
  const cctx = cc.getContext('2d');
  cctx.clearRect(0, 0, 512, 256);

  for (let i = 0; i < 72; i++) {
    const cx = (i * 89 + 17) % 512;
    const cy = ((i * 47 + 22) % 210) + 22;
    const rx = 18 + (i % 6) * 11;
    const ry = 5 + (i % 4) * 3.5;
    // Keep a clear window directly over West Africa / Lagos so the dive target stays crisp
    const [lx, ly] = lonLatToXY(LAGOS_LON, LAGOS_LAT, 512, 256);
    if (Math.hypot(cx - lx, cy - ly) < 28) continue;

    const cg = cctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
    cg.addColorStop(0, 'rgba(235, 244, 255, 0.48)');
    cg.addColorStop(0.55, 'rgba(220, 235, 255, 0.18)');
    cg.addColorStop(1, 'rgba(220, 235, 255, 0)');
    cctx.save();
    cctx.translate(cx, cy);
    cctx.scale(1, ry / rx);
    cctx.fillStyle = cg;
    cctx.beginPath();
    cctx.arc(0, 0, rx, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }

  const cloudsTex = new THREE.CanvasTexture(cc);
  cloudsTex.colorSpace = THREE.SRGBColorSpace;

  return { earthTex, cloudsTex };
}

export class EarthSpaceIntro {
  constructor(aspect) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x03050a);

    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.05, 120);
    this.camera.position.set(0, 0.25, 3.85);

    this.elapsed = 0;
    this.duration = 3.05; // Brisk, exciting orbital zoom (total ~3.05s)
    this.finished = false;

    // 1. Crisp 3D Starfield
    const starCount = 1100;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 48;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xdbeafe, size: 0.14, transparent: true, opacity: 0.85 })
    );
    this.scene.add(this.stars);

    // 2. Earth Group (oriented so Lagos rotates straight toward +Z camera on dive!)
    this.earthGroup = new THREE.Group();
    this.scene.add(this.earthGroup);

    const { earthTex, cloudsTex } = createEarthTextures();

    this.earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 56, 40),
      new THREE.MeshStandardMaterial({
        map: earthTex,
        roughness: 0.72,
        metalness: 0.08,
        emissive: new THREE.Color(0x16243d),
        emissiveIntensity: 0.35,
      })
    );
    this.earthGroup.add(this.earthMesh);

    this.cloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.016, 48, 32),
      new THREE.MeshStandardMaterial({
        map: cloudsTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        roughness: 0.9,
      })
    );
    this.earthGroup.add(this.cloudMesh);

    // 3. Custom GLSL Fresnel Atmospheric Blue Halo
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0x52a8ff) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 3.2);
          gl_FragColor = vec4(glowColor, fresnel * 0.88);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    this.atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.065, 48, 32), atmoMat);
    this.earthGroup.add(this.atmosphere);

    // Outer subtle limb glow
    const outerHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1.13, 36, 24),
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.earthGroup.add(outerHalo);

    // 4. Golden Lagos Target Beacon right on (6.5244°N, 3.3792°E)
    const lagosLocal = latLonToVec3(LAGOS_LAT, LAGOS_LON, 1.008);
    const beaconNormal = lagosLocal.clone().normalize();
    this.beaconGroup = new THREE.Group();
    this.beaconGroup.position.copy(lagosLocal);
    this.beaconGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), beaconNormal);
    this.earthGroup.add(this.beaconGroup);

    const coreDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.016, 18),
      new THREE.MeshBasicMaterial({ color: 0xffe4a3, side: THREE.DoubleSide })
    );
    this.beaconGroup.add(coreDot);

    this.pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.022, 0.032, 28),
      new THREE.MeshBasicMaterial({ color: 0xe8b974, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    this.beaconGroup.add(this.pulseRing);

    // Compute exact Y rotation that aligns Lagos straight toward +Z camera!
    const lagosYaw = Math.atan2(lagosLocal.x, lagosLocal.z);
    this.targetRotY = -lagosYaw;
    this.startRotY = this.targetRotY - 0.58; // Starts slightly rotated so Africa gracefully turns into view
    this.targetRotX = (LAGOS_LAT * Math.PI) / 180;
    this.earthGroup.rotation.set(0.18, this.startRotY, 0);

    // 5. Crisp Sunlight + Ambient Space Lighting
    const sun = new THREE.DirectionalLight(0xfff5e4, 2.55);
    sun.position.set(4.5, 2.2, 4.0);
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x60a5fa, 0.85);
    rim.position.set(-4.0, -1.5, -2.5);
    this.scene.add(rim);

    const amb = new THREE.AmbientLight(0x304568, 0.95);
    this.scene.add(amb);
  }

  resize(aspect) {
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.75 ? 54 : 42;
    this.camera.updateProjectionMatrix();
  }

  skip() {
    this.elapsed = this.duration;
    this.finished = true;
  }

  /**
   * Advances the space-to-Lagos zoom and returns normalized progress + crossfade alpha (0..1)
   * so RoomExperience can dissolve cleanly from space right into the studio swoop!
   */
  update(dt) {
    if (this.finished) return { progress: 1, fadeOut: 1, finished: true };

    this.elapsed = Math.min(this.duration, this.elapsed + dt);
    const t = this.elapsed / this.duration;

    // Gentle cloud drift + pulsing golden Lagos beacon
    this.cloudMesh.rotation.y += dt * 0.035;
    this.stars.rotation.y += dt * 0.01;
    const pulse = 1 + ((this.elapsed * 1.4) % 1) * 2.2;
    this.pulseRing.scale.setScalar(pulse);
    this.pulseRing.material.opacity = Math.max(0, 1 - ((this.elapsed * 1.4) % 1));

    // Phase 1 (0..0.34): Rotate Earth so Africa / Lagos centers smoothly under the lens
    const rotT = Math.min(1, t / 0.52);
    const rotEase = 1 - Math.pow(1 - rotT, 3);
    this.earthGroup.rotation.y = this.startRotY + (this.targetRotY - this.startRotY) * rotEase;
    this.earthGroup.rotation.x = 0.18 + (this.targetRotX - 0.18) * rotEase;

    // Phase 2 (0.28..1.0): Accelerating orbital zoom right down into Lagos!
    const diveT = Math.max(0, Math.min(1, (t - 0.24) / 0.76));
    const diveEase = diveT < 0.5
      ? 4 * diveT * diveT * diveT
      : 1 - Math.pow(-2 * diveT + 2, 3) / 2;

    const startZ = this.camera.aspect < 0.75 ? 4.4 : 3.65;
    const endZ = 1.075; // Right down at atmospheric cloud altitude over Lagos!
    this.camera.position.z = startZ + (endZ - startZ) * diveEase;
    this.camera.position.y = 0.22 * (1 - diveEase);
    this.camera.lookAt(0, 0, 0);

    // Phase 3 (0.76..1.0): Smooth atmospheric dissolve into the live 3D apartment
    const fadeOut = Math.max(0, Math.min(1, (t - 0.76) / 0.24));

    if (this.elapsed >= this.duration) {
      this.finished = true;
    }

    return { progress: t, fadeOut, finished: this.finished };
  }

  dispose() {
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
  }
}
