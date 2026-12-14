import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { addWenhuaRoofTrim } from './wenhua-roof.js';
import { addWuyingPlaque } from './wuying-plaque.js';

export const xiehePlan = {
  rect: [761, 1534, 778, 1582],
  portals: [-8.85, -3.3, 3.3, 8.85],
  centerClearance: 2.72,
};

export const xihePlan = { rect: [417, 1534, 434, 1582] };

export function addForecourtSideGate(
  { id, width, depth, baseHeight, wallHeight, roofRise },
  append,
  detail,
) {
  const xihe = id === 'xihe-gate';
  const block = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(0.93, 1, 1, 14);
  const nail = new THREE.SphereGeometry(0.044, 7, 4);
  const floor = baseHeight;
  const eave = floor + wallHeight;
  const beamHeight = eave - 0.61;
  const posts = [-13.23, ...xiehePlan.portals, 13.23];
  const front = 6.57;
  const doorHeight = 4.23;
  const box = (role, x, y, z, w, h, d, yaw = 0) =>
    append(role, block.clone().scale(w, h, d).rotateY(yaw).translate(x, y, z));

  function post(x, z, height = wallHeight - 0.51, radius = 0.25) {
    append(
      'wenhua-wood',
      cylinder
        .clone()
        .scale(radius, height, radius)
        .translate(x, floor + height / 2, z),
    );
    box('platform-trim', x, floor + 0.09, z, radius * 2.65, 0.18, radius * 2.65);
  }

  for (const face of [-1, 1]) {
    const z = face * front;
    for (const x of posts) {
      post(x, z);
      for (let tier = 0; tier < 3; tier++) {
        const height = beamHeight + tier * 0.16;
        box(
          'qianqing-paint',
          x,
          height,
          z + face * 0.04,
          0.43 + tier * 0.18,
          0.17,
          0.39 + tier * 0.22,
        );
        box(
          'xiehe-painted-accent',
          x,
          height + 0.08,
          z + face * 0.24,
          0.34 + tier * 0.16,
          0.052,
          0.035,
        );
      }
    }
    box('qianqing-paint', 0, beamHeight + 0.15, z, 27.02, 0.77, 0.61);
    box('qianqing-blue', 0, eave - 0.16, z, 27.38, 0.22, 0.56);
    addQianqingPaintedBeam(append, detail, {
      posts,
      y: beamHeight - 0.26,
      z: front + 0.35,
      height: 0.54,
      turn: face === 1 ? 0 : Math.PI,
    });
    for (const side of [-1, 1]) {
      const half = (posts.at(-1) - posts.at(-2)) / 2;
      const x = side * (posts.at(-2) + half);
      box('rear-brick', x, floor + 0.42, z - face * 0.14, half * 2 - 0.23, 0.84, 0.43);
      box('wenhua-wall', x, floor + 2.92, z - face * 0.14, half * 2 - 0.23, 4.15, 0.42);
      if (xihe || face === -1) {
        // 熙和门前后梢间均设槅扇窗，协和门的东檐端间为朱墙。
        box('screen', x, floor + 2.18, z + face * 0.38, half * 2 - 0.52, 2.26, 0.09);
        for (let j = -3; j <= 3; j++) {
          const cell = x + j * 0.55;
          box('wenhua-wood', cell, floor + 2.19, z + face * 0.455, 0.09, 2.28, 0.08);
          detail(() => {
            for (let k = -6; k <= 6; k++)
              box(
                'wenhua-lattice',
                cell,
                floor + 2.19 + 0.15 * k,
                z + face * 0.459,
                0.54,
                0.041,
                0.05,
              );
          });
        }
        for (const y of [1.05, 3.31])
          box('wenhua-wood', x, floor + y, z + face * 0.47, half * 2 - 0.52, 0.13, 0.13);
      }
    }
    for (let bay = 1; bay <= 3; bay++) {
      const x = (posts[bay] + posts[bay + 1]) / 2;
      const gap = posts[bay + 1] - posts[bay] - 0.76;
      box('qianqing-paint', x, floor + doorHeight + 0.42, z - face * 0.58, gap, 0.54, 0.27);
      for (const side of [-1, 1]) {
        box(
          'xiehe-painted-accent',
          x + side * (gap / 2 - 0.29),
          floor + doorHeight + 0.15,
          z - face * 0.52,
          0.57,
          0.36,
          0.27,
        );
      }
    }
  }

  for (const side of [-1, 1]) {
    const x = side * 12.99;
    const sideDoor = { start: 1.84, end: 3.42, head: 2.45 };
    const ranges = xihe
      ? [
          [-6.62, sideDoor.start],
          [sideDoor.end, 6.62],
        ]
      : [[-6.62, 6.62]];
    for (const [start, end] of ranges) {
      const z = (start + end) / 2;
      box('rear-brick', x, floor + 0.39, z, 0.45, 0.78, end - start);
      box(
        'wenhua-wall',
        x,
        floor + (doorHeight + 1.06) / 2,
        z,
        0.41,
        doorHeight - 0.5,
        end - start,
      );
    }
    if (xihe) {
      const z = (sideDoor.start + sideDoor.end) / 2;
      box('wenhua-wall', x, floor + 3.48, z, 0.41, 2.06, sideDoor.end - sideDoor.start);
      box('xiehe-door', x, floor + sideDoor.head / 2, z, 0.17, sideDoor.head, 1.48);
      box('wenhua-wood', x + side * 0.22, floor + sideDoor.head, z, 0.17, 0.13, 1.73);
      for (const z of [sideDoor.start, sideDoor.end])
        box(
          'wenhua-wood',
          x + side * 0.22,
          floor + sideDoor.head / 2,
          z,
          0.17,
          sideDoor.head,
          0.14,
        );
    }
    // 次间与端间隔板深入门屋，保留脊步的三槽门。
    box('wenhua-wall', side * 8.85, floor + 2.31, 0, 0.32, 4.62, 3.88);
    for (const face of xihe ? [-1, 1] : [1]) {
      box('xiehe-porch-panel', side * 8.97, floor + 2.45, face * 3.51, 0.18, 3.2, 5.85);
      box('xiehe-brick', side * 8.97, floor + 0.43, face * 3.51, 0.19, 0.86, 5.85);
      box('qianqing-paint', side * 9.08, floor + 4.07, face * 3.51, 0.035, 0.09, 5.85);
    }
    post(side * 3.3, 0, wallHeight - 0.46, 0.3);
  }

  if (xihe) {
    box('xiehe-ramp', 0, floor + 0.009, 0, 27, 0.018, 13.55);
    for (const face of [-1, 1]) {
      box('xiehe-stone', 0, floor + 0.025, face * 6.99, 27, 0.038, 0.72);
    }
    detail(() => {
      for (let row = -6; row <= 6; row++) {
        const offset = Math.abs(row % 2) * 0.5;
        for (let column = -13; column <= 12; column++) {
          const stone =
            (column * 3 + row * 7) % 5 === 0 ? 'xihe-porch-stone-dark' : 'xihe-porch-stone';
          box(stone, column + 0.5 + offset, floor + 0.019, row * 1.02, 0.968, 0.024, 0.983);
        }
      }
    });
  }

  // 两次间为闭合的实榻门，正中门扇沿门轴打开。
  function door({ x, z, wide, turn }) {
    const put = (role, dx, y, dz, w, h, d) => {
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      box(role, x + dx * cos + dz * sin, floor + y, z - dx * sin + dz * cos, w, h, d, turn);
    };
    put('xiehe-door', 0, doorHeight / 2 + 0.045, 0, wide, doorHeight, 0.21);
    for (const side of [-1, 1]) {
      put(
        'wenhua-wood',
        side * (wide / 2 - 0.073),
        doorHeight / 2 + 0.045,
        0,
        0.14,
        doorHeight,
        0.25,
      );
      put(
        'wenhua-wood',
        0,
        doorHeight / 2 + side * (doorHeight / 2 - 0.085) + 0.045,
        0,
        wide,
        0.17,
        0.25,
      );
      put('qianqing-bronze-dark', side * 0.27 * wide, 1.73, 0.128, 0.19, 0.26, 0.058);
    }
    detail(() => {
      for (const face of [-1, 1]) {
        for (let row = 0; row < 9; row++) {
          for (let col = -4; col <= 4; col++) {
            const dx = (col * wide * 0.79) / 8;
            const dz = face * 0.108;
            const y = floor + 0.34 + (row * (doorHeight - 0.61)) / 8;
            append(
              'qianqing-bronze',
              nail
                .clone()
                .translate(
                  x + dx * Math.cos(turn) + dz * Math.sin(turn),
                  y,
                  z - dx * Math.sin(turn) + dz * Math.cos(turn),
                ),
            );
          }
        }
      }
    });
  }

  for (const side of [-1, 1]) {
    const x = side * 6.075;
    for (const leaf of [-1, 1]) door({ x: x + leaf * 1.25, z: 0, wide: 2.49, turn: 0 });
    // 熙和门中央两扇从门枕向东打开，东廊下能看见外露的门钉。
    door({
      x: side * (xihe ? 3.05 : 2.89),
      z: xihe ? -1.42 : 1.45,
      wide: 2.87,
      turn: Math.PI / 2 + (xihe ? side * 0.1 : 0),
    });
  }

  // 彻上明造的中柱、梁与檩从门道中仍然可见。
  for (const x of posts) {
    box('wenhua-wood', x, beamHeight + 0.16, 0, 0.38, 0.44, 13.55);
    box('qianqing-blue', x, beamHeight + 0.79, 0, 0.39, 0.4, 10.28);
    box('qianqing-paint', x, beamHeight + 1.5, 0, 0.41, 0.43, 7.3);
  }
  const nameHeight = floor + doorHeight + 0.83;
  if (xihe) {
    // 蓝地金字门额外有朱漆卷云与金边，见馆方匾额照片和西廊全景。
    const frame = new THREE.Shape();
    frame.moveTo(0, 1.01);
    frame.bezierCurveTo(0.42, 1.43, 0.57, 1.0, 0.7, 1.04);
    frame.bezierCurveTo(0.96, 1.31, 1.06, 1.0, 0.82, 0.86);
    frame.quadraticCurveTo(0.65, 0.36, 0.73, 0.05);
    frame.quadraticCurveTo(0.91, -0.32, 0.69, -0.57);
    frame.quadraticCurveTo(0.5, -0.8, 0.73, -0.99);
    frame.quadraticCurveTo(0.28, -1.12, 0, -1.06);
    frame.quadraticCurveTo(-0.28, -1.12, -0.73, -0.99);
    frame.quadraticCurveTo(-0.5, -0.8, -0.69, -0.57);
    frame.quadraticCurveTo(-0.91, -0.32, -0.73, 0.05);
    frame.quadraticCurveTo(-0.65, 0.36, -0.82, 0.86);
    frame.bezierCurveTo(-1.06, 1.0, -0.96, 1.31, -0.7, 1.04);
    frame.bezierCurveTo(-0.57, 1.0, -0.42, 1.43, 0, 1.01);
    append(
      'xiehe-door',
      new THREE.ExtrudeGeometry(frame, { depth: 0.11, bevelEnabled: false }).translate(
        0,
        nameHeight,
        1.4,
      ),
    );
    const outline = frame
      .getPoints(5)
      .map(({ x, y }) => new THREE.Vector3(x, nameHeight + y, 1.53));
    append(
      'qianqing-trim',
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outline), 85, 0.024, 5),
    );
  }
  addWuyingPlaque(xihe ? '熙和門' : '協和門', nameHeight, 1.48, append);
  for (const [z, level] of [
    [0, 3.61],
    [2.0, 3],
    [-2.0, 3],
    [3.91, 2.11],
    [-3.91, 2.11],
    [6.24, 0.61],
    [-6.24, 0.61],
  ]) {
    box('wenhua-wood', 0, beamHeight + level, z, 26.23, 0.38, 0.38);
    box('qianqing-paint', 0, beamHeight + level - 0.12, z, 26.25, 0.065, 0.4);
  }

  const roof = createPalaceRoofGeometry({
    width,
    depth,
    rise: roofRise,
    type: 'gableHip',
    steps: 19,
  });
  const profile = roof.userData.profile;
  append('roof', roof.translate(0, eave, 0));
  addWenhuaRoofTrim({ profile, width, eaveY: eave, rise: roofRise }, append, detail);

  detail(() => {
    const run = width * 0.5 - 1.2;
    for (const sign of [-1, 1]) {
      for (let x = -run; x <= run; x += 0.67) {
        box('qianqing-paint', x, eave - 0.41, sign * (front + 0.04), 0.22, 0.15, 0.81);
        box('xiehe-painted-accent', x, eave - 0.35, sign * (front + 0.47), 0.12, 0.059, 0.054);
      }
    }
  });
}
