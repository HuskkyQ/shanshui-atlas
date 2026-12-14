import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 乾清门的主体：五开间、三进深。平台、台阶、夹道和鎏金铜狮由
// qianqing-gate-platform.js 负责；这里只生成门屋本身，便于保持两者比例独立。
export function addQianqingGate(spec, append) {
  const { width: w, depth: d, baseHeight: floor, columnWidth, columnDepth, roofRise } = spec;
  const bayWeights = [0.87, 1, 1.18, 1, 0.87];
  const unit = columnWidth / bayWeights.reduce((sum, value) => sum + value, 0);
  const xs = [-columnWidth / 2];
  bayWeights.forEach((value) => xs.push(xs.at(-1) + value * unit));
  const zs = Array.from({ length: 4 }, (_, i) => columnDepth / 2 - (columnDepth * i) / 3);
  const eaveY = spec.roofTop - roofRise - 0.55;
  const bodyHeight = eaveY - floor - 1.02;
  const doorHeight = bodyHeight * 0.75;
  const rearColumnZ = zs[3];
  // 北檐廊约占一个进深开间的四分之三，门扇和梢间后墙同在廊内。
  const doorZ = THREE.MathUtils.lerp(rearColumnZ, zs[2], 0.75);
  const box = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(1, 1.06, 1, 12);
  const sphere = new THREE.SphereGeometry(1, 8, 6);
  const doorRing = new THREE.TorusGeometry(0.11, 0.018, 5, 12);
  const matrix = new THREE.Matrix4();

  function place(kind, template, x, y, z, sx = 1, sy = 1, sz = 1) {
    matrix.compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion(),
      new THREE.Vector3(sx, sy, sz),
    );
    append(kind, template.clone().applyMatrix4(matrix));
  }
  const block = (kind, x, y, z, sx, sy, sz) => place(kind, box, x, y, z, sx, sy, sz);
  function outline(kind, x, y, z, width, height, stroke) {
    for (const sign of [-1, 1]) {
      block(kind, x + (sign * width) / 2, y, z, stroke, height, 0.022);
      block(kind, x, y + (sign * height) / 2, z, width + stroke, stroke, 0.022);
    }
  }
  function tube(kind, points, radius = 0.075, segments = 18) {
    append(
      kind,
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))),
        segments,
        radius,
        5,
        false,
      ),
    );
  }
  function column(x, z) {
    const rear = z === rearColumnZ;
    const radius = rear ? 0.46 : 0.42;
    const kind = rear ? 'qianqing-rear-column' : 'qianqing-column';
    place(kind, cylinder, x, floor + bodyHeight / 2, z, radius, bodyHeight, radius);
    block('stone', x, floor + 0.08, z, 1.02, 0.16, 1.02);
    place('stone', cylinder, x, floor + 0.22, z, 0.67, 0.28, 0.67);
  }
  function lattice(cx, z, width, height, bottom = floor) {
    block('qianqing-wall', cx, bottom + height / 2, z, width, height, 0.24);
    block(
      'qianqing-recess',
      cx,
      bottom + height * 0.55,
      z + 0.14,
      width * 0.88,
      height * 0.72,
      0.045,
    );
    for (let i = 0; i <= 8; i++)
      block(
        'qianqing-wood',
        cx + (i / 8 - 0.5) * width * 0.9,
        bottom + height * 0.55,
        z + 0.19,
        0.055,
        height * 0.73,
        0.055,
      );
    for (let i = 0; i <= 5; i++)
      block(
        'qianqing-wood',
        cx,
        bottom + height * (0.2 + i * 0.14),
        z + 0.2,
        width * 0.9,
        0.055,
        0.055,
      );
  }
  function doors(cx, z, width, isMiddle) {
    const clear = width * 0.9;
    block('qianqing-wood', cx, floor + doorHeight + 0.41, z, width + 0.13, 0.82, 0.45);
    block('qianqing-recess', cx, floor + doorHeight / 2, z - 0.18, width - 0.16, doorHeight, 0.14);
    const leafTop = doorHeight * (isMiddle ? 0.98 : 0.9);
    const lintelZ = z - 0.34;
    block(
      'qianqing-wood',
      cx,
      floor + (doorHeight + leafTop + 0.46) / 2,
      lintelZ,
      clear,
      doorHeight - leafTop + 0.46,
      0.22,
    );
    outline(
      'qianqing-trim',
      cx,
      floor + doorHeight + 0.22,
      lintelZ - 0.12,
      clear * 0.9,
      0.32,
      0.046,
    );
    for (const side of [-1, 1]) {
      const leafX = cx + side * clear * 0.25;
      block('qianqing-door', leafX, floor + doorHeight / 2, z, clear * 0.48, doorHeight, 0.53);
      for (const line of [-1, 1]) {
        block(
          'qianqing-bronze-dark',
          leafX + line * clear * 0.215,
          floor + doorHeight / 2,
          z + 0.276,
          0.05,
          doorHeight - 0.28,
          0.026,
        );
        block(
          'qianqing-bronze-dark',
          leafX,
          floor + doorHeight * (0.5 + 0.455 * line),
          z + 0.276,
          clear * 0.43,
          0.05,
          0.026,
        );
      }
      const stileX = cx + side * clear * 0.424;
      const stileWidth = clear * 0.15;
      block('qianqing-rear-door', stileX, floor + leafTop / 2, z - 0.31, stileWidth, leafTop, 0.17);
      const leafWidth = clear * 0.346;
      const rearLeafX = cx + side * (leafWidth / 2 + 0.026);
      block(
        'qianqing-rear-door',
        rearLeafX,
        floor + leafTop / 2,
        z - 0.279,
        leafWidth,
        leafTop - 0.05,
        0.082,
      );
      for (const [bottom, top] of [
        [0.035, 0.22],
        [0.25, 0.36],
        [0.39, 0.965],
      ]) {
        outline(
          'qianqing-trim',
          stileX,
          floor + ((top + bottom) / 2) * leafTop,
          z - 0.402,
          stileWidth - 0.18,
          (top - bottom) * leafTop,
          0.045,
        );
      }
      for (const height of [0.085, 0.93]) {
        for (const offset of [-0.26, 0.26]) {
          const x = rearLeafX + offset * leafWidth;
          const y = floor + leafTop * height;
          block('qianqing-bronze-dark', x, y, z - 0.335, leafWidth * 0.36, 0.19, 0.033);
          for (const end of [-1, 1])
            place(
              'qianqing-bronze-dark',
              sphere,
              x + end * leafWidth * 0.14,
              y,
              z - 0.356,
              0.036,
              0.036,
              0.026,
            );
        }
      }
      const ringX = cx + side * 0.16;
      const ringY = floor + leafTop * 0.33;
      block('qianqing-bronze-dark', ringX, ringY + 0.1, z - 0.342, 0.16, 0.22, 0.064);
      place('qianqing-bronze', doorRing, ringX, ringY, z - 0.393);
      for (let row = 0; row < 7; row++)
        for (let col = 0; col < 5; col++)
          place(
            'qianqing-bronze-dark',
            sphere,
            leafX + (col / 4 - 0.5) * clear * 0.37,
            floor + doorHeight * (0.16 + row * 0.12),
            z + 0.289,
            0.052,
            0.052,
            0.026,
          );
    }
  }

  // 前厅通透，后檐六柱立在门扇与梢间墙之前。
  for (const z of zs) for (const x of xs) column(x, z);

  function sideLattice(x, cz, width, height, bottom = floor) {
    block('qianqing-wall', x, bottom + height / 2, cz, 0.24, height, width);
    block(
      'qianqing-recess',
      x + Math.sign(x) * 0.14,
      bottom + height * 0.55,
      cz,
      0.045,
      height * 0.72,
      width * 0.88,
    );
    for (let i = 0; i <= 8; i++)
      block(
        'qianqing-wood',
        x + Math.sign(x) * 0.19,
        bottom + height * 0.55,
        cz + (i / 8 - 0.5) * width * 0.9,
        0.055,
        height * 0.73,
        0.055,
      );
    for (let i = 0; i <= 5; i++)
      block(
        'qianqing-wood',
        x + Math.sign(x) * 0.2,
        bottom + height * (0.2 + i * 0.14),
        cz,
        0.055,
        0.055,
        width * 0.9,
      );
  }

  const endBayHeight = bodyHeight * 0.82;
  const brickHeight = 1.08;
  for (const i of [0, 4]) {
    const cx = (xs[i] + xs[i + 1]) / 2;
    const span = xs[i + 1] - xs[i] - 0.15;
    for (const z of [columnDepth / 2 + 0.04, doorZ]) {
      block('qianqing-brick', cx, floor + brickHeight / 2, z, span, brickHeight, 0.32);
      block('qianqing-wood', cx, eaveY - 1.45, z, span, 0.84, 0.29);
    }
    lattice(cx, columnDepth / 2 + 0.04, span, endBayHeight, floor + brickHeight);
    block(
      'qianqing-rear-plaster',
      cx,
      floor + brickHeight + endBayHeight / 2,
      doorZ,
      span,
      endBayHeight,
      0.24,
    );
  }
  for (let i = 1; i <= 3; i++) {
    const bay = xs[i + 1] - xs[i];
    doors((xs[i] + xs[i + 1]) / 2, doorZ, bay, i === 2);
  }
  for (const x of xs.slice(1, -1))
    block('qianqing-wood', x, floor + bodyHeight / 2, doorZ - 0.07, 0.47, bodyHeight, 0.57);
  const transomBottom = floor + doorHeight + 0.81;
  const transomHeight = eaveY - 0.38 - transomBottom;
  block(
    'qianqing-wood',
    0,
    transomBottom + transomHeight / 2,
    doorZ,
    xs[4] - xs[1],
    transomHeight,
    0.32,
  );
  const returnStart = rearColumnZ + 0.14;
  const returnEnd = zs[2] + 0.09;
  const latticeBottom = floor + 0.38;
  const latticeHeight = bodyHeight * 0.72;
  const latticeTop = latticeBottom + latticeHeight;
  const wallHead = eaveY - 0.72;
  const returnTop = floor + brickHeight + endBayHeight;
  for (const side of [-1, 1]) {
    const x = (side * columnWidth) / 2;
    for (let i = 0; i < 2; i++) {
      const z = (zs[i] + zs[i + 1]) / 2;
      const bayDepth = zs[i] - zs[i + 1];
      sideLattice(x, z, bayDepth - 0.13, latticeHeight, latticeBottom);
      block(
        'qianqing-brick',
        x,
        (floor + latticeBottom) / 2,
        z,
        0.27,
        latticeBottom - floor,
        bayDepth,
      );
      block(
        'qianqing-wood',
        x,
        (latticeTop + wallHead) / 2,
        z,
        0.25,
        wallHead - latticeTop,
        bayDepth,
      );
    }
    const returnDepth = returnEnd - returnStart;
    const returnZ = (returnEnd + returnStart) / 2;
    block('qianqing-brick', x, floor + brickHeight / 2, returnZ, 0.3, brickHeight, returnDepth);
    block(
      'qianqing-rear-plaster',
      x,
      floor + brickHeight + endBayHeight / 2,
      returnZ,
      0.28,
      endBayHeight,
      returnDepth,
    );
    block(
      'qianqing-wood',
      x,
      (returnTop + wallHead) / 2,
      (returnStart + zs[2]) / 2,
      0.25,
      wallHead - returnTop,
      zs[2] - returnStart,
    );
    block(
      'qianqing-paint',
      x - side * 0.17,
      floor + brickHeight + endBayHeight / 2,
      doorZ - 0.18,
      0.07,
      endBayHeight,
      0.17,
    );
  }

  const porchStart = rearColumnZ - 0.34;
  const porchDepth = doorZ - porchStart;
  const porchZ = porchStart + porchDepth / 2;
  block('bracket-dark', 0, eaveY - 0.99, porchZ, columnWidth, 0.16, porchDepth);
  const pavingWidth = columnWidth - 0.28;
  block('qianqing-brick', 0, floor + 0.008, porchZ, pavingWidth, 0.016, porchDepth);
  const slabCount = Math.ceil(pavingWidth / 1.7);
  const slabWidth = pavingWidth / slabCount;
  const rows = 4;
  const slabDepth = porchDepth / rows;
  for (let row = 0; row < rows; row++) {
    const z = porchStart + (row + 0.5) * slabDepth;
    for (let i = 0; i < slabCount; i++)
      block(
        'qianqing-tread',
        (i + 0.5 - slabCount / 2) * slabWidth,
        floor + 0.023,
        z,
        slabWidth - 0.042,
        0.016,
        slabDepth - 0.042,
      );
  }

  block('bracket-dark', 0, eaveY - 0.29, 0, columnWidth + 1.2, 0.38, columnDepth + 1.1);
  for (const x of xs) block('qianqing-wood', x, eaveY - 1.17, 0, 0.53, 0.49, columnDepth + 0.8);
  // The solid architrave and stacked blocks close the gap between posts and eaves.
  for (const side of [-1, 1]) {
    const z = side * (columnDepth / 2 + 0.14);
    block('qianqing-wood', 0, eaveY - 0.79, z, columnWidth + 0.6, 1.06, 0.65);
    block('qianqing-paint', 0, eaveY - 0.92, z + side * 0.38, columnWidth + 0.5, 0.53, 0.13);
    block('qianqing-trim', 0, eaveY - 1.2, z + side * 0.46, columnWidth + 0.5, 0.065, 0.09);
    for (let i = 0; i < 5; i++) {
      const bay = xs[i + 1] - xs[i];
      const cx = (xs[i] + xs[i + 1]) / 2;
      if (side > 0) {
        block('qianqing-trim', cx, eaveY - 0.9, z + 0.47, bay * 0.68, 0.36, 0.048);
        block('qianqing-blue', cx, eaveY - 0.9, z + 0.5, bay * 0.64, 0.24, 0.035);
      } else {
        const paintY = eaveY - 0.98;
        const paintZ = z - 0.56;
        block('qianqing-rear-paint', cx, paintY, paintZ, bay - 0.18, 0.88, 0.08);
        block('qianqing-paint', cx, paintY, paintZ - 0.045, bay * 0.73, 0.57, 0.025);
        outline('qianqing-rear-inlay', cx, paintY, paintZ - 0.064, bay - 0.38, 0.69, 0.044);
        for (const end of [-1, 1]) {
          const x = cx + end * bay * 0.414;
          outline('qianqing-rear-inlay', x, paintY, paintZ - 0.064, bay * 0.09, 0.47, 0.037);
        }
        for (const fraction of [-0.25, 0, 0.25]) {
          const x = cx + bay * fraction;
          for (const end of [-1, 1]) {
            tube(
              'qianqing-rear-inlay',
              [
                [0, -0.11],
                [0.2, 0.04],
                [0.38, 0.13],
                [0.61, 0.11],
                [0.68, -0.015],
                [0.53, -0.08],
              ].map(([dx, dy]) => [x + end * dx, paintY + dy, paintZ - 0.073]),
              0.019,
              12,
            );
          }
        }
        const edge = bay / 2 - 0.22;
        const profile = new THREE.Shape();
        profile.moveTo(-edge, 0);
        profile.lineTo(edge, 0);
        profile.lineTo(edge, -0.53);
        profile.quadraticCurveTo(edge - 0.42, -0.53, edge - 0.74, -0.23);
        profile.quadraticCurveTo(edge - 0.92, -0.13, edge - 1.27, -0.13);
        profile.lineTo(-edge + 1.27, -0.13);
        profile.quadraticCurveTo(-edge + 0.92, -0.13, -edge + 0.74, -0.23);
        profile.quadraticCurveTo(-edge + 0.42, -0.53, -edge, -0.53);
        profile.closePath();
        append(
          'qianqing-rear-paint',
          new THREE.ExtrudeGeometry(profile, { depth: 0.19, bevelEnabled: false, curveSegments: 5 })
            .rotateY(Math.PI)
            .translate(cx, eaveY - 1.23, rearColumnZ - 0.12),
        );
      }
      for (const t of [0.08, 0.29, 0.5, 0.71, 0.92]) {
        const x = xs[i] + bay * t;
        for (let row = 0; row < 3; row++) {
          block(
            'qianqing-paint',
            x,
            eaveY - 0.57 + row * 0.16,
            z + side * (0.28 + row * 0.15),
            0.36 + row * 0.18,
            0.15,
            0.64 + row * 0.17,
          );
          block(
            'qianqing-trim',
            x,
            eaveY - 0.54 + row * 0.16,
            z + side * (0.64 + row * 0.24),
            0.24,
            0.055,
            0.08,
          );
        }
      }
    }
  }
  for (const side of [-1, 1])
    block(
      'qianqing-paint',
      side * (columnWidth / 2 + 0.16),
      eaveY - 0.55,
      0,
      0.32,
      0.72,
      columnDepth + 0.35,
    );

  const roof = createPalaceRoofGeometry({
    width: w,
    depth: d,
    rise: roofRise,
    type: 'gableHip',
    steps: 28,
    includeGableWalls: false,
  });
  roof.translate(0, eaveY, 0);
  append('roof', roof);
  const { hips, eaves } = roof.userData.profile;
  const ridge = w * 0.36;
  const skirt = roofRise * 0.34;
  const gableEdge = [...hips[2], ...hips[6].slice(0, -1).reverse()];
  for (const side of [-1, 1]) {
    for (const [kind, scaleX, scaleY, base, offset] of [
      ['qianqing-gable-frame', 1, 1, 0, 0],
      ['qianqing-gable-panel', 0.82, 0.78, 0.15, 0.019],
    ]) {
      const shape = new THREE.Shape(
        gableEdge.map(([, y, z]) => new THREE.Vector2(z * scaleX, (y - skirt) * scaleY)),
      );
      append(
        kind,
        new THREE.ShapeGeometry(shape)
          .rotateY((side * Math.PI) / 2)
          .translate(side * (ridge + offset), eaveY + skirt + base, 0),
      );
    }
  }
  for (const line of [...hips, eaves[0], eaves[2]])
    tube(
      'qianqing-trim',
      line.map(([x, y, z]) => [x, eaveY + y + 0.08, z]),
      0.11,
    );
  block('qianqing-trim', 0, eaveY + roofRise + 0.07, 0, ridge * 2, 0.2, 0.29);
  for (const side of [-1, 1]) {
    tube(
      'qianqing-trim',
      [
        [side * ridge, eaveY + roofRise, 0],
        [side * (ridge + 0.29), eaveY + roofRise + 0.35, 0],
        [side * (ridge + 0.17), eaveY + roofRise + 0.57, 0],
      ],
      0.16,
    );
    place(
      'qianqing-trim',
      sphere,
      side * (ridge + 0.16),
      eaveY + roofRise + 0.57,
      0,
      0.18,
      0.22,
      0.17,
    );
    const count = Math.ceil(w / 0.37);
    const curve = (t) => 0.18 * t + 0.82 * t * t;
    const endCount = Math.ceil(d / 0.37);
    const endEave = [];
    for (let i = 0; i <= endCount; i++) {
      const s = (i / endCount) * 2 - 1;
      const points = Array.from({ length: 13 }, (_, j) => {
        const t = j / 12;
        const lift = roofRise * 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5;
        return [
          side * THREE.MathUtils.lerp(w / 2, ridge, t),
          eaveY + skirt * curve(t) + lift + 0.046,
          s * THREE.MathUtils.lerp(d / 2, d / 4, t),
        ];
      });
      tube('tile', points, 0.06, 16);
      const [x, y, z] = points[0];
      endEave.push([x, y + 0.03, z]);
      place('qianqing-trim', sphere, x + side * 0.05, y - 0.07, z, 0.085, 0.09, 0.09);
    }
    tube('qianqing-trim', endEave, 0.11, 25);
    for (let i = 0; i <= count; i++) {
      const s = (i / count) * 2 - 1;
      const points = Array.from({ length: 13 }, (_, j) => {
        const t = j / 12;
        const lift = roofRise * 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5;
        return [
          s * THREE.MathUtils.lerp(w / 2, ridge, t),
          eaveY + skirt * curve(t) + lift + 0.046,
          side * THREE.MathUtils.lerp(d / 2, d / 4, t),
        ];
      });
      for (let j = 1; j <= 10; j++) {
        const t = j / 10;
        points.push([
          s * ridge,
          eaveY + roofRise * (0.34 + 0.66 * curve(t)) + 0.046,
          ((side * d) / 4) * (1 - t),
        ]);
      }
      tube('tile', points, 0.06, 24);
      const [x, y, z] = points[0];
      place('qianqing-trim', sphere, x, y - 0.07, z + side * 0.05, 0.09, 0.09, 0.085);
    }
  }
  for (const line of [hips[0], hips[1], hips[4], hips[5]]) {
    for (let i = 1; i <= 7; i++) {
      const [x, y, z] = line[i];
      place('qianqing-trim', sphere, x, eaveY + y + 0.19, z, 0.105, 0.19, 0.1);
      place(
        'qianqing-trim',
        sphere,
        x + Math.sign(x) * 0.06,
        eaveY + y + 0.34,
        z,
        0.075,
        0.08,
        0.071,
      );
    }
  }

  const plaqueY = floor + doorHeight + 0.87;
  block('qianqing-wood', 0, plaqueY, doorZ + 0.32, 1.29, 1.61, 0.2);
  block('qianqing-trim', 0, plaqueY, doorZ + 0.435, 1.04, 1.34, 0.064);
  block('qianqing-plaque', 0, plaqueY, doorZ + 0.478, 0.9, 1.2, 0.042);
  const characters = [
    [
      [0, 0.15, 0.23, 0.025],
      [-0.066, 0.02, 0.029, 0.24],
      [0.048, 0.031, 0.1, 0.026],
      [0.09, -0.067, 0.024, 0.16],
    ],
    [
      [-0.08, 0.083, 0.11, 0.021],
      [-0.08, 0.01, 0.024, 0.2],
      [0.064, 0.072, 0.128, 0.027],
      [0.066, -0.049, 0.105, 0.027],
      [0.123, 0.013, 0.022, 0.14],
    ],
    [
      [0, 0.097, 0.228, 0.024],
      [-0.108, 0, 0.022, 0.207],
      [0.108, 0, 0.022, 0.207],
      [0, 0.013, 0.18, 0.021],
      [0.009, 0.052, 0.023, 0.1],
    ],
  ];
  for (const [row, strokes] of characters.entries())
    for (const [x, y, width, height] of strokes)
      block('qianqing-trim', x, plaqueY + (1 - row) * 0.36 + y, doorZ + 0.51, width, height, 0.027);

  box.dispose();
  cylinder.dispose();
  sphere.dispose();
  doorRing.dispose();
}
