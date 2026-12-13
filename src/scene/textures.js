import * as THREE from 'three';

/**
 * Architectural PBR procedural textures (0 KB downloads):
 * Warm charcoal microcement plaster, smoked oak wide-plank floor,
 * oatmeal bouclé linen fabric, warm travertine stone, and UI displays.
 */

export function createPlasterMaps() {
  const diff = document.createElement('canvas');
  const bump = document.createElement('canvas');
  diff.width = bump.width = 512;
  diff.height = bump.height = 512;
  const dctx = diff.getContext('2d');
  const bctx = bump.getContext('2d');

  // Warm architectural charcoal-taupe microcement plaster (high-end Japandi studio tone)
  dctx.fillStyle = '#312e2b';
  dctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Subtle hand-troweled limewash / microcement clouding
  for (let i = 0; i < 320; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 18 + Math.random() * 56;
    const shade = Math.random() > 0.5 ? 'rgba(72, 66, 60, 0.08)' : 'rgba(26, 24, 22, 0.09)';
    const g = dctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, shade);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(x, y, r, 0, Math.PI * 2);
    dctx.fill();

    const bv = Math.random() > 0.5 ? 142 : 114;
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.12)`;
    bctx.beginPath();
    bctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    bctx.fill();
  }

  // Fine mineral grain
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 38 + Math.floor(Math.random() * 26);
    dctx.fillStyle = `rgba(${v + 4}, ${v + 2}, ${v}, 0.12)`;
    dctx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(diff);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.4, 1.4);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.4, 1.4);

  return { map, bumpMap };
}

export function createOakFloorMaps(repeatX = 4, repeatY = 3.5) {
  const diff = document.createElement('canvas');
  const bump = document.createElement('canvas');
  diff.width = bump.width = 512;
  diff.height = bump.height = 512;
  const dctx = diff.getContext('2d');
  const bctx = bump.getContext('2d');

  // Warm Scandinavian smoked oak wide-plank floor
  dctx.fillStyle = '#5c412d';
  dctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#848484';
  bctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const tone = ((row * 5) % 3 - 1) * 9;
    dctx.fillStyle = `rgb(${94 + tone}, ${67 + Math.round(tone * 0.7)}, ${46 + Math.round(tone * 0.5)})`;
    dctx.fillRect(0, row * plankH, 512, plankH);

    // Fine warm oak grain lines
    for (let i = 0; i < 65; i++) {
      const y = row * plankH + Math.random() * plankH;
      const h = 0.8 + Math.random() * 2.4;
      dctx.fillStyle = Math.random() > 0.48 ? 'rgba(34, 20, 10, 0.22)' : 'rgba(148, 110, 74, 0.2)';
      dctx.fillRect(0, y, 512, h);

      bctx.fillStyle = Math.random() > 0.5 ? 'rgba(150,150,150,0.2)' : 'rgba(100,100,100,0.2)';
      bctx.fillRect(0, y, 512, h);
    }

    // Crisp recessed plank seams + staggered joints
    dctx.strokeStyle = 'rgba(20, 12, 6, 0.55)';
    dctx.lineWidth = 1.8;
    dctx.beginPath();
    dctx.moveTo(0, row * plankH);
    dctx.lineTo(512, row * plankH);
    dctx.stroke();

    bctx.strokeStyle = '#1d1d1d';
    bctx.lineWidth = 2.2;
    bctx.beginPath();
    bctx.moveTo(0, row * plankH);
    bctx.lineTo(512, row * plankH);
    bctx.stroke();

    const jx = ((row * 167 + 110) % 420) + 40;
    dctx.beginPath();
    dctx.moveTo(jx, row * plankH);
    dctx.lineTo(jx, (row + 1) * plankH);
    dctx.stroke();
    bctx.beginPath();
    bctx.moveTo(jx, row * plankH);
    bctx.lineTo(jx, (row + 1) * plankH);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(diff);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  return { map, bumpMap };
}

export function createTravertineTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d9d0c1';
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal limestone travertine veins
  for (let i = 0; i < 95; i++) {
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(182, 168, 148, 0.35)' : 'rgba(242, 236, 224, 0.35)';
    ctx.fillRect(0, y, 256, 1 + Math.random() * 3.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFabricTexture(baseHex = '#cfc5b6', repeat = 5) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Soft tactile Italian bouclé / linen cross-weave
  for (let y = 0; y < 256; y += 3) {
    for (let x = 0; x < 256; x += 3) {
      const n = Math.random();
      ctx.fillStyle = n > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(40,30,20,0.08)';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Deep midnight slate-blue woven wool rug with subtle tonal depth
  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 360);
  grad.addColorStop(0, '#223754');
  grad.addColorStop(0.65, '#1b2d45');
  grad.addColorStop(1, '#142236');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven wool yarn texture (horizontal warp + vertical weft)
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255, 255, 255, 0.035)' : 'rgba(6, 12, 22, 0.07)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(130, 172, 218, 0.04)' : 'rgba(5, 10, 18, 0.06)';
    ctx.fillRect(x, 0, 2, 512);
  }

  // Fine woven cross-stipple
  for (let y = 0; y < 512; y += 8) {
    for (let x = 0; x < 512; x += 8) {
      ctx.fillStyle = ((x + y) / 8) % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(x, y, 4, 4);
    }
  }

  // Subtle warm-gold hairline architectural border lines
  ctx.strokeStyle = 'rgba(218, 178, 112, 0.44)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = 'rgba(218, 178, 112, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 432, 432);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createArtPrintTexture(variant = 0) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Archival warm museum linen passe-partout mat
  const matGrad = ctx.createLinearGradient(0, 0, 512, 640);
  matGrad.addColorStop(0, '#f3ede2');
  matGrad.addColorStop(1, '#e5dccb');
  ctx.fillStyle = matGrad;
  ctx.fillRect(0, 0, 512, 640);

  // Subtle woven linen grain on mat
  ctx.fillStyle = 'rgba(120, 102, 80, 0.035)';
  for (let y = 0; y < 640; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }

  // Inner print window coordinates
  const ix = 54;
  const iy = 56;
  const iw = 404;
  const ih = 492;

  // Recessed mat bevel shadow
  ctx.fillStyle = 'rgba(20, 16, 12, 0.28)';
  ctx.fillRect(ix - 3, iy - 3, iw + 6, ih + 6);

  ctx.save();
  ctx.beginPath();
  ctx.rect(ix, iy, iw, ih);
  ctx.clip();

  if (variant === 0) {
    // Print I: "DARKSUN / EVENT HORIZON" — Bespoke Dark Star / Black Hole gallery artwork
    const bg = ctx.createRadialGradient(268, 295, 24, 256, 300, 320);
    bg.addColorStop(0, '#1c1208');
    bg.addColorStop(0.35, '#0b0a10');
    bg.addColorStop(1, '#05060a');
    ctx.fillStyle = bg;
    ctx.fillRect(ix, iy, iw, ih);

    // Subtle distant stars
    const stars = [
      [96, 108, 1.5], [142, 166, 1.1], [388, 124, 1.6], [412, 198, 1.1],
      [112, 462, 1.4], [374, 488, 1.3], [326, 98, 1.0], [182, 512, 1.2],
      [428, 412, 1.4], [88, 344, 1.1], [298, 520, 1.0], [218, 92, 1.3],
    ];
    stars.forEach(([sx, sy, sr]) => {
      ctx.fillStyle = 'rgba(255, 244, 214, 0.72)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });

    const cx = 256;
    const cy = 294;

    // Outer relativistic amber aura
    const aura = ctx.createRadialGradient(cx, cy, 52, cx, cy, 178);
    aura.addColorStop(0, 'rgba(255, 232, 170, 0.92)');
    aura.addColorStop(0.28, 'rgba(245, 168, 52, 0.56)');
    aura.addColorStop(0.58, 'rgba(186, 78, 16, 0.22)');
    aura.addColorStop(1, 'rgba(5, 6, 10, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 178, 0, Math.PI * 2);
    ctx.fill();

    // Gravitational lensing upper & lower molten-gold plasma halo
    const lens = ctx.createRadialGradient(cx, cy, 62, cx, cy, 124);
    lens.addColorStop(0, 'rgba(0, 0, 0, 0)');
    lens.addColorStop(0.32, 'rgba(255, 245, 208, 0.95)');
    lens.addColorStop(0.58, 'rgba(242, 166, 48, 0.82)');
    lens.addColorStop(0.84, 'rgba(180, 74, 14, 0.34)');
    lens.addColorStop(1, 'rgba(5, 6, 10, 0)');
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(cx, cy, 124, 0, Math.PI * 2);
    ctx.fill();

    // Fine orbital gold foil geometric drafting arcs
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 152, -Math.PI * 0.78, Math.PI * 0.22);
    ctx.stroke();

    // Pitch-black spherical event horizon core
    ctx.fillStyle = '#020204';
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fill();

    // Razor-sharp white-hot Einstein photon ring
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.96)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 67.5, 0, Math.PI * 2);
    ctx.stroke();

    // Sweeping front relativistic plasma stream across the void
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.14);
    const stream = ctx.createLinearGradient(-185, 0, 185, 0);
    stream.addColorStop(0, 'rgba(180, 74, 14, 0)');
    stream.addColorStop(0.24, 'rgba(242, 156, 38, 0.78)');
    stream.addColorStop(0.5, 'rgba(255, 250, 230, 0.98)');
    stream.addColorStop(0.76, 'rgba(242, 156, 38, 0.78)');
    stream.addColorStop(1, 'rgba(180, 74, 14, 0)');
    ctx.fillStyle = stream;
    ctx.beginPath();
    ctx.ellipse(0, 8, 178, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 252, 238, 0.95)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-148, 8);
    ctx.quadraticCurveTo(0, 16, 148, 6);
    ctx.stroke();
    ctx.restore();
  } else {
    // Print II: "LAGOS HORIZON / ARCHITECTURAL STUDY" — Midnight indigo, terracotta & gold foil bridge geometry
    const sky = ctx.createLinearGradient(0, iy, 0, iy + ih);
    sky.addColorStop(0, '#0a1222');
    sky.addColorStop(0.45, '#16243d');
    sky.addColorStop(0.7, '#3b2b2c');
    sky.addColorStop(0.76, '#c48342');
    sky.addColorStop(0.81, '#101a2e');
    sky.addColorStop(1, '#070b14');
    ctx.fillStyle = sky;
    ctx.fillRect(ix, iy, iw, ih);

    // Warm golden moon/sun disc setting behind architectural pylon
    const sunGrad = ctx.createRadialGradient(256, 354, 8, 256, 354, 96);
    sunGrad.addColorStop(0, '#fff3cf');
    sunGrad.addColorStop(0.45, '#eab354');
    sunGrad.addColorStop(1, 'rgba(234, 179, 84, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(256, 354, 96, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5c774';
    ctx.beginPath();
    ctx.arc(256, 356, 52, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping cable-stayed architectural pylon & golden suspension stays (Lekki-Ikoyi motif)
    ctx.strokeStyle = 'rgba(245, 204, 126, 0.62)';
    ctx.lineWidth = 1.6;
    const pylonX = 256;
    const pylonTopY = 148;
    const deckY = 416;
    for (let i = 1; i <= 7; i++) {
      const spread = i * 28;
      const attachY = pylonTopY + i * 24;
      ctx.beginPath();
      ctx.moveTo(pylonX, attachY);
      ctx.lineTo(pylonX - spread, deckY);
      ctx.moveTo(pylonX, attachY);
      ctx.lineTo(pylonX + spread, deckY);
      ctx.stroke();
    }

    // Sculptural A-frame concrete/obsidian central tower
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pylonX - 38, deckY + 26);
    ctx.lineTo(pylonX, pylonTopY);
    ctx.lineTo(pylonX + 38, deckY + 26);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(238, 192, 108, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pylonX, pylonTopY + 4);
    ctx.lineTo(pylonX, deckY);
    ctx.stroke();

    // Horizon bridge deck line
    ctx.fillStyle = '#070b14';
    ctx.fillRect(ix, deckY, iw, 14);
    ctx.fillStyle = '#e8b974';
    ctx.fillRect(ix, deckY, iw, 2);

    // Shimmering molten-gold lagoon reflections below horizon
    for (let r = 0; r < 14; r++) {
      const ry = deckY + 22 + r * 8.5;
      const rw = Math.max(24, 150 - r * 8 + Math.sin(r * 1.9) * 18);
      ctx.fillStyle = `rgba(245, 195, 104, ${(0.52 - r * 0.03).toFixed(2)})`;
      ctx.fillRect(pylonX - rw / 2, ry, rw, 2.6);
    }

    // Crisp modernist architectural framing hairlines
    ctx.strokeStyle = 'rgba(245, 199, 116, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ix + 18, iy + 18, iw - 36, ih - 36);
  }
  ctx.restore();

  // Brushed-gold inner museum fillet trim around artwork window
  ctx.strokeStyle = '#c99b52';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ix, iy, iw, ih);

  // Subtle archival gallery plate title at bottom of linen mat
  ctx.fillStyle = '#5e5346';
  ctx.font = '600 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(variant === 0 ? 'DARKSUN  /  PLATE I' : 'LAGOS HORIZON  /  PLATE II', 256, 594);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMonitorTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 420;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 1024, 420);
  bg.addColorStop(0, '#0a0d16');
  bg.addColorStop(1, '#141827');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 420);

  ctx.fillStyle = '#171c2b';
  ctx.fillRect(0, 0, 1024, 34);
  ['#ef4444', '#f59e0b', '#10b981'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(22 + i * 18, 17, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px monospace';
  ctx.fillText('projects.py - DarkSun2003', 95, 22);

  const heroGrad = ctx.createLinearGradient(28, 54, 620, 260);
  heroGrad.addColorStop(0, '#1e1612');
  heroGrad.addColorStop(1, '#111625');
  ctx.fillStyle = heroGrad;
  ctx.fillRect(28, 54, 610, 220);
  ctx.strokeStyle = 'rgba(232, 185, 116, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 54, 610, 220);

  ctx.fillStyle = '#e8b974';
  ctx.font = '600 13px monospace';
  ctx.fillText('FEATURED / LIVE ON VERCEL', 52, 92);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 38px sans-serif';
  ctx.fillText('SUN-ENTERTAINMENT', 52, 145);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 16px sans-serif';
  ctx.fillText('Django 5.2, React + TS, 20+ Live TV HLS Proxy, 4-Tier Downloads', 52, 182);

  ctx.fillStyle = '#e8b974';
  ctx.fillRect(52, 208, 170, 36);
  ctx.fillStyle = '#090b10';
  ctx.font = '700 14px monospace';
  ctx.fillText('VIEW PROJECTS', 72, 231);

  ctx.fillStyle = '#0d111b';
  ctx.fillRect(660, 54, 336, 338);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.strokeRect(660, 54, 336, 338);

  const codeLines = [
    { c: '#e8b974', t: '# django_projects.py' },
    { c: '#7dd3fc', t: 'PROJECTS = [' },
    { c: '#f8fafc', t: '  "Sun-Entertainment",' },
    { c: '#f8fafc', t: '  "Hillz-Exquisites",' },
    { c: '#f8fafc', t: '  "Albion-Calculator",' },
    { c: '#f8fafc', t: '  "Jane-Web",' },
    { c: '#f8fafc', t: '  "Discord-Gatekeeper",' },
    { c: '#f8fafc', t: '  "Expense-Tracker",' },
    { c: '#f8fafc', t: '  "Restaurant-API",' },
    { c: '#f8fafc', t: '  "Job-Board-API",' },
    { c: '#7dd3fc', t: ']' },
    { c: '#6ee7b7', t: 'DEBUG = False' },
  ];
  ctx.font = '500 14px monospace';
  codeLines.forEach((line, i) => {
    ctx.fillStyle = line.c;
    ctx.fillText(line.t, 680, 92 + i * 24);
  });

  const cards = [
    { name: 'HILLZ AUTO', col: '#fdba74' },
    { name: 'ALBION-CALC', col: '#7dd3fc' },
    { name: 'JANE-WEB', col: '#c4b5fd' },
    { name: 'GATEKEEPER', col: '#6ee7b7' },
  ];
  cards.forEach((card, i) => {
    const x = 28 + i * 156;
    ctx.fillStyle = '#121724';
    ctx.fillRect(x, 294, 144, 98);
    ctx.fillStyle = card.col;
    ctx.fillRect(x, 294, 144, 4);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '700 13px monospace';
    ctx.fillText(card.name, x + 12, 332);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 11px sans-serif';
    ctx.fillText('Click to inspect →', x + 12, 364);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCertificateTexture(title, issuer) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 180;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, 256, 180);

  ctx.strokeStyle = '#1f232c';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 164);
  ctx.strokeStyle = '#c99b49';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 224, 148);

  ctx.fillStyle = '#9a732a';
  ctx.font = '700 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 128, 46);

  ctx.fillStyle = '#14171f';
  ctx.font = '700 15px sans-serif';
  ctx.fillText(title.slice(0, 22), 128, 78);

  ctx.fillStyle = '#475569';
  ctx.font = '500 11px monospace';
  ctx.fillText('OGUNNOWO OLUDARE', 128, 106);
  ctx.fillText(issuer.slice(0, 24), 128, 126);

  ctx.fillStyle = '#d4a348';
  ctx.beginPath();
  ctx.arc(204, 134, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8b651f';
  ctx.lineWidth = 2;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNightSkyEclipseTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#050711');
  sky.addColorStop(0.65, '#0b1024');
  sky.addColorStop(1, '#121830');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 95; i++) {
    ctx.fillStyle = `rgba(226, 232, 240, ${0.2 + Math.random() * 0.65})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 320, 1.5, 1.5);
  }

  const ex = 265;
  const ey = 155;
  const corona = ctx.createRadialGradient(ex, ey, 36, ex, ey, 115);
  corona.addColorStop(0, 'rgba(255, 224, 165, 0.92)');
  corona.addColorStop(0.25, 'rgba(232, 170, 92, 0.34)');
  corona.addColorStop(0.6, 'rgba(99, 102, 241, 0.12)');
  corona.addColorStop(1, 'rgba(5, 7, 17, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(ex, ey, 115, 0, Math.PI * 2);
  ctx.fill();

  const glint = ctx.createRadialGradient(ex - 30, ey - 24, 1, ex - 30, ey - 24, 24);
  glint.addColorStop(0, '#ffffff');
  glint.addColorStop(0.4, 'rgba(255, 226, 170, 0.7)');
  glint.addColorStop(1, 'rgba(255, 226, 170, 0)');
  ctx.fillStyle = glint;
  ctx.beginPath();
  ctx.arc(ex - 30, ey - 24, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#05060b';
  ctx.beginPath();
  ctx.arc(ex, ey, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#060812';
  const buildings = [
    [0, 340, 52, 172], [48, 370, 44, 142], [90, 320, 62, 192],
    [150, 355, 48, 157], [196, 305, 58, 207], [252, 348, 66, 164],
    [314, 326, 54, 186], [364, 362, 58, 150], [420, 315, 92, 197],
  ];
  buildings.forEach(([x, y, w, h]) => {
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(232, 194, 128, 0.35)';
    for (let wy = y + 14; wy < 490; wy += 18) {
      for (let wx = x + 8; wx < x + w - 10; wx += 14) {
        if (Math.random() > 0.68) ctx.fillRect(wx, wy, 5, 7);
      }
    }
    ctx.fillStyle = '#060812';
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTechWallTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 340;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 512, 340);
  bg.addColorStop(0, '#0d1018');
  bg.addColorStop(1, '#161b26');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 340);

  ctx.strokeStyle = 'rgba(217, 174, 98, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 492, 320);

  ctx.fillStyle = '#e8b974';
  ctx.font = '700 15px monospace';
  ctx.fillText('SKILLS MATRIX // LANGUAGES & FRAMEWORKS', 26, 40);

  const bars = [
    { label: 'PYTHON / DJANGO 5 / DRF', pct: 0.95, col: '#e8b974' },
    { label: 'JAVASCRIPT / TYPESCRIPT', pct: 0.88, col: '#7dd3fc' },
    { label: 'REACT / TAILWIND / THREE.JS', pct: 0.86, col: '#c4b5fd' },
    { label: 'POSTGRESQL / REDIS / SQL', pct: 0.88, col: '#6ee7b7' },
    { label: 'DOCKER / NGINX / CLOUDFLARE', pct: 0.82, col: '#f9a8d4' },
  ];

  bars.forEach((b, i) => {
    const y = 76 + i * 48;
    ctx.fillStyle = '#ece6dc';
    ctx.font = '600 13px monospace';
    ctx.fillText(b.label, 26, y);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(26, y + 9, 460, 12);

    ctx.fillStyle = b.col;
    ctx.fillRect(26, y + 9, 460 * b.pct, 12);
  });

  ctx.fillStyle = '#a8b0be';
  ctx.font = '600 12px monospace';
  ctx.fillText('34 SKILLS / CLICK TO INSPECT', 26, 314);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPhoneContactTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 480;
  const ctx = c.getContext('2d');

  // Deep midnight OLED wallpaper gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 480);
  bg.addColorStop(0, '#0c1628');
  bg.addColorStop(0.55, '#13233d');
  bg.addColorStop(1, '#080e1a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 480);

  // Dynamic Island top pill
  ctx.fillStyle = '#04060a';
  ctx.beginPath();
  ctx.roundRect(84, 16, 88, 22, 11);
  ctx.fill();

  // Status bar time & battery
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 14px sans-serif';
  ctx.fillText('22:45', 22, 32);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.strokeRect(204, 21, 28, 12);
  ctx.fillStyle = '#6ee7b7';
  ctx.fillRect(206, 23, 22, 8);

  // Large clean lock-screen clock / envelope emblem
  const cx = 128;
  const cy = 148;
  ctx.fillStyle = 'rgba(232, 185, 116, 0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 185, 116, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Crisp envelope icon inside circle
  ctx.strokeStyle = '#f5d499';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.strokeRect(cx - 28, cy - 18, 56, 36);
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 18);
  ctx.lineTo(cx, cy + 4);
  ctx.lineTo(cx + 28, cy - 18);
  ctx.stroke();

  // Notification card
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.roundRect(20, 236, 216, 132, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 185, 116, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#e8b974';
  ctx.font = '700 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DIRECT INBOX', 128, 268);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px sans-serif';
  ctx.fillText('Get In Touch', 128, 300);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px sans-serif';
  ctx.fillText('Email / LinkedIn / DM', 128, 326);

  // Action pill button
  ctx.fillStyle = '#e8b974';
  ctx.beginPath();
  ctx.roundRect(44, 392, 168, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#090c14';
  ctx.font = '700 15px sans-serif';
  ctx.fillText('TAP TO MESSAGE', 128, 419);

  // Bottom home bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.roundRect(82, 460, 92, 5, 3);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
