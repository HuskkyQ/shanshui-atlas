import * as THREE from 'three';
import { addBaoheHallRoof } from './baohe-hall-roof.js';

export function addBaoheHall(spec, append) {
  const { width, depth, wallHeight, baseHeight: floor, roofRise: upperRise } = spec;
  const columnWidth = width * 0.84;
  const columnDepth = depth * 0.76;
  const frontZ = columnDepth / 2;
  const doorZ = frontZ - 4.2;
  const sideWallInset = 0.52;
  const columnTop = floor + wallHeight;
  const lowerEave = columnTop + 0.58;
  const lowerRise = 1.95;
  const upperEave = 10.65;
  const drumWidth = width * 0.65;
  const drumDepth = depth * 0.58;
  // Column-head centers in the south panorama: the middle gap is wider and
  // both corner bays are distinctly shorter than the six intermediate bays.
  const weights = [0.57, 1, 1, 1, 1.31, 1, 1, 1, 0.57];
  const bayUnit = columnWidth / weights.reduce((sum, weight) => sum + weight, 0);
  const xs = [-columnWidth / 2];
  for (const weight of weights) xs.push(xs.at(-1) + weight * bayUnit);
  const zs = Array.from({ length: 6 }, (_, i) => columnDepth * (i / 5 - 0.5));
  const box = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(1, 1.04, 1, 14);
  const matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);

  function block(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, box.clone().scale(w, h, d).translate(x, y, z).rotateY(turn));
  }
  function column(x, z, radius = 0.37) {
    append(
      'wood',
      cylinder
        .clone()
        .scale(radius, wallHeight, radius)
        .translate(x, floor + wallHeight / 2, z),
    );
    block('stone', x, floor + 0.075, z, radius * 2.7, 0.15, radius * 2.7);
    append(
      'stone',
      cylinder
        .clone()
        .scale(radius * 1.17, 0.11, radius * 1.17)
        .translate(x, floor + 0.155, z),
    );
  }
  function line(kind, x0, y0, x1, y1, z, size, turn) {
    const axis = new THREE.Vector3(x1 - x0, y1 - y0, 0);
    const length = axis.length();
    matrix.compose(
      new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, z),
      new THREE.Quaternion().setFromUnitVectors(up, axis.normalize()),
      new THREE.Vector3(size, length, size),
    );
    append(kind, box.clone().applyMatrix4(matrix).rotateY(turn));
  }

  const baseDepth = columnDepth + 1.4;
  block('platform-body', 0, floor * 0.44, 0, columnWidth + 1.35, floor * 0.88, baseDepth);
  block('stone', 0, floor - 0.08, 0, columnWidth + 1.6, 0.16, baseDepth + 0.16);
  for (const sign of [-1, 1]) {
    for (let step = 0; step < 4; step++) {
      const top = (floor * (step + 1)) / 4;
      block(
        'platform-steps',
        0,
        top / 2,
        sign * (baseDepth / 2 + (3.5 - step) * 0.36),
        sign < 0 ? 4.15 : bayUnit * 1.17,
        top,
        0.36,
      );
    }
    for (const x of xs) column(x, sign * frontZ);
    for (const z of zs.slice(1, -1)) column((sign * columnWidth) / 2, z);
  }
  for (const x of xs.slice(1, -1)) column(x, doorZ, 0.29);

  function paintedBand(posts, z, y, height, turn) {
    const span = posts.at(-1) - posts[0];
    block('zhonghe-paint', 0, y, z, span + 0.62, height, 0.48, turn);
    for (const offset of [-0.43, 0.43])
      block('zhonghe-inlay', 0, y + height * offset, z + 0.25, span + 0.52, 0.038, 0.045, turn);
    for (let bay = 0; bay < posts.length - 1; bay++) {
      const width = posts[bay + 1] - posts[bay];
      for (const [fraction, proportion] of [
        [0.15, 0.19],
        [0.5, 0.47],
        [0.85, 0.19],
      ]) {
        const x = posts[bay] + width * fraction;
        const w = width * proportion;
        block('bracket-dark', x, y, z + 0.247, w, height * 0.57, 0.035, turn);
        for (const sign of [-1, 1]) {
          block('zhonghe-inlay', x, y + sign * height * 0.28, z + 0.273, w, 0.028, 0.032, turn);
          block(
            'zhonghe-inlay',
            x + (sign * w) / 2,
            y,
            z + 0.273,
            0.033,
            height * 0.58,
            0.032,
            turn,
          );
        }
      }
    }
  }

  function brackets(span, z, y, turn, levels) {
    const count = Math.ceil(span / 0.82);
    for (let i = 0; i <= count; i++) {
      const x = span * (i / count - 0.5);
      for (let level = 0; level < levels; level++) {
        const reach = 0.24 + level * 0.14;
        const top = y + level * 0.065;
        block(
          'bracket-dark',
          x,
          top,
          z + (reach - 0.34) / 2,
          0.28 + level * 0.075,
          0.11,
          reach + 0.34,
          turn,
        );
        block('zhonghe-inlay', x, top, z + reach, 0.092, 0.061, 0.028, turn);
      }
    }
  }

  function lattice(x, z, width, window, turn, leaves = 4) {
    const head = columnTop - 1.05;
    const sill = floor + (window ? 1.37 : 0.82);
    block('wood', x, (floor + columnTop) / 2, z, width, wallHeight, 0.28, turn);
    if (window)
      block('zhonghe-brick', x, (floor + sill) / 2, z + 0.12, width, sill - floor, 0.22, turn);
    const leafWidth = width / leaves;
    for (let leaf = 0; leaf < leaves; leaf++) {
      const u = x + (leaf + 0.5 - leaves / 2) * leafWidth;
      const clear = leafWidth - 0.18;
      const mid = (sill + head) / 2;
      block('screen', u, mid, z + 0.17, clear, head - sill, 0.095, turn);
      block('dark', u + clear / 2, mid, z + 0.23, 0.058, head - sill, 0.064, turn);
      for (const y of [sill, head]) {
        block('dark', u, y, z + 0.23, clear, 0.09, 0.058, turn);
        block('gold', u, y + 0.11, z + 0.231, clear * 0.65, 0.034, 0.028, turn);
      }
      for (const slope of [-0.68, 0.68]) {
        const height = head - sill - 0.32;
        for (let start = -height; start < clear + height; start += 0.225) {
          const a = -start / slope;
          const b = (clear - start) / slope;
          const from = Math.max(0, Math.min(a, b));
          const to = Math.min(height, Math.max(a, b));
          if (to - from < 0.03) continue;
          line(
            'wood',
            u - clear / 2 + start + slope * from,
            sill + 0.16 + from,
            u - clear / 2 + start + slope * to,
            sill + 0.16 + to,
            z + 0.234,
            0.027,
            turn,
          );
        }
      }
      if (!window) {
        block('screen', u, floor + 0.4, z + 0.16, clear, 0.57, 0.085, turn);
        block('gold', u, floor + 0.42, z + 0.22, clear * 0.62, 0.032, 0.033, turn);
      }
    }
  }

  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const side = Math.abs(turn) === Math.PI / 2;
    const posts = side ? zs : xs;
    const span = side ? columnDepth : columnWidth;
    const z = (side ? columnWidth : columnDepth) / 2;
    paintedBand(posts, z, columnTop + 0.19, 0.38, turn);
    paintedBand(posts, z, columnTop + 0.57, 0.45, turn);
    brackets(span, z, columnTop + 0.71, turn, 4);
    for (let bay = 0; bay < posts.length - 1; bay++) {
      const width = posts[bay + 1] - posts[bay];
      const x = (posts[bay + 1] + posts[bay]) / 2;
      for (const sign of [-1, 1]) {
        const u = posts[bay + (sign < 0 ? 1 : 0)];
        const reach = Math.min(1.45, width * 0.42) * sign;
        const shape = new THREE.Shape();
        shape.moveTo(u, columnTop + 0.03);
        shape.lineTo(u + reach, columnTop + 0.03);
        shape.quadraticCurveTo(
          u + reach * 0.77,
          columnTop - 0.44,
          u + reach * 0.45,
          columnTop - 0.45,
        );
        shape.quadraticCurveTo(u + reach * 0.22, columnTop - 0.69, u, columnTop - 0.66);
        shape.closePath();
        append(
          'zhonghe-inlay',
          new THREE.ExtrudeGeometry(shape, { depth: 0.23, bevelEnabled: false, curveSegments: 6 })
            .translate(0, 0, z - 0.01)
            .rotateY(turn),
        );
      }
      if (turn === 0 && (bay === 0 || bay === posts.length - 2)) {
        const outward = Math.sign(x);
        const innerPost = posts[bay === 0 ? 1 : bay];
        const innerEdge = innerPost - outward * 0.28;
        const outerEdge = outward * (columnWidth / 2 - sideWallInset + 0.1);
        lattice((innerEdge + outerEdge) / 2, doorZ, Math.abs(outerEdge - innerEdge), false, 0, 2);
        continue;
      }
      // The north elevation has three central door bays. The six outer bays
      // are solid red wall panels, with a low dark-stone base under the wall.
      // Keep this on the same recessed line as the existing rear grille so
      // the doors remain behind the rear columns and align with the porch.
      if (turn === Math.PI) {
        const rearZ = z - sideWallInset;
        // Run each flank as one wall through the column lines. The extra
        // width closes the seams at each pier instead of leaving dark gaps.
        if (bay < 3 || bay > 5) {
          if (bay !== 0 && bay !== 6) continue;
          const flankStart = bay === 0 ? posts[0] : posts[6];
          const flankEnd = bay === 0 ? posts[3] : posts[9];
          const flankX = (flankStart + flankEnd) / 2;
          const panelWidth = flankEnd - flankStart + 0.66;
          const plinthHeight = 0.86;
          // Extend to the outside face of the flanking columns so the rear
          // silhouette reads as one continuous wall from the oblique view.
          const wallDepth = 1.8;
          block(
            'rear-mortar',
            flankX,
            floor + plinthHeight / 2,
            rearZ,
            panelWidth,
            plinthHeight,
            wallDepth,
            turn,
          );
          block(
            'rear-wall',
            flankX,
            floor + plinthHeight + (wallHeight - plinthHeight) / 2,
            rearZ,
            panelWidth,
            wallHeight - plinthHeight,
            wallDepth,
            turn,
          );
        } else {
          lattice(x, rearZ, width + 0.02, false, turn);
        }
        continue;
      }
      const frontSideBay = side && (turn > 0 ? bay === 0 : bay === posts.length - 2);
      if (frontSideBay) {
        // The warm panel faces into the porch from the end wall, along its depth.
        const face = z - sideWallInset;
        const panelWidth = width - 0.3;
        const plinthHeight = wallHeight * 0.26;
        const panelTop = wallHeight * 0.92;
        const panelHeight = panelTop - plinthHeight;
        const panelY = floor + plinthHeight + panelHeight / 2;
        const headHeight = wallHeight - panelTop;
        block(
          'baohe-end-plinth',
          x,
          floor + plinthHeight / 2,
          face + 0.13,
          panelWidth,
          plinthHeight,
          0.26,
          turn,
        );
        block('baohe-end-frame', x, panelY, face + 0.16, panelWidth, panelHeight, 0.26, turn);
        block(
          'baohe-end-panel',
          x,
          panelY,
          face + 0.014,
          panelWidth - 0.34,
          panelHeight - 0.24,
          0.04,
          turn,
        );
        block(
          'bracket-dark',
          x,
          columnTop - headHeight / 2,
          face + 0.19,
          panelWidth,
          headHeight,
          0.25,
          turn,
        );

        const courseHeight = plinthHeight / 7;
        for (let course = 0; course < 7; course++) {
          const y = floor + course * courseHeight;
          if (course > 0)
            block('baohe-end-joint', x, y, face - 0.002, panelWidth, 0.016, 0.009, turn);
          for (let u = 0.32 + (course % 2) * 0.32; u < panelWidth; u += 0.64)
            block(
              'baohe-end-joint',
              x - panelWidth / 2 + u,
              y + courseHeight / 2,
              face - 0.002,
              0.016,
              courseHeight,
              0.009,
              turn,
            );
        }
      } else {
        lattice(
          x,
          turn === 0 ? doorZ : z - sideWallInset,
          width - 0.56,
          side || bay < 2 || bay > 6,
          turn,
        );
      }
    }

    const upperSpan = side ? drumDepth : drumWidth;
    const upperZ = (side ? drumWidth : drumDepth) / 2;
    const upperPosts = posts.map((x) => (x * upperSpan) / span);
    block('bracket-dark', 0, 10.41, upperZ, upperSpan + 0.23, 2.08, 0.4, turn);
    paintedBand(upperPosts, upperZ, 9.88, 0.63, turn);
    brackets(upperSpan, upperZ, 10.32, turn, 6);
  }

  const signZ = drumDepth / 2 + 0.58;
  block('wood', 0, 10.13, signZ, 1.86, 1.86, 0.18);
  block('zhonghe-plaque', 0, 10.13, signZ + 0.11, 1.37, 1.57, 0.09);
  for (const sign of [-1, 1]) {
    block('gold', 0, 10.13 + sign * 0.84, signZ + 0.16, 1.75, 0.062, 0.06);
    block('gold', sign * 0.81, 10.13, signZ + 0.16, 0.062, 1.7, 0.06);
  }
  const signGlyphs = [
    [
      [-0.13, 0.16, -0.23, -0.03],
      [-0.18, 0.05, -0.18, -0.16],
      [-0.04, 0.14, 0.18, 0.14],
      [0.18, 0.14, 0.18, 0.05],
      [0.18, 0.05, -0.04, 0.05],
      [-0.04, 0.05, -0.04, 0.14],
      [0.06, 0.06, 0.06, -0.17],
      [-0.09, -0.04, 0.21, -0.04],
      [0.06, -0.05, -0.08, -0.15],
      [0.06, -0.05, 0.21, -0.15],
    ],
    [
      [-0.2, 0.12, -0.03, 0.16],
      [-0.21, 0.04, -0.03, 0.04],
      [-0.12, 0.15, -0.12, -0.16],
      [-0.12, 0.04, -0.23, -0.1],
      [-0.12, 0.03, -0.02, -0.08],
      [0.04, 0.09, 0.21, 0.09],
      [0.21, 0.09, 0.21, -0.1],
      [0.21, -0.1, 0.04, -0.1],
      [0.04, -0.1, 0.04, 0.09],
    ],
    [
      [-0.18, 0.15, 0.0, 0.15],
      [-0.18, 0.15, -0.18, -0.12],
      [-0.18, 0.07, 0.0, 0.07],
      [-0.2, -0.01, -0.02, -0.01],
      [-0.15, -0.02, -0.15, -0.11],
      [-0.07, -0.02, -0.07, -0.11],
      [-0.19, -0.11, -0.01, -0.11],
      [0.05, 0.14, 0.18, 0.14],
      [0.18, 0.14, 0.18, 0.04],
      [0.04, 0.02, 0.21, 0.02],
      [0.07, -0.03, 0.21, -0.17],
      [0.2, -0.03, 0.04, -0.17],
    ],
  ];
  signGlyphs.forEach((strokes, i) => {
    const y = 10.13 + (1 - i) * 0.48;
    for (const [x0, y0, x1, y1] of strokes)
      line('gold', x0, y + y0, x1, y + y1, signZ + 0.17, 0.032, 0);
  });

  addBaoheHallRoof(
    { width, depth, lowerEave, lowerRise, upperEave, upperRise, drumWidth, drumDepth },
    append,
  );
  box.dispose();
  cylinder.dispose();
}
