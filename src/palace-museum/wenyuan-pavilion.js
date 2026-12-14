import * as THREE from 'three';
import { addWuyingPlaque } from './wuying-plaque.js';

export const wenyuanPlan = {
  rect: [850, 1292, 916, 1345],
  podiumFront: 8.5,
  stairRun: 2.6,
  stairs: 6,
  stairWidth: 5.7,
  stairCenterX: 0.48,
  screenZ: 4.72,
};

export function addWenyuanPavilion({ width, baseHeight }, append, detail) {
  const { podiumFront, stairRun, stairs, stairWidth, stairCenterX, screenZ } = wenyuanPlan;
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(0.94, 1, 1, 12);
  const vector = (p) => new THREE.Vector3(...p);
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));

  const beam = (kind, path, radius) =>
    append(
      kind,
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(path.map(vector)),
        path.length * 2,
        radius,
        5,
      ),
    );

  const firstEave = 5.86;
  const upperSill = 7.05;
  const upperEave = 10.58;
  const columns = [-15.6, -12.98, -7.43, -2.2, 3.15, 8.87, 15.6];
  const plaqueX = stairCenterX;
  const corniceZ = 7.02;
  const upperZ = 5.42;
  const porchWidth = 33.0;

  box('wenhua-brick', 0, baseHeight * 0.43, 0, porchWidth, baseHeight * 0.86, podiumFront * 2);
  box(
    'wenhua-stone',
    0,
    baseHeight * 0.93,
    0,
    porchWidth + 0.18,
    baseHeight * 0.14,
    podiumFront * 2 + 0.12,
  );
  box('wenyuan-beam', 0, firstEave - 0.46, 0, 31.5, 0.14, corniceZ * 2 + 0.15);
  box('wenyuan-beam', 0, upperEave - 0.37, 0, 30.5, 0.15, upperZ * 2 + 0.2);
  for (let i = 0; i < stairs; i++) {
    const height = (baseHeight * (stairs - i)) / stairs;
    const tread = stairRun / stairs;
    box(
      'wenhua-stone',
      plaqueX,
      height / 2,
      podiumFront + (i + 0.5) * tread,
      stairWidth,
      height,
      tread,
    );
  }
  for (const end of [-1, 1]) {
    append(
      'wenhua-stone',
      block
        .clone()
        .scale(0.34, 0.14, Math.hypot(stairRun, baseHeight))
        .rotateX(Math.atan2(baseHeight, stairRun))
        .translate(
          plaqueX + end * (stairWidth / 2 + 0.18),
          baseHeight / 2 + 0.066,
          podiumFront + stairRun / 2,
        ),
    );
  }

  function pillar(x, y, z, h, radius) {
    append(
      'wenyuan-post',
      post
        .clone()
        .scale(radius, h, radius)
        .translate(x, y + h / 2, z),
    );
    box('wenhua-stone', x, y + 0.09, z, radius * 2.45, 0.18, radius * 2.45);
  }

  function screen(x, y, z, span, height, upstairs = false) {
    box('wenyuan-screen-shadow', x, y, z, span, height, 0.18);
    const front = z + Math.sign(z) * 0.12;
    const leaves = Math.max(1, Math.round(span / 0.8));
    for (let k = 0; k < leaves; k++) {
      const w = span / leaves;
      const offset = x + w * (k + 0.5 - leaves / 2);
      for (const side of [-1, 1]) {
        const frame = upstairs ? 'wenyuan-sash-frame' : 'wenyuan-sash';
        box(frame, offset + side * (w / 2 - 0.032), y, front, 0.066, height, 0.07);
        box(frame, offset, y + side * (height / 2 - 0.041), front, w, 0.084, 0.07);
      }
      detail(() => {
        const cellW = (w - 0.11) / 3;
        for (let c = -1; c <= 1; c++)
          box('wenyuan-sash', offset + cellW * c, y, front, 0.045, height - 0.13, 0.063);
        for (let yy = -height / 2 + 0.18; yy < height / 2 - 0.11; yy += 0.19)
          box('wenyuan-sash', offset, y + yy, front, w - 0.08, 0.046, 0.06);
      });
    }
  }

  function fret(x, y, z, span, h) {
    const count = Math.ceil(span / 0.67);
    const pitch = span / count;
    for (const sign of [-1, 1]) box('wenyuan-post', x, y + (sign * h) / 2, z, span, 0.075, 0.1);
    for (let i = 0; i < count; i++) {
      const p = x + (i + 0.5 - count / 2) * pitch;
      box('wenyuan-post', p - pitch * 0.44, y, z, 0.075, h, 0.085);
      detail(() => {
        box('wenyuan-fret', p, y - h * 0.2, z, pitch * 0.69, 0.047, 0.1);
        box('wenyuan-fret', p, y + h * 0.2, z, pitch * 0.69, 0.047, 0.1);
        box('wenyuan-fret', p - pitch * 0.2, y + h * 0.1, z, 0.051, h * 0.58, 0.1);
        box('wenyuan-fret', p + pitch * 0.2, y - h * 0.1, z, 0.051, h * 0.58, 0.1);
      });
    }
  }

  for (const side of [-1, 1]) {
    for (const x of columns) {
      pillar(x, baseHeight, side * corniceZ, firstEave - baseHeight - 0.48, 0.24);
      pillar(x * 0.965, upperSill, side * upperZ, upperEave - upperSill - 0.44, 0.19);
      detail(() => {
        for (const [level, reach] of [
          [firstEave, corniceZ],
          [upperEave, upperZ],
        ]) {
          for (let i = 0; i < 4; i++) {
            box(
              'wenyuan-beam',
              x,
              level - 0.4 + i * 0.13,
              side * (reach + 0.09),
              0.35 + i * 0.21,
              0.16,
              0.44 + 0.27 * i,
            );
            box(
              'wenyuan-fret',
              x,
              level - 0.35 + i * 0.13,
              side * (reach + 0.29),
              0.19,
              0.08,
              0.25 + 0.16 * i,
            );
          }
        }
      });
    }

    for (let bay = 0; bay < columns.length - 1; bay++) {
      const w = columns[bay + 1] - columns[bay];
      const x = (columns[bay + 1] + columns[bay]) / 2;
      const frontDoor = bay === 3;
      const back = side < 0;
      const z = side * (back ? 5.37 : screenZ);
      box(
        'wenyuan-wall',
        x,
        (baseHeight + firstEave) / 2,
        z - side * 0.18,
        w,
        firstEave - baseHeight,
        0.18,
      );
      box(
        'wenyuan-wall',
        x,
        baseHeight + (frontDoor && !back ? 0.22 : 0.43),
        z,
        w,
        frontDoor && !back ? 0.44 : 0.86,
        0.34,
      );
      screen(x, baseHeight + 2.55, z, w - (bay === 0 ? 0.75 : 0.82), 2.77);
      box('wenyuan-wall', x, firstEave - 1.1, z, w, 0.69, 0.36);
      if (!back) {
        fret(x, firstEave - 0.95, corniceZ + 0.05, w - 0.5, 0.39);
        if (!frontDoor) fret(x, baseHeight + 0.49, corniceZ - 0.04, w - 0.53, 0.78);
      }
      const upperW = w * 0.965;
      box('wenyuan-wall', x * 0.965, upperSill + 1.45, side * (upperZ - 0.19), upperW, 2.95, 0.31);
      screen(x * 0.965, upperSill + 1.43, side * upperZ, upperW - 0.59, 1.94, true);
    }
    for (const [y, z, w] of [
      [firstEave - 0.38, corniceZ, 32],
      [upperEave - 0.38, upperZ, 30.9],
      [upperSill + 0.24, upperZ, 30.7],
    ]) {
      box('wenyuan-beam', 0, y, side * (z + 0.07), w, 0.31, 0.49);
      box('wenyuan-fret', 0, y - 0.12, side * (z + 0.33), w, 0.045, 0.032);
    }

    const x = side * 15.51;
    box('wenyuan-gable', x, (baseHeight + upperSill) / 2, 0, 0.44, upperSill - baseHeight, 13.9);
    box(
      'wenyuan-gable',
      side * 15.04,
      (upperSill + upperEave) / 2,
      0,
      0.42,
      upperEave - upperSill,
      10.83,
    );
    detail(() => {
      for (let y = baseHeight + 0.22; y < upperSill; y += 0.21)
        box('wenhua-mortar', side * 15.74, y, 0, 0.012, 0.013, 13.82);
      for (let y = upperSill + 0.18; y < upperEave; y += 0.21)
        box('wenhua-mortar', side * 15.26, y, 0, 0.012, 0.013, 10.76);
    });
  }

  // 西山墙的券门与小檐见于营造学社西立面实测图。
  const westDoor = new THREE.Shape();
  westDoor.moveTo(-0.59, 0);
  westDoor.lineTo(0.59, 0);
  westDoor.lineTo(0.59, 1.59);
  westDoor.absarc(0, 1.59, 0.59, 0, Math.PI, false);
  westDoor.closePath();
  append(
    'wenyuan-screen-shadow',
    new THREE.ShapeGeometry(westDoor, 12).rotateY(-Math.PI / 2).translate(-15.75, baseHeight, 5),
  );
  const arch = Array.from({ length: 16 }, (_, i) => {
    const angle = (i * Math.PI) / 15;
    return [-15.83, baseHeight + 1.59 + Math.sin(angle) * 0.64, 5 + Math.cos(angle) * 0.64];
  });
  beam('wenhua-stone', arch, 0.082);
  for (const sign of [-1, 1])
    box('wenhua-stone', -15.82, baseHeight + 0.795, 5 + sign * 0.64, 0.13, 1.59, 0.15);
  box('wenyuan-beam', -16.01, baseHeight + 2.44, 5, 0.52, 0.15, 1.68);
  beam(
    'wenyuan-glaze',
    [
      [-16.18, baseHeight + 2.62, 4.13],
      [-16.24, baseHeight + 2.57, 5],
      [-16.18, baseHeight + 2.62, 5.87],
    ],
    0.085,
  );

  addWuyingPlaque('文淵閣', upperEave - 0.43, upperZ + 0.52, (kind, geometry) => {
    append(kind, geometry.translate(plaqueX, 0, 0));
  });

  // 黑瓦面由绿色瓦带包边。两檐外缘各自向角上抬，腰檐在上层墙根收口。
  function roof({ outerX, innerX, outerZ, innerZ, rise, bottom, upper }) {
    const black = [];
    const glazed = [];
    const gable = [];
    const segments = 26;
    const strips = 16;
    const curve = (t) => 0.23 * t + 0.77 * t * t;
    const shoulder = 0.5;
    for (const isEnd of [false, true]) {
      if (isEnd && !upper) continue;
      for (const side of [-1, 1]) {
        const sample = (u, t) => {
          const x = THREE.MathUtils.lerp(outerX, innerX, upper ? Math.min(t / shoulder, 1) : t);
          const z = THREE.MathUtils.lerp(outerZ, innerZ, t);
          const y = bottom + rise * curve(t) + 0.58 * Math.abs(u) ** 9 * (1 - t) ** 4;
          return isEnd ? [side * x, y, u * z] : [u * x, y, side * z];
        };
        const flips = side === (isEnd ? 1 : -1);
        function quad(to, a, b, c, d, reverse = false) {
          to.push(...(flips !== reverse ? [a, c, b, b, c, d].flat() : [a, b, c, b, d, c].flat()));
        }
        for (let i = 0; i < segments; i++) {
          const u = (2 * i) / segments - 1;
          const v = (2 * (i + 1)) / segments - 1;
          for (let j = 0; j < strips; j++) {
            const low = j / strips;
            const high = (j + 1) / strips;
            const a = sample(u, low);
            const b = sample(v, low);
            const c = sample(u, high);
            const d = sample(v, high);
            if (upper && isEnd && low >= shoulder) {
              quad(gable, a, b, c, d);
              continue;
            }
            const green = j === 0 || j === strips - 1 || i === 0 || i === segments - 1;
            quad(green ? glazed : black, a, b, c, d);
            const underside = ([x, y, z]) => [x, y - 0.19, z];
            quad(black, underside(a), underside(b), underside(c), underside(d), true);
            if (j === 0) quad(glazed, underside(a), underside(b), a, b, true);
          }
        }
        const eave = Array.from({ length: 25 }, (_, i) => sample(i / 12 - 1, 0));
        beam(
          'wenyuan-glaze',
          eave.map(([x, y, z]) => [x, y + 0.045, z]),
          0.108,
        );

        detail(() => {
          const rows = Math.ceil(((isEnd ? outerZ : outerX) * 2) / 0.29);
          const tileEnd = new THREE.CylinderGeometry(1, 1, 1, 8);
          for (let i = 1; i < rows; i++) {
            const u = (i * 2) / rows - 1;
            const [x, y, z] = sample(u, 0);
            append(
              'wenyuan-tile-end',
              tileEnd
                .clone()
                .scale(0.077, 0.18, 0.077)
                .rotateX(isEnd ? 0 : Math.PI / 2)
                .rotateZ(isEnd ? Math.PI / 2 : 0)
                .translate(x + (isEnd ? side * 0.08 : 0), y + 0.025, z + (isEnd ? 0 : side * 0.08)),
            );
            const rafter = sample(u, 0.14);
            box(
              'wenyuan-beam',
              rafter[0],
              y - 0.25,
              rafter[2],
              isEnd ? 0.75 : 0.11,
              0.13,
              isEnd ? 0.11 : 0.9,
            );
          }
        });
        if (!isEnd) {
          for (const end of [-1, 1]) {
            beam(
              'wenyuan-glaze',
              Array.from({ length: 11 }, (_, i) => {
                const [x, y, z] = sample(end, i / 10);
                return [x, y + 0.13, z];
              }),
              upper ? 0.13 : 0.1,
            );
          }
        }
      }
    }
    for (const [role, positions] of [
      ['roof', black],
      ['wenyuan-glaze', glazed],
      ['wenyuan-gable', gable],
    ]) {
      if (!positions.length) continue;
      const roofGeometry = new THREE.BufferGeometry();
      roofGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const uv = [];
      for (let i = 0; i < positions.length; i += 3)
        uv.push(positions[i] * 3.4, positions[i + 2] * 1.8);
      roofGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      roofGeometry.computeVertexNormals();
      append(role, roofGeometry);
    }
    if (upper) {
      box('wenyuan-glaze', 0, bottom + rise + 0.18, 0, innerX * 2, 0.38, 0.47);
      box('wenyuan-fret', 0, bottom + rise + 0.32, 0, innerX * 1.96, 0.07, 0.5);
      for (const side of [-1, 1]) {
        const x = side * innerX;
        const y = bottom + rise + 0.18;
        beam(
          'wenyuan-glaze',
          [
            [x - side * 0.36, y, 0],
            [x, y + 0.31, 0],
            [x + side * 0.22, y + 0.66, 0],
            [x - side * 0.03, y + 0.92, 0],
          ],
          0.24,
        );
      }
    }
  }
  roof({
    outerX: width * 0.46,
    innerX: 15.35,
    outerZ: 9.16,
    innerZ: 5.28,
    rise: 1.22,
    bottom: firstEave,
    upper: false,
  });
  roof({
    outerX: width / 2,
    innerX: 13.91,
    outerZ: 7.77,
    innerZ: 0,
    rise: 3.62,
    bottom: upperEave,
    upper: true,
  });
}
