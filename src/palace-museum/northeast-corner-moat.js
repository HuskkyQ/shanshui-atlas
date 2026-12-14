import * as THREE from 'three';
import layout, { northeastMoatPlan, shenwuNorthApron } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

const { innerX, innerZ, outerX, outerZ, bankWidth } = northeastMoatPlan;
const endX = innerX - 158;
const endZ = innerZ + 158;
export const northeastMoatEnds = { west: endX, south: endZ };
const points = (pairs) => pairs.map(([x, z]) => ({ x, z }));

// The opposite-bank view is used by the overview camera when framing the
// northeast corner. It deliberately stays on the outer bank, clear of the
// tower's east and north parapets.
export const northeastMoatOutlook = {
  x: outerX + bankWidth * 0.5,
  z: outerZ - bankWidth * 0.5,
};

export function addNortheastCornerMoat(parent, { surface, solid }) {
  const material = (color, roughness = 0.93) => new THREE.MeshStandardMaterial({ color, roughness });
  const size = 48;
  const ripples = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i / size) * Math.PI * 2;
      const z = (j / size) * Math.PI * 2;
      const ripple = 127 + 47 * Math.sin(3 * z + 0.65 * Math.sin(x))
        + 25 * Math.sin(5 * z - 1.15 * Math.cos(2 * x));
      ripples.set([ripple, ripple, ripple, 255], (j * size + i) * 4);
    }
  }
  const rippleMap = new THREE.DataTexture(ripples, size, size);
  rippleMap.wrapS = rippleMap.wrapT = THREE.RepeatWrapping;
  rippleMap.minFilter = rippleMap.magFilter = THREE.LinearFilter;
  rippleMap.repeat.set(0.22, 0.30);
  rippleMap.needsUpdate = true;

  const water = material('#537d7a', 0.37);
  water.bumpMap = rippleMap;
  water.bumpScale = 0.09;
  const bank = material('#a99d84');
  const paved = material('#b4aa94');
  const grass = material('#7e896d');
  const wood = material('#87523f');
  const roof = material('#625f54');
  const leaves = material('#667b58');
  const reeds = material('#768b58');

  // Mirror the northwest geometry: the north arm runs west from the corner,
  // while the east arm turns south along the outer enclosure wall.
  const moat = points([
    [outerX, outerZ], [endX, outerZ], [endX, innerZ],
    [innerX, innerZ], [innerX, endZ], [outerX, endZ],
    [outerX, innerZ],
  ]);
  const innerBank = points([
    [endX, innerZ], [innerX, innerZ], [innerX, endZ],
    [layout.siteBounds.maxX, endZ], [layout.siteBounds.maxX, shenwuNorthApron.maxZ],
    [endX, shenwuNorthApron.maxZ],
  ]);
  const outerBank = points([
    [outerX + bankWidth, outerZ - bankWidth], [endX, outerZ - bankWidth],
    [endX, outerZ], [outerX, outerZ],
    [outerX, endZ], [outerX + bankWidth, endZ],
    [outerX + bankWidth, innerZ], [outerX + bankWidth, outerZ - bankWidth],
  ]);
  solid(parent, 'palace-northeast-moat-bed', bank, moat, -4.1, 2.05);
  solid(parent, 'palace-northeast-moat-inner-bank', [paved, bank], innerBank, -4.1, 4.1);
  solid(parent, 'palace-northeast-moat-outer-bank', [grass, bank], outerBank, -4.1, 4.1);
  surface(parent, 'palace-northeast-moat-water', water, moat, -1.15);

  function part(name, geometry, surfaceMaterial, x, y, z) {
    const mesh = new THREE.Mesh(geometry, surfaceMaterial);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = mesh.castShadow = true;
    parent.add(mesh);
  }
  function revetment(x1, z1, x2, z2, width, y, height, name) {
    const span = Math.hypot(x2 - x1, z2 - z1);
    const geometry = new THREE.BoxGeometry(span, height, width)
      .rotateY(Math.atan2(z1 - z2, x2 - x1));
    part(`palace-northeast-moat-${name}`, geometry, bank, (x1 + x2) / 2, y, (z1 + z2) / 2);
  }
  for (const [x1, z1, x2, z2, name] of [
    [endX, innerZ, innerX, innerZ, 'north-inner-revetment'],
    [innerX, innerZ, innerX, endZ, 'east-inner-revetment'],
    [endX, outerZ, outerX, outerZ, 'north-outer-revetment'],
    [outerX, outerZ, outerX, endZ, 'east-outer-revetment'],
  ]) {
    revetment(x1, z1, x2, z2, 0.52, 0.14, 0.28, name);
    revetment(x1, z1, x2, z2, 0.36, -0.36, 0.72, `${name}-base`);
    revetment(x1, z1, x2, z2, 0.43, -0.91, 0.32, `${name}-toe`);
  }
  revetment(endX, outerZ - 2.1, outerX + 3.75, outerZ - 2.1, 3.3, 0.014, 0.03, 'north-bank-path');
  revetment(outerX + 2.1, outerZ - 0.45, outerX + 2.1, endZ, 3.3, 0.014, 0.03, 'east-bank-path');

  // The official northeast-corner view shows a low grey-hipped range with
  // open red posts immediately inside the wall. It is kept subordinate to the
  // corner tower and occupies the separate 20 m inner setback.
  for (const [x, z, yaw, length] of [
    [innerX - 24, innerZ + 5.3, 0, 31.6],
    [innerX - 5.3, innerZ + 24, Math.PI / 2, 17.4],
  ]) {
    const half = length / 2;
    part('palace-northeast-moat-gallery-roof',
      createPalaceRoofGeometry({ width: length + 1.6, depth: 6.1, rise: 1.86, type: 'hip' }).rotateY(yaw),
      roof, x, 3.63, z);
    part('palace-northeast-moat-gallery-plinth', new THREE.BoxGeometry(length, 0.65, 5.3).rotateY(yaw),
      bank, x, 0.325, z);
    for (const side of [-1, 1]) {
      const count = Math.ceil(length / 2.8);
      for (let i = 0; i <= count; i++) {
        const p = new THREE.Vector3(half * (2 * i / count - 1), 2.16, side * 2.12)
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        part('palace-northeast-moat-gallery-post', new THREE.CylinderGeometry(0.125, 0.142, 3, 8),
          wood, x + p.x, p.y, z + p.z);
      }
    }
  }

  // Sparse bank planting keeps the open water readable and matches the tree
  // line visible on the northeast approach without inventing a gallery.
  const foliage = new THREE.IcosahedronGeometry(1, 2);
  const trunk = new THREE.CylinderGeometry(0.20, 0.31, 1, 8);
  for (const [x, z, h] of [
    [endX + 22, outerZ - 5.5, 6.3], [endX + 53, outerZ - 6.8, 7.0],
    [endX + 88, outerZ - 5.6, 6.6], [endX + 123, outerZ - 7.2, 7.3],
    [outerX + 6.5, innerZ + 25, 6.2], [outerX + 7.1, innerZ + 67, 7.0],
    [outerX + 6.4, innerZ + 111, 6.5], [outerX + 7.3, innerZ + 148, 7.2],
  ]) {
    part('palace-northeast-moat-tree-trunk', trunk.clone().scale(1, h * 0.8, 1), wood, x, h * 0.4, z);
    for (const [offset, scale] of [[-1.25, 0.78], [0, 1], [1.18, 0.74]]) {
      part('palace-northeast-moat-tree-crown', foliage.clone().scale(
        h * 0.36 * scale, h * 0.42 * scale, h * 0.31 * scale,
      ), offset === 0 ? leaves : reeds, x + offset, h * (0.68 + 0.1 * scale), z + offset * 0.4);
    }
  }
  foliage.dispose();
  trunk.dispose();

  return () => [water, bank, paved, grass, wood, roof, leaves, reeds, rippleMap]
    .forEach((entry) => entry.dispose());
}
