import * as THREE from 'three';

// Build one carved surface per slab. The shallow motifs share a surface so
// overlapping clouds, waves and dragons read as stone rather than separate rods.
export function addBaoheStoneRelief(append, pointAt, { width, lengths }) {
  const totalLength = lengths.reduce((sum, length) => sum + length, 0);
  const half = width / 2 - 0.027;
  const columns = 120;
  const dx = (2 * half) / columns;
  let stoneStart = 0;

  for (const [slab, length] of lengths.entries()) {
    const rows = Math.ceil(length * 31);
    const dz = length / rows;
    const stride = columns + 1;
    const surface = new Float32Array(stride * (rows + 1));

    function stamp(x, z, rx, rz, height) {
      const left = Math.max(0, Math.ceil((x + half - rx) / dx));
      const right = Math.min(columns, Math.floor((x + half + rx) / dx));
      const near = Math.max(0, Math.ceil((z - rz) / dz));
      const far = Math.min(rows, Math.floor((z + rz) / dz));
      for (let j = near; j <= far; j++) {
        const along = ((j * dz - z) / rz) ** 2;
        for (let i = left; i <= right; i++) {
          const radius = along + ((i * dx - half - x) / rx) ** 2;
          if (radius >= 1) continue;
          const index = j * stride + i;
          surface[index] = Math.max(surface[index], height * (1 - radius) ** 0.82);
        }
      }
    }

    function carvedCurve(points, widthAt, height) {
      const path = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
      const samples = Math.ceil(path.getLength() * 75);
      const sample = new THREE.Vector3();
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        path.getPoint(t, sample);
        const radius = widthAt(t);
        stamp(sample.x, sample.z, radius, radius, height);
      }
    }

    function curl(x, z, size, sign, height) {
      const points = Array.from({ length: 18 }, (_, i) => {
        const t = i / 17;
        const angle = 0.25 + t * 5.4;
        const radius = size * (1 - 0.8 * t);
        return [x + sign * Math.cos(angle) * radius, z + Math.sin(angle) * radius * 0.7];
      });
      carvedCurve(points, (t) => size * (0.31 - 0.16 * t), height);
    }

    function dragon(x, z, sign, scale) {
      const place = ([u, v]) => [x + sign * u * scale, z + v * scale];
      const trace = (points, radius, height) =>
        carvedCurve(points.map(place), () => radius * scale, height);
      const spine = [
        [0.27, -0.62],
        [-0.07, -0.72],
        [-0.47, -0.53],
        [-0.46, -0.17],
        [-0.12, 0.04],
        [0.24, -0.06],
        [0.41, 0.15],
        [0.33, 0.47],
        [0.1, 0.53],
      ];
      carvedCurve(
        spine.map(place),
        (t) => scale * (0.035 + 0.15 * Math.sin((0.13 + t * 0.72) * Math.PI)),
        0.145,
      );
      for (const [u, v, rx, rz, height] of [
        [0.09, 0.53, 0.225, 0.21, 0.19],
        [-0.055, 0.49, 0.15, 0.12, 0.177],
        [-0.115, 0.455, 0.12, 0.073, 0.132],
        [0.025, 0.565, 0.06, 0.064, 0.211],
      ]) {
        const [px, pz] = place([u, v]);
        stamp(px, pz, rx * scale, rz * scale, height);
      }
      trace(
        [
          [0.18, 0.64],
          [0.31, 0.75],
          [0.33, 0.88],
        ],
        0.056,
        0.146,
      );
      trace(
        [
          [0.09, 0.67],
          [0.17, 0.84],
          [0.14, 0.96],
        ],
        0.051,
        0.14,
      );
      trace(
        [
          [-0.12, 0.5],
          [-0.34, 0.56],
          [-0.4, 0.76],
        ],
        0.037,
        0.092,
      );
      trace(
        [
          [-0.07, 0.4],
          [-0.17, 0.27],
          [-0.34, 0.3],
        ],
        0.036,
        0.094,
      );

      for (const [u, v, direction] of [
        [-0.45, -0.22, -1],
        [0.34, 0.21, 1],
      ]) {
        const hand = [u + direction * 0.25, v + 0.09];
        trace([[u, v], [u + direction * 0.13, v - 0.13], hand], 0.074, 0.124);
        for (const spread of [-0.085, 0, 0.085]) {
          trace([hand, [hand[0] + direction * 0.11, hand[1] + spread]], 0.033, 0.108);
        }
      }

      const body = new THREE.CatmullRomCurve3(spine.map(([u, v]) => new THREE.Vector3(u, 0, v)));
      for (let i = 0; i < 25; i++) {
        const t = 0.1 + (i / 24) * 0.82;
        const p = body.getPoint(t);
        const tangent = body.getTangent(t);
        for (const offset of [-0.06, 0, 0.06]) {
          const [px, pz] = place([p.x - tangent.z * offset, p.z + tangent.x * offset]);
          stamp(px, pz, 0.052 * scale, 0.056 * scale, offset === 0 ? 0.16 : 0.149);
        }
      }
    }

    const cloudStart = slab === 0 ? 2.45 : 0.16;
    for (let z = cloudStart, row = 0; z < length - 0.15; z += 0.23, row++) {
      for (let i = 0; i < 5; i++) {
        const seed = row * 7 + i * 11 + slab * 13;
        const x = (i - 2) * 0.48 + 0.1 * Math.sin(seed * 1.75);
        const along = z + 0.12 * Math.sin(seed * 2.19);
        const size = 0.16 + (0.06 * (1 + Math.sin(seed * 1.21))) / 2;
        curl(x, along, size, seed % 2 ? -1 : 1, 0.048 + 0.023 * (1 + Math.sin(seed)));
        stamp(x + 0.075, along + 0.07, size * 1.05, 0.058, 0.036);
      }
    }

    if (slab === 0) {
      for (let row = 0; row < 4; row++) {
        const z = 0.15 + row * 0.37;
        for (let wave = 0; wave < 5; wave++) {
          const x = (wave - 2) * 0.57 + 0.11 * (row % 2);
          const sign = (row + wave) % 2 ? 1 : -1;
          for (let band = 0; band < 3; band++) {
            const offset = band * 0.062;
            const points = [
              [-0.35, -0.08],
              [-0.22, 0.004],
              [-0.11, 0.15],
              [0.025, 0.25],
              [0.16, 0.21],
              [0.2, 0.1],
              [0.13, 0.04],
              [0.07, 0.11],
            ].map(([u, v]) => [x + sign * u * (1 - band * 0.12), z + v - offset]);
            carvedCurve(points, () => 0.04 - band * 0.004, 0.078 - band * 0.012);
          }
        }
      }
      for (const [x, z, peak] of [
        [-0.95, 1.45, 0.55],
        [-0.52, 1.57, 0.85],
        [0, 1.75, 1.06],
        [0.52, 1.57, 0.81],
        [0.95, 1.45, 0.6],
      ]) {
        for (let i = 0; i <= 22; i++) {
          const t = i / 22;
          stamp(
            x + 0.045 * Math.sin(t * 10),
            z + t * peak,
            0.26 * (1 - t * 0.88),
            0.12,
            0.08 + 0.077 * Math.sin(t * Math.PI),
          );
        }
      }
      for (const [x, z, sign, scale] of [
        [-0.63, 3.65, 1, 1.12],
        [0.63, 3.65, -1, 1.12],
        [0, 5.75, 1, 1.42],
        [-0.65, 7.8, 1, 1.05],
        [0.65, 8.45, -1, 1.03],
        [0, 10.35, -1, 1.34],
        [-0.58, 12.3, 1, 1.07],
        [0.62, 13.1, -1, 1.03],
        [0, 15, 1, 1.3],
      ])
        dragon(x, z, sign, scale);
    } else {
      dragon(0, length * 0.48, slab === 1 ? 1 : -1, 0.87);
    }

    for (const sign of [-1, 1]) {
      for (let z = 0.17; z < length - 0.13; z += 0.22) {
        curl(sign * (half - 0.095), z, 0.078, sign, 0.055);
      }
    }

    const positions = [];
    const uv = [];
    const colors = [];
    const indices = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        const x = i * dx - half;
        const z = j * dz;
        const height = surface[j * stride + i];
        const edge = Math.min(1, x / dx + columns / 2, columns / 2 - x / dx, j, rows - j);
        const grain = Math.sin(i * 81.9 + j * 29.1) * Math.sin(j * 9.76 - i * 13.2);
        const point = pointAt(
          x,
          (stoneStart + z) / totalLength,
          0.004 + (height + grain * 0.005) * edge,
        );
        positions.push(point.x, point.y, point.z);
        uv.push(i / columns, j / rows);
        const seam = slab > 0 && j < 2 ? 0.12 * (1 - j / 2) : 0;
        const shade = 0.79 + 0.15 * Math.min(1, height / 0.08) + 0.047 * grain - seam;
        colors.push(shade, shade, shade);
        if (j < rows && i < columns) {
          const a = j * stride + i;
          indices.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1);
        }
      }
    }
    const mesh = new THREE.BufferGeometry();
    mesh.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    mesh.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    mesh.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    append('relief', mesh);
    stoneStart += length;
  }
}
