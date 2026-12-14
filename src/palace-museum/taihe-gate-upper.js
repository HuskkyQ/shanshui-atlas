import * as THREE from 'three';
import { addTileRolls, createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

// Dedicated, photo-proportioned upper structure; local +Z faces the square.
// The architecture owner batches and disposes every appended geometry.
export function addTaiheGateUpper(spec, append, detail) {
  const { width: w, depth: d, baseHeight: floor, wallHeight: h } = spec;
  const columnWidth = w * 0.8,
    columnDepth = d * 0.7;
  const weights = [0.85, 0.95, 1, 1, 1.28, 1, 1, 0.95, 0.85];
  const unit = columnWidth / weights.reduce((sum, value) => sum + value, 0);
  const xs = [-columnWidth / 2];
  weights.forEach((weight) => xs.push(xs.at(-1) + weight * unit));
  const zs = Array.from({ length: 5 }, (_, i) => columnDepth / 2 - (columnDepth * i) / 4);
  const doorZ = zs[3],
    doorHeight = h * 0.74;
  const lowerEave = floor + h + 0.9;
  const lowerRise = 1.8;
  const upperEave = lowerEave + 4.0;
  const upperWidth = w * 0.8,
    upperDepth = d * 0.73,
    upperRise = 5.4;
  const upperBodyWidth = columnWidth * 0.82,
    upperBodyZ = upperDepth * 0.3;
  const box = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(1, 1.045, 1, 12);
  const sphere = new THREE.SphereGeometry(1, 8, 6);
  const curl = new THREE.TorusGeometry(0.12, 0.022, 4, 12, Math.PI * 1.6);
  const ring = new THREE.TorusGeometry(0.16, 0.025, 5, 14);
  const matrix = new THREE.Matrix4();
  const axisZ = new THREE.Vector3(0, 0, 1);

  function place(
    kind,
    template,
    x,
    y,
    z,
    sx = 1,
    sy = 1,
    sz = 1,
    rotation = new THREE.Quaternion(),
  ) {
    matrix.compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(sx, sy, sz));
    append(kind, template.clone().applyMatrix4(matrix));
  }
  const block = (kind, x, y, z, sx, sy, sz) => place(kind, box, x, y, z, sx, sy, sz);
  function beam(kind, a, b, width, height = width) {
    const from = new THREE.Vector3(...a),
      to = new THREE.Vector3(...b);
    const direction = to.clone().sub(from),
      center = from.add(to).multiplyScalar(0.5);
    const rotation = new THREE.Quaternion().setFromUnitVectors(
      axisZ,
      direction.clone().normalize(),
    );
    place(kind, box, center.x, center.y, center.z, width, height, direction.length(), rotation);
  }
  function tube(kind, points, radius = 0.06) {
    append(
      kind,
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
        18,
        radius,
        5,
        false,
      ),
    );
  }

  // A wider central bay, rather than nine equal gaps, gives the main entrance
  // the hierarchy visible in the reference. Inner rows keep the hall's depth.
  for (const z of zs)
    for (const x of xs) {
      place('taihe-columns', cylinder, x, floor + h / 2, z, 0.45, h, 0.45);
      block('stone', x, floor + 0.055, z, 0.88, 0.11, 0.88);
      place('stone', cylinder, x, floor + 0.16, z, 0.64, 0.2, 0.64);
    }
  // Exposed longitudinal ties make the colonnade legible from oblique views.
  for (const x of xs) block('taihe-wood', x, floor + h - 0.38, 0, 0.3, 0.48, columnDepth);
  for (const z of zs.slice(1, -1))
    block('taihe-wood', 0, floor + h - 0.2, z, columnWidth, 0.46, 0.32);

  function lattice(cx, z, width, height, bottom, side = false) {
    const outward = side ? Math.sign(cx) : 1;
    const put = (kind, u, y, n, su, sy, sn) =>
      side
        ? block(kind, cx + n * outward, bottom + y, z + u, sn, sy, su)
        : block(kind, cx + u, bottom + y, z + n, su, sy, sn);
    put('taihe-walls', 0, height / 2, 0, width, height, 0.28);
    put('taihe-recess', 0, height * 0.57, 0.16, width * 0.88, height * 0.68, 0.045);
    for (let i = 0; i <= 16; i++)
      put(
        'taihe-wood',
        (i / 16 - 0.5) * width * 0.9,
        height * 0.57,
        0.2,
        0.055,
        height * 0.69,
        0.06,
      );
    for (let i = 0; i <= 7; i++)
      put('taihe-wood', 0, height * (0.23 + i * 0.097), 0.2, width * 0.9, 0.055, 0.06);
    for (const sign of [-1, 1])
      put('taihe-gold', sign * width * 0.46, height / 2, 0.22, 0.035, height * 0.94, 0.035);
  }
  // Only the two end bays close the front colonnade. The dark door screen sits
  // behind the front columns; it no longer leaves three white, empty holes.
  for (const i of [0, 8]) {
    const width = xs[i + 1] - xs[i];
    lattice((xs[i] + xs[i + 1]) / 2, zs[0] - 0.22, width - 0.18, h - 1.3, floor);
  }
  for (const sign of [-1, 1])
    for (let i = 0; i < 4; i++)
      lattice(
        (sign * columnWidth) / 2,
        (zs[i] + zs[i + 1]) / 2,
        columnDepth / 4 - 0.12,
        h - 1.1,
        floor,
        true,
      );
  for (let i = 0; i < 9; i++) {
    const width = xs[i + 1] - xs[i],
      center = (xs[i] + xs[i + 1]) / 2;
    if (i >= 3 && i <= 5) {
      const clearWidth = width * 0.88;
      for (const sign of [-1, 1]) {
        block(
          'taihe-wood',
          center + (sign * clearWidth) / 2,
          floor + doorHeight / 2,
          doorZ,
          0.24,
          doorHeight + 0.3,
          0.45,
        );
        const leafX = center + (sign * clearWidth) / 4;
        block(
          'taihe-doors',
          leafX,
          floor + doorHeight / 2,
          doorZ,
          clearWidth / 2 - 0.04,
          doorHeight,
          0.22,
        );
        for (let row = 0; row < 9; row++)
          for (let col = 0; col < 7; col++)
            place(
              'taihe-gold',
              sphere,
              leafX + (col / 6 - 0.5) * clearWidth * 0.39,
              floor + doorHeight * (0.13 + row * 0.09),
              doorZ + 0.13,
              0.035,
              0.035,
              0.025,
            );
        place(
          'taihe-gold',
          ring,
          center + sign * clearWidth * 0.1,
          floor + doorHeight * 0.43,
          doorZ + 0.2,
        );
      }
      block('taihe-wood', center, floor + doorHeight + 0.14, doorZ, clearWidth + 0.3, 0.3, 0.45);
      block('taihe-doors', center, floor + doorHeight / 2, doorZ + 0.025, 0.08, doorHeight, 0.22);
      block('taihe-gold', center, floor + 0.05, doorZ + 0.15, clearWidth, 0.06, 0.16);
    } else {
      lattice(center, doorZ, width - 0.12, doorHeight + 0.3, floor);
    }
    block('taihe-recess', center, floor + (doorHeight + h) / 2, doorZ, width, h - doorHeight, 0.28);
  }

  function paintedBay(from, to, y, z, side = false, outward = 1) {
    const center = (from + to) / 2,
      width = to - from;
    const put = (kind, u, dy, normal, su, sy, sn) =>
      side
        ? block(kind, z + normal * outward, y + dy, center + u, sn, sy, su)
        : block(kind, center + u, y + dy, z + normal * outward, su, sy, sn);
    const point = (u, dy, normal) =>
      side
        ? [z + normal * outward, y + dy, center + u]
        : [center + u, y + dy, z + normal * outward];
    put('taihe-paint', 0, 0, 0, width, 0.62, 0.34);
    put('taihe-blue', 0, 0, 0.19, width * 0.65, 0.4, 0.045);
    for (const sign of [-1, 1]) {
      put('taihe-gold', 0, sign * 0.265, 0.23, width * 0.98, 0.035, 0.035);
      put('taihe-gold', sign * width * 0.46, 0, 0.23, 0.04, 0.51, 0.04);
      put('taihe-blue', sign * width * 0.4, 0, 0.21, 0.3, 0.44, 0.05);
      beam(
        'taihe-gold',
        point(sign * width * 0.31, 0, 0.245),
        point(sign * width * 0.22, 0.15, 0.245),
        0.035,
      );
      beam(
        'taihe-gold',
        point(sign * width * 0.22, 0.15, 0.245),
        point(sign * width * 0.12, 0, 0.245),
        0.035,
      );
      const p = point(sign * width * 0.075, 0, 0.25);
      const rotation = side
        ? new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)
        : new THREE.Quaternion();
      place('taihe-gold', curl, ...p, 1.2, 0.9, 0.6, rotation);
    }
  }
  // Two rows of framed green-blue-and-gold panels, not a single flat band.
  for (const sign of [-1, 1]) {
    const frontZ = (sign * columnDepth) / 2;
    for (let i = 0; i < 9; i++) {
      for (const dy of [-0.9, -0.25])
        paintedBay(xs[i], xs[i + 1], floor + h + dy, frontZ + sign * 0.13, false, sign);
      const cx = (xs[i] + xs[i + 1]) / 2;
      for (const end of [-1, 1])
        tube(
          'taihe-paint',
          [
            [cx + end * (xs[i + 1] - xs[i]) * 0.46, floor + h - 1.2, frontZ],
            [cx + end * (xs[i + 1] - xs[i]) * 0.36, floor + h - 1.45, frontZ],
            [cx + end * (xs[i + 1] - xs[i]) * 0.23, floor + h - 1.25, frontZ],
          ],
          0.07,
        );
    }
    for (let i = 0; i < 4; i++)
      for (const dy of [-0.9, -0.25])
        paintedBay(zs[i + 1], zs[i], floor + h + dy, (sign * columnWidth) / 2, true, sign);
  }

  function bracket(x, z, y, outward, scale = 1) {
    for (let level = 0; level < 3; level++) {
      const height = y + scale * (0.1 + level * 0.22);
      const point = scale * (0.16 + level * 0.25);
      const dx = outward.x * point,
        dz = outward.z * point;
      block(
        'taihe-brackets',
        x + dx,
        height,
        z + dz,
        scale * (0.55 + level * 0.32),
        scale * 0.16,
        scale * (0.55 + level * 0.32),
      );
      beam(
        'taihe-gold',
        [x, height + 0.08, z],
        [
          x + outward.x * scale * (0.65 + level * 0.38),
          height + 0.08,
          z + outward.z * scale * (0.65 + level * 0.38),
        ],
        scale * 0.16,
        scale * 0.045,
      );
    }
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      for (const t of [0, 1 / 3, 2 / 3])
        bracket(
          THREE.MathUtils.lerp(xs[i], xs[i + 1], t),
          (sign * columnDepth) / 2,
          floor + h + 0.05,
          { x: 0, z: sign },
        );
    bracket(xs[9], (sign * columnDepth) / 2, floor + h + 0.05, { x: 0, z: sign });
    for (let i = 0; i < 4; i++)
      for (const t of [0.25, 0.75])
        bracket(
          (sign * columnWidth) / 2,
          THREE.MathUtils.lerp(zs[i], zs[i + 1], t),
          floor + h + 0.05,
          { x: sign, z: 0 },
        );
  }

  function roof(width, depth, rise, y, type, upper) {
    const geometry = upper
      ? createPalaceRoofGeometry({ width, depth, rise, type })
      : createPalaceSkirtGeometry({
          width,
          depth,
          innerWidth: upperBodyWidth,
          innerDepth: upperBodyZ * 2,
          rise,
        });
    const profile = geometry.userData.profile;
    for (const line of [...profile.hips, ...profile.eaves])
      tube(
        'trim',
        line.map(([x, dy, z]) => [x, y + dy + 0.09, z]),
        0.095,
      );
    const ridge = type === 'gableHip' ? width * 0.36 : width * 0.29;
    if (upper) block('trim', 0, y + rise + 0.16, 0, ridge * 2, 0.3, 0.42);
    for (const sign of upper ? [-1, 1] : []) {
      place('trim', sphere, sign * ridge, y + rise + 0.6, 0, 0.32, 0.65, 0.28);
      tube(
        'trim',
        [
          [sign * ridge, y + rise + 0.3, 0],
          [sign * (ridge + 0.35), y + rise + 1.2, 0],
          [sign * (ridge - 0.15), y + rise + 1.45, 0],
        ],
        0.18,
      );
    }
    for (const sign of [-1, 1]) {
      const total = Math.ceil(width / 0.47);
      for (let i = 0; i <= total; i++) {
        const s = (i / total) * 2 - 1;
        const lift = rise * 0.13 * Math.abs(s) ** 8;
        for (const row of [0, 1]) {
          const yy = y + lift - 0.15 - row * 0.14;
          beam(
            'taihe-rafters',
            [(s * width) / 2, yy, sign * (depth / 2 + row * 0.1)],
            [(s * width) / 2, yy + 0.18, sign * (depth / 2 - 0.7)],
            0.075,
            0.065,
          );
        }
      }
    }
    // Discrete ridge figures are simplified silhouettes from the photograph.
    for (const line of profile.hips) {
      for (let i = 1; i <= 7; i++) {
        const t = i * 0.035,
          index = t * (line.length - 1),
          low = Math.floor(index);
        const p = new THREE.Vector3(...line[low]).lerp(
          new THREE.Vector3(...line[low + 1]),
          index - low,
        );
        place('trim', sphere, p.x, y + p.y + 0.24, p.z, 0.1, 0.17, 0.09);
        place('trim', sphere, p.x + Math.sign(p.x) * 0.07, y + p.y + 0.38, p.z, 0.07, 0.08, 0.07);
      }
    }
    if (upper) {
      const ix = width * 0.36,
        iz = depth * 0.25;
      for (const sign of [-1, 1]) {
        const vertices = [],
          indices = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12,
            yy = y + rise * (0.34 + 0.66 * (0.18 * t + 0.82 * t * t));
          vertices.push(
            sign * (ix + 0.025),
            yy,
            -iz * (1 - t),
            sign * (ix + 0.025),
            yy,
            iz * (1 - t),
          );
          if (i < 12) {
            const n = i * 2;
            indices.push(
              ...(sign > 0
                ? [n, n + 2, n + 1, n + 1, n + 2, n + 3]
                : [n, n + 1, n + 2, n + 1, n + 3, n + 2]),
            );
          }
        }
        const gable = new THREE.BufferGeometry();
        gable.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        gable.setIndex(indices);
        gable.computeVertexNormals();
        append('taihe-wood', gable);
      }
    }
    geometry.translate(0, y, 0);
    append('roof', geometry);
  }
  roof(w, d, lowerRise, lowerEave, 'skirt', false);
  block(
    'taihe-paint',
    0,
    (lowerEave + 0.7 + upperEave) / 2,
    0,
    upperBodyWidth,
    upperEave - lowerEave - 0.7,
    upperBodyZ * 2,
  );
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const from = xs[i] * 0.82,
        to = xs[i + 1] * 0.82;
      for (const dy of [-1.75, -1.1, -0.45])
        paintedBay(from, to, upperEave + dy, sign * upperBodyZ, false, sign);
      bracket((from + to) / 2, sign * upperBodyZ, upperEave - 0.38, { x: 0, z: sign }, 0.45);
    }
  }
  roof(upperWidth, upperDepth, upperRise, upperEave, 'gableHip', true);
  detail(() => {
    addTileRolls(append, w, d, upperBodyWidth, upperBodyZ * 2, lowerRise, lowerEave);
    const span = upperWidth * 0.72;
    const skirt = upperRise * 0.34;
    addTileRolls(append, upperWidth, upperDepth, span, upperDepth / 2, skirt, upperEave);
    addTileRolls(append, span, upperDepth / 2, span, 0, upperRise - skirt, upperEave + skirt);
  });

  // Real architectural sign, distinct from the transparent scene POI label.
  const signY = upperEave - 1.05,
    signZ = upperBodyZ + 0.35;
  block('taihe-sign', 0, signY, signZ, 0.95, 1.75, 0.12);
  for (const side of [-1, 1]) {
    block('taihe-gold', side * 0.48, signY, signZ + 0.08, 0.045, 1.8, 0.04);
    block('taihe-gold', 0, signY + side * 0.9, signZ + 0.08, 1.0, 0.045, 0.04);
  }
  const glyphs = [
    [
      [
        [-0.25, 0.14],
        [0.25, 0.14],
      ],
      [
        [0, 0.32],
        [-0.04, 0.04],
        [-0.27, -0.25],
      ],
      [
        [-0.02, 0.05],
        [0.25, -0.25],
      ],
      [
        [0.06, -0.13],
        [0.13, -0.23],
      ],
    ],
    [
      [
        [-0.04, 0.29],
        [-0.3, 0.22],
      ],
      [
        [-0.32, 0.11],
        [-0.02, 0.11],
      ],
      [
        [-0.17, 0.25],
        [-0.17, -0.27],
      ],
      [
        [-0.17, 0.04],
        [-0.32, -0.15],
      ],
      [
        [-0.16, 0.01],
        [-0.03, -0.15],
      ],
      [
        [0.04, 0.18],
        [0.28, 0.18],
        [0.28, -0.22],
        [0.04, -0.22],
        [0.04, 0.18],
      ],
    ],
    [
      [
        [-0.21, 0.29],
        [-0.14, 0.21],
      ],
      [
        [-0.28, 0.14],
        [-0.28, -0.28],
      ],
      [
        [-0.08, 0.27],
        [0.27, 0.27],
        [0.27, -0.28],
        [0.17, -0.23],
      ],
    ],
  ];
  glyphs.forEach((paths, index) =>
    paths.forEach((points) => {
      for (let i = 0; i < points.length - 1; i++)
        beam(
          'taihe-gold',
          [points[i][0] * 0.75, signY + (1 - index) * 0.51 + points[i][1] * 0.65, signZ + 0.09],
          [
            points[i + 1][0] * 0.75,
            signY + (1 - index) * 0.51 + points[i + 1][1] * 0.65,
            signZ + 0.09,
          ],
          0.028,
        );
    }),
  );
  for (const geometry of [box, cylinder, sphere, curl, ring]) geometry.dispose();
}
