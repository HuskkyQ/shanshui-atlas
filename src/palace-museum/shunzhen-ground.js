import * as THREE from 'three';
import { planPoint } from './layout.js';
import { shunzhenLayout } from './shunzhen-layout.js';

export function addShunzhenGround(spec, append, detail) {
  const { x, z, floor, northGates, court, approach } = shunzhenLayout;
  const block = new THREE.BoxGeometry();
  const foliage = new THREE.IcosahedronGeometry(1, 1);
  const tube = new THREE.CylinderGeometry(0.89, 1, 1, 10);
  const add = (kind, geometry, px, y, pz) =>
    append(kind, geometry.translate(px - spec.center.x, y, pz - spec.center.z));
  const box = (kind, px, y, pz, w, h, d, tilt = 0) =>
    add(kind, block.clone().scale(w, h, d).rotateX(tilt), px, y, pz);

  // The three low gate roofs attach to a continuous, taller garden wall.
  // Its filled spans end at the true opening edges, leaving the passage clear.
  const wallEnds = [planPoint(478, 282.5).x, planPoint(715, 282.5).x];
  const wallHeight = 6.05;
  const wallDepth = 1.86;
  function wallSpan(left, right, bottom) {
    const width = right - left;
    const middle = (left + right) / 2;
    box(
      'shunzhen-plaster',
      middle,
      (wallHeight + bottom) / 2,
      z,
      width,
      wallHeight - bottom,
      wallDepth,
    );
    if (bottom !== 0) return;
    box('shunzhen-wall-skirt', middle, 0.24, z, width, 0.48, wallDepth + 0.09);
    box('shunzhen-stone', middle, 0.49, z, width, 0.06, wallDepth + 0.11);
  }
  let left = wallEnds[0];
  for (const gate of northGates) {
    const right = gate.x - gate.opening / 2;
    wallSpan(left, right, 0);
    wallSpan(right, gate.x + gate.opening / 2, gate.threshold + (gate.open ? 3.35 : 2.98));
    left = gate.x + gate.opening / 2;
  }
  wallSpan(left, wallEnds[1], 0);
  const wallWidth = wallEnds[1] - wallEnds[0];
  const wallX = (wallEnds[0] + wallEnds[1]) / 2;
  box('shunzhen-glaze-green', wallX, wallHeight - 0.02, z, wallWidth, 0.2, 2.06);
  for (const side of [-1, 1]) {
    box(
      'shunzhen-roof',
      wallX,
      wallHeight + 0.16,
      z + side * 0.59,
      wallWidth,
      0.18,
      1.26,
      side * 0.27,
    );
    box('shunzhen-glaze-gold', wallX, wallHeight + 0.001, z + side * 1.17, wallWidth, 0.105, 0.13);
  }
  box('shunzhen-glaze-gold', wallX, wallHeight + 0.39, z, wallWidth, 0.15, 0.2);

  function pavement(left, right, north, south, width, length) {
    box(
      'shunzhen-paving',
      (left + right) / 2,
      floor - 0.021,
      (north + south) / 2,
      right - left,
      0.042,
      south - north,
    );
    detail(() => {
      let row = 0;
      for (let pz = north; pz < south - 0.02; pz += length, row++) {
        const endZ = Math.min(pz + length, south);
        let column = 0;
        let px = left;
        while (px < right - 0.02) {
          const next = Math.min(px + (column === 0 && row % 2 === 1 ? width / 2 : width), right);
          const shade = (row * 7 + column * 11 + 2) % 19;
          const kind =
            shade < 4
              ? 'shunzhen-paving-light'
              : shade < 10
                ? 'shunzhen-paving-dark'
                : 'shunzhen-stone';
          if (next - px > 0.022) {
            box(
              kind,
              (px + next) / 2,
              floor - 0.002,
              (pz + endZ) / 2,
              next - px - 0.019,
              0.01,
              endZ - pz - 0.019,
            );
          }
          px = next;
          column++;
        }
      }
    });
  }

  pavement(court.minX, court.maxX, z, court.maxZ + 1.04, 1.17, 0.68);
  const jifu = shunzhenLayout.sideGates[0];
  pavement(
    jifu.x - jifu.depth / 2 - 1.15,
    court.minX,
    jifu.z - jifu.opening / 2,
    jifu.z + jifu.opening / 2,
    0.91,
    0.57,
  );
  const a = approach.halfWidth;
  pavement(approach.x - a, approach.x + a, approach.turnZ - a, approach.spawnZ + 8, 0.91, 0.57);
  pavement(approach.endX, approach.x - a, approach.turnZ - a, approach.turnZ + a, 0.91, 0.57);
  for (const side of [-1, 1]) {
    // Leave the west edge open at the turn into 延和门.
    const start = approach.turnZ + (side < 0 ? a : -a);
    const end = approach.spawnZ + 8;
    box(
      'shunzhen-paving-light',
      approach.x + side * (a - 0.063),
      floor,
      (start + end) / 2,
      0.11,
      0.016,
      end - start,
    );
    box(
      'shunzhen-paving-light',
      (approach.endX + approach.x - a) / 2,
      floor,
      approach.turnZ + side * (a - 0.06),
      approach.x - a - approach.endX,
      0.014,
      0.103,
    );
  }
  // Tie the foot of the stair into the existing Shenwu south court pavement.
  pavement(x - 13, x + 13, z - 3.03, z - wallDepth / 2, 1.58, 0.68);
  box('shunzhen-paving-light', x, floor + 0.002, z - 3.04, 1.12, 0.01, 1.08);

  for (const offset of [-11.15, -2.75, 2.75, 11.15]) {
    const px = x + offset;
    const pz = z - 2.77;
    box('shunzhen-paving-light', px, 0.14, pz, 0.58, 0.18, 0.58);
    box('shunzhen-stone', px, 0.42, pz, 0.29, 0.5, 0.29);
    box('shunzhen-bronze', px, 0.88, pz, 0.33, 0.45, 0.33);
    for (const side of [-1, 1]) {
      box('shunzhen-wall-skirt', px + side * 0.168, 0.88, pz, 0.028, 0.32, 0.23);
      box('shunzhen-wall-skirt', px, 0.88, pz + side * 0.168, 0.23, 0.32, 0.028);
    }
    add('shunzhen-bronze', new THREE.ConeGeometry(0.36, 0.22, 4).rotateY(Math.PI / 4), px, 1.2, pz);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const px = x + side * (14 + 1.09 * i);
      const pz = z - 1.65 - 0.17 * (i % 3);
      add(
        'shunzhen-leaves',
        foliage
          .clone()
          .scale(0.97, 0.47 + 0.08 * (i % 4), 0.61)
          .rotateY(i * 1.17),
        px,
        0.49,
        pz,
      );
    }
  }
  for (const [px, pz, h] of [
    [approach.x + 2.8, approach.turnZ + 2.0, 8.9],
    [approach.x + 4.05, approach.turnZ + 15.55, 10.2],
    [approach.x + 4.3, approach.turnZ + 19.4, 8.3],
    [approach.endX - 2.25, court.maxZ + 1.7, 7.4],
    [court.minX + 2.9, court.maxZ + 2.3, 8.5],
  ]) {
    add(
      'shunzhen-trunk',
      tube
        .clone()
        .scale(0.27, h * 0.85, 0.27)
        .rotateZ(0.065),
      px,
      h * 0.425,
      pz,
    );
    for (let i = 0; i < 7; i++) {
      const angle = i * 2.18;
      add(
        'shunzhen-leaves',
        foliage
          .clone()
          .scale(1.58 - i * 0.1, 1.03, 1.32 - i * 0.07)
          .rotateY(angle),
        px + Math.cos(angle) * 1.0,
        h * (0.55 + i * 0.069),
        pz + Math.sin(angle) * 1.03,
      );
    }
  }
  block.dispose();
  tube.dispose();
  foliage.dispose();
}
