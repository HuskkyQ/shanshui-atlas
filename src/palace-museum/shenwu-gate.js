import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { addShenwuGateRoof } from './shenwu-gate-roof.js';

// 2005 实测柱网。面阔中央五间，两端和前后各接一间外廊。
const hallPosts = [-18.0125, -11.515, -4.8775, 4.8775, 11.515, 18.0125];
const galleryPosts = [-20.8613, ...hallPosts, 20.8613];
const hallDepth = 6.13375;
const galleryDepth = 8.98255;

const plaqueCharacters = [
  [
    [
      [0.21, 0.94],
      [0.34, 0.82],
    ],
    [
      [0.07, 0.71],
      [0.41, 0.71],
      [0.14, 0.37],
      [0.04, 0.31],
    ],
    [
      [0.24, 0.51],
      [0.24, 0.08],
    ],
    [
      [0.24, 0.51],
      [0.42, 0.37],
    ],
    [
      [0.52, 0.73],
      [0.89, 0.73],
      [0.89, 0.36],
      [0.52, 0.36],
      [0.52, 0.73],
    ],
    [
      [0.52, 0.55],
      [0.89, 0.55],
    ],
    [
      [0.72, 0.91],
      [0.72, 0.07],
    ],
  ],
  [
    [
      [0.15, 0.79],
      [0.59, 0.79],
    ],
    [
      [0.07, 0.61],
      [0.91, 0.61],
    ],
    [
      [0.47, 0.51],
      [0.47, 0.16],
    ],
    [
      [0.47, 0.38],
      [0.68, 0.38],
    ],
    [
      [0.23, 0.42],
      [0.23, 0.15],
    ],
    [
      [0.08, 0.1],
      [0.63, 0.21],
    ],
    [
      [0.63, 0.94],
      [0.66, 0.57],
      [0.75, 0.29],
      [0.9, 0.09],
      [0.95, 0.26],
    ],
    [
      [0.81, 0.87],
      [0.92, 0.76],
    ],
  ],
  [
    [
      [0.11, 0.09],
      [0.11, 0.91],
      [0.43, 0.91],
      [0.43, 0.54],
      [0.12, 0.54],
    ],
    [
      [0.13, 0.72],
      [0.4, 0.72],
    ],
    [
      [0.85, 0.09],
      [0.85, 0.91],
      [0.55, 0.91],
      [0.55, 0.54],
      [0.83, 0.54],
    ],
    [
      [0.57, 0.72],
      [0.83, 0.72],
    ],
    [
      [0.85, 0.1],
      [0.71, 0.08],
    ],
  ],
];

export function addShenwuGateTower(spec, append, detail) {
  const { gateBaseHeight: deck, width, depth, wallHeight, roofRise } = spec;
  const floor = deck + 0.72;
  const lowerY = floor + wallHeight + 1.39;
  const upperY = floor + 11.84 + 1.36;
  const block = new THREE.BoxGeometry();
  const timber = new THREE.CylinderGeometry(1, 1.04, 1, 14);

  function box(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z).rotateY(turn));
  }

  function column(x, z, radius) {
    append(
      'qianqing-palace-column',
      timber
        .clone()
        .scale(radius, wallHeight, radius)
        .translate(x, floor + wallHeight / 2, z),
    );
    box('platform-trim', x, floor + 0.13, z, radius * 2.6, 0.26, radius * 2.6);
    box('qianqing-paint', x, floor + wallHeight - 0.09, z, radius * 2.3, 0.32, radius * 2.3);
  }

  function stroke(kind, a, b, face, weight, turn = 0) {
    append(
      kind,
      block
        .clone()
        .scale(Math.hypot(b[0] - a[0], b[1] - a[1]), weight, weight)
        .rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0]))
        .translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, face)
        .rotateY(turn),
    );
  }

  box('platform-body', 0, deck + 0.37, 0, 46, 0.62, 20.4);
  box('platform-trim', 0, deck + 0.65, 0, 46.25, 0.14, 20.65);

  function plinthEdge(span, edge, stairWidth, turn) {
    for (let step = 0; step < 4; step++) {
      const height = ((floor - deck - 0.16) * (step + 1)) / 4;
      box(
        'platform-steps',
        0,
        deck + 0.16 + height / 2,
        edge + ((4 - step) * 0.27) / 2,
        stairWidth,
        height,
        (4 - step) * 0.27,
        turn,
      );
    }
    for (const side of [-1, 1]) {
      const run = (span - stairWidth) / 2;
      const bays = Math.ceil(run / 2.6);
      const pitch = run / bays;
      for (let bay = 0; bay <= bays; bay++) {
        const u = side * (stairWidth / 2 + bay * pitch);
        box('platform-rails', u, floor + 0.53, edge, 0.19, 1.06, 0.22, turn);
        box('platform-rails', u, floor + 1.1, edge, 0.26, 0.12, 0.28, turn);
        if (bay === bays) continue;
        const x = u + (side * pitch) / 2;
        box('platform-trim', x, floor + 0.33, edge, pitch - 0.22, 0.48, 0.15, turn);
        box('platform-rails', x, floor + 0.68, edge, pitch, 0.1, 0.17, turn);
        detail(() => {
          box('platform-relief', x, floor + 0.32, edge + 0.081, pitch - 0.47, 0.26, 0.024, turn);
          box('platform-relief', x, floor + 0.32, edge - 0.081, pitch - 0.47, 0.26, 0.024, turn);
        });
      }
    }
  }

  for (const side of [-1, 1]) {
    plinthEdge(45.7, 10.17, 3.2, side === 1 ? 0 : Math.PI);
    plinthEdge(19.8, 22.85, 2.65, (side * Math.PI) / 2);
    for (const x of galleryPosts) column(x, side * galleryDepth, 0.29);
    for (const x of [-galleryPosts.at(-1), galleryPosts.at(-1)]) column(x, side * hallDepth, 0.29);
    for (const x of hallPosts) column(x, side * hallDepth, 0.32);
  }

  function lattice(x, z, w, window, turn) {
    const bottom = floor + (window ? 2.0 : 0.23);
    const top = floor + 5.42;
    const height = top - bottom;
    box('qianqing-palace-door', x, bottom + height / 2, z, w, height, 0.26, turn);
    const latticeY = top - 1.83;
    const sight = w - 0.24;
    box('qianqing-palace-window', x, latticeY, z + 0.14, sight, 3.08, 0.034, turn);
    box('qianqing-palace-lattice', x, top - 0.21, z + 0.15, sight, 0.1, 0.06, turn);
    box('qianqing-palace-lattice', x, top - 3.42, z + 0.15, sight, 0.1, 0.06, turn);
    if (!window)
      box('qianqing-palace-lattice', x, bottom + 0.64, z + 0.15, sight, 0.76, 0.035, turn);
    detail(() => {
      const pitch = sight / 5;
      const rise = 3.03 / 9;
      const face = z + 0.177;
      for (let row = 0; row < 9; row++) {
        const y = latticeY - 1.515 + row * rise;
        for (let col = 0; col < 5; col++) {
          const u = x - sight / 2 + col * pitch;
          stroke('qianqing-palace-lattice', [u, y], [u + pitch, y + rise], face, 0.034, turn);
          stroke('qianqing-palace-lattice', [u, y + rise], [u + pitch, y], face, 0.034, turn);
        }
      }
      if (!window) box('gold', x + 0.21 * w, top - 3.48, z + 0.184, 0.09, 0.16, 0.052, turn);
    });
  }

  for (const side of [-1, 1]) {
    const turn = side === 1 ? 0 : Math.PI;
    for (let bay = 0; bay < hallPosts.length - 1; bay++) {
      const from = hallPosts[bay];
      const w = hallPosts[bay + 1] - from;
      const window = bay === 0 || bay === hallPosts.length - 2;
      const count = window ? 5 : 4;
      if (window) box('qianqing-wall', from + w / 2, floor + 1, hallDepth, w, 2, 0.38, turn);
      for (let panel = 0; panel < count; panel++) {
        lattice(from + (w * (panel + 0.5)) / count, hallDepth, w / count - 0.085, window, turn);
      }
    }
    const endTurn = (side * Math.PI) / 2;
    box('qianqing-wall', 0, floor + 2.78, hallPosts.at(-1), 2 * hallDepth, 5.56, 0.37, endTurn);
    for (const u of [-0.94, 0.94]) {
      box('qianqing-wood', u, floor + 2.41, hallPosts.at(-1) + 0.22, 1.82, 4.7, 0.17, endTurn);
      box('gold', u * 0.25, floor + 1.97, hallPosts.at(-1) + 0.32, 0.1, 0.2, 0.07, endTurn);
    }
  }

  box('qianqing-wood', 0, (lowerY + upperY) / 2 - 0.14, 0, 34.4, upperY - lowerY + 0.08, 13.25);

  function eave(positions, z, y, tiers, turn) {
    const span = positions.at(-1) - positions[0];
    const bottom = y - (tiers === 5 ? 1.4 : 1.45);
    box('qianqing-wood', 0, bottom - 0.12, z, span + 0.45, 0.72, 0.52, turn);
    addQianqingPaintedBeam(append, detail, {
      posts: positions,
      y: bottom - 0.1,
      z: z + 0.29,
      height: 0.61,
      turn,
    });
    box('bracket-dark', 0, y - 0.18, z + 0.11, span + 0.54, 0.32, 1.01, turn);
    detail(() => {
      const sets = positions.flatMap((u, i) => {
        if (i === positions.length - 1) return [u];
        const pitch = positions[i + 1] - u;
        const gaps = Math.ceil(pitch / 1.32);
        return Array.from({ length: gaps }, (_, j) => u + (pitch * j) / gaps);
      });
      for (const u of sets) {
        for (let tier = 0; tier < tiers; tier++) {
          const t = tier / (tiers - 1);
          const level = bottom + 0.25 + 0.87 * t;
          const kind = tier % 2 ? 'qianqing-blue' : 'qianqing-paint';
          box(kind, u, level, z + 0.22 + 0.42 * t, 0.27 + 0.32 * t, 0.13, 0.41 + 0.68 * t, turn);
          box('bracket-dark', u, level + 0.072, z + 0.44 + 0.66 * t, 0.14, 0.085, 0.16, turn);
        }
      }
    });
  }

  for (const side of [-1, 1]) {
    const turn = side === 1 ? 0 : Math.PI;
    eave(galleryPosts, galleryDepth, lowerY, 5, turn);
    eave(
      [-galleryDepth, -hallDepth, hallDepth, galleryDepth],
      galleryPosts.at(-1),
      lowerY,
      5,
      (side * Math.PI) / 2,
    );
    eave(
      hallPosts.map((x) => x * 0.93),
      6.65,
      upperY,
      7,
      turn,
    );
    eave([-6.65, 0, 6.65], 17.08, upperY, 7, (side * Math.PI) / 2);
  }

  // 北檐蓝底竖匾，门名与另一列题字沿用存照的位置关系。
  const plaqueY = upperY - 2.35;
  const plaqueZ = 7.13;
  box('qianqing-wood', 0, plaqueY, plaqueZ, 1.9, 2.45, 0.24, Math.PI);
  box('qianqing-palace-sign', 0, plaqueY, plaqueZ + 0.13, 1.54, 2.12, 0.1, Math.PI);
  for (const side of [-1, 1]) {
    box('trim', side * 0.82, plaqueY, plaqueZ + 0.16, 0.105, 2.28, 0.095, Math.PI);
    box('trim', 0, plaqueY + side * 1.12, plaqueZ + 0.16, 1.71, 0.105, 0.095, Math.PI);
  }
  detail(() => {
    const face = plaqueZ + 0.19;
    for (const [i, paths] of plaqueCharacters.entries()) {
      for (const path of paths) {
        const points = path.map(([x, y]) => [
          0.07 + x * 0.54,
          plaqueY + 0.81 - i * 0.61 + (y - 1) * 0.52,
        ]);
        for (let j = 1; j < points.length; j++)
          stroke('gold', points[j - 1], points[j], face, 0.037, Math.PI);
      }
    }
    const script = [
      [-0.47, 0.95],
      [-0.42, 0.78],
      [-0.45, 0.44],
      [-0.42, 0.15],
      [-0.46, -0.18],
      [-0.41, -0.5],
      [-0.45, -0.85],
    ];
    for (let i = 1; i < script.length; i++) {
      const [x, y] = script[i];
      const [priorX, priorY] = script[i - 1];
      stroke('gold', [priorX, plaqueY + priorY], [x, plaqueY + y], face, 0.03, Math.PI);
      stroke('gold', [x, plaqueY + y + 0.08], [x + 0.17, plaqueY + y + 0.13], face, 0.026, Math.PI);
      stroke('gold', [x, plaqueY + y + 0.17], [x - 0.19, plaqueY + y + 0.12], face, 0.026, Math.PI);
    }
  });

  addShenwuGateRoof({ width, depth, lowerY, upperY, rise: roofRise }, append, detail);
}
