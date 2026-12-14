import * as THREE from 'three';
import {
  duixiuLandingDepth,
  duixiuLayout,
  duixiuStairSegments,
  duixiuTreadOverlap,
} from './duixiu-layout.js';

export function addDuixiuGround(append, detail) {
  const { floor, summit, terrace, stairWidth, gardenPaths, west, east } = duixiuLayout;
  const unit = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d, yaw = 0) =>
    append(kind, unit.clone().scale(w, h, d).rotateY(yaw).translate(x, y, z));
  const lerp = THREE.MathUtils.lerp;
  const line = (kind, from, to, y, width, height) => {
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    box(
      kind,
      (from[0] + to[0]) / 2,
      y,
      (from[1] + to[1]) / 2,
      width,
      height,
      Math.hypot(dx, dz),
      Math.atan2(dx, dz),
    );
  };

  for (const { width, points } of gardenPaths.slice(1)) {
    for (const [i, to] of points.slice(1).entries()) {
      const from = points[i];
      // 与既有园路在同一标高相接，细石砖的微小高差留在石纹层。
      line('shunzhen-paving', from, to, floor - 0.023, width, 0.046);
      box('shunzhen-paving', to[0], floor - 0.023, to[1], width, 0.046, width);
      detail(() => {
        const dx = to[0] - from[0];
        const dz = to[1] - from[1];
        const length = Math.hypot(dx, dz);
        const rows = Math.ceil(length / 0.85);
        const columns = Math.ceil(width / 0.62);
        const tileWidth = width / columns;
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < columns; col++) {
            const t = (row + 0.5) / rows;
            const offset = (col + 0.5 - columns / 2) * tileWidth;
            const tone = (row * 7 + col * 11) % 13;
            const kind =
              tone < 3
                ? 'duixiu-paving-warm'
                : tone < 8
                  ? 'shunzhen-stone'
                  : 'shunzhen-paving-dark';
            box(
              kind,
              lerp(from[0], to[0], t) + (dz * offset) / length,
              floor - 0.002,
              lerp(from[1], to[1], t) - (dx * offset) / length,
              tileWidth - 0.018,
              0.012,
              length / rows - 0.018,
              Math.atan2(dx, dz),
            );
          }
        }
      });
    }
  }

  for (const { from, to, count, length } of duixiuStairSegments) {
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    const yaw = Math.atan2(dx, dz);
    const tread = length / count;
    for (let i = 0; i < count; i++) {
      const along = (i + 0.5) / count;
      const x = lerp(from[0], to[0], along);
      const z = lerp(from[1], to[1], along);
      const height = lerp(from[2], to[2], (i + 1) / count);
      box(
        'shunzhen-stone',
        x,
        (floor + height) / 2,
        z,
        stairWidth * 0.82,
        height - floor,
        tread + duixiuTreadOverlap,
        yaw,
      );
      box('duixiu-step', x, height - 0.069, z, stairWidth, 0.138, tread + duixiuTreadOverlap, yaw);
    }
    box('duixiu-step', to[0], to[2] - 0.076, to[1], stairWidth, 0.152, duixiuLandingDepth, yaw);
  }

  const centerX = (terrace.minX + terrace.maxX) / 2;
  const centerZ = (terrace.minZ + terrace.maxZ) / 2;
  const width = terrace.maxX - terrace.minX;
  const depth = terrace.maxZ - terrace.minZ;
  box('shunzhen-stone', centerX, summit - 0.275, centerZ, width, 0.55, depth);
  box('duixiu-step', centerX, summit - 0.061, centerZ, width, 0.122, depth);

  function rail(from, to, y) {
    const span = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const count = Math.ceil(span / 1.33);
    line('stone', from, to, y + 0.1, 0.25, 0.2);
    line('stone', from, to, y + 0.7, 0.16, 0.13);
    line('stone', from, to, y + 0.28, 0.14, 0.15);
    for (let i = 0; i <= count; i++) {
      const x = lerp(from[0], to[0], i / count);
      const z = lerp(from[1], to[1], i / count);
      box('stone', x, y + 0.46, z, 0.19, 0.92, 0.19);
      append(
        'stone',
        new THREE.SphereGeometry(0.113, 8, 6).scale(1, 0.66, 1).translate(x, y + 0.94, z),
      );
    }
    detail(() => {
      for (let i = 0; i < count; i++) {
        for (const offset of [0.31, 0.69]) {
          const x = lerp(from[0], to[0], (i + offset) / count);
          const z = lerp(from[1], to[1], (i + offset) / count);
          box('stone', x, y + 0.47, z, 0.072, 0.3, 0.072);
        }
      }
    });
  }

  // 平台栏板与山脚石栏保持独立，东西磴道的首尾均留出通行口。
  const railLeft = terrace.minX + 0.11;
  const railRight = terrace.maxX - 0.11;
  const railNorth = terrace.minZ + 0.1;
  const railSouth = terrace.maxZ - 0.12;
  rail([railLeft, railSouth], [railRight, railSouth], summit);
  rail([railLeft, railNorth], [railRight, railNorth], summit);
  for (const [x, points] of [
    [railLeft, west],
    [railRight, east],
  ]) {
    const z = points.at(-1)[1];
    rail([x, Math.max(railNorth, z + stairWidth * 0.61)], [x, railSouth], summit);
  }
  rail([west[0][0] + 0.91, 10.95], [east[0][0] - 0.91, 10.95], floor);

  const trunk = new THREE.CylinderGeometry(0.73, 1, 1, 9);
  const crown = new THREE.IcosahedronGeometry(1, 2);
  const up = new THREE.Vector3(0, 1, 0);
  for (const [x, z, height, lean] of [
    [-5.62, 10.25, 8.6, -0.77],
    [5.76, 10.2, 9.1, 0.96],
    [10.25, 14.89, 8.7, 0.72],
  ]) {
    const bough = (from, to, radius) => {
      const direction = to.clone().sub(from);
      append(
        'shunzhen-trunk',
        trunk
          .clone()
          .scale(radius, direction.length(), radius)
          .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, direction.normalize()))
          .translate(...from.clone().lerp(to, 0.5).toArray()),
      );
    };
    const fork = new THREE.Vector3(x + lean * 0.53, height * 0.55, z - 0.41);
    bough(new THREE.Vector3(x, floor, z), fork, 0.37);
    for (let branch = 0; branch < 6; branch++) {
      const angle = branch * 2.39;
      const spread = 1.15 + (branch % 3) * 0.37;
      const tip = new THREE.Vector3(
        x + lean + Math.cos(angle) * spread,
        height * (0.71 + 0.049 * branch),
        z - 0.61 + Math.sin(angle) * spread,
      );
      bough(fork, tip, 0.116 - branch * 0.008);
      append(
        branch % 3 === 2 ? 'duixiu-cypress-tip' : 'shunzhen-leaves',
        crown
          .clone()
          .scale(1.37 + spread * 0.3, 0.56 + (branch % 2) * 0.25, 1.1 + spread * 0.28)
          .rotateY(angle)
          .translate(...tip.toArray()),
      );
    }
  }
  trunk.dispose();
  crown.dispose();
  unit.dispose();
}
