import * as THREE from 'three';
import { planPoint } from './layout.js';
import { kunningGatePlan } from './kunning-gate.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function kunningGateStairs(spec, side) {
  const { edge, baseHeight } = kunningGatePlan(spec);
  const count = side > 0 ? 6 : 7;
  const tread = 0.41;
  return {
    edge,
    count,
    tread,
    foot: edge + count * tread,
    centerHalf: side > 0 ? 1.38 : 1.62,
    outer: spec.width * (side > 0 ? 0.345 : 0.265),
    baseHeight,
  };
}

export function addKunningGateCourt(spec, append, detail) {
  const { width, center } = spec;
  const { edge, bodyHalf, baseHeight } = kunningGatePlan(spec);
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(0.2, 0.24, 2.88, 10);
  const tileTip = new THREE.SphereGeometry(1, 8, 5);

  function box(kind, x, y, z, w, h, d, pitch = 0, turn = 0) {
    append(kind, block.clone().scale(w, h, d).rotateX(pitch).rotateY(turn).translate(x, y, z));
  }

  for (const side of [-1, 1]) {
    const { count, tread, foot, centerHalf, outer } = kunningGateStairs(spec, side);
    const run = foot - edge;
    const slope = Math.atan2(baseHeight, run);
    const slopeLength = Math.hypot(baseHeight, run);
    const centerZ = side * (edge + run / 2);
    box(
      'kunning-gate-ramp',
      0,
      baseHeight / 2 - 0.063,
      centerZ,
      centerHalf * 2 - 0.12,
      0.16,
      slopeLength,
      side * slope,
    );
    for (const lateral of [-1, 1]) {
      const stairX = (lateral * (centerHalf + outer)) / 2;
      const stairWidth = outer - centerHalf;
      for (let step = 0; step < count; step++) {
        const height = (baseHeight * (count - step)) / count;
        const z = side * (edge + (step + 0.5) * tread);
        box('kunning-gate-step', stairX, height / 2, z, stairWidth, height, tread + 0.002);
        box(
          'kunning-stone',
          stairX,
          height - 0.017,
          z + side * (tread / 2 - 0.028),
          stairWidth,
          0.038,
          0.064,
        );
      }
      const railX = lateral * (centerHalf - 0.06);
      for (const y of [0.14, 0.49, 0.77])
        box(
          'kunning-gate-iron',
          railX,
          baseHeight / 2 + y,
          centerZ,
          0.063,
          0.042,
          slopeLength,
          side * slope,
        );
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const y = baseHeight * (1 - t);
        const z = side * (edge + t * run);
        const thick = i % 6 === 0;
        box(
          'kunning-gate-iron',
          railX,
          y + 0.425,
          z,
          thick ? 0.108 : 0.04,
          0.83,
          thick ? 0.108 : 0.04,
        );
        if (thick)
          append(
            'qianqing-bronze',
            tileTip
              .clone()
              .scale(0.058, 0.076, 0.058)
              .translate(railX, y + 0.867, z),
          );
      }
      if (side < 0) {
        const outX = lateral * (outer + 0.19);
        const curbWidth = 0.39;
        box(
          'kunning-stone',
          outX,
          baseHeight / 2 + 0.17,
          centerZ,
          curbWidth,
          0.35,
          slopeLength,
          side * slope,
        );
        box(
          'kunning-gate-glaze',
          outX,
          baseHeight / 2 + 0.35,
          centerZ,
          curbWidth + 0.04,
          0.12,
          slopeLength,
          side * slope,
        );
        box(
          'trim',
          outX,
          baseHeight / 2 + 0.445,
          centerZ,
          curbWidth + 0.09,
          0.13,
          slopeLength,
          side * slope,
        );
      }
    }
    for (const y of [0.18, 0.49, 0.77])
      box('kunning-gate-iron', 0, y, side * foot, centerHalf * 2 - 0.12, 0.046, 0.064);
    for (let i = -5; i <= 5; i++)
      box('kunning-gate-iron', (i * centerHalf) / 6, 0.46, side * foot, 0.048, 0.7, 0.055);

    if (side > 0) {
      const length = 3.47;
      const pieces = Math.ceil(length / 0.78);
      for (let i = 0; i < pieces; i++) {
        const d = length / pieces;
        const z = foot + (i + 0.5) * d;
        box('kunning-gate-ramp', 0, 0.049, z, 1.86, 0.024, d - 0.025);
        for (const sign of [-1, 1])
          box('kunning-stone', sign * 1.115, 0.049, z, 0.19, 0.024, d - 0.016);
      }
    }
  }

  for (const side of [-1, 1]) {
    const wingEnd = Math.abs(planPoint(side < 0 ? 491 : 701, 0).x - center.x);
    const wingStart = bodyHalf - 0.11;
    const length = wingEnd - wingStart;
    const x = side * (wingStart + length / 2);
    const span = Math.ceil(length / 4.5);
    const bay = length / span;
    const floor = 0.34;
    const front = 3.0;
    const rear = -3.12;
    const beam = floor + 2.98;
    box('kunning-brick', x, floor / 2, 0.13, length, floor, 6.8);
    box('kunning-stone', x, floor - 0.024, 0.13, length + 0.06, 0.066, 7.12);
    box('wall', x, floor + (beam - floor) / 2, rear, length, beam - floor, 0.53);
    box('kunning-brick', x, floor + 0.25, rear - 0.045, length, 0.5, 0.48);
    box('bracket-dark', x, beam + 0.035, front, length, 0.28, 0.35);
    box('qianqing-paint', x, beam - 0.16, front + 0.18, length, 0.22, 0.12);
    box('qianqing-trim', x, beam - 0.263, front + 0.21, length, 0.034, 0.078);
    box('kunning-door', x, floor + 0.38, front - 1.43, length, 0.76, 0.2);
    box('kunning-recess', x, floor + 1.72, front - 1.55, length, 1.92, 0.12);
    for (let i = 0; i <= span; i++) {
      const px = side * (wingStart + i * bay);
      append('kunning-column', post.clone().translate(px, floor + 1.48, front));
      box('kunning-stone', px, floor + 0.07, front, 0.56, 0.14, 0.56);
      if (i === span) continue;
      const centerX = side * (wingStart + (i + 0.5) * bay);
      box('kunning-door', centerX, floor + 1.68, front - 1.405, 0.17, 2.2, 0.13);
      box('qianqing-wood', centerX, floor + 2.45, front - 1.4, bay, 0.12, 0.12);
      detail(() => {
        for (let bar = 1; bar < 13; bar++)
          box(
            'kunning-lattice',
            centerX + bay * (bar / 13 - 0.5),
            floor + 1.58,
            front - 1.4,
            0.055,
            1.53,
            0.07,
          );
        for (const y of [1.12, 1.55, 1.96])
          box('kunning-lattice', centerX, floor + y, front - 1.39, bay - 0.09, 0.056, 0.055);
      });
    }
    append(
      'roof',
      createPalaceRoofGeometry({
        width: length + 0.34,
        depth: 7.5,
        rise: 1.42,
        type: 'gable',
      }).translate(x, beam + 0.19, 0.09),
    );
    box('trim', x, beam + 1.68, 0.09, length + 0.37, 0.16, 0.21);
    detail(() => {
      const ends = Math.ceil(length / 0.33);
      for (let i = 0; i <= ends; i++) {
        const px = side * (wingStart + (i * length) / ends);
        append(
          'tile',
          tileTip
            .clone()
            .scale(0.077, 0.082, 0.078)
            .translate(px, beam + 0.24, 3.84),
        );
      }
    });

    // The garden side opens into two tiled walls with framed glazed panels.
    const screenWidth = width * 0.23;
    const angle = side * 0.37;
    const screenX = side * (bodyHalf + (Math.cos(angle) * screenWidth) / 2 - 0.28);
    const screenZ = -edge + 0.42 - (Math.abs(Math.sin(angle)) * screenWidth) / 2;
    const screenHeight = 3.33;
    const borderOffset = (u, out = 0) => [
      screenX + Math.cos(angle) * u - Math.sin(angle) * out,
      screenZ - Math.sin(angle) * u - Math.cos(angle) * out,
    ];
    const screenPart = (kind, u, y, w, h, d, face = 0) => {
      const [px, pz] = borderOffset(u, face);
      box(kind, px, y, pz, w, h, d, 0, angle);
    };
    screenPart('kunning-brick', 0, 0.35, screenWidth, 0.7, 0.63);
    screenPart('wall', 0, (screenHeight + 0.7) / 2, screenWidth, screenHeight - 0.7, 0.45);
    screenPart('kunning-gate-glaze', 0, 2.0, screenWidth * 0.88, 1.97, 0.08, 0.255);
    screenPart('qianqing-trim', 0, 2.0, screenWidth * 0.84, 1.82, 0.08, 0.303);
    screenPart('wall', 0, 2.0, screenWidth * 0.78, 1.67, 0.075, 0.349);
    const [medallionX, medallionZ] = borderOffset(0, 0.399);
    append(
      'kunning-gate-glaze',
      new THREE.CircleGeometry(0.49, 20)
        .rotateY(angle + Math.PI)
        .translate(medallionX, 2.0, medallionZ),
    );
    const [crestX, crestZ] = borderOffset(0, 0.419);
    append(
      'qianqing-rear-inlay',
      new THREE.RingGeometry(0.36, 0.43, 18)
        .rotateY(angle + Math.PI)
        .translate(crestX, 2.0, crestZ),
    );
    append(
      'roof',
      createPalaceRoofGeometry({
        width: screenWidth + 0.29,
        depth: 0.94,
        rise: 0.31,
        type: 'gableHip',
      })
        .rotateY(angle)
        .translate(screenX, screenHeight, screenZ),
    );
    const benchWidth = bodyHalf - width * 0.265;
    box(
      'kunning-brick',
      side * (bodyHalf - benchWidth / 2),
      baseHeight / 2,
      -edge - 0.72,
      benchWidth,
      baseHeight,
      1.56,
    );
    for (let i = 0; i < 5; i++) {
      const x = side * (width * 0.265 + ((i + 0.5) * benchWidth) / 5);
      box(
        'kunning-gate-glaze',
        x,
        baseHeight + 0.16,
        -edge - 1.48,
        benchWidth / 5 - 0.022,
        0.3,
        0.38,
      );
      box('trim', x, baseHeight + 0.365, -edge - 1.49, benchWidth / 5 - 0.012, 0.113, 0.45);
    }
  }
  block.dispose();
  post.dispose();
  tileTip.dispose();
}
