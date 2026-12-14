import * as THREE from 'three';
import { duixiuLayout, duixiuStairSegments } from './duixiu-layout.js';

// 堆秀山：局部坐标原点为御景亭中心，+X 向东、+Z 向南。
// 本模块只负责山体、前洞与石雕，东西登山路线由 duixiu-layout 另行放置。

const TAU = Math.PI * 2;

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

function irregularRock(cx, cy, cz, width, height, depth, seed, tiers = 4) {
  const random = seeded(seed);
  const sides = 9;
  const positions = [];
  const indices = [];
  const rings = [];
  for (let tier = 0; tier <= tiers; tier += 1) {
    const t = tier / tiers;
    const y = cy + t * height + (tier === tiers ? random() * 0.22 : 0);
    const ring = [];
    const taper = tier === 0 ? 1.04 : 1 - t * 0.22 + (random() - 0.5) * 0.11;
    const centerX = cx + (random() - 0.5) * width * 0.2 * (0.25 + t);
    const centerZ = cz + (random() - 0.5) * depth * 0.16 * (0.25 + t);
    for (let i = 0; i < sides; i += 1) {
      const angle = (i / sides) * TAU;
      const wobble = 0.79 + random() * 0.38;
      const x = centerX + Math.cos(angle) * width * 0.5 * taper * wobble;
      const z = centerZ + Math.sin(angle) * depth * 0.5 * taper * wobble;
      ring.push(positions.length / 3);
      const relief = tier === 0 ? 0 : 0.15 * (height / tiers) * Math.sin(i * 4.3 + seed + tier);
      positions.push(x, y + relief, z);
    }
    rings.push(ring);
  }
  // Cap bottom and top with slightly off-centre fans, leaving broad, readable facets.
  const bottomCenter = positions.length / 3;
  positions.push(cx, cy - 0.08, cz);
  const topRing = rings[rings.length - 1];
  const topCenter = positions.length / 3;
  positions.push(
    cx + (random() - 0.5) * width * 0.25,
    cy + height + 0.12,
    cz + (random() - 0.5) * depth * 0.25,
  );
  for (let i = 0; i < sides; i += 1) {
    const next = (i + 1) % sides;
    indices.push(bottomCenter, rings[0][i], rings[0][next]);
    indices.push(topCenter, topRing[next], topRing[i]);
  }
  for (let tier = 0; tier < tiers; tier += 1) {
    for (let i = 0; i < sides; i += 1) {
      const next = (i + 1) % sides;
      indices.push(rings[tier][i], rings[tier + 1][i], rings[tier + 1][next]);
      indices.push(rings[tier][i], rings[tier + 1][next], rings[tier][next]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// 独立的起伏叠石覆盖山腹，内核连到峰顶，并在南面退入洞门后方。
const profiles = [
  [0.01, -7.85, 8.05, -4.06, 8.75],
  [1.82, -7.63, 7.54, -3.92, 8.4],
  [3.15, -7.13, 7.05, -3.77, 8.03],
  [4.62, -5.65, 6.18, -3.64, 7.4],
  [6.38, -5.32, 5.65, -3.55, 6.69],
  [7.85, -4.67, 4.92, -3.49, 5.96],
  [9.15, -4.25, 4.42, -3.37, 5.22],
  [9.83, -4.06, 4.04, -3.18, 4.6],
];

function rockCore() {
  const outline = [
    [0.09, 0.06],
    [0.31, 0.02],
    [0.52, 0.02],
    [0.78, 0.01],
    [0.95, 0.1],
    [0.99, 0.32],
    [0.97, 0.55],
    [0.92, 0.79],
    [0.81, 0.96],
    [0.66, 0.95],
    [0.57, 0.99],
    [0.43, 0.97],
    [0.32, 1],
    [0.18, 0.92],
    [0.07, 0.77],
    [0.02, 0.54],
    [0.01, 0.32],
    [0.035, 0.15],
  ];
  const positions = [];
  const indices = [];
  const n = outline.length;
  for (const [layer, [y, left, right, north, south]] of profiles.entries()) {
    for (const [i, [u, v]] of outline.entries()) {
      const caveRecess = layer < 3 && (i === 10 || i === 11) ? 1.86 : 0;
      const offset = Math.sin(3.61 * i + 16.5 * layer);
      positions.push(
        THREE.MathUtils.lerp(left, right, u) + 0.12 * offset,
        y + (layer === 0 || layer === profiles.length - 1 ? 0 : 0.25 * offset),
        THREE.MathUtils.lerp(north, south, v) + 0.16 * offset - caveRecess,
      );
      if (layer === 0) continue;
      const p = (layer - 1) * n + i;
      const next = (layer - 1) * n + ((i + 1) % n);
      indices.push(p, p + n, next + n, p, next + n, next);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setIndex(indices);
  const faces = shape.toNonIndexed();
  shape.dispose();
  faces.computeVertexNormals();
  return faces;
}

function archBand(cx, frontZ, bottomY, outerRadius, innerRadius, thickness, segments = 13) {
  const positions = [];
  const indices = [];
  const points = [];
  for (let i = 0; i <= segments; i += 1) {
    const angle = Math.PI - (Math.PI * i) / segments;
    points.push([
      cx + Math.cos(angle) * outerRadius,
      bottomY + outerRadius + Math.sin(angle) * outerRadius,
    ]);
  }
  const inner = [];
  for (let i = 0; i <= segments; i += 1) {
    const angle = Math.PI - (Math.PI * i) / segments;
    inner.push([
      cx + Math.cos(angle) * innerRadius,
      bottomY + outerRadius + Math.sin(angle) * innerRadius,
    ]);
  }
  const strip = (z) => {
    const start = positions.length / 3;
    for (let i = 0; i <= segments; i += 1) positions.push(points[i][0], points[i][1], z);
    for (let i = 0; i <= segments; i += 1) positions.push(inner[i][0], inner[i][1], z);
    return start;
  };
  const front = strip(frontZ);
  const back = strip(frontZ - thickness);
  for (let i = 0; i < segments; i += 1) {
    const a = front + i;
    const b = front + i + 1;
    const c = front + segments + 1 + i;
    const d = c + 1;
    const A = back + i;
    const B = back + i + 1;
    const C = back + segments + 1 + i;
    const D = C + 1;
    indices.push(a, b, d, a, d, c, A, C, D, A, D, B);
    indices.push(a, A, B, a, B, b, c, d, D, c, D, C);
  }
  // Short vertical legs complete the masonry surround down to the floor.
  const leg = (x0, x1) => {
    const start = positions.length / 3;
    for (const z of [frontZ, frontZ - thickness]) {
      positions.push(
        x0,
        bottomY,
        z,
        x1,
        bottomY,
        z,
        x1,
        bottomY + outerRadius,
        z,
        x0,
        bottomY + outerRadius,
        z,
      );
    }
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    indices.push(start + 4, start + 6, start + 5, start + 4, start + 7, start + 6);
    indices.push(start, start + 4, start + 5, start, start + 5, start + 1);
    indices.push(start + 3, start + 2, start + 6, start + 3, start + 6, start + 7);
  };
  leg(cx - outerRadius, cx - innerRadius);
  leg(cx + innerRadius, cx + outerRadius);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function segmentDistance(x, z, from, to) {
  const ax = from[0];
  const az = from[1];
  const bx = to[0];
  const bz = to[1];
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  const px = ax + dx * t;
  const pz = az + dz * t;
  return Math.hypot(x - px, z - pz);
}

function isStairCorridor(x, y, z, width, height) {
  for (const { from, to } of duixiuStairSegments) {
    const low = Math.min(from[2], to[2]) - 0.55;
    const high = Math.max(from[2], to[2]) + 0.55;
    if (y + height * 0.5 < low || y - height * 0.5 > high) continue;
    if (segmentDistance(x, z, from, to) < width * 0.5 + 0.82) return true;
  }
  return false;
}

function caveShadow() {
  const positions = [];
  const indices = [];
  const left = -1.11;
  const right = 1.11;
  positions.push(left, 0.04, 7.28, right, 0.04, 7.28, right, 1.44, 7.28, left, 1.44, 7.28);
  const start = 4;
  for (let i = 0; i <= 14; i += 1) {
    const a = Math.PI - (Math.PI * i) / 14;
    positions.push(Math.cos(a) * 1.11, 1.44 + Math.sin(a) * 1.11, 7.28);
  }
  indices.push(0, 1, 2, 0, 2, 3);
  for (let i = 1; i < 14; i += 1) indices.push(start, start + i + 1, start + i);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function addDuixiuRockery(append, detail = (task) => task()) {
  const { summit, terrace } = duixiuLayout;
  const box = new THREE.BoxGeometry();
  const stone = (x, y, z, w, h, d, kind = 'stone') => {
    append(kind, box.clone().scale(w, h, d).translate(x, y, z));
  };

  append('duixiu-rock-mid', rockCore());

  const random = seeded(9071);
  let rockIndex = 0;
  const addRock = (x, y, z, width, height, depth) => {
    if (isStairCorridor(x, y, z, Math.max(width, depth), height)) return;
    if (Math.abs(Math.abs(x) - 3.5) < 0.62 + width / 2 && z + depth / 2 > 9.04 && y < 2.2) return;
    const kind =
      rockIndex % 7 === 0
        ? 'duixiu-rock-shadow'
        : rockIndex % 3
          ? 'duixiu-rock-light'
          : 'duixiu-rock-mid';
    const rock = irregularRock(
      x,
      y - height / 2,
      z,
      width,
      height,
      depth,
      100 + rockIndex * 17,
      3 + (rockIndex % 2),
    );
    rock.computeBoundingBox();
    const { min, max } = rock.boundingBox;
    if (
      max.y > summit - 0.04 &&
      max.x > terrace.minX &&
      min.x < terrace.maxX &&
      max.z > terrace.minZ &&
      min.z < terrace.maxZ
    ) {
      rock.translate(0, summit - 0.04 - max.y, 0);
    }
    append(kind, rock);
    rockIndex += 1;
  };
  for (const [row, [level, left, right, north, south]] of profiles.entries()) {
    const y = row === 0 ? 0.51 : Math.min(9.42, level - 0.19);
    const across = Math.ceil((right - left) / 0.97);
    for (let i = 0; i < across; i++) {
      const x =
        THREE.MathUtils.lerp(left + 0.63, right - 0.52, (i + 0.5) / across) +
        (random() - 0.5) * 0.52;
      const z = south - 0.22 - random() * 0.86 + 0.28 * Math.sin(x * 2.15 + row);
      if (level < 3.4 && Math.abs(x) < 1.42) continue;
      addRock(
        x,
        y + (random() - 0.5) * 0.59,
        z,
        0.8 + random() * 1.38,
        0.62 + random() * (row === 7 ? 0.71 : 1.5),
        0.75 + random() * 1.32,
      );
    }
    const along = Math.floor((south - north) / 1.26);
    for (const side of [-1, 1]) {
      for (let i = 0; i < along; i++) {
        const x = (side < 0 ? left : right) - side * (0.58 - random() * 0.89);
        const z = THREE.MathUtils.lerp(north + 0.7, south - 0.85, (i + 0.5) / along);
        addRock(
          x,
          y + (random() - 0.5) * 0.5,
          z,
          0.85 + random() * 1.32,
          0.69 + random() * 1.48,
          0.82 + random() * 1.18,
        );
      }
    }
  }

  // Dark recess and a substantial arched stone surround make the front cave read at a distance.
  append('duixiu-recess', caveShadow());
  append('duixiu-stone', archBand(0, 8.72, 0.055, 1.37, 1.11, 0.63));
  for (const side of [-1, 1]) {
    stone(side * 1.31, 0.87, 8.17, 0.36, 1.64, 1.02, 'duixiu-stone');
    stone(side * 1.27, 0.18, 8.6, 0.43, 0.32, 0.56, 'duixiu-stone');
  }
  stone(0, 3.02, 8.58, 1.72, 0.48, 0.26, 'duixiu-stone');
  stone(0, 3.02, 8.72, 1.53, 0.35, 0.035, 'duixiu-plaque');
  const caveTitle = [
    [
      [-0.2, 0.1],
      [-0.2, -0.1],
    ],
    [
      [-0.28, 0.02],
      [-0.11, 0.02],
    ],
    [
      [-0.28, -0.1],
      [-0.11, -0.067],
    ],
    [
      [-0.07, 0.12],
      [-0.12, 0.046],
    ],
    [
      [-0.015, 0.11],
      [0.01, 0.08],
    ],
    [
      [-0.08, 0.055],
      [0.09, 0.055],
    ],
    [
      [-0.08, 0.055],
      [-0.08, -0.11],
    ],
    [
      [-0.02, 0.053],
      [-0.02, -0.102],
    ],
    [
      [-0.08, -0.002],
      [0.086, -0.002],
    ],
    [
      [-0.08, -0.052],
      [0.085, -0.052],
    ],
    [
      [-0.08, -0.104],
      [0.11, -0.104],
    ],
    [
      [0.19, 0.094],
      [0.38, 0.13],
    ],
    [
      [0.15, 0.058],
      [0.43, 0.058],
    ],
    [
      [0.286, 0.12],
      [0.286, 0.013],
    ],
    [
      [0.26, 0.056],
      [0.156, -0.012],
    ],
    [
      [0.314, 0.056],
      [0.422, 0.005],
    ],
    [
      [0.215, -0.023],
      [0.366, -0.023],
    ],
    [
      [0.366, -0.023],
      [0.33, -0.065],
    ],
    [
      [0.33, -0.065],
      [0.39, -0.065],
    ],
    [
      [0.39, -0.065],
      [0.36, -0.121],
    ],
    [
      [0.29, -0.022],
      [0.205, -0.118],
    ],
  ];
  for (const [[ax, ay], [bx, by]] of caveTitle) {
    append(
      'duixiu-carving',
      box
        .clone()
        .scale(Math.hypot(bx - ax, by - ay), 0.014, 0.013)
        .rotateZ(Math.atan2(by - ay, bx - ax))
        .translate((ax + bx) / 2, 3.02 + (ay + by) / 2, 8.745),
    );
  }

  // 馆方图二可辨认卧狮托座、鼓形石钵和钵内仰首的蟠龙。
  const carvedStone = new THREE.SphereGeometry(1, 8, 6);
  for (const side of [-1, 1]) {
    const x = side * 3.5;
    const z = 9.69;
    const carving = (dx, y, dz, w, h, d) =>
      append(
        'duixiu-stone',
        carvedStone
          .clone()
          .scale(w, h, d)
          .translate(x + side * dx, y, z + dz),
      );
    stone(x, 0.13, z, 1.41, 0.15, 1.16, 'duixiu-stone');
    carving(0, 0.38, 0, 0.57, 0.26, 0.38);
    carving(-0.43, 0.58, 0.02, 0.24, 0.27, 0.27);
    carving(-0.56, 0.43, 0.12, 0.17, 0.12, 0.18);
    for (const paw of [-0.36, 0.4]) carving(paw, 0.27, 0.25, 0.25, 0.13, 0.15);
    for (const cub of [-0.2, 0, 0.22]) carving(cub, 0.83, 0.05, 0.16, 0.25, 0.21);
    append(
      'duixiu-stone',
      new THREE.LatheGeometry(
        [
          [0.22, 0.94],
          [0.47, 1.02],
          [0.62, 1.19],
          [0.57, 1.35],
          [0.48, 1.34],
          [0.42, 1.23],
          [0, 1.17],
        ].map(([radius, y]) => new THREE.Vector2(radius, y)),
        20,
      ).translate(x, 0, z),
    );
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * TAU;
      carving(Math.cos(angle) * 0.56, 1.16, Math.sin(angle) * 0.56, 0.095, 0.13, 0.09);
    }
    const coil = new THREE.CatmullRomCurve3(
      [
        [0.32, 1.27, 0.08],
        [0.19, 1.32, 0.3],
        [-0.16, 1.35, 0.24],
        [-0.28, 1.42, -0.02],
        [-0.06, 1.54, -0.18],
        [0.13, 1.72, -0.06],
      ].map(([dx, y, dz]) => new THREE.Vector3(x + side * dx, y, z + dz)),
    );
    append('duixiu-stone', new THREE.TubeGeometry(coil, 20, 0.085, 7, false));
    carving(0.14, 1.72, -0.065, 0.15, 0.16, 0.13);
    append(
      'duixiu-recess',
      new THREE.CylinderGeometry(0.055, 0.055, 0.016, 8).translate(
        x + side * 0.16,
        1.871,
        z - 0.045,
      ),
    );
  }
  carvedStone.dispose();

  detail(() => {
    // Small talus slabs and pitted face fragments sell the layered, porous Taihu limestone silhouette.
    const slabs = [
      [-8.7, 1.2, 4.7, 1.8, 0.42, 0.75, -0.21],
      [-7.2, 3.7, 5.6, 1.5, 0.34, 0.65, 0.14],
      [8.8, 1.1, 4.9, 1.9, 0.38, 0.72, 0.18],
      [7.25, 4.1, 5.4, 1.55, 0.35, 0.68, -0.16],
      [-4.35, 6.4, 7.0, 1.55, 0.33, 0.5, 0.08],
      [4.45, 6.3, 6.8, 1.6, 0.31, 0.5, -0.11],
      [-1.15, 7.2, 6.1, 1.25, 0.26, 0.42, 0.3],
      [1.25, 7.1, 6.15, 1.3, 0.26, 0.42, -0.25],
    ];
    for (const [x, y, z, w, h, d, tilt] of slabs)
      append(
        'stone',
        box
          .clone()
          .scale(w, h, d)
          .rotateZ(tilt)
          .rotateY(tilt * 0.7)
          .translate(x, y, z),
      );
    for (const [x, y, z, w, h, d, seed] of [
      [-8.4, 2.3, 7.5, 2.3, 2.4, 1.8, 131],
      [8.5, 2.5, 7.6, 2.2, 2.3, 1.8, 137],
      [-5.9, 7.3, 5.4, 2.1, 2.0, 1.5, 149],
      [5.8, 7.4, 5.3, 2.2, 2.1, 1.5, 157],
    ]) {
      if (!isStairCorridor(x, y, z, Math.max(w, d), h))
        append('duixiu-rock-mid', irregularRock(x, y - h / 2, z, w, h, d, seed, 3));
    }
  });
}
