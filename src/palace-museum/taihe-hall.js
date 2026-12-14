import * as THREE from 'three';
import { addTileRolls, createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

// Taihe Hall proportions follow the official 11 x 5 bay layout and the
// documented outside-column span. Display proportions are not survey values.
export function addTaiheHall(spec, append, detail = (task) => task()) {
  const { width: w, depth: d, wallHeight: h, roofRise, baseHeight: floor } = spec;
  const outerW = w * 0.84,
    outerD = d * 0.76;
  const bayPattern = [3.49, 6.065, 6.065, 6.065, 6.065, 8.46, 6.065, 6.065, 6.065, 6.065, 3.49];
  const scale = outerW / bayPattern.reduce((a, b) => a + b, 0);
  const bayWidths = bayPattern.map((v) => v * scale);
  const xs = [-outerW / 2];
  bayWidths.forEach((v) => xs.push(xs.at(-1) + v));
  const weights = [1, 2.13, 3.18, 2.13, 1];
  const zScale = outerD / weights.reduce((a, b) => a + b, 0);
  const zs = [-outerD / 2];
  weights.forEach((v) => zs.push(zs.at(-1) + v * zScale));
  const innerFront = zs[4];
  const upperW = w * 0.89,
    upperD = d * 0.79;
  const upperBodyW = w * 0.73,
    upperBodyD = d * 0.61;
  const curve = (t) => 0.18 * t + 0.82 * t * t;
  const lowerRise = 3.3;
  // Purlin height is measured above the column, not at the projecting eave tip.
  const lowerColumnT = (d - outerD) / (d - upperBodyD);
  const lowerEave = floor + 8.43 - lowerRise * curve(lowerColumnT);
  const upperColumnT = 1 - upperBodyD / upperD;
  const upperRise = roofRise / (1 - curve(upperColumnT));
  const upperPurlin = floor + 14.05;
  const upperEave = upperPurlin + roofRise - upperRise;
  const cap = new THREE.BoxGeometry(1, 1, 1);
  const columnTemplate = new THREE.CylinderGeometry(1, 1.03, 1, 12);
  const sphereTemplate = new THREE.SphereGeometry(1, 8, 5);
  const matrix = new THREE.Matrix4();
  function box(kind, x, y, z, sx, sy, sz) {
    matrix.makeTranslation(x, y, z).scale(new THREE.Vector3(sx, sy, sz));
    append(kind, cap.clone().applyMatrix4(matrix));
  }
  function cylinder(kind, x, y, z, radius, height) {
    matrix.makeTranslation(x, y, z).scale(new THREE.Vector3(radius, height, radius));
    append(kind, columnTemplate.clone().applyMatrix4(matrix));
  }
  function sphere(kind, x, y, z, sx, sy, sz) {
    matrix.makeTranslation(x, y, z).scale(new THREE.Vector3(sx, sy, sz));
    append(kind, sphereTemplate.clone().applyMatrix4(matrix));
  }
  function beam(kind, a, b, thickness, depth = thickness) {
    const from = new THREE.Vector3(...a),
      direction = new THREE.Vector3(...b).sub(from);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      direction.clone().normalize(),
    );
    matrix.compose(
      from.add(direction.clone().multiplyScalar(0.5)),
      q,
      new THREE.Vector3(thickness, depth, direction.length()),
    );
    append(kind, cap.clone().applyMatrix4(matrix));
  }
  const baseDepth = outerD + 1.3;
  box('stone', 0, floor / 2, 0, outerW + 1.4, floor, baseDepth);
  for (let i = 0; i < 3; i++) {
    const rise = (floor * (i + 1)) / 3;
    box('stone', 0, rise / 2, baseDepth / 2 + (3 - i - 0.5) * 0.3, 8.4, rise, 0.3);
  }
  for (let row = 0; row <= 5; row++)
    for (let col = 0; col <= 11; col++) {
      const outer = row === 0 || row === 5 || col === 0 || col === 11;
      const radius = outer ? 0.45 : 0.39,
        height =
          !outer &&
          Math.abs(xs[col]) < upperBodyW / 2 - 0.5 &&
          Math.abs(zs[row]) < upperBodyD / 2 - 0.5
            ? 12.7
            : h;
      cylinder('wood', xs[col], floor + height / 2, zs[row], radius, height);
      box('stone', xs[col], floor + 0.12, zs[row], radius * 2.45, 0.24, radius * 2.45);
    }
  function grille(x, z, width, isWindow = false, side = false, normal = 1) {
    const sill = isWindow ? 1.8 : 1.25,
      head = 5.8;
    const put = (kind, u, y, n, su, sy, sn) =>
      side
        ? box(kind, x + normal * n, floor + y, z + u, sn, sy, su)
        : box(kind, x + u, floor + y, z + normal * n, su, sy, sn);
    const point = (u, y, n) =>
      side ? [x + normal * n, floor + y, z + u] : [x + u, floor + y, z + normal * n];
    put('dark', 0, head / 2, 0, width, head, 0.14);
    put(isWindow ? 'bracket-dark' : 'wood', 0, sill / 2, 0.1, width, sill, 0.16);
    put('dark', 0, (head + h - 0.55) / 2, 0, width, h - 0.55 - head, 0.18);
    const count = isWindow ? 4 : 6;
    for (let leaf = 0; leaf < count; leaf++) {
      const center = width * ((leaf + 0.5) / count - 0.5),
        clear = width / count - 0.05;
      put('screen', center, (sill + head) / 2, 0.11, clear, head - sill, 0.1);
      for (const sign of [-1, 1]) {
        put('wood', center + (sign * clear) / 2, head / 2, 0.2, 0.065, head, 0.08);
        put(
          'gold',
          center + sign * clear * 0.41,
          (head + sill) / 2,
          0.22,
          0.035,
          head - sill - 0.22,
          0.035,
        );
        put(
          'gold',
          center,
          sill + 0.11 + ((head - sill - 0.22) * (sign + 1)) / 2,
          0.22,
          clear * 0.82,
          0.035,
          0.035,
        );
        if (!isWindow) {
          put('gold', center + sign * clear * 0.4, sill / 2, 0.2, 0.035, sill * 0.82, 0.04);
          put('gold', center, sill * (0.5 + sign * 0.41), 0.2, clear * 0.8, 0.035, 0.04);
        }
      }
      const latticeRows = 12;
      const cellHeight = (head - sill - 0.55) / latticeRows;
      for (let row = 0; row < latticeRows; row++) {
        const cy = sill + 0.28 + cellHeight * (row + 0.5);
        const diamond = [
          [center - clear * 0.32, cy],
          [center, cy + cellHeight * 0.48],
          [center + clear * 0.32, cy],
          [center, cy - cellHeight * 0.48],
        ];
        diamond.forEach(([u, y], index) =>
          beam('gold', point(u, y, 0.22), point(...diamond[(index + 1) % 4], 0.22), 0.018),
        );
      }
      if (!isWindow) {
        const motif = Array.from({ length: 16 }, (_, i) => {
          const angle = (i * Math.PI) / 8,
            radius = i % 2 ? 0.78 : 1;
          return [
            center + Math.cos(angle) * clear * 0.32 * radius,
            sill * 0.5 + Math.sin(angle) * sill * 0.32 * radius,
          ];
        });
        motif.forEach(([u, y], index) =>
          beam('gold', point(u, y, 0.23), point(...motif[(index + 1) % motif.length], 0.23), 0.04),
        );
      }
    }
    for (const y of [sill, head]) put('wood', 0, y, 0.22, width, 0.11, 0.08);
  }
  for (let i = 0; i < 11; i++) {
    const mid = (xs[i] + xs[i + 1]) / 2,
      width = xs[i + 1] - xs[i] - 0.18;
    grille(mid, innerFront, width, i === 0 || i === 10);
  }
  for (let row = 1; row < 4; row++) {
    const z = (zs[row] + zs[row + 1]) / 2,
      width = zs[row + 1] - zs[row] - 0.2;
    grille(xs[0] + 0.08, z, width, true, true, -1);
    grille(xs[11] - 0.08, z, width, true, true, 1);
  }

  // The north elevation closes at the outer columns, with three central door bays.
  const rearZ = zs[0] - 0.12,
    rearHead = floor + h - 1.49,
    plinthHeight = 1.55,
    wallDepth = 1.12;
  for (const [left, right] of [
    [xs[0] - 0.42, xs[4]],
    [xs[7], xs[11] + 0.42],
  ]) {
    const x = (left + right) / 2,
      span = right - left;
    box(
      'rear-wall',
      x,
      (plinthHeight + rearHead) / 2,
      rearZ,
      span,
      rearHead - plinthHeight,
      wallDepth,
    );
    box('rear-mortar', x, plinthHeight / 2, rearZ, span, plinthHeight, wallDepth);
    const course = plinthHeight / 6,
      module = span / 22;
    for (let row = 0; row < 6; row++) {
      for (let i = 0; i <= 22; i++) {
        const start = Math.max(left, left + (i - (row % 2) * 0.5) * module),
          end = Math.min(right, left + (i + 1 - (row % 2) * 0.5) * module);
        if (end <= start) continue;
        box(
          (i * i + row * row + i * row) % 17 < 7 ? 'rear-brick-shade' : 'rear-brick',
          (start + end) / 2,
          (row + 0.5) * course,
          rearZ - wallDepth / 2,
          end - start - 0.016,
          course - 0.012,
          0.04,
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    const x = (sign * outerW) / 2,
      z = (rearZ + zs[1]) / 2,
      length = zs[1] - rearZ;
    box('rear-wall', x, (plinthHeight + rearHead) / 2, z, 0.8, rearHead - plinthHeight, length);
    box('rear-brick', x, plinthHeight / 2, z, 0.8, plinthHeight, length);
  }
  for (let bay = 4; bay <= 6; bay++) {
    const x = (xs[bay] + xs[bay + 1]) / 2,
      width = xs[bay + 1] - xs[bay] - 0.66,
      height = rearHead - floor,
      leafWidth = width / 4,
      doorHead = height - 1.03,
      skirt = 1.42;
    const put = (kind, u, y, n, sx, sy, sz) => box(kind, x + u, floor + y, rearZ - n, sx, sy, sz);
    const point = (u, y, n) => [x + u, floor + y, rearZ - n];
    put('wood', 0, height / 2, 0, width + 0.26, height, 0.3);
    for (let leaf = 0; leaf < 4; leaf++) {
      const u = (leaf - 1.5) * leafWidth,
        opening = leafWidth - 0.19;
      put('screen', u, (doorHead + skirt) / 2, 0.19, opening, doorHead - skirt, 0.1);
      put('screen', u, height - 0.44, 0.19, opening - 0.1, 0.42, 0.1);
      for (const [bottom, top] of [
        [0.17, skirt - 0.09],
        [skirt + 0.04, doorHead],
        [height - 0.66, height - 0.22],
      ]) {
        for (const sign of [-1, 1]) {
          put(
            'gold',
            u + (sign * opening) / 2,
            (bottom + top) / 2,
            0.27,
            0.055,
            top - bottom,
            0.035,
          );
          put('gold', u, sign < 0 ? bottom : top, 0.27, opening, 0.055, 0.035);
        }
      }
      const latticeHeight = doorHead - skirt - 0.25;
      const pitch = latticeHeight / 10;
      for (let row = 0; row < 10; row++) {
        const y = skirt + 0.125 + (row + 0.5) * pitch;
        for (const offset of [-0.2, 0.2]) {
          const c = u + opening * offset;
          const diamond = [
            [c - opening * 0.2, y],
            [c, y + pitch / 2],
            [c + opening * 0.2, y],
            [c, y - pitch / 2],
          ];
          diamond.forEach(([a, b], i) =>
            beam('wood', point(a, b, 0.27), point(...diamond[(i + 1) % 4], 0.27), 0.034),
          );
        }
      }
      const medallion = Array.from({ length: 16 }, (_, i) => {
        const angle = (i * Math.PI) / 8;
        return [u + Math.cos(angle) * opening * 0.44, skirt * 0.52 + Math.sin(angle) * 0.44];
      });
      medallion.forEach(([a, b], i) =>
        beam(
          'gold',
          point(a, b, 0.28),
          point(...medallion[(i + 1) % medallion.length], 0.28),
          0.07,
        ),
      );
      const flower = Array.from({ length: 20 }, (_, i) => {
        const angle = (i * Math.PI) / 10,
          radius = i % 4 === 0 ? 1 : i % 2 === 0 ? 0.48 : 0.77;
        return [
          u + Math.cos(angle) * opening * 0.33 * radius,
          skirt * 0.52 + Math.sin(angle) * 0.32 * radius,
        ];
      });
      flower.forEach(([a, b], i) =>
        beam('gold', point(a, b, 0.28), point(...flower[(i + 1) % flower.length], 0.28), 0.045),
      );
    }
    if (bay === 5) {
      put('wood', 0, doorHead - 0.92, 0.29, leafWidth * 2, 0.15, 0.08);
      put('gold', 0, doorHead - 0.84, 0.32, leafWidth * 2, 0.04, 0.035);
    }
    for (let i = 0; i < 4; i++) {
      const rise = (floor * (i + 1)) / 4;
      box(
        bay === 5 ? 'stone' : 'rear-step',
        x,
        rise / 2,
        -baseDepth / 2 - (3.5 - i) * 0.38,
        width,
        rise,
        0.38,
      );
    }
  }
  function paintedCell(from, to, y, fixed, side = false, normal = 1, height = 0.68) {
    const center = (from + to) / 2,
      width = to - from;
    const put = (kind, u, dy, n, su, sy, sn) =>
      side
        ? box(kind, fixed + normal * n, y + dy, center + u, sn, sy, su)
        : box(kind, center + u, y + dy, fixed + normal * n, su, sy, sn);
    const point = (u, dy) =>
      side
        ? [fixed + normal * 0.23, y + dy, center + u]
        : [center + u, y + dy, fixed + normal * 0.23];
    put('paint', 0, 0, 0, width, height, 0.3);
    put('blue', 0, 0, 0.17, width * 0.68, height * 0.72, 0.04);
    for (const sign of [-1, 1]) {
      put('gold', 0, sign * height * 0.43, 0.22, width * 0.97, 0.04, 0.035);
      put('gold', sign * width * 0.47, 0, 0.22, 0.04, height * 0.86, 0.035);
      put('gold', sign * width * 0.34, 0, 0.22, 0.035, height * 0.72, 0.035);
      put('blue', sign * width * 0.405, 0, 0.17, width * 0.09, height * 0.54, 0.04);
      for (const dy of [-0.2, 0.2])
        beam(
          'gold',
          point(sign * width * 0.3, dy * height),
          point(sign * width * 0.15, dy * height * 1.35),
          0.035,
        );
    }
    const motif = Array.from({ length: 16 }, (_, i) => {
      const angle = (i * Math.PI) / 8,
        radius = i % 2 ? 0.66 : 1;
      return [
        Math.cos(angle) * Math.min(width * 0.12, height * 0.48) * radius,
        Math.sin(angle) * height * 0.29 * radius,
      ];
    });
    motif.forEach(([u, dy], index) =>
      beam('gold', point(u, dy), point(...motif[(index + 1) % motif.length]), 0.04),
    );
  }
  function bracket(x, z, y, sign, scale = 1, levels = 5, side = false) {
    const put = (kind, u, dy, n, su, sy, sn) =>
      side
        ? box(kind, x + sign * n, y + dy, z + u, sn, sy, su)
        : box(kind, x + u, y + dy, z + sign * n, su, sy, sn);
    for (let level = 0; level < levels; level++) {
      const reach = (0.35 + level * 0.12) * scale,
        lift = level * 0.24 * scale,
        span = (0.56 + level * 0.15) * scale;
      put('bracket-dark', 0, lift, reach / 2, span, 0.14 * scale, reach + 0.32 * scale);
      put('paint', 0, lift + 0.08 * scale, reach, span * 0.72, 0.12 * scale, 0.2 * scale);
      for (const edge of [-1, 1]) {
        put(
          'gold',
          edge * span * 0.32,
          lift + 0.1 * scale,
          reach + 0.1 * scale,
          0.08 * scale,
          0.08 * scale,
          0.05 * scale,
        );
        put(
          'bracket-dark',
          edge * span * 0.25,
          lift - 0.08 * scale,
          reach * 0.65,
          0.16 * scale,
          0.18 * scale,
          0.28 * scale,
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      for (const offset of [-1.15, -0.4])
        paintedCell(xs[i], xs[i + 1], floor + h + offset, (sign * outerD) / 2, false, sign);
      for (const t of [0, 1 / 4, 1 / 2, 3 / 4])
        bracket(
          THREE.MathUtils.lerp(xs[i], xs[i + 1], t),
          (sign * outerD) / 2,
          floor + h - 0.25,
          sign,
          0.75,
        );
    }
    bracket(xs[11], (sign * outerD) / 2, floor + h - 0.25, sign, 0.75);
    for (let row = 0; row < 5; row++) {
      for (const offset of [-1.15, -0.4])
        paintedCell(zs[row], zs[row + 1], floor + h + offset, (sign * outerW) / 2, true, sign);
      for (const t of [0, 0.25, 0.5, 0.75])
        bracket(
          (sign * outerW) / 2,
          THREE.MathUtils.lerp(zs[row], zs[row + 1], t),
          floor + h - 0.25,
          sign,
          0.75,
          5,
          true,
        );
    }
  }
  // Upper drum wall and inner gold-column ring sit inside the skirt opening.
  const upperWallBottom = lowerEave + 2.95;
  const upperWallHeight = upperPurlin - upperWallBottom;
  box(
    'bracket-dark',
    0,
    upperWallBottom + upperWallHeight / 2,
    upperBodyD / 2,
    upperBodyW,
    upperWallHeight,
    0.28,
  );
  box(
    'bracket-dark',
    0,
    upperWallBottom + upperWallHeight / 2,
    -upperBodyD / 2,
    upperBodyW,
    upperWallHeight,
    0.28,
  );
  box(
    'bracket-dark',
    upperBodyW / 2,
    upperWallBottom + upperWallHeight / 2,
    0,
    0.28,
    upperWallHeight,
    upperBodyD,
  );
  box(
    'bracket-dark',
    -upperBodyW / 2,
    upperWallBottom + upperWallHeight / 2,
    0,
    0.28,
    upperWallHeight,
    upperBodyD,
  );
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const from = (xs[i] * upperBodyW) / outerW,
        to = (xs[i + 1] * upperBodyW) / outerW;
      paintedCell(from, to, upperWallBottom + 0.55, (sign * upperBodyD) / 2, false, sign, 0.92);
      for (const t of [0, 0.25, 0.5, 0.75])
        bracket(
          THREE.MathUtils.lerp(from, to, t),
          (sign * upperBodyD) / 2,
          upperWallBottom + 1.28,
          sign,
          1.05,
          7,
        );
    }
    for (let row = 0; row < 4; row++) {
      paintedCell(
        upperBodyD * (row / 4 - 0.5),
        upperBodyD * ((row + 1) / 4 - 0.5),
        upperWallBottom + 0.55,
        (sign * upperBodyW) / 2,
        true,
        sign,
        0.92,
      );
      for (const t of [0, 0.2, 0.4, 0.6, 0.8])
        bracket(
          (sign * upperBodyW) / 2,
          upperBodyD * ((row + t) / 4 - 0.5),
          upperWallBottom + 1.28,
          sign,
          1.05,
          7,
          true,
        );
    }
  }
  function roof(width, depth, rise, y, upper) {
    const geometry = upper
      ? createPalaceRoofGeometry({ width, depth, rise, type: 'hip', steps: 48 })
      : createPalaceSkirtGeometry({
          width,
          depth,
          innerWidth: upperBodyW,
          innerDepth: upperBodyD,
          rise,
          steps: 48,
        });
    geometry.translate(0, y, 0);
    const profile = geometry.userData.profile;
    const source = geometry.index ? geometry.toNonIndexed() : geometry;
    const positions = source.attributes.position,
      normals = source.attributes.normal,
      uvs = source.attributes.uv,
      faces = [
        { kind: 'roof', positions: [], normals: [], uvs: [] },
        { kind: 'bracket-dark', positions: [], normals: [], uvs: [] },
      ];
    for (let i = 0; i < positions.count; i += 3) {
      const areaY =
        (positions.getZ(i + 1) - positions.getZ(i)) * (positions.getX(i + 2) - positions.getX(i)) -
        (positions.getX(i + 1) - positions.getX(i)) * (positions.getZ(i + 2) - positions.getZ(i));
      const face = faces[areaY < -1e-8 ? 1 : 0];
      for (let j = i; j < i + 3; j++) {
        face.positions.push(positions.getX(j), positions.getY(j), positions.getZ(j));
        face.normals.push(normals.getX(j), normals.getY(j), normals.getZ(j));
        face.uvs.push(uvs.getX(j), uvs.getY(j));
      }
    }
    for (const face of faces) {
      const part = new THREE.BufferGeometry();
      part.setAttribute('position', new THREE.Float32BufferAttribute(face.positions, 3));
      part.setAttribute('normal', new THREE.Float32BufferAttribute(face.normals, 3));
      part.setAttribute('uv', new THREE.Float32BufferAttribute(face.uvs, 2));
      append(face.kind, part);
    }
    if (source !== geometry) source.dispose();
    geometry.dispose();
    for (const edge of profile.eaves) {
      const points = edge.map(([x, yy, z]) => new THREE.Vector3(x, yy + y + 0.06, z));
      append(
        'trim',
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.08, 5, false),
      );
    }
    for (const edge of profile.hips) {
      const points = edge.map(([x, yy, z]) => new THREE.Vector3(x, yy + y + 0.1, z));
      append(
        'gold',
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.055, 5, false),
      );
    }
    return profile;
  }
  const lowerRoofY = lowerEave;
  const lowerProfile = roof(w, d, lowerRise, lowerRoofY, false);
  const upperProfile = roof(upperW, upperD, upperRise, upperEave, true);
  detail(() => {
    addTileRolls(append, w, d, upperBodyW, upperBodyD, lowerRise, lowerEave);
    addTileRolls(append, upperW, upperD, upperW * 0.58, 0, upperRise, upperEave);
  });
  const peak = upperEave + upperRise;
  box('trim', 0, peak + 0.13, 0, upperW * 0.58, 0.26, 0.5);
  for (const sign of [-1, 1]) {
    const outline = new THREE.Shape();
    outline.moveTo(-0.85, 0.1);
    outline.lineTo(-1.05, 0.45);
    outline.lineTo(-0.25, 0.45);
    outline.lineTo(-0.25, 0.7);
    outline.lineTo(-0.95, 0.85);
    outline.quadraticCurveTo(-0.7, 1.4, -0.05, 1.35);
    outline.bezierCurveTo(0.45, 1.5, 0.7, 2, 0.35, 2.6);
    outline.quadraticCurveTo(0.3, 3.2, 1.05, 3.4);
    outline.bezierCurveTo(1.9, 3.1, 1.75, 2.4, 1.35, 1.75);
    outline.lineTo(1.2, 0.85);
    outline.lineTo(0.85, 0.1);
    outline.closePath();
    const curl = new THREE.Path();
    curl.absellipse(1, 2.75, 0.22, 0.28, 0, Math.PI * 2, true);
    outline.holes.push(curl);
    const geometry = new THREE.ExtrudeGeometry(outline, {
      depth: 0.55,
      bevelEnabled: true,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      bevelSegments: 1,
      curveSegments: 7,
    });
    geometry.translate(0, 0, -0.275);
    if (sign < 0) geometry.rotateY(Math.PI);
    geometry.translate(sign * upperW * 0.29, peak, 0);
    append('tile', geometry);
    for (let rib = 0; rib < 4; rib++) {
      const yy = peak + 0.65 + rib * 0.38;
      beam(
        'gold',
        [sign * (upperW * 0.29 + 0.1), yy, 0.32],
        [sign * (upperW * 0.29 + 1.25), yy + 0.25, 0.32],
        0.06,
      );
      beam(
        'gold',
        [sign * (upperW * 0.29 + 0.1), yy, -0.32],
        [sign * (upperW * 0.29 + 1.25), yy + 0.25, -0.32],
        0.06,
      );
    }
  }
  detail(() => {
    for (const [profile, eave] of [
      [upperProfile, upperEave],
      [lowerProfile, lowerEave],
    ])
      for (const line of profile.hips)
        for (let i = 0; i < 10; i++) {
          const index = (i + 1) * 0.025 * (line.length - 1),
            low = Math.floor(index);
          const p = new THREE.Vector3(...line[low]).lerp(
            new THREE.Vector3(...line[low + 1]),
            index - low,
          );
          sphere('trim', p.x, eave + p.y + 0.25, p.z, 0.12, 0.21, 0.11);
          sphere('trim', p.x + Math.sign(p.x) * 0.08, eave + p.y + 0.47, p.z, 0.075, 0.08, 0.075);
        }
    for (const [width, depth, y, rise, innerWidth, innerDepth] of [
      [w, d, lowerEave, lowerRise, upperBodyW, upperBodyD],
      [upperW, upperD, upperEave, upperRise, upperW * 0.58, 0],
    ])
      for (const sign of [-1, 1]) {
        const count = Math.ceil(width / 0.55);
        for (let i = 0; i <= count; i++) {
          const s = (i / count) * 2 - 1,
            run = (depth - (width === w ? outerD : upperBodyD)) / 2 + 0.3,
            end = run / ((depth - innerDepth) / 2),
            lift = rise * 0.13 * Math.abs(s) ** 8;
          const point = (t) => [
            (s * THREE.MathUtils.lerp(width, innerWidth, t)) / 2,
            y + rise * curve(t) + lift * (1 - t) ** 5 - 0.28,
            (sign * THREE.MathUtils.lerp(depth, innerDepth, t)) / 2,
          ];
          for (let j = 0; j < 4; j++)
            beam('bracket-dark', point((end * j) / 4), point((end * (j + 1)) / 4), 0.1, 0.12);
        }
      }
  });
  const plaqueY = upperWallBottom + 1.72,
    plaqueZ = upperBodyD / 2 + 1.43;
  box('wood', 0, plaqueY, plaqueZ - 0.08, 1.94, 2.8, 0.2);
  box('blue', 0, plaqueY, plaqueZ + 0.05, 1.6, 2.5, 0.1);
  for (const sign of [-1, 1]) {
    box('gold', sign * 0.84, plaqueY, plaqueZ + 0.12, 0.07, 2.62, 0.06);
    box('gold', 0, plaqueY + sign * 1.31, plaqueZ + 0.12, 1.75, 0.07, 0.06);
    for (const edge of [-1, 1])
      sphere('gold', sign * 0.87, plaqueY + edge * 1.32, plaqueZ + 0.13, 0.12, 0.12, 0.06);
  }
  // Geometric sign strokes remain legible without browser fonts or textures.
  const glyphs = [
    [
      [
        [-0.2, 0.1],
        [0.2, 0.1],
      ],
      [
        [0, 0.28],
        [-0.06, -0.02],
        [-0.22, -0.26],
      ],
      [
        [-0.01, 0.02],
        [0.22, -0.24],
      ],
      [
        [0.03, -0.18],
        [0.12, -0.25],
      ],
    ],
    [
      [
        [-0.02, 0.25],
        [-0.22, 0.2],
      ],
      [
        [-0.24, 0.1],
        [0.02, 0.1],
      ],
      [
        [-0.1, 0.25],
        [-0.1, -0.26],
      ],
      [
        [-0.1, 0.08],
        [-0.25, -0.16],
      ],
      [
        [-0.1, 0.08],
        [0.03, -0.13],
      ],
      [
        [0.07, 0.13],
        [0.27, 0.13],
        [0.27, -0.2],
        [0.07, -0.2],
        [0.07, 0.13],
      ],
    ],
    [
      [
        [-0.22, 0.22],
        [0.02, 0.22],
        [0.02, 0.11],
        [-0.22, 0.11],
      ],
      [
        [-0.22, 0.22],
        [-0.22, -0.08],
        [-0.28, -0.25],
      ],
      [
        [-0.16, 0.09],
        [-0.16, -0.09],
      ],
      [
        [-0.04, 0.09],
        [-0.04, -0.09],
      ],
      [
        [-0.21, 0.02],
        [0.01, 0.02],
      ],
      [
        [-0.22, -0.1],
        [0.02, -0.1],
      ],
      [
        [-0.14, -0.14],
        [-0.22, -0.25],
      ],
      [
        [-0.06, -0.14],
        [0.01, -0.25],
      ],
      [
        [0.08, 0.2],
        [0.21, 0.2],
        [0.21, 0.11],
        [0.27, 0.11],
      ],
      [
        [0.06, 0.06],
        [0.25, 0.06],
        [0.15, -0.1],
        [0.02, -0.25],
      ],
      [
        [0.08, -0.02],
        [0.15, -0.1],
        [0.28, -0.24],
      ],
    ],
  ];
  glyphs.forEach((paths, index) =>
    paths.forEach((points) => {
      for (let i = 0; i < points.length - 1; i++)
        beam(
          'gold',
          [points[i][0] * 1.35, plaqueY + (1 - index) * 0.75 + points[i][1], plaqueZ + 0.13],
          [
            points[i + 1][0] * 1.35,
            plaqueY + (1 - index) * 0.75 + points[i + 1][1],
            plaqueZ + 0.13,
          ],
          0.04,
        );
    }),
  );
  cap.dispose();
  columnTemplate.dispose();
  sphereTemplate.dispose();
}
