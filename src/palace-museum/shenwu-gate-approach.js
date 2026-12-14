import * as THREE from 'three';
import { shenwuNorthApron } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addShenwuGateApproach(spec, append, detail) {
  const { gateBaseWidth: width, gateBaseDepth: depth, gateBaseHeight: height } = spec;
  const half = depth / 2;
  const block = new THREE.BoxGeometry();

  function box(kind, x, y, z, w, h, d, tilt = 0) {
    append(kind, block.clone().scale(w, h, d).rotateZ(tilt).translate(x, y, z));
  }

  // 南面广场黄灰石板与中央灰石线接到门洞，北面铺地接到宫城外。
  const courtEnd = 50.6;
  const northRun = spec.center.z - half - shenwuNorthApron.minZ;
  const northWidth = shenwuNorthApron.maxX - shenwuNorthApron.minX;
  box('shenwu-court-cool', 0, 0.021, (courtEnd + half) / 2, 134, 0.042, courtEnd - half);
  box('platform-paving', 0, 0.019, -half - northRun / 2, northWidth, 0.038, northRun);
  detail(() => {
    const pitch = (courtEnd - half) / 15;
    for (let row = 0; row < 15; row++) {
      const z = half + pitch * (row + 0.5);
      box(row % 4 === 0 ? 'rear-brick' : 'platform-body', 0, 0.049, z, 1.16, 0.022, pitch - 0.03);
      for (const side of [-1, 1]) {
        let start = 0.6;
        let column = 0;
        while (start < 67) {
          const cell = column === 0 && row % 2 ? 1.14 : 2.28;
          const end = Math.min(start + cell, 67);
          const shade = (column * 11 + row * 7 + side * 3 + 30) % 13;
          const kind =
            shade < 3 ? 'shenwu-court-warm' : shade < 8 ? 'platform-ramp' : 'shenwu-court-cool';
          box(kind, (side * (start + end)) / 2, 0.047, z, end - start - 0.031, 0.018, pitch - 0.03);
          start = end;
          column++;
        }
      }
    }
    for (let i = -18; i <= 18; i++)
      box('platform-relief', i * 2.9, 0.041, -half - northRun / 2, 0.024, 0.016, northRun);
    for (let row = 1; row * 2.2 < northRun; row++)
      box('platform-relief', 0, 0.043, -half - 2.2 * row, northWidth, 0.014, 0.024);
  });

  // 马道沿城墙的东西走向抬升，北边是灰砖垛口，朝院子一侧为矮女墙。
  const top = width / 2 - 0.25;
  const end = top + 26;
  const low = 9.91;
  const high = height + 0.16;
  const theta = Math.atan2(high - low, end - top);
  const slopeLength = Math.hypot(end - top, high - low);
  for (const side of [-1, 1]) {
    const mid = (side * (top + end)) / 2;
    box('rear-brick', mid, (high + low) / 2 - 0.12, 0, slopeLength, 0.24, 6.9, -side * theta);
    for (const rim of [-1, 1]) {
      box(
        'rear-brick',
        mid,
        (high + low) / 2 + 0.4,
        rim * 3.48,
        slopeLength,
        0.8,
        0.45,
        -side * theta,
      );
      box(
        'rear-brick-shade',
        mid,
        (high + low) / 2 + 0.84,
        rim * 3.48,
        slopeLength,
        0.09,
        0.54,
        -side * theta,
      );
    }
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = side * THREE.MathUtils.lerp(top, end, t);
      const y = THREE.MathUtils.lerp(high, low, t);
      box('rear-brick', x, y + 1.01, -3.48, 1.12, 0.37, 0.46);
      box('rear-brick-shade', x, y + 1.22, -3.48, 1.18, 0.08, 0.54);
    }
    detail(() => {
      for (let i = 1; i < 39; i++) {
        const t = i / 39;
        const x = side * THREE.MathUtils.lerp(top, end, t);
        const y = THREE.MathUtils.lerp(high, low, t);
        box('rear-mortar', x, y + 0.016, 0, 0.035, 0.025, 6.5, -side * theta);
      }
    });
  }

  // 南院门道两边的低灰瓦廊房保留中间开阔地。
  for (const side of [-1, 1]) {
    const x = side * 30.1;
    const z = half + 5;
    const roof = createPalaceRoofGeometry({ width: 27.9, depth: 5.4, type: 'gable', rise: 0.95 });
    append('shenwu-gray-roof', roof.translate(x, 2.83, z));
    box('rear-step', x, 0.61, z, 26.78, 1.17, 4.11);
    box('qianqing-wall', x, 1.96, z, 26.66, 1.53, 3.98);
    box('rear-brick-shade', x, 3.8, z, 27.75, 0.16, 0.19);
    for (const face of [-1, 1]) {
      const front = z + face * 2.1;
      box('qianqing-wood', x, 2.56, front, 26.7, 0.21, 0.19);
      for (let i = 0; i <= 8; i++) {
        const u = x + (i - 4) * 3.31;
        box('wood', u, 1.46, front, 0.21, 2.86, 0.21);
        if (i === 8) continue;
        box('qianqing-palace-window', u + 1.655, 1.96, front, 2.88, 0.86, 0.12);
        detail(() => {
          for (let pane = 1; pane < 7; pane++)
            box(
              'qianqing-palace-lattice',
              u + 0.21 + pane * 0.41,
              1.96,
              front + face * 0.079,
              0.045,
              0.88,
              0.055,
            );
          box('qianqing-palace-lattice', u + 1.655, 2.07, front + face * 0.083, 2.95, 0.07, 0.058);
        });
      }
    }
  }
}
