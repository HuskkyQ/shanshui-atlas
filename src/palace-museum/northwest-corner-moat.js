import * as THREE from 'three';
import layout, { northwestMoatPlan, shenwuNorthApron } from './layout.js';
import { northwestCornerTower } from './northwest-corner-tower-layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

const { center } = northwestCornerTower;
const { innerX, innerZ, outerX, outerZ, bankWidth } = northwestMoatPlan;
const endX = center.x + 152;
const endZ = center.z + 157;
export const northwestMoatEnds = { east: endX, south: endZ };
const points = (pairs) => pairs.map(([x, z]) => ({ x, z }));

export const northwestMoatOutlook = { x: outerX - 2.4, z: outerZ - 2.6 };

export function addNorthwestCornerMoat(parent, { surface, solid }) {
  const material = (color, roughness = 0.93) => new THREE.MeshStandardMaterial({ color, roughness });
  const size = 48;
  const ripples = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i / size) * Math.PI * 2;
      const z = (j / size) * Math.PI * 2;
      const ripple = 127 + 51 * Math.sin(3 * z + 0.74 * Math.sin(x))
        + 29 * Math.sin(5 * z - 1.3 * Math.cos(2 * x));
      ripples.set([ripple, ripple, ripple, 255], (j * size + i) * 4);
    }
  }
  const rippleMap = new THREE.DataTexture(ripples, size, size);
  rippleMap.wrapS = rippleMap.wrapT = THREE.RepeatWrapping;
  rippleMap.minFilter = rippleMap.magFilter = THREE.LinearFilter;
  rippleMap.repeat.set(0.21, 0.31);
  rippleMap.needsUpdate = true;
  const water = material('#537a79', 0.37);
  water.bumpMap = rippleMap;
  water.bumpScale = 0.09;
  const bank = material('#a89b81');
  const paved = material('#aaa08b');
  const grass = material('#7d856c');
  const roof = material('#625f54');
  const wood = material('#95513e');
  const reeds = material('#6d7d54');
  const leaves = material('#647757');

  // Two 52 m spans join at the outside corner. The city-side paths occupy
  // the setback between the walls and the inner revetment.
  const moat = points([
    [outerX, outerZ], [endX, outerZ], [endX, innerZ],
    [innerX, innerZ], [innerX, endZ], [outerX, endZ],
  ]);
  const cityBank = points([
    [innerX, innerZ], [endX, innerZ], [endX, shenwuNorthApron.maxZ],
    [layout.siteBounds.minX, shenwuNorthApron.maxZ],
    [layout.siteBounds.minX, endZ], [innerX, endZ],
  ]);
  const viewingBank = points([
    [outerX - bankWidth, outerZ - bankWidth], [endX, outerZ - bankWidth], [endX, outerZ],
    [outerX, outerZ], [outerX, endZ], [outerX - bankWidth, endZ],
  ]);
  solid(parent, 'palace-northwest-moat-bed', bank, moat, -4.10, 2.05);
  solid(parent, 'palace-northwest-moat-inner-bank', [paved, bank], cityBank, -4.1, 4.1);
  solid(parent, 'palace-northwest-moat-viewing-bank', [grass, bank], viewingBank, -4.1, 4.1);
  surface(parent, 'palace-northwest-moat-water', water, moat, -1.15);

  function part(name, geometry, surfaceMaterial, x, y, z) {
    const mesh = new THREE.Mesh(geometry, surfaceMaterial);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = mesh.castShadow = true;
    parent.add(mesh);
  }
  function wallTop(x1, z1, x2, z2, width, y, height, kind, label) {
    const span = Math.hypot(x2 - x1, z2 - z1);
    const geometry = new THREE.BoxGeometry(span, height, width)
      .rotateY(Math.atan2(z1 - z2, x2 - x1));
    part('palace-northwest-moat-' + label, geometry, kind, (x1 + x2) / 2, y, (z1 + z2) / 2);
  }
  for (const [left, top] of [[innerX, innerZ], [outerX, outerZ]]) {
    for (const [width, y, height] of [[0.52, 0.14, 0.28], [0.36, -0.36, 0.72], [0.43, -0.91, 0.32]]) {
      wallTop(left, top, endX, top, width, y, height, bank, 'north-revetment');
      wallTop(left, top, left, endZ, width, y, height, bank, 'west-revetment');
    }
  }
  wallTop(outerX - 2.15, outerZ - 2.15, endX, outerZ - 2.15, 3.4, 0.014, 0.03, paved, 'north-path');
  wallTop(outerX - 2.15, outerZ - 0.45, outerX - 2.15, endZ, 3.4, 0.014, 0.03, paved, 'west-path');

  // A low grey-tiled range is visible between the city wall and the moat.
  // The two roofs and rows of posts are scaled from the shore photograph.
  for (const [x, z, yaw, length] of [
    [innerX + 24, innerZ + 5.3, 0, 31.6],
    [innerX + 5.3, innerZ + 17.3, Math.PI / 2, 17.4],
  ]) {
    const half = length / 2;
    part('palace-northwest-moat-gallery-roof',
      createPalaceRoofGeometry({ width: length + 1.6, depth: 6.1, rise: 1.86, type: 'hip' }).rotateY(yaw),
      roof, x, 3.63, z);
    part('palace-northwest-moat-gallery-plinth', new THREE.BoxGeometry(length, 0.65, 5.3).rotateY(yaw),
      bank, x, 0.325, z);
    for (const side of [-1, 1]) {
      const count = Math.ceil(length / 2.8);
      for (let i = 0; i <= count; i++) {
        const p = new THREE.Vector3(half * (2 * i / count - 1), 2.16, side * 2.12).applyAxisAngle(
          new THREE.Vector3(0, 1, 0), yaw,
        );
        part('palace-northwest-moat-gallery-post', new THREE.CylinderGeometry(0.125, 0.142, 3, 8),
          wood, x + p.x, p.y, z + p.z);
      }
    }
  }

  const foliage = new THREE.IcosahedronGeometry(1, 2);
  const trunk = new THREE.CylinderGeometry(0.20, 0.31, 1, 8);
  for (const [x, z, h] of [
    [innerX + 58, innerZ + 6.6, 6.4], [innerX + 70, innerZ + 9.0, 7.5],
    [innerX + 83, innerZ + 7.5, 7.0], [innerX + 99, innerZ + 11.5, 6.9],
    [innerX + 10.8, innerZ + 39, 6.0], [innerX + 8.3, innerZ + 51, 7.5],
    [innerX + 11.2, innerZ + 65, 7.1], [innerX + 10.1, innerZ + 86, 6.2],
  ]) {
    part('palace-northwest-moat-tree-trunk', trunk.clone().scale(1, h * 0.8, 1), wood, x, h * 0.4, z);
    for (const [offset, scale] of [[-1.35, 0.79], [0, 1], [1.28, 0.76]]) {
      part('palace-northwest-moat-tree-crown', foliage.clone().scale(h * 0.37 * scale, h * 0.42 * scale, h * 0.31 * scale),
        offset === 0 ? leaves : reeds, x + offset, h * (0.68 + 0.10 * scale), z + offset * 0.42);
    }
  }
  foliage.dispose();
  trunk.dispose();

  return () => [water, bank, paved, grass, roof, wood, reeds, leaves, rippleMap].forEach((entry) => entry.dispose());
}
