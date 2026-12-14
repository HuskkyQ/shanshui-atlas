import * as THREE from 'three';
import { ciningGardenPlan, ciningGardenWalkPath, ciningGardenWalkWidth, linxiPavilion } from './cining-garden-layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { createCrownGeometry } from './tree-crown.js';

export function addCiningGardenGrounds(parent, { surface, solid }) {
  const { bounds, pond, pavilionPlatform, ground, northBed, southBed, trees, pairedWingPoints } = ciningGardenPlan;
  const { x, z } = linxiPavilion.center;
  const { halfWidth, halfDepth, deck, stairWidth, stairRun, stairs } = pavilionPlatform;
  const pathHalf = ciningGardenWalkWidth / 2;
  const material = (color, roughness = 0.94) => new THREE.MeshStandardMaterial({ color, roughness });
  const yard = material('#a59e8e');
  const path = material('#bdb9aa');
  const seam = material('#898b7e');
  const stone = material('#c6c0ae');
  const brick = material('#797b70');
  const dirt = material('#83785e');
  const water = material('#577f70', 0.33);
  const leaf = material('#526a4d');
  const needles = material('#415e46');
  const bark = material('#655849');
  const red = material('#923e2e');
  const glaze = material('#416f58');
  const gold = material('#af873c');
  const paint = material('#3a655b');
  const shadow = material('#65463a');
  const blooms = material('#b57881');
  const rect = (minX, maxX, minZ, maxZ) => [
    { x: minX, z: minZ }, { x: maxX, z: minZ }, { x: maxX, z: maxZ }, { x: minX, z: maxZ },
  ];
  const pool = rect(pond.min.x, pond.max.x, pond.min.z, pond.max.z);
  const base = -1.18;
  const name = (part) => 'palace-cining-garden-' + part;
  solid(parent, name('court'), [yard, dirt], rect(bounds.min.x, bounds.max.x, bounds.min.z, bounds.max.z), 0, ground, [pool]);
  solid(parent, name('pool-bed'), brick, pool, base, 0.13);
  surface(parent, name('pool-water'), water, pool, -0.38);

  function part(kind, geometry, mat, px, y, pz) {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = name(kind);
    mesh.position.set(px, y, pz);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }
  function box(kind, mat, px, y, pz, w, h, d) {
    part(kind, new THREE.BoxGeometry(w, h, d), mat, px, y, pz);
  }
  function pave(a, b) {
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x);
    const z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
    surface(parent, name('walk-paving'), path, rect(x0 - pathHalf, x1 + pathHalf, z0 - pathHalf, z1 + pathHalf), ground + 0.008);
    const alongX = z0 === z1;
    const count = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.15);
    for (let i = 1; i < count; i += 1) {
      const u = i / count;
      box('walk-setts', seam, THREE.MathUtils.lerp(x0, x1, u), ground + 0.009, THREE.MathUtils.lerp(z0, z1, u),
        alongX ? 0.026 : ciningGardenWalkWidth - 0.10, 0.005, alongX ? ciningGardenWalkWidth - 0.10 : 0.026);
    }
  }
  for (let i = 1; i < ciningGardenWalkPath.length; i += 1) {
    const from = ciningGardenWalkPath[i - 1], to = ciningGardenWalkPath[i];
    if (i === 4) pave(from, { x, z: z + halfDepth + stairRun });
    else if (i === 5) pave({ x, z: z - halfDepth - stairRun }, to);
    else pave(from, to);
  }
  surface(parent, name('hall-court'), path, rect(x - 16, x + 16, ciningGardenPlan.hallApron.z - 5.9, ciningGardenPlan.hallApron.z + 8.3), ground + 0.007);

  const span = 2.36, spring = -0.52, rise = 1.05;
  const profile = new THREE.Shape();
  profile.moveTo(-halfDepth, deck - 0.12);
  profile.lineTo(halfDepth, deck - 0.12);
  profile.lineTo(halfDepth, base);
  profile.lineTo(span, base);
  for (let i = 0; i <= 20; i += 1) {
    const a = Math.PI * i / 20;
    profile.lineTo(span * Math.cos(a), spring + rise * Math.sin(a));
  }
  profile.lineTo(-span, base);
  profile.lineTo(-halfDepth, base);
  profile.closePath();
  part('single-arch', new THREE.ExtrudeGeometry(profile, { depth: halfWidth * 2, bevelEnabled: false })
    .rotateY(-Math.PI / 2), brick, x + halfWidth, 0, z);
  box('bridge-deck', stone, x, deck - 0.06, z, halfWidth * 2 + 0.14, 0.12, halfDepth * 2);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 13; i += 1) {
      const start = (i + 0.025) * Math.PI / 13, end = (i + 0.975) * Math.PI / 13;
      const ring = new THREE.Shape();
      const rim = (a, add) => [(span + add) * Math.cos(a), spring + (rise + add) * Math.sin(a)];
      ring.moveTo(...rim(start, 0)); ring.lineTo(...rim(end, 0));
      ring.lineTo(...rim(end, 0.15)); ring.lineTo(...rim(start, 0.15)); ring.closePath();
      part('arch-voussoir', new THREE.ExtrudeGeometry(ring, { depth: 0.09, bevelEnabled: false })
        .rotateY(-Math.PI / 2), stone, x + sign * halfWidth + 0.045, 0, z);
    }
    const tread = stairRun / stairs;
    for (let i = 0; i < stairs; i += 1) {
      const top = deck - (i + 1) * (deck - ground) / (stairs + 1);
      const pz = z + sign * (halfDepth + (i + 0.5) * tread);
      box('pavilion-treads', stone, x, (top + ground) / 2, pz, stairWidth, top - ground, tread + 0.016);
      for (const side of [-1, 1])
        box('pavilion-step-cheeks', stone, x + side * (stairWidth / 2 + 0.16), (top + ground) / 2 + 0.025, pz, 0.26, top - ground + 0.05, tread + 0.028);
    }
  }

  function panelRail(a, b, height = ground) {
    const alongX = a.z === b.z;
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const count = Math.ceil(length / 1.42);
    const at = (u) => [THREE.MathUtils.lerp(a.x, b.x, u), THREE.MathUtils.lerp(a.z, b.z, u)];
    for (let i = 0; i <= count; i += 1) {
      const [px, pz] = at(i / count);
      box('pool-rail-post', stone, px, height + 0.4, pz, 0.19, 0.8, 0.19);
      part('pool-rail-head', new THREE.SphereGeometry(0.13, 10, 6).scale(1, 0.7, 1), stone, px, height + 0.85, pz);
      if (i === count) continue;
      const [mx, mz] = at((i + 0.5) / count);
      for (const h of [0.17, 0.65])
        box('pool-rail-panel', stone, mx, height + h, mz, alongX ? length / count - 0.1 : 0.16, 0.13, alongX ? 0.16 : length / count - 0.1);
      box('pool-rail-panel', stone, mx, height + 0.39, mz, 0.18, 0.33, 0.18);
    }
  }
  for (const pz of [pond.min.z, pond.max.z]) {
    panelRail({ x: pond.min.x, z: pz }, { x: x - halfWidth, z: pz });
    panelRail({ x: x + halfWidth, z: pz }, { x: pond.max.x, z: pz });
  }
  for (const px of [pond.min.x, pond.max.x]) panelRail({ x: px, z: pond.min.z }, { x: px, z: pond.max.z });
  for (const pz of [pond.min.z, pond.max.z]) {
    const width = pond.max.x - pond.min.x;
    box('revetment', stone, (pond.max.x + pond.min.x) / 2, (ground + base) / 2, pz, width, ground - base, 0.21);
  }
  for (const px of [pond.min.x, pond.max.x])
    box('revetment', stone, px, (ground + base) / 2, (pond.max.z + pond.min.z) / 2, 0.21, ground - base, pond.max.z - pond.min.z);

  for (const bed of [northBed, southBed]) {
    box('flower-bed', brick, bed.x, ground + 0.49, bed.z, bed.size, 0.98, bed.size);
    box('flower-bed-soil', dirt, bed.x, ground + 0.98, bed.z, bed.size - 0.35, 0.08, bed.size - 0.35);
    for (let i = 0; i < 12; i += 1) {
      const px = bed.x + ((i % 4) - 1.5) * 1.27;
      const pz = bed.z + (Math.floor(i / 4) - 1) * 1.54;
      part('peony-foliage', new THREE.IcosahedronGeometry(0.45, 1).scale(1.27, 0.72, 1), leaf, px, ground + 1.15, pz);
      part('peony-blooms', new THREE.IcosahedronGeometry(0.20, 1), blooms, px + 0.10, ground + 1.40, pz);
    }
  }
  for (const { x: px, z: pz, height, type } of trees) {
    const tall = type === 'cypress';
    part('tree-trunk', new THREE.CylinderGeometry(0.15, 0.32, height * 0.72, 9), bark, px, ground + height * 0.36, pz);
    for (const [u, dx, dz] of [[0.59, -0.55, 0.27], [0.73, 0.64, -0.26], [0.87, 0, 0]]) {
      part('tree-crown', createCrownGeometry().rotateY(px + u).scale(height * (tall ? 0.18 : 0.25), height * (tall ? 0.28 : 0.21), height * 0.22),
        tall ? needles : leaf, px + dx, ground + height * u, pz + dz);
    }
  }

  // These two existing flanking halls frame the forecourt. Their roof and
  // columns are represented to show the enclosure around Xianruo Hall.
  for (const [i, wing] of pairedWingPoints.entries()) {
    const inner = i === 0 ? 1 : -1;
    const width = 23.2, depth = 6.8, h = 6.0;
    box('court-wing-plinth', stone, wing.x, 0.23, wing.z, depth + 0.6, 0.46, width + 0.6);
    box('court-wing-wall', red, wing.x - inner * 0.55, h / 2, wing.z, depth - 0.6, h, width);
    part('court-wing-roof', createPalaceRoofGeometry({ width: width + 1.5, depth: depth + 1.1, rise: 2.05, type: 'gableHip', roundedRidge: true }).rotateY(Math.PI / 2), glaze, wing.x, h + 0.55, wing.z);
    for (const side of [-1, 1])
      box('court-wing-eave', gold, wing.x + side * (depth / 2 + 0.48), h + 0.55, wing.z, 0.23, 0.19, width + 1.5);
    for (let bay = 0; bay < 7; bay += 1) {
      const at = wing.z + width * ((bay + 0.5) / 7 - 0.5);
      for (const y of [1.79, 4.65])
        box('court-wing-window', shadow, wing.x + inner * depth * 0.4, y, at, 0.15, 1.48, 2.31);
      part('court-wing-post', new THREE.CylinderGeometry(0.13, 0.16, h - 0.36, 9), red,
        wing.x + inner * (depth / 2 - 0.05), h / 2 + 0.24, at - 1.55);
    }
    for (const y of [3.18, 5.95]) box('court-wing-paint', paint, wing.x + inner * depth / 2, y, wing.z, 0.31, 0.38, width + 0.45);
  }

  return () => [yard, path, seam, stone, brick, dirt, water, leaf, needles, bark, red, gold, glaze, paint, shadow, blooms].forEach((m) => m.dispose());
}
