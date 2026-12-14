import * as THREE from 'three';
import { addQinanRoofs } from './qinan-roof.js';
import { addWuyingPlaque } from './wuying-plaque.js';

// 下檐明柱柱脚采用《故宫钦安殿大木结构尺度问题探析》表二的 2004 年数据。
const columnsX = [-10.535, -6.505, -2.355, 2.355, 6.505, 10.535];
const columnsZ = [-5.32, -3.67, 3.67, 5.32];

export const qinanPlatform = {
  halfWidth: 12.65,
  north: -6.85,
  south: 10.3,
  stairRun: 3.5,
  stairHalf: 2.88,
  sideStairZ: 8.05,
  sideStairHalf: 1.16,
  sideStairRun: 2.8,
  height: 1.62,
};

export function addQinanHall({ width, depth, wallHeight, baseHeight }, append, detail) {
  const { halfWidth, north, south, stairRun, stairHalf, sideStairZ, sideStairHalf, sideStairRun } =
    qinanPlatform;
  const level = baseHeight;
  const eaveY = level + wallHeight;
  const deckZ = (north + south) / 2;
  const deckDepth = south - north;
  const beam = (kind, x, y, z, w, h, d, yaw = 0) =>
    append(kind, new THREE.BoxGeometry(w, h, d).rotateY(yaw).translate(x, y, z));
  const round = (kind, x, y, z, top, bottom, height, sides = 12) =>
    append(kind, new THREE.CylinderGeometry(top, bottom, height, sides).translate(x, y, z));
  function line(kind, a, b, radius) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = end.clone().sub(start);
    append(
      kind,
      new THREE.CylinderGeometry(radius, radius, direction.length(), 5)
        .applyQuaternion(
          new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.normalize(),
          ),
        )
        .translate(...start.lerp(end, 0.5)),
    );
  }

  // 汉白玉单层须弥座，月台向南凸出。上下枋与束腰使用不同退进。
  const plinth = [
    [0, 0.23, 0.27],
    [0.23, 0.24, 0.11],
    [0.47, level - 0.89, -0.11],
    [level - 0.42, 0.19, 0.11],
    [level - 0.23, 0.23, 0.23],
  ];
  for (const [bottom, height, lip] of plinth)
    beam(
      lip < 0 ? 'platform-body' : 'platform-trim',
      0,
      bottom + height / 2,
      deckZ,
      2 * (halfWidth + lip),
      height,
      deckDepth + 2 * lip,
    );

  function stair(x, z, yaw, half, run, withRelief = false) {
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const position = (across, along) => [
      x + across * cos + along * sin,
      z - across * sin + along * cos,
    ];
    const steps = 10;
    const tread = run / steps;
    for (let i = 0; i < steps; i++) {
      const rise = (level * (steps - i)) / steps;
      const [sx, sz] = position(0, (i + 0.5) * tread);
      beam('platform-steps', sx, rise / 2, sz, 2 * half, rise, tread + 0.018, yaw);
    }
    const grade = Math.hypot(run, level);
    const angle = -Math.atan2(level, run);
    const slope = (kind, across, lift, w, h) => {
      const [sx, sz] = position(across, run / 2);
      append(
        kind,
        new THREE.BoxGeometry(w, h, grade)
          .rotateX(-angle)
          .rotateY(yaw)
          .translate(sx, level / 2 + lift, sz),
      );
    };
    for (const side of [-1, 1]) {
      slope('platform-trim', side * half, 0.12, 0.26, 0.34);
      const [x0, z0] = position(side * half, 0);
      const [x1, z1] = position(side * half, run);
      line('platform-trim', [x0, level + 0.68, z0], [x1, 0.59, z1], 0.088);
      for (const t of [0, 0.35, 0.69, 1]) {
        const [sx, sz] = position(side * half, t * run);
        beam('platform-trim', sx, level * (1 - t) + 0.43, sz, 0.2, 0.88, 0.22);
      }
    }
    if (withRelief) {
      slope('platform-relief', 0, 0.09, 1.77, 0.2);
      detail(() => {
        const carving = (points) =>
          append(
            'platform-body',
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(
                points.map(
                  ([dx, t]) => new THREE.Vector3(dx, level * (1 - t) + 0.187, z + run * t),
                ),
              ),
              21,
              0.022,
              5,
              false,
            ),
          );
        for (const t of [0.18, 0.48, 0.78]) {
          carving([
            [0.09, t - 0.1],
            [0.29, t - 0.073],
            [0.27, t - 0.032],
            [-0.22, t - 0.015],
            [-0.28, t + 0.034],
            [-0.05, t + 0.058],
            [0.16, t + 0.06],
            [0.29, t + 0.095],
          ]);
          for (const side of [-1, 1]) {
            const at = t + side * 0.046;
            carving([
              [side * 0.63, at + 0.056],
              [side * 0.48, at + 0.039],
              [side * 0.6, at + 0.018],
              [side * 0.69, at + 0.043],
              [side * 0.53, at + 0.07],
            ]);
          }
        }
      });
    }
  }
  stair(0, south, 0, stairHalf, stairRun, true);
  for (const side of [-1, 1])
    stair(side * halfWidth, sideStairZ, (side * Math.PI) / 2, sideStairHalf, sideStairRun);

  function railing(from, to) {
    const [x0, z0] = from;
    const [x1, z1] = to;
    const length = Math.hypot(x1 - x0, z1 - z0);
    const bays = Math.ceil(length / 1.65);
    const yaw = Math.atan2(z0 - z1, x1 - x0);
    const pitch = length / bays;
    for (let i = 0; i <= bays; i++) {
      const t = i / bays;
      const x = THREE.MathUtils.lerp(x0, x1, t);
      const z = THREE.MathUtils.lerp(z0, z1, t);
      beam('platform-trim', x, level + 0.49, z, 0.22, 0.97, 0.22);
      round('platform-relief', x, level + 1.04, z, 0.055, 0.128, 0.2, 7);
      if (i === bays) continue;
      const halfT = (i + 0.5) / bays;
      const panelX = THREE.MathUtils.lerp(x0, x1, halfT);
      const panelZ = THREE.MathUtils.lerp(z0, z1, halfT);
      beam('platform-rails', panelX, level + 0.33, panelZ, pitch - 0.23, 0.39, 0.14, yaw);
      beam('platform-trim', panelX, level + 0.72, panelZ, pitch - 0.12, 0.13, 0.19, yaw);
      detail(() => {
        for (let curl = -1; curl <= 1; curl++) {
          const x = panelX + (curl * Math.cos(yaw) * pitch) / 5;
          const z = panelZ - (curl * Math.sin(yaw) * pitch) / 5;
          append(
            'platform-relief',
            new THREE.TorusGeometry(0.085, 0.024, 5, 10).rotateY(yaw).translate(x, level + 0.35, z),
          );
        }
      });
    }
  }
  railing([-halfWidth, north], [halfWidth, north]);
  for (const side of [-1, 1]) {
    const x = side * halfWidth;
    railing([side * stairHalf, south], [x, south]);
    railing([x, north], [x, sideStairZ - sideStairHalf]);
    railing([x, sideStairZ + sideStairHalf], [x, south]);
  }

  const frontColumn = columnsZ.at(-1);
  const sideColumn = columnsX.at(-1);
  for (const x of columnsX) {
    for (const z of columnsZ) {
      if (Math.abs(z) !== frontColumn && Math.abs(x) !== sideColumn) continue;
      round('platform-trim', x, level + 0.11, z, 0.31, 0.39, 0.22);
      round(
        'qinan-column',
        x,
        level + wallHeight / 2 + 0.06,
        z,
        0.275,
        0.32,
        wallHeight - 0.12,
        14,
      );
    }
  }

  // 前廊柱列与退入的门窗分开。屋檐间的墙带承托上层斗栱和竖匾。
  const facadeZ = columnsZ[2];
  const facadeX = sideColumn - 0.06;
  const panels = [];
  function panel(x, z, yaw, span, door) {
    const length = span - 0.13;
    const y = level + 2.05;
    const parts = door ? 4 : 3;
    const leaf = length / parts;
    const place = (kind, across, height, out, w, h, d) =>
      beam(
        kind,
        x + across * Math.cos(yaw) + Math.sin(yaw) * out,
        height,
        z - across * Math.sin(yaw) + Math.cos(yaw) * out,
        w,
        h,
        d,
        yaw,
      );
    place('wood', 0, y, 0, length, 3.95, 0.22);
    place('paint', 0, level + 4.25, 0.045, length + 0.08, 0.45, 0.26);
    if (!door) place('qinan-sill', 0, level + 0.49, 0.075, length - 0.06, 0.95, 0.25);
    for (let i = 0; i < parts; i++) {
      const pos = (i - (parts - 1) / 2) * leaf;
      place('qinan-screen', pos, level + 2.76, 0.14, leaf - 0.16, 1.68, 0.054);
      place('qinan-lattice', pos - leaf / 2, y + 0.11, 0.16, 0.074, 3.58, 0.08);
      place('qinan-lattice', pos, level + 1.79, 0.16, leaf - 0.08, 0.08, 0.08);
      if (door) {
        place('qinan-door', pos, level + 0.89, 0.155, leaf - 0.17, 1.35, 0.051);
        place('gold', pos + leaf * 0.33, level + 1.18, 0.187, 0.07, 0.2, 0.05);
      }
      panels.push({ place, pos, leaf });
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < columnsX.length - 1; i++) {
      const [a, b] = [columnsX[i], columnsX[i + 1]];
      panel((a + b) / 2, side * facadeZ, side > 0 ? 0 : Math.PI, b - a, side > 0 && i > 0 && i < 4);
    }
    for (let i = 0; i < columnsZ.length - 1; i++) {
      const [a, b] = [columnsZ[i], columnsZ[i + 1]];
      panel(side * facadeX, (a + b) / 2, (side * Math.PI) / 2, b - a, false);
    }
  }
  beam('qinan-column', 0, eaveY + 2.43, 0, 17.78, 1.49, 7.35);
  for (const side of [-1, 1]) {
    beam('paint', 0, eaveY - 0.37, side * frontColumn, 22.2, 0.45, 0.52);
    beam('paint', side * sideColumn, eaveY - 0.37, 0, 0.52, 0.45, 11.22);
    beam('blue', 0, eaveY + 2.91, side * 3.7, 18.15, 0.29, 0.32);
    beam('paint', side * 8.93, eaveY + 2.91, 0, 0.32, 0.29, 7.51);
  }
  beam('qinan-eave-board', 0, eaveY - 0.12, depth / 2 - 0.28, width - 0.56, 0.28, 0.17);
  beam('qinan-column', 0, eaveY + 2.48, 3.9, 1.51, 2.22, 0.27);
  addWuyingPlaque('欽安殿', eaveY + 2.42, 3.95, append);
  addQinanRoofs({ width, depth, eaveY, append, detail, beam });

  detail(() => {
    for (const { place, pos, leaf } of panels) {
      for (let i = 1; i <= 6; i++)
        place('qinan-lattice', pos, level + 1.95 + i * 0.23, 0.178, leaf - 0.16, 0.021, 0.028);
      for (let i = -2; i <= 2; i++)
        place(
          'qinan-lattice',
          pos + (i * (leaf - 0.13)) / 6,
          level + 2.76,
          0.18,
          0.022,
          1.67,
          0.028,
        );
    }
    for (const tier of [
      { y: eaveY - 0.21, x: sideColumn, z: frontColumn, stacks: 3 },
      { y: eaveY + 3, x: 8.92, z: 3.7, stacks: 4 },
    ]) {
      for (const side of [-1, 1]) {
        const bracket = (x, z, yaw) => {
          for (let i = 0; i < tier.stacks; i++) {
            beam(
              'bracket-dark',
              x,
              tier.y + i * 0.114,
              z,
              0.25 + i * 0.12,
              0.13,
              0.34 + i * 0.08,
              yaw,
            );
            beam(
              'gold',
              x,
              tier.y + i * 0.114 + 0.054,
              z,
              0.28 + i * 0.12,
              0.027,
              0.36 + i * 0.08,
              yaw,
            );
          }
        };
        for (let x = -tier.x; x <= tier.x + 0.01; x += 0.77) bracket(x, side * tier.z, 0);
        for (let z = -tier.z + 0.48; z < tier.z - 0.42; z += 0.63)
          bracket(side * tier.x, z, Math.PI / 2);
      }
    }
  });
}
