import * as THREE from 'three';
import { CERTIFICATES } from '../data/portfolioData.js?v=38';
import {
  createPlasterMaps,
  createOakFloorMaps,
  createTravertineTexture,
  createFabricTexture,
  createRugTexture,
  createArtPrintTexture,
  createMonitorTexture,
  createCertificateTexture,
  createTechWallTexture,
  createPhoneContactTexture,
} from './textures.js?v=41';
import { createStudioCharacter, createTvRemoteMesh, createContactPhoneMesh } from './character.js?v=33';
import { createGuideDog } from './guideDog.js?v=37';

function tagStation(obj, station) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.station = station;
    }
  });
}

function createRoundedBox(w, h, d, r = 0.05) {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -hh - r);
  shape.lineTo(hw, -hh - r);
  shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  shape.lineTo(hw + r, hh);
  shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  shape.lineTo(-hw, hh + r);
  shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  shape.lineTo(-hw - r, -hh);
  shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - r * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
  });
  geo.center();
  return geo;
}

/**
 * Cohesive Warm Japandi Modern Studio Loft (7.8m x 5.2m):
 * - Logical real-world living room: Oatmeal bouclé sofa faces STRAIGHT AT the 65" OLED TV (-Z),
 *   with a travertine coffee table centered cleanly between them, walnut contact end-table beside
 *   the sofa armrest, and tall Dark Sun Eclipse night window + gallery art on the left wall.
 * - Executive Studio Zone on the right: vertical walnut slats, travertine-slab desk, cognac
 *   leather swivel chair, overhead Skills Matrix display, and tucked home-lab server tower.
 * - Built-in oak & smoked-glass Trophy Alcove seamlessly divides Living & Studio zones.
 */
export function buildNightApartment(scene, tvTexture, windowTexture) {
  const interactives = [];
  const animatedLeds = [];
  const stationHighlights = {};

  const plasterMaps = createPlasterMaps();
  const oakMaps = createOakFloorMaps(4.2, 3.0);
  const woodMaps = createOakFloorMaps(1.8, 1);
  const travertineTex = createTravertineTexture();
  const oatmealTex = createFabricTexture('#cfc5b5', 5);
  const cognacTex = createFabricTexture('#8c5332', 4);
  const rugTex = createRugTexture();

  const plasterMat = new THREE.MeshStandardMaterial({
    map: plasterMaps.map,
    bumpMap: plasterMaps.bumpMap,
    bumpScale: 0.018,
    roughness: 0.88,
    metalness: 0.03,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: oakMaps.map,
    bumpMap: oakMaps.bumpMap,
    bumpScale: 0.014,
    roughness: 0.46,
    metalness: 0.06,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: woodMaps.map,
    bumpMap: woodMaps.bumpMap,
    bumpScale: 0.01,
    color: 0x9c7250,
    roughness: 0.38,
    metalness: 0.06,
  });
  const travertineMat = new THREE.MeshStandardMaterial({
    map: travertineTex,
    roughness: 0.62,
    metalness: 0.03,
  });
  const oatmealMat = new THREE.MeshStandardMaterial({
    map: oatmealTex,
    roughness: 0.94,
    metalness: 0.02,
  });
  const cognacMat = new THREE.MeshStandardMaterial({
    map: cognacTex,
    roughness: 0.68,
    metalness: 0.05,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c21,
    roughness: 0.32,
    metalness: 0.82,
  });
  const brushedBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd9ad62,
    roughness: 0.24,
    metalness: 0.92,
  });
  const platinumMat = new THREE.MeshStandardMaterial({
    color: 0xe6edf6,
    roughness: 0.16,
    metalness: 0.94,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe9f6,
    transparent: true,
    opacity: 0.15,
    roughness: 0.05,
    metalness: 0.1,
    reflectivity: 0.95,
  });

  // =========================================================
  // 1. ARCHITECTURAL SHELL (7.8m wide x 5.2m deep — zero wasted empty floor)
  // =========================================================
  const room = new THREE.Group();
  scene.add(room);

  // Smoked oak wide-plank floor (z from -2.9 to +2.3)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.2, 5.2), floorMat);
  floor.position.set(0, -0.1, -0.3);
  floor.receiveShadow = true;
  room.add(floor);

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(7.98, 0.24, 5.38),
    new THREE.MeshStandardMaterial({ color: 0x161514, roughness: 0.9 })
  );
  plinth.position.set(0, -0.25, -0.3);
  room.add(plinth);

  // Back Wall (z = -3.02)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.65, 0.26), plasterMat);
  backWall.position.set(0, 1.825, -3.02);
  backWall.receiveShadow = true;
  room.add(backWall);

  // Architectural Ceiling Soffit Reveal along Back & Left Walls
  const soffitBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.15, 0.44), plasterMat);
  soffitBack.position.set(0, 3.58, -2.78);
  room.add(soffitBack);

  const soffitLeft = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 5.2), plasterMat);
  soffitLeft.position.set(-3.78, 3.58, -0.3);
  room.add(soffitLeft);

  const coveBar = new THREE.Mesh(
    new THREE.BoxGeometry(7.3, 0.03, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xffd7a0 })
  );
  coveBar.position.set(0, 3.49, -2.86);
  room.add(coveBar);

  [-1.95, 0.35, 2.52].forEach((lx) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 16), darkMetalMat);
    bezel.position.set(lx, 3.5, -2.68);
    room.add(bezel);
    const bulb = new THREE.Mesh(
      new THREE.CircleGeometry(0.052, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe4bd })
    );
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(lx, 3.485, -2.68);
    room.add(bulb);
  });

  // Left Wall (x = -4.02, z = -2.9 to +2.3) with Tall Night Window beside Living Lounge + Art beside Sofa
  const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 5.2), plasterMat);
  leftLower.position.set(-4.02, 0.31, -0.3);
  leftLower.receiveShadow = true;
  room.add(leftLower);

  const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 5.2), plasterMat);
  leftUpper.position.set(-4.02, 3.41, -0.3);
  room.add(leftUpper);

  const leftBackPillar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.6, 0.72), plasterMat);
  leftBackPillar.position.set(-4.02, 1.9, -2.54);
  leftBackPillar.receiveShadow = true;
  room.add(leftBackPillar);

  const leftFrontPillar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.6, 2.15), plasterMat);
  leftFrontPillar.position.set(-4.02, 1.9, 1.22);
  leftFrontPillar.receiveShadow = true;
  room.add(leftFrontPillar);

  // Travertine window sill & black steel window mullions (z = -2.18 to +0.15)
  const sill = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 2.38), travertineMat);
  sill.position.set(-3.92, 0.63, -1.02);
  sill.receiveShadow = true;
  room.add(sill);

  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.58, 0.05), darkMetalMat);
  mullionV.position.set(-3.96, 1.92, -1.02);
  room.add(mullionV);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 2.3), darkMetalMat);
  mullionH.position.set(-3.96, 2.4, -1.02);
  room.add(mullionH);

  const sheerMat = new THREE.MeshStandardMaterial({
    color: 0xded6ca,
    roughness: 0.96,
    transparent: true,
    opacity: 0.52,
  });
  [-2.12, 0.08].forEach((dz) => {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.95, 10), sheerMat);
    drape.position.set(-3.82, 1.98, dz);
    drape.scale.set(0.55, 1, 1.3);
    room.add(drape);
  });

  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.6),
    new THREE.MeshBasicMaterial({ map: windowTexture })
  );
  skyPlane.position.set(-4.2, 1.92, -1.02);
  skyPlane.rotation.y = Math.PI / 2;
  room.add(skyPlane);

  // Bespoke Gallery-Framed Art Duo (Shadowbox Walnut + Brushed Brass Trim + Overhead Brass Picture Lights!)
  [0.72, 1.56].forEach((az, idx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.92, 0.72), walnutMat);
    frame.position.set(-3.865, 2.04, az);
    frame.castShadow = true;
    room.add(frame);

    const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.85, 0.65), brushedBrassMat);
    brassTrim.position.set(-3.862, 2.04, az);
    room.add(brassTrim);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.82),
      new THREE.MeshStandardMaterial({
        map: createArtPrintTexture(idx),
        roughness: 0.42,
        metalness: 0.04,
      })
    );
    art.rotation.y = Math.PI / 2;
    art.position.set(-3.83, 2.04, az);
    room.add(art);

    // Sleek brass gallery picture light mounted neatly above each artwork
    const picArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), brushedBrassMat);
    picArm.rotation.z = Math.PI / 2;
    picArm.position.set(-3.81, 2.57, az);
    room.add(picArm);

    const picHood = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 12), brushedBrassMat);
    picHood.rotation.x = Math.PI / 2;
    picHood.position.set(-3.73, 2.57, az);
    room.add(picHood);

    const picBulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.008, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xffe4b8 })
    );
    picBulb.position.set(-3.73, 2.55, az);
    room.add(picBulb);
  });

  // Floor lamp moved cleanly into the front-left corner (z = 2.02) so its pole never crosses the art frames!

  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(7.78, 0.1, 0.03), darkMetalMat);
  baseBack.position.set(0, 0.05, -2.88);
  room.add(baseBack);
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 5.18), darkMetalMat);
  baseLeft.position.set(-3.88, 0.05, -0.3);
  room.add(baseLeft);

  // Warm Cream-Stone Wool Area Rug grounding the Living Lounge (aligned squarely with TV & Sofa!)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 0.024, 3.65),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.96 })
  );
  rug.position.set(-1.95, 0.012, -0.15);
  rug.receiveShadow = true;
  room.add(rug);

  // =========================================================
  // 2. STATION 01: FEATURE TRAVERTINE MEDIA WALL + 65" OLED TV (Back-Left)
  // =========================================================
  const tvGroup = new THREE.Group();
  tvGroup.position.set(-1.95, 0, -2.76);
  scene.add(tvGroup);

  const tvStonePanel = new THREE.Mesh(new THREE.BoxGeometry(2.72, 2.85, 0.06), travertineMat);
  tvStonePanel.position.set(0, 1.85, -0.11);
  tvStonePanel.receiveShadow = true;
  tvGroup.add(tvStonePanel);

  const credenza = new THREE.Mesh(createRoundedBox(2.48, 0.38, 0.44, 0.02), walnutMat);
  credenza.position.set(0, 0.42, 0.12);
  credenza.castShadow = true;
  credenza.receiveShadow = true;
  tvGroup.add(credenza);

  for (let i = 0; i < 24; i++) {
    const flute = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.31, 0.018), walnutMat);
    flute.position.set(-1.14 + i * 0.099, 0.42, 0.345);
    tvGroup.add(flute);
  }

  const soundbar = new THREE.Mesh(createRoundedBox(1.32, 0.075, 0.12, 0.02), darkMetalMat);
  soundbar.position.set(0, 0.65, 0.16);
  soundbar.castShadow = true;
  tvGroup.add(soundbar);

  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.058, 0.2, 16), darkMetalMat);
  vase.position.set(0.92, 0.71, 0.14);
  tvGroup.add(vase);

  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.24, 0.055), darkMetalMat);
  tvFrame.position.set(0, 1.78, -0.04);
  tvFrame.castShadow = true;
  tvGroup.add(tvFrame);

  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.08, 1.16),
    new THREE.MeshStandardMaterial({
      map: tvTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tvTexture,
      emissiveIntensity: 0.8,
      roughness: 0.16,
      metalness: 0.1,
    })
  );
  tvScreen.position.set(0, 1.78, -0.01);
  tvGroup.add(tvScreen);

  const tvGlow = new THREE.PointLight(0x9bc8ff, 1.8, 5.2, 1.7);
  tvGlow.position.set(0, 1.78, 0.62);
  tvGroup.add(tvGlow);

  tagStation(tvGroup, 'tv');
  interactives.push(tvGroup);
  stationHighlights.tv = tvFrame;

  // =========================================================
  // 3. REAL-WORLD LOGICAL LIVING LOUNGE: OATMEAL BOUCLÉ SOFA FACING STRAIGHT AT THE TV (-Z)!
  // =========================================================
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-1.95, 0, 1.08); // Centered directly opposite the TV at x = -1.95!
  // Local -Z is front of sofa -> faces straight at the TV (-Z)!
  scene.add(sofaGroup);

  const sofaPlinth = new THREE.Mesh(createRoundedBox(2.28, 0.11, 0.9, 0.03), walnutMat);
  sofaPlinth.position.set(0, 0.21, 0);
  sofaPlinth.castShadow = true;
  sofaPlinth.receiveShadow = true;
  sofaGroup.add(sofaPlinth);

  [[-1.0, -0.34], [1.0, -0.34], [-1.0, 0.34], [1.0, 0.34]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.16, 10), darkMetalMat);
    leg.position.set(lx, 0.08, lz);
    sofaGroup.add(leg);
  });

  // 3 Plush Oatmeal Seat Cushions (top at y = 0.45m)
  [-0.68, 0, 0.68].forEach((cx) => {
    const seat = new THREE.Mesh(createRoundedBox(0.66, 0.2, 0.82, 0.06), oatmealMat);
    seat.position.set(cx, 0.35, -0.02);
    seat.castShadow = true;
    seat.receiveShadow = true;
    sofaGroup.add(seat);
  });

  // Sleek Low-Profile Backrest (height 0.72m so avatar shoulders & head clearly frame above it!)
  const sofaBack = new THREE.Mesh(createRoundedBox(2.28, 0.48, 0.17, 0.06), oatmealMat);
  sofaBack.position.set(0, 0.5, 0.36);
  sofaBack.castShadow = true;
  sofaGroup.add(sofaBack);

  [-0.68, 0, 0.68].forEach((cx) => {
    const backCush = new THREE.Mesh(createRoundedBox(0.64, 0.36, 0.15, 0.06), oatmealMat);
    backCush.position.set(cx, 0.58, 0.24);
    backCush.rotation.x = -0.15;
    backCush.castShadow = true;
    sofaGroup.add(backCush);
  });

  [-1.06, 1.06].forEach((ax) => {
    const arm = new THREE.Mesh(createRoundedBox(0.2, 0.44, 0.88, 0.06), oatmealMat);
    arm.position.set(ax, 0.46, 0);
    arm.castShadow = true;
    sofaGroup.add(arm);
  });

  // Cognac Leather Accent Pillow + Dark Accent Pillow
  const p1 = new THREE.Mesh(createRoundedBox(0.35, 0.32, 0.13, 0.055), cognacMat);
  p1.position.set(-0.78, 0.56, 0.06);
  p1.rotation.set(-0.18, 0.42, 0.1);
  p1.castShadow = true;
  sofaGroup.add(p1);

  const p2 = new THREE.Mesh(createRoundedBox(0.3, 0.28, 0.12, 0.05), darkMetalMat);
  p2.position.set(0.78, 0.54, 0.06);
  p2.rotation.set(-0.18, -0.38, -0.08);
  sofaGroup.add(p2);

  // Physical 3D Matte-Black TV Remote resting visibly on the sofa's right armrest!
  // Avatar physically reaches over to pick this up when watching TV & sets it back down when done!
  const armrestRemote = createTvRemoteMesh();
  armrestRemote.group.position.set(1.06, 0.692, -0.14);
  armrestRemote.group.rotation.set(0, -0.22, 0);
  sofaGroup.add(armrestRemote.group);

  // Round Travertine & Walnut Coffee Table centered cleanly between Sofa & TV
  // Positioned at z = -0.92 so there is a wide 1.0m clear stand-up corridor between sofa front (z = +0.63) and table edge (z = -0.40)!
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-1.95, 0, -0.92);
  scene.add(coffeeTable);

  const ctTop = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 32), travertineMat);
  ctTop.position.set(0, 0.38, 0);
  ctTop.castShadow = true;
  ctTop.receiveShadow = true;
  coffeeTable.add(ctTop);

  const ctBase = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.36, 20), walnutMat);
  ctBase.position.set(0, 0.18, 0);
  ctBase.castShadow = true;
  coffeeTable.add(ctBase);

  const artBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.032, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x1c1e26, roughness: 0.65 })
  );
  artBook.position.set(-0.14, 0.422, 0.04);
  artBook.rotation.y = 0.24;
  coffeeTable.add(artBook);

  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.08, 16), oatmealMat);
  mug.position.set(0.18, 0.445, -0.06);
  coffeeTable.add(mug);

  // =========================================================
  // 4. STATION 05: SOFA-SIDE WALNUT END TABLE & STUDIO INTERCOM (Right Beside Sofa Armrest!)
  // =========================================================
  const contactGroup = new THREE.Group();
  contactGroup.position.set(-0.32, 0, 1.08);
  scene.add(contactGroup);

  const endTable = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.32, 0.54, 28), walnutMat);
  endTable.position.set(0, 0.27, 0);
  endTable.castShadow = true;
  endTable.receiveShadow = true;
  contactGroup.add(endTable);

  const endTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.025, 28), travertineMat);
  endTop.position.set(0, 0.55, 0);
  contactGroup.add(endTop);

  // Sleek Floating Brushed-Brass MagSafe Phone Stand + Smartphone with Live Message UI
  const standGroup = new THREE.Group();
  standGroup.position.set(-0.04, 0.562, -0.02);
  standGroup.rotation.y = 0.85; // Faces straight toward both Overview & Contact close-up cameras
  contactGroup.add(standGroup);

  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.012, 24), brushedBrassMat);
  standBase.position.y = 0.006;
  standBase.castShadow = true;
  standGroup.add(standBase);

  const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.14, 12), brushedBrassMat);
  standStem.position.set(0, 0.072, -0.018);
  standStem.rotation.x = -0.24;
  standStem.castShadow = true;
  standGroup.add(standStem);

  const magPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.01, 20), darkMetalMat);
  magPuck.rotation.x = Math.PI / 2 - 0.24;
  magPuck.position.set(0, 0.145, -0.028);
  standGroup.add(magPuck);

  // MagSafe dock target slot + single real smartphone mesh (transferred smoothly into palm on pickup!)
  const phoneTex = createPhoneContactTexture();
  const phoneDockSlot = new THREE.Object3D();
  phoneDockSlot.position.set(0, 0.168, -0.004);
  phoneDockSlot.rotation.x = -0.24;
  standGroup.add(phoneDockSlot);

  const phoneHolder = createContactPhoneMesh(phoneTex);
  scene.add(phoneHolder);
  // Sync initial world transform onto the MagSafe stand immediately
  standGroup.updateMatrixWorld(true);
  phoneDockSlot.getWorldPosition(phoneHolder.position);
  phoneDockSlot.getWorldQuaternion(phoneHolder.quaternion);
  phoneHolder.traverse((c) => {
    if (c.isMesh) c.userData.station = 'contact';
  });
  interactives.push(phoneHolder);

  // Subtle breathing gold base ring under the MagSafe stand
  const contactPulse = new THREE.Mesh(
    new THREE.RingGeometry(0.072, 0.082, 28),
    new THREE.MeshBasicMaterial({ color: 0xe8b974, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  contactPulse.rotation.x = -Math.PI / 2;
  contactPulse.position.set(-0.04, 0.566, -0.02);
  contactGroup.add(contactPulse);

  // Styled Ceramic Espresso Mug on Walnut Coaster beside the phone stand
  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.008, 20), walnutMat);
  coaster.position.set(0.16, 0.566, 0.09);
  contactGroup.add(coaster);

  const mugMat = new THREE.MeshStandardMaterial({ color: 0x1c2b40, roughness: 0.42, metalness: 0.08 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.088, 20), mugMat);
  mugBody.position.set(0.16, 0.614, 0.09);
  mugBody.castShadow = true;
  contactGroup.add(mugBody);

  const mugCoffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.039, 18),
    new THREE.MeshStandardMaterial({ color: 0x2c1910, roughness: 0.2 })
  );
  mugCoffee.rotation.x = -Math.PI / 2;
  mugCoffee.position.set(0.16, 0.654, 0.09);
  contactGroup.add(mugCoffee);

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 16, Math.PI), mugMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.rotation.y = 0.6;
  mugHandle.position.set(0.196, 0.615, 0.068);
  contactGroup.add(mugHandle);

  // Minimalist Brass Card Holder with two cream cards
  const cardStand = new THREE.Mesh(createRoundedBox(0.085, 0.014, 0.032, 0.004), brushedBrassMat);
  cardStand.position.set(-0.15, 0.57, 0.14);
  cardStand.rotation.y = 0.35;
  contactGroup.add(cardStand);

  const bizCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.076, 0.046, 0.003),
    new THREE.MeshStandardMaterial({ color: 0xf2eadc, roughness: 0.7 })
  );
  bizCard.position.set(-0.15, 0.596, 0.138);
  bizCard.rotation.set(-0.22, 0.35, 0);
  contactGroup.add(bizCard);

  tagStation(contactGroup, 'contact');
  interactives.push(contactGroup);
  stationHighlights.contact = phoneHolder;

  // =========================================================
  // 5. STATION 03: BUILT-IN OAK & SMOKED-GLASS TROPHY ALCOVE (Back-Center Divider)
  // =========================================================
  const cabinetGroup = new THREE.Group();
  cabinetGroup.position.set(0.35, 0, -2.68);
  scene.add(cabinetGroup);

  const cabBack = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.75, 0.05), walnutMat);
  cabBack.position.set(0, 1.38, -0.2);
  cabBack.receiveShadow = true;
  cabinetGroup.add(cabBack);

  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.48), walnutMat);
  cabTop.position.set(0, 2.76, 0);
  cabTop.castShadow = true;
  cabinetGroup.add(cabTop);

  const cabBottom = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 0.48), walnutMat);
  cabBottom.position.set(0, 0.21, 0);
  cabBottom.castShadow = true;
  cabinetGroup.add(cabBottom);

  [-0.75, 0.75].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.76, 0.48), walnutMat);
    side.position.set(sx, 1.38, 0);
    side.castShadow = true;
    cabinetGroup.add(side);
  });

  [-0.71, 0.71].forEach((sx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.014, 2.28, 0.014), brushedBrassMat);
    trim.position.set(sx, 1.56, 0.22);
    cabinetGroup.add(trim);
  });

  [0.98, 1.6, 2.2].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.022, 0.38), glassMat);
    shelf.position.set(0, sy, -0.02);
    cabinetGroup.add(shelf);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.012, 0.02),
      new THREE.MeshBasicMaterial({ color: 0xffe4b2 })
    );
    led.position.set(0, sy + 0.56, -0.14);
    cabinetGroup.add(led);
  });

  const cabLight = new THREE.PointLight(0xffcf88, 3.6, 4.2, 1.6);
  cabLight.position.set(0, 2.15, 0.32);
  cabinetGroup.add(cabLight);

  const buildTrophy = (mat, xPos, scale = 1) => {
    const g = new THREE.Group();
    g.position.set(xPos, 2.22, -0.02);
    g.scale.setScalar(scale);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.14), darkMetalMat);
    base.position.y = 0.032;
    g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.11, 12), mat);
    stem.position.y = 0.11;
    g.add(stem);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.042, 0.16, 16), mat);
    cup.position.y = 0.23;
    g.add(cup);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.011, 8, 18), mat);
    ring.position.y = 0.23;
    g.add(ring);
    cabinetGroup.add(g);
  };
  buildTrophy(brushedBrassMat, -0.42, 0.98);
  buildTrophy(platinumMat, 0, 1.12);
  buildTrophy(brushedBrassMat, 0.42, 0.95);

  CERTIFICATES.slice(0, 3).forEach((cert, i) => {
    const frameGroup = new THREE.Group();
    frameGroup.position.set(-0.45 + i * 0.45, 1.82, -0.04);
    frameGroup.rotation.x = -0.14;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.028), darkMetalMat);
    frameGroup.add(frame);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.24),
      new THREE.MeshStandardMaterial({
        map: createCertificateTexture(cert.title, cert.issuer),
        roughness: 0.4,
      })
    );
    face.position.z = 0.016;
    frameGroup.add(face);
    cabinetGroup.add(frameGroup);
  });

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.036), darkMetalMat);
  plaque.position.set(-0.24, 1.18, -0.04);
  plaque.rotation.x = -0.16;
  cabinetGroup.add(plaque);
  const plaqueGold = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.19, 0.014), brushedBrassMat);
  plaqueGold.position.set(-0.24, 1.18, -0.018);
  plaqueGold.rotation.x = -0.16;
  cabinetGroup.add(plaqueGold);

  const awardCube = new THREE.Mesh(new THREE.OctahedronGeometry(0.125, 0), platinumMat);
  awardCube.position.set(0.34, 1.18, 0.02);
  cabinetGroup.add(awardCube);

  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.28), glassMat);
  doorGlass.position.set(0, 1.56, 0.22);
  cabinetGroup.add(doorGlass);
  [-0.035, 0.035].forEach((hx) => {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.26, 8), brushedBrassMat);
    handle.position.set(hx, 1.44, 0.24);
    cabinetGroup.add(handle);
  });

  tagStation(cabinetGroup, 'cabinet');
  interactives.push(cabinetGroup);
  stationHighlights.cabinet = cabTop;

  // =========================================================
  // 6. STATION 02 & 04: EXECUTIVE STUDIO ZONE (Back-Right Timber Slat Wall)
  // =========================================================
  const slatBacking = new THREE.Mesh(
    new THREE.BoxGeometry(2.75, 3.45, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.95 })
  );
  slatBacking.position.set(2.5, 1.76, -2.87);
  room.add(slatBacking);
  for (let i = 0; i < 14; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.45, 0.05), walnutMat);
    slat.position.set(1.25 + i * 0.195, 1.76, -2.84);
    slat.castShadow = true;
    slat.receiveShadow = true;
    room.add(slat);
  }

  // Station 04: Overhead Skills Matrix Display + Compact Home-Lab Tower
  const rackGroup = new THREE.Group();
  rackGroup.position.set(2.52, 0, -2.76);
  scene.add(rackGroup);

  const techFrame = new THREE.Mesh(createRoundedBox(1.56, 1.02, 0.045, 0.015), darkMetalMat);
  techFrame.position.set(0, 2.52, -0.02);
  techFrame.castShadow = true;
  rackGroup.add(techFrame);

  const techTex = createTechWallTexture();
  const techScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 0.94),
    new THREE.MeshStandardMaterial({
      map: techTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: techTex,
      emissiveIntensity: 0.72,
      roughness: 0.18,
    })
  );
  techScreen.position.set(0, 2.52, 0.008);
  rackGroup.add(techScreen);

  const tower = new THREE.Mesh(createRoundedBox(0.56, 0.92, 0.52, 0.02), darkMetalMat);
  tower.position.set(1.12, 0.46, 0.92);
  tower.castShadow = true;
  tower.receiveShadow = true;
  rackGroup.add(tower);

  const ledColors = [0x34d399, 0x38bdf8, 0xe8b974, 0xc084fc];
  for (let i = 0; i < 4; i++) {
    const y = 0.22 + i * 0.18;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.11, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x242834, roughness: 0.38, metalness: 0.72 })
    );
    blade.position.set(1.12, y, 1.18);
    rackGroup.add(blade);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.022, 0.018),
      new THREE.MeshBasicMaterial({ color: ledColors[i] })
    );
    led.position.set(0.95, y, 1.2);
    rackGroup.add(led);
    animatedLeds.push({ mesh: led, phase: i * 1.15 });
  }

  tagStation(rackGroup, 'rack');
  interactives.push(rackGroup);
  stationHighlights.rack = techFrame;

  // Station 02: Executive Walnut & Travertine Workstation + Cognac Leather Swivel Chair
  const deskGroup = new THREE.Group();
  deskGroup.position.set(2.45, 0, -2.02);
  scene.add(deskGroup);

  const desktop = new THREE.Mesh(createRoundedBox(2.08, 0.07, 0.88, 0.02), walnutMat);
  desktop.position.set(0, 0.77, 0);
  desktop.castShadow = true;
  desktop.receiveShadow = true;
  deskGroup.add(desktop);

  [-0.86, 0.86].forEach((lx) => {
    const slabLeg = new THREE.Mesh(createRoundedBox(0.12, 0.75, 0.76, 0.02), travertineMat);
    slabLeg.position.set(lx, 0.375, 0);
    slabLeg.castShadow = true;
    slabLeg.receiveShadow = true;
    deskGroup.add(slabLeg);
  });

  const deskMat = new THREE.Mesh(
    createRoundedBox(1.12, 0.008, 0.44, 0.004),
    new THREE.MeshStandardMaterial({ color: 0x171920, roughness: 0.94 })
  );
  deskMat.position.set(0, 0.81, 0.08);
  deskGroup.add(deskMat);

  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.07), darkMetalMat);
  monStand.position.set(0, 0.97, -0.24);
  deskGroup.add(monStand);
  const monBase = new THREE.Mesh(createRoundedBox(0.38, 0.022, 0.2, 0.008), darkMetalMat);
  monBase.position.set(0, 0.818, -0.2);
  deskGroup.add(monBase);

  const monBezel = new THREE.Mesh(createRoundedBox(1.3, 0.55, 0.048, 0.012), darkMetalMat);
  monBezel.position.set(0, 1.23, -0.2);
  monBezel.castShadow = true;
  deskGroup.add(monBezel);

  const monTex = createMonitorTexture();
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 0.5),
    new THREE.MeshStandardMaterial({
      map: monTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: monTex,
      emissiveIntensity: 0.76,
      roughness: 0.18,
    })
  );
  monScreen.position.set(0, 1.23, -0.172);
  deskGroup.add(monScreen);

  [-0.82, 0.82].forEach((sx, idx) => {
    const spk = new THREE.Mesh(createRoundedBox(0.18, 0.27, 0.2, 0.02), darkMetalMat);
    spk.position.set(sx, 0.94, -0.2);
    spk.rotation.y = idx === 0 ? 0.24 : -0.24;
    spk.castShadow = true;
    deskGroup.add(spk);
    const cone = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.048, 18), brushedBrassMat);
    cone.position.set(sx + (idx === 0 ? 0.022 : -0.022), 0.91, -0.095);
    cone.rotation.y = idx === 0 ? 0.24 : -0.24;
    deskGroup.add(cone);
  });

  const kb = new THREE.Mesh(createRoundedBox(0.44, 0.026, 0.16, 0.007), darkMetalMat);
  kb.position.set(-0.04, 0.826, 0.12);
  deskGroup.add(kb);
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.042, 6, 10), darkMetalMat);
  mouse.rotation.x = Math.PI / 2;
  mouse.position.set(0.32, 0.828, 0.12);
  deskGroup.add(mouse);

  const bronzeOrb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 22, 22), brushedBrassMat);
  bronzeOrb.position.set(0.76, 0.875, 0.16);
  bronzeOrb.castShadow = true;
  deskGroup.add(bronzeOrb);

  // Mid-Century Articulated Obsidian & Brushed-Brass Architectural Desk Task Lamp
  const deskLampGroup = new THREE.Group();
  deskLampGroup.position.set(-0.76, 0.805, 0.14);
  deskLampGroup.rotation.y = 0.58; // Angled smoothly toward keyboard & work mat
  deskGroup.add(deskLampGroup);

  const lampMatteMat = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.34, metalness: 0.55 });
  const lampInnerGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf0be66,
    emissive: 0xd98a2b,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.78,
    side: THREE.DoubleSide,
  });

  const dlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.026, 24), lampMatteMat);
  dlBase.position.y = 0.013;
  dlBase.castShadow = true;
  deskLampGroup.add(dlBase);

  const dlCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.024, 16), brushedBrassMat);
  dlCollar.position.set(-0.018, 0.036, 0);
  deskLampGroup.add(dlCollar);

  // Brass toggle switch on lamp base
  const dlSwitch = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.016, 8), brushedBrassMat);
  dlSwitch.position.set(0.042, 0.032, 0.012);
  dlSwitch.rotation.z = -0.3;
  deskLampGroup.add(dlSwitch);

  // Lower articulated arm + machined brass elbow joint + upper boom arm
  const dlLowerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0085, 0.27, 10), brushedBrassMat);
  dlLowerArm.position.set(-0.068, 0.162, 0);
  dlLowerArm.rotation.z = 0.36;
  dlLowerArm.castShadow = true;
  deskLampGroup.add(dlLowerArm);

  const dlElbow = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.024, 14), brushedBrassMat);
  dlElbow.rotation.x = Math.PI / 2;
  dlElbow.position.set(-0.116, 0.288, 0);
  deskLampGroup.add(dlElbow);

  const dlUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0075, 0.24, 10), brushedBrassMat);
  dlUpperArm.position.set(-0.012, 0.352, 0);
  dlUpperArm.rotation.z = -1.04;
  dlUpperArm.castShadow = true;
  deskLampGroup.add(dlUpperArm);

  // Sculpted asymmetric cone/bell shade (matte obsidian exterior + warm gold reflector interior + glowing bulb)
  const dlShadePivot = new THREE.Group();
  dlShadePivot.position.set(0.095, 0.405, 0);
  dlShadePivot.rotation.z = -0.32;
  deskLampGroup.add(dlShadePivot);

  const dlFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.032, 16), brushedBrassMat);
  dlFinial.position.y = 0.056;
  dlShadePivot.add(dlFinial);

  const dlShadeOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.112, 0.125, 24, 1, true),
    lampMatteMat
  );
  dlShadeOuter.position.y = -0.012;
  dlShadeOuter.castShadow = true;
  dlShadePivot.add(dlShadeOuter);

  const dlShadeInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.107, 0.12, 24, 1, true),
    lampInnerGoldMat
  );
  dlShadeInner.position.y = -0.014;
  dlShadePivot.add(dlShadeInner);

  const dlTrimRing = new THREE.Mesh(new THREE.TorusGeometry(0.111, 0.004, 10, 28), brushedBrassMat);
  dlTrimRing.rotation.x = Math.PI / 2;
  dlTrimRing.position.y = -0.074;
  dlShadePivot.add(dlTrimRing);

  const dlBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe8bf })
  );
  dlBulb.position.y = -0.035;
  dlShadePivot.add(dlBulb);

  const deskLight = new THREE.PointLight(0xffc278, 3.8, 5.2, 1.6);
  deskLight.position.set(-0.52, 1.15, 0.15);
  deskLight.castShadow = true;
  deskLight.shadow.mapSize.set(512, 512);
  deskLight.shadow.bias = -0.002;
  deskGroup.add(deskLight);

  // Cognac Leather & Matte-Black Swivel Chair (slides & swivels smoothly on enter/exit!)
  const deskChair = new THREE.Group();
  deskChair.position.set(0, 0, 0.74);
  deskGroup.add(deskChair);

  const chSeat = new THREE.Mesh(createRoundedBox(0.5, 0.08, 0.48, 0.03), cognacMat);
  chSeat.position.set(0, 0.46, 0);
  chSeat.castShadow = true;
  deskChair.add(chSeat);

  const chBack = new THREE.Mesh(createRoundedBox(0.46, 0.54, 0.065, 0.025), cognacMat);
  chBack.position.set(0, 0.79, 0.22);
  chBack.rotation.x = 0.08;
  chBack.castShadow = true;
  deskChair.add(chBack);

  [-0.26, 0.26].forEach((ax) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.2, 0.035), darkMetalMat);
    post.position.set(ax, 0.55, 0.02);
    deskChair.add(post);
    const pad = new THREE.Mesh(createRoundedBox(0.055, 0.028, 0.24, 0.01), darkMetalMat);
    pad.position.set(ax, 0.65, 0.02);
    deskChair.add(pad);
  });

  const chStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 10), darkMetalMat);
  chStem.position.set(0, 0.24, 0);
  deskChair.add(chStem);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.28), darkMetalMat);
    spoke.position.set(Math.sin(a) * 0.13, 0.065, Math.cos(a) * 0.13);
    spoke.rotation.y = a;
    deskChair.add(spoke);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.028, 10), darkMetalMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.25, 0.03, Math.cos(a) * 0.25);
    deskChair.add(wheel);
  }

  tagStation(deskGroup, 'desk');
  interactives.push(deskGroup);
  stationHighlights.desk = monBezel;

  // =========================================================
  // 7. BOTANICAL & WARM LOUNGE FLOOR LAMP ACCENTS
  // =========================================================
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-3.45, 0, -2.35);
  scene.add(plantGroup);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.52, 20), travertineMat);
  pot.position.set(0, 0.26, 0);
  pot.castShadow = true;
  plantGroup.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x355e40, roughness: 0.52 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4b3826, roughness: 0.85 });
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + 0.2;
    const h = 0.55 + (i % 3) * 0.26;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.017, h, 6), stemMat);
    stem.position.set(Math.cos(angle) * 0.06, 0.52 + h * 0.45, Math.sin(angle) * 0.06);
    stem.rotation.set(Math.sin(angle) * 0.24, 0, -Math.cos(angle) * 0.24);
    plantGroup.add(stem);

    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), leafMat);
    leaf.scale.set(1.25, 0.16, 0.72);
    leaf.position.set(Math.cos(angle) * 0.21, 0.52 + h * 0.92, Math.sin(angle) * 0.21);
    leaf.rotation.y = -angle;
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }

  // Sculptural Architectural Arc Floor Lamp (Honed Travertine Plinth + Sweeping Brass Arc + Matte Obsidian/Gold Dome Shade)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-3.46, 0, 2.02);
  scene.add(lampGroup);

  const flPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.195, 0.2, 28), travertineMat);
  flPlinth.position.y = 0.1;
  flPlinth.castShadow = true;
  flPlinth.receiveShadow = true;
  lampGroup.add(flPlinth);

  const flCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.04, 18), brushedBrassMat);
  flCollar.position.y = 0.22;
  lampGroup.add(flCollar);

  // Gracefully sweeping brushed-brass arc curving inward toward the sofa corner (clear of framed wall art!)
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.22, 0),
    new THREE.Vector3(0.02, 1.15, -0.04),
    new THREE.Vector3(0.12, 1.88, -0.18),
    new THREE.Vector3(0.36, 2.22, -0.44),
    new THREE.Vector3(0.64, 2.12, -0.64),
  ]);
  const flArcStem = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 32, 0.015, 12, false), brushedBrassMat);
  flArcStem.castShadow = true;
  lampGroup.add(flArcStem);

  // Sculpted matte-obsidian & brushed-gold lined dome shade suspended gracefully at the end of the arc
  const flShadeGroup = new THREE.Group();
  flShadeGroup.position.set(0.66, 2.02, -0.66);
  lampGroup.add(flShadeGroup);

  const flCord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.11, 8), brushedBrassMat);
  flCord.position.y = 0.06;
  flShadeGroup.add(flCord);

  const flCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.04, 16), brushedBrassMat);
  flCap.position.y = 0.01;
  flShadeGroup.add(flCap);

  const flShadeOuter = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    lampMatteMat
  );
  flShadeOuter.position.y = -0.18;
  flShadeOuter.castShadow = true;
  flShadeGroup.add(flShadeOuter);

  const flShadeInner = new THREE.Mesh(
    new THREE.SphereGeometry(0.203, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    lampInnerGoldMat
  );
  flShadeInner.position.y = -0.183;
  flShadeGroup.add(flShadeInner);

  const flRim = new THREE.Mesh(new THREE.TorusGeometry(0.207, 0.0055, 10, 32), brushedBrassMat);
  flRim.rotation.x = Math.PI / 2;
  flRim.position.y = -0.218;
  flShadeGroup.add(flRim);

  const flDiffuser = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xffe8bf })
  );
  flDiffuser.position.y = -0.135;
  flShadeGroup.add(flDiffuser);

  const loungeLight = new THREE.PointLight(0xffcb8c, 3.4, 6.4, 1.55);
  loungeLight.position.set(-2.8, 1.92, 1.36);
  scene.add(loungeLight);

  // =========================================================
  // 8. AVATAR (STARTS SEATED COMFORTABLY ON THE SOFA FACING STRAIGHT AT THE TV!)
  // =========================================================
  const character = createStudioCharacter({
    deskChair,
    armrestRemote: armrestRemote.group,
    dockPhone: phoneHolder,
    phoneDockSlot,
  });
  character.group.position.set(-1.95, 0, 0.94);
  scene.add(character.group);
  interactives.push(character.group);

  // Shiba Inu Guide Dog companion
  const guideDog = createGuideDog();
  scene.add(guideDog.group);
  interactives.push(guideDog.group);

  // =========================================================
  // 9. DYNAMIC ARCHITECTURAL LIGHTING RIG (Adapts to Morning / Afternoon / Evening / Night!)
  // =========================================================
  const hemi = new THREE.HemisphereLight(0xb8cff2, 0x4a3829, 1.15);
  scene.add(hemi);

  const windowSunDir = new THREE.DirectionalLight(0xb2d2ff, 1.9);
  windowSunDir.position.set(-7.5, 5.4, -0.6);
  windowSunDir.castShadow = true;
  windowSunDir.shadow.mapSize.set(1024, 1024);
  windowSunDir.shadow.camera.near = 1;
  windowSunDir.shadow.camera.far = 19;
  windowSunDir.shadow.camera.left = -5.5;
  windowSunDir.shadow.camera.right = 5.5;
  windowSunDir.shadow.camera.top = 5.5;
  windowSunDir.shadow.camera.bottom = -5.5;
  windowSunDir.shadow.bias = -0.0008;
  scene.add(windowSunDir);

  const warmOverhead = new THREE.PointLight(0xffd299, 2.8, 12, 1.4);
  warmOverhead.position.set(0.3, 3.25, -0.1);
  scene.add(warmOverhead);

  const frontFill = new THREE.PointLight(0xdbe8ff, 1.25, 9, 1.6);
  frontFill.position.set(2.2, 2.2, 3.0);
  scene.add(frontFill);

  return {
    interactives,
    character,
    guideDog,
    stationHighlights,
    applyAtmosphere(lighting) {
      hemi.color.setHex(lighting.hemiSky);
      hemi.groundColor.setHex(lighting.hemiGround);
      hemi.intensity = lighting.hemiInt;

      windowSunDir.color.setHex(lighting.dirColor);
      windowSunDir.intensity = lighting.dirInt;
      windowSunDir.position.set(...lighting.dirPos);

      warmOverhead.intensity = lighting.overheadInt;
      loungeLight.intensity = lighting.lampInt;
      deskLight.intensity = Math.max(1.2, lighting.lampInt * 1.15);
    },
    updateDecor(elapsed) {
      awardCube.rotation.y = elapsed * 0.65;
      awardCube.rotation.x = Math.sin(elapsed * 0.9) * 0.2;
      bronzeOrb.position.y = 0.875 + Math.sin(elapsed * 1.6) * 0.007;
      contactPulse.scale.setScalar(1 + Math.sin(elapsed * 2.6) * 0.06);
      animatedLeds.forEach(({ mesh, phase }) => {
        mesh.visible = Math.sin(elapsed * 4.5 + phase) > -0.65;
      });
    },
  };
}
