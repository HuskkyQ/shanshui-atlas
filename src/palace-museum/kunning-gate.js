import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';

export const kunningGatePlan = ({ width, depth, baseHeight }) => ({
  edge: depth * 0.43,
  bodyHalf: width * 0.372,
  passageHalf: width * 0.127,
  portalZ: 1.1,
  openingHalf: 1.17,
  baseHeight,
});

export function addKunningGate(spec, append, detail) {
  const { width, depth, wallHeight, roofRise } = spec;
  const {
    edge,
    bodyHalf,
    passageHalf,
    portalZ,
    openingHalf,
    baseHeight: floor,
  } = kunningGatePlan(spec);
  const eaveY = floor + wallHeight;
  const face = edge - 0.42;
  const timberTop = eaveY - 0.96;
  const posts = [-bodyHalf, -passageHalf, passageHalf, bodyHalf];
  const block = new THREE.BoxGeometry();
  const column = new THREE.CylinderGeometry(0.27, 0.32, timberTop - floor - 0.08, 12);
  const pin = new THREE.SphereGeometry(1, 8, 5);
  const ring = new THREE.TorusGeometry(0.09, 0.019, 6, 12);

  function box(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, block.clone().scale(w, h, d).rotateY(turn).translate(x, y, z));
  }

  function outline(kind, x, y, z, w, h, thickness, turn = 0) {
    for (const side of [-1, 1]) {
      box(
        kind,
        x + (Math.cos(turn) * side * w) / 2,
        y,
        z - (Math.sin(turn) * side * w) / 2,
        thickness,
        h,
        0.058,
        turn,
      );
      box(kind, x, y + (side * h) / 2, z, w + thickness, thickness, 0.057, turn);
    }
  }

  function grid(x, bottom, z, w, h, turn, columns, rows) {
    box('kunning-recess', x, bottom + h / 2, z, w, h, 0.11, turn);
    outline('qianqing-wood', x, bottom + h / 2, z, w + 0.1, h + 0.11, 0.13, turn);
    const sin = Math.sin(turn);
    const cos = Math.cos(turn);
    const px = x + sin * 0.073;
    const pz = z + cos * 0.073;
    outline('qianqing-trim', px, bottom + h / 2, pz, w + 0.11, h + 0.11, 0.05, turn);
    for (let i = 1; i < columns; i++) {
      const along = w * (i / columns - 0.5);
      box(
        'kunning-lattice',
        px + cos * along,
        bottom + h / 2,
        pz - sin * along,
        0.046,
        h,
        0.051,
        turn,
      );
    }
    for (let i = 1; i < rows; i++)
      box('kunning-lattice', px, bottom + (h * i) / rows, pz, w, 0.045, 0.052, turn);
  }

  const baseWidth = bodyHalf * 2 + 0.84;
  box('kunning-brick', 0, floor / 2, 0, baseWidth, floor, edge * 2);
  box('kunning-stone', 0, floor - 0.065, 0, baseWidth + 0.12, 0.13, edge * 2);
  box('kunning-passage-floor', 0, floor + 0.013, 0, passageHalf * 2, 0.026, edge * 2 - 0.02);

  for (const side of [-1, 1]) {
    const lateral = bodyHalf - passageHalf;
    const x = side * (passageHalf + lateral / 2);
    const foot = 0.78;
    box('kunning-brick', x, floor + foot / 2, 0, lateral, foot, face * 2);
    box(
      'kunning-door',
      x,
      (floor + foot + timberTop) / 2,
      0,
      lateral,
      timberTop - floor - foot,
      face * 2 - 0.05,
    );
    for (const z of [-face, face]) {
      for (const px of [side * passageHalf, side * bodyHalf]) {
        append('kunning-column', column.clone().translate(px, (floor + timberTop + 0.08) / 2, z));
        box('kunning-stone', px, floor + 0.055, z, 0.68, 0.11, 0.68);
      }
    }
    const w = lateral * 0.84;
    for (const off of [-0.374, 0, 0.374]) {
      const middle = off === 0;
      grid(
        x + w * off,
        floor + 0.91,
        face + (middle ? 0.29 : 0.097),
        w * (middle ? 0.49 : 0.242),
        2.57,
        0,
        middle ? 13 : 7,
        13,
      );
    }
    grid(
      side * (passageHalf - 0.12),
      floor + 1.25,
      -face + 0.96,
      1.16,
      1.7,
      (-side * Math.PI) / 2,
      7,
      8,
    );
    outline(
      'qianqing-trim',
      side * (passageHalf - 0.019),
      floor + 1.66,
      2.83,
      2.1,
      3.0,
      0.043,
      (-side * Math.PI) / 2,
    );

    const wide = passageHalf - openingHalf;
    const leafX = (side * (passageHalf + openingHalf)) / 2;
    const high = timberTop - floor;
    box('kunning-gate-door-leaf', leafX, floor + high / 2, portalZ, wide, high, 0.23);
    box(
      'kunning-gate-door-leaf',
      side * (openingHalf + 0.09),
      floor + 1.56,
      portalZ,
      0.16,
      3.0,
      0.38,
    );
    for (const direction of [-1, 1]) {
      const z = portalZ + direction * 0.134;
      for (const dy of [0.26, high - 0.3])
        box('qianqing-bronze', leafX, floor + dy, z, wide - 0.13, 0.23, 0.035);
      const handleX = side * (openingHalf + 0.39);
      append(
        'qianqing-bronze-dark',
        ring.clone().translate(handleX, floor + 1.29, z + direction * 0.05),
      );
      detail(() => {
        for (let row = 0; row < 8; row++)
          for (let col = 0; col < 8; col++)
            append(
              'kunning-gate-door-stud',
              pin
                .clone()
                .scale(0.049, 0.049, 0.058)
                .translate(
                  leafX + (col / 7 - 0.5) * (wide - 0.28),
                  floor + 0.52 + (row / 7) * (high - 1.05),
                  z,
                ),
            );
      });
    }
  }
  box('kunning-gate-door-leaf', 0, floor + 3.09, portalZ, openingHalf * 2 + 0.23, 0.26, 0.36);
  outline('qianqing-trim', 0, floor + 1.55, portalZ + 0.196, openingHalf * 2 + 0.27, 3.04, 0.044);
  box('kunning-stone', 0, floor + 0.065, portalZ, openingHalf * 2, 0.13, 0.23);
  box('bracket-dark', 0, timberTop - 0.03, 0, bodyHalf * 2 + 0.36, 0.25, face * 2);
  for (let i = -4; i <= 4; i++)
    box('kunning-door', (i * passageHalf) / 4.2, timberTop - 0.21, 0, 0.125, 0.19, face * 2);
  for (const turn of [0, Math.PI]) {
    const facing = turn === 0 ? 1 : -1;
    box('bracket-dark', 0, eaveY - 0.27, facing * face, bodyHalf * 2 + 0.56, 0.47, 0.41);
    addQianqingPaintedBeam(append, detail, {
      posts,
      y: eaveY - 0.59,
      z: face + 0.27,
      height: 0.46,
      turn,
    });
    addQianqingPaintedBeam(append, detail, {
      posts,
      y: eaveY - 1.02,
      z: face + 0.23,
      height: 0.36,
      turn,
      secondary: true,
    });
    for (let i = -6; i <= 6; i++) {
      const x = (i * bodyHalf) / 6;
      for (let j = 0; j < 3; j++)
        box(
          'paint',
          x,
          eaveY - 0.56 + j * 0.156,
          facing * (face + 0.26 + j * 0.13),
          0.32 + j * 0.16,
          0.118,
          0.29,
        );
    }
  }
  const plaqueY = eaveY - 1.07;
  box('qianqing-wood', 0, plaqueY, -face - 0.42, 0.95, 1.22, 0.2);
  box('qianqing-palace-sign', 0, plaqueY, -face - 0.542, 0.73, 1.02, 0.066);
  outline('qianqing-trim', 0, plaqueY, -face - 0.577, 0.76, 1.05, 0.037);
  const strokesByCharacter = [
    [
      [-3, -3, -3, 3],
      [-4, 0, -2, 0],
      [-4, -2, -2, -2],
      [-1, 3, 3, 3],
      [-1, 3, -1, -1],
      [3, 3, 3, -1],
      [-1, 1, 3, 1],
      [-1, -1, 3, -1],
      [0, -3, 0, -1],
      [2, -3, 2, -1],
    ],
    [
      [-3, 2, 3, 2],
      [0, 3, 0, 2],
      [-3, 2, -3, 0],
      [3, 2, 3, 0],
      [-2, 1, 2, 1],
      [-2, -1, 2, -1],
      [-3, -2, 3, -2],
      [0, -2, 0, -4],
    ],
    [
      [-3, -3, -3, 3],
      [-3, 3, 3, 3],
      [3, 3, 3, -3],
      [-3, 1, -0.5, 1],
      [0.5, 1, 3, 1],
      [-3, -1, -0.5, -1],
      [0.5, -1, 3, -1],
      [-0.5, -1, -0.5, 3],
      [0.5, -1, 0.5, 3],
    ],
  ];
  for (const [i, strokes] of strokesByCharacter.entries()) {
    for (const [ax, ay, bx, by] of strokes) {
      append(
        'qianqing-trim',
        block
          .clone()
          .scale(Math.hypot(bx - ax, by - ay) * 0.027, 0.015, 0.021)
          .rotateZ(Math.atan2(by - ay, -(bx - ax)))
          .translate(
            0.17 - (ax + bx) * 0.0135,
            plaqueY + (1 - i) * 0.28 + (ay + by) * 0.0135,
            -face - 0.609,
          ),
      );
    }
  }
  // The smaller second column of the plaque is indicated by its visible engraved lines.
  for (const [x, y, w, h] of [
    [-0.18, 0.32, 0.105, 0.021],
    [-0.17, 0.225, 0.025, 0.27],
    [-0.22, 0.13, 0.101, 0.023],
    [-0.15, -0.03, 0.024, 0.17],
    [-0.2, -0.14, 0.12, 0.02],
    [-0.16, -0.26, 0.02, 0.18],
    [-0.18, -0.37, 0.11, 0.026],
  ])
    box('qianqing-trim', x, plaqueY + y, -face - 0.61, w, h, 0.02);

  const roof = createPalaceRoofGeometry({
    width,
    depth,
    rise: roofRise,
    type: 'gableHip',
    steps: 24,
  });
  roof.translate(0, eaveY, 0);
  append('roof', roof);
  const { eaves, hips } = roof.userData.profile;
  function tileLine(points, kind, y) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, h, z]) => new THREE.Vector3(x, eaveY + h + y, z)),
    );
    append(kind, new THREE.TubeGeometry(curve, 24, kind === 'trim' ? 0.11 : 0.075, 6, false));
  }
  for (const line of [eaves[0], eaves[2]]) {
    tileLine(line, 'trim', 0.04);
    tileLine(line, 'kunning-door', -0.19);
    const curve = new THREE.CatmullRomCurve3(line.map((point) => new THREE.Vector3(...point)));
    const count = Math.ceil(width / 0.29);
    const z = line[0][2];
    for (let i = 0; i <= count; i++) {
      const { x, y } = curve.getPoint(i / count);
      const lift = eaveY + y;
      append(
        'tile',
        pin
          .clone()
          .scale(0.078, 0.081, 0.082)
          .translate(x, lift + 0.045, z),
      );
      const end = Math.min(Math.abs(z) - face + 0.2, (width / 2 - Math.abs(x)) * 0.8);
      if (end > 0.12) {
        box('bracket-dark', x, lift - 0.19, z - (Math.sign(z) * end) / 2, 0.092, 0.14, end);
        box('paint', x, lift - 0.153, z, 0.095, 0.114, 0.052);
      }
    }
  }
  for (const line of [hips[0], hips[1], hips[4], hips[5]]) {
    tileLine(line, 'trim', 0.12);
    for (let i = 0; i < 5; i++) {
      const [x, y, z] = line[i + 1];
      append(
        'trim',
        pin
          .clone()
          .scale(0.1, 0.19, 0.1)
          .translate(x, eaveY + y + 0.24, z),
      );
    }
  }
  detail(() => {
    const half = width / 2;
    const shoulder = width * 0.36;
    const skirt = roofRise * 0.34;
    const curved = (t) => 0.18 * t + 0.82 * t * t;
    const step = 0.29;
    for (const side of [-1, 1]) {
      for (let x = -half + step / 2; x < half - 0.07; x += step) {
        const end = Math.min(1, (half - Math.abs(x) - 0.045) / (half - shoulder));
        const points = [];
        for (let i = 0; i <= 8; i++) {
          const t = (end * i) / 8;
          const span = THREE.MathUtils.lerp(half, shoulder, t);
          const lift = roofRise * 0.13 * (Math.abs(x) / span) ** 8 * (1 - t) ** 5;
          points.push([x, skirt * curved(t) + lift, side * depth * (0.5 - t * 0.25)]);
        }
        if (end === 1) {
          for (let i = 1; i <= 8; i++) {
            const t = i / 8;
            points.push([x, skirt + (roofRise - skirt) * curved(t), side * depth * 0.25 * (1 - t)]);
          }
        }
        tileLine(points, 'tile', 0.025);
      }
    }
  });
  const ridgeY = eaveY + roofRise;
  box('trim', 0, ridgeY + 0.11, 0, width * 0.72, 0.21, 0.21);
  for (const side of [-1, 1])
    append(
      'trim',
      new THREE.TorusGeometry(0.16, 0.064, 7, 12)
        .rotateY(Math.PI / 2)
        .translate(side * width * 0.36, ridgeY + 0.27, 0),
    );

  box('kunning-stone', 0, floor - 0.02, 0, baseWidth, 0.039, edge * 2);
  block.dispose();
  column.dispose();
  pin.dispose();
  ring.dispose();
}
