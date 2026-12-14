import * as THREE from 'three';
import { southwestMoatPlan, southwestRampartCorner } from './layout.js';

const { innerX, innerZ, outerX, outerZ, bankWidth } = southwestMoatPlan;
const northEnd = innerZ - 86;
const eastEnd = innerX + 158;
export const southwestMoatEnds = { east: eastEnd, north: northEnd };
export const southwestMoatOutlook = { x: outerX - bankWidth * 0.5, z: outerZ + bankWidth * 0.5 };

export function addSouthwestCornerMoat(parent, { surface, solid }) {
  const material = (color, roughness = 0.92) => new THREE.MeshStandardMaterial({ color, roughness });
  const size = 40;
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j += 1) for (let i = 0; i < size; i += 1) {
    const wave = 127 + 43 * Math.sin(i * 0.37 + Math.sin(j * 0.12)) + 23 * Math.sin(j * 0.63);
    data.set([wave, wave, wave, 255], (j * size + i) * 4);
  }
  const rippleMap = new THREE.DataTexture(data, size, size);
  rippleMap.wrapS = rippleMap.wrapT = THREE.RepeatWrapping;
  rippleMap.minFilter = rippleMap.magFilter = THREE.LinearFilter;
  rippleMap.repeat.set(0.25, 0.28);
  rippleMap.needsUpdate = true;

  const water = material('#4e7775', 0.38);
  water.bumpMap = rippleMap;
  water.bumpScale = 0.08;
  const bank = material('#a99d84');
  const paving = material('#b1a68d');
  const grass = material('#788467');
  const wood = material('#6d5a43');

  const polygon = (pairs) => pairs.map(([x, z]) => ({ x, z }));
  const waterOutline = polygon([
    [outerX, northEnd], [innerX, northEnd], [innerX, innerZ],
    [eastEnd, innerZ], [eastEnd, outerZ], [outerX, outerZ],
  ]);
  const innerBank = polygon([
    [innerX, northEnd], [innerX + bankWidth, northEnd], [innerX + bankWidth, innerZ - bankWidth],
    [eastEnd, innerZ - bankWidth], [eastEnd, innerZ], [innerX, innerZ],
  ]);
  const outerBank = polygon([
    [outerX - bankWidth, northEnd], [outerX, northEnd], [outerX, outerZ],
    [eastEnd, outerZ], [eastEnd, outerZ + bankWidth], [outerX - bankWidth, outerZ + bankWidth],
  ]);
  solid(parent, 'palace-southwest-moat-bed', bank, waterOutline, -4.1, 2.0);
  solid(parent, 'palace-southwest-moat-inner-bank', [paving, bank], innerBank, -4.1, 4.08);
  solid(parent, 'palace-southwest-moat-outer-bank', [grass, bank], outerBank, -4.1, 4.1);
  surface(parent, 'palace-southwest-moat-water', water, waterOutline, -1.15);

  const wall = southwestRampartCorner;
  surface(parent, 'palace-southwest-wall-path', paving, polygon([
    [wall.x - 6.7, northEnd], [wall.x - 2.3, northEnd], [wall.x - 2.3, wall.z + 2.3],
    [eastEnd, wall.z + 2.3], [eastEnd, wall.z + 6.7], [wall.x - 6.7, wall.z + 6.7],
  ]), 0.03);

  const edge = (x1, z1, x2, z2, width, y, height, name, material = bank) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x2 - x1, z2 - z1), height, width)
      .rotateY(Math.atan2(z1 - z2, x2 - x1)), material);
    mesh.name = `palace-southwest-moat-${name}`;
    mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    mesh.receiveShadow = mesh.castShadow = true;
    parent.add(mesh);
  };
  for (const [x1, z1, x2, z2, name] of [
    [innerX, northEnd, innerX, innerZ, 'west-inner-revetment'],
    [innerX, innerZ, eastEnd, innerZ, 'south-inner-revetment'],
    [outerX, outerZ, eastEnd, outerZ, 'south-outer-revetment'],
    [outerX, northEnd, outerX, outerZ, 'west-outer-revetment'],
  ]) {
    edge(x1, z1, x2, z2, 0.5, 0.14, 0.28, name);
    edge(x1, z1, x2, z2, 0.34, -0.34, 0.70, `${name}-base`);
  }
  edge(outerX - 2, outerZ + 2, eastEnd, outerZ + 2, 3.2, 0.014, 0.03, 'south-bank-path', paving);
  edge(outerX - 2, northEnd, outerX - 2, outerZ + 2, 3.2, 0.014, 0.03, 'west-bank-path', paving);

  const leaves = new THREE.IcosahedronGeometry(1, 1);
  const trunk = new THREE.CylinderGeometry(0.20, 0.30, 1, 8);
  for (const [x, z, height] of [
    [outerX - 6, northEnd + 18, 6.8], [outerX - 7, northEnd + 43, 7.2],
    [outerX - 5, northEnd + 68, 6.5], [outerX + 30, outerZ + 6, 6.8],
    [outerX + 64, outerZ + 7, 7.3], [outerX + 97, outerZ + 5, 6.6],
    [innerX + 45, innerZ - 5.4, 8.2], [innerX + 71, innerZ - 5.2, 8.8],
    [innerX + 102, innerZ - 5.7, 7.4],
  ]) {
    const stem = new THREE.Mesh(trunk.clone().scale(1, height * 0.8, 1), wood);
    stem.name = 'palace-southwest-moat-tree-trunk';
    stem.position.set(x, height * 0.4, z);
    parent.add(stem);
    for (const [offset, scale] of [[-1.1, 0.8], [0, 1], [1.1, 0.75]]) {
      const crown = new THREE.Mesh(leaves.clone().scale(height * 0.34 * scale, height * 0.40 * scale, height * 0.30 * scale), grass);
      crown.name = 'palace-southwest-moat-tree-crown';
      crown.position.set(x + offset, height * 0.70, z + offset * 0.4);
      parent.add(crown);
    }
  }
  leaves.dispose();
  trunk.dispose();
  return {
    water, stone: bank, paving, grass,
    dispose: () => [water, bank, paving, grass, wood, rippleMap].forEach((entry) => entry.dispose()),
  };
}
