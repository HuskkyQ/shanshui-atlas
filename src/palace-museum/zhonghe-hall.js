import * as THREE from 'three';
import { addZhongheHallPlatform } from './zhonghe-hall-platform.js';
import { addZhongheHallRoof } from './zhonghe-hall-roof.js';

export function addZhongheHall(spec, append) {
  const { width, columnWidth: columnSpan, baseHeight: floor, wallHeight, roofRise } = spec;
  const half = columnSpan / 2;
  const outer = [-half, -half * 0.3, half * 0.3, half];
  const inner = [-half * 0.73, outer[1], outer[2], half * 0.73];
  const northEaves = [outer[0], ...inner, outer[3]];
  const columnTop = floor + wallHeight;
  const eaveY = columnTop + 0.9;
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(0.32, 0.36, wallHeight, 12);
  const up = new THREE.Vector3(0, 1, 0);

  function column(x, z) {
    append('wood', post.clone().translate(x, floor + wallHeight / 2, z));
    append(
      'stone',
      block
        .clone()
        .scale(0.88, 0.16, 0.88)
        .translate(x, floor + 0.08, z),
    );
  }
  for (const sign of [-1, 1]) {
    for (const x of sign < 0 ? northEaves : outer) column(x, sign * half);
    for (const z of outer.slice(1, -1)) column(sign * half, z);
    for (const x of inner) column(x, sign * inner[3]);
    for (const z of inner.slice(1, -1)) column(sign * inner[3], z);
  }

  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const south = turn === 0;
    const eavePosts = turn === Math.PI ? northEaves : outer;
    const put = (kind, u, y, n, w, h, d) =>
      append(kind, block.clone().scale(w, h, d).translate(u, y, n).rotateY(turn));
    const beam = (kind, u0, y0, u1, y1, n, size) => {
      const axis = new THREE.Vector3(u1 - u0, y1 - y0, 0);
      const length = axis.length();
      if (length < 0.001) return;
      const rotation = new THREE.Quaternion().setFromUnitVectors(up, axis.normalize());
      const matrix = new THREE.Matrix4().compose(
        new THREE.Vector3((u0 + u1) / 2, (y0 + y1) / 2, n),
        rotation,
        new THREE.Vector3(size, length, size),
      );
      append(kind, block.clone().applyMatrix4(matrix).rotateY(turn));
    };

    // Two painted fascia bands, with layered brackets above and carved ends below.
    for (const [offset, height] of [
      [0.18, 0.34],
      [0.63, 0.52],
    ]) {
      put('zhonghe-paint', 0, columnTop + offset, half, columnSpan + 0.7, height, 0.66);
      for (const sign of [-1, 1])
        put(
          'zhonghe-inlay',
          0,
          columnTop + offset + sign * height * 0.43,
          half + 0.34,
          columnSpan + 0.7,
          0.045,
          0.045,
        );
      for (let bay = 0; bay < eavePosts.length - 1; bay++) {
        const span = eavePosts[bay + 1] - eavePosts[bay];
        for (const [t, length] of [
          [0.13, 0.16],
          [0.5, 0.5],
          [0.87, 0.16],
        ]) {
          const x = eavePosts[bay] + span * t;
          const panelWidth = span * length;
          for (const sign of [-1, 1]) {
            put(
              'zhonghe-inlay',
              x,
              columnTop + offset + sign * height * 0.28,
              half + 0.36,
              panelWidth,
              0.027,
              0.03,
            );
            put(
              'zhonghe-inlay',
              x + (sign * panelWidth) / 2,
              columnTop + offset,
              half + 0.36,
              0.035,
              height * 0.56,
              0.03,
            );
          }
          put(
            'bracket-dark',
            x,
            columnTop + offset,
            half + 0.34,
            panelWidth * 0.6,
            height * 0.37,
            0.025,
          );
        }
      }
    }
    for (let i = 0; i <= 24; i++) {
      const x = half * (i / 12 - 1);
      for (let level = 0; level < 4; level++) {
        const reach = 0.48 + level * 0.27;
        const y = columnTop + 0.8 + level * 0.09;
        put(
          'bracket-dark',
          x,
          y,
          half + (reach - 0.45) / 2,
          0.35 + level * 0.09,
          0.13,
          reach + 0.45,
        );
        put('zhonghe-inlay', x, y, half + reach, 0.11, 0.06, 0.024);
      }
    }
    for (let bay = 0; bay < eavePosts.length - 1; bay++)
      for (const sign of [-1, 1]) {
        const x = eavePosts[bay + (sign < 0 ? 1 : 0)];
        const shape = new THREE.Shape();
        shape.moveTo(x, columnTop + 0.02);
        shape.lineTo(x + sign * 1.54, columnTop + 0.02);
        shape.quadraticCurveTo(
          x + sign * 1.39,
          columnTop - 0.38,
          x + sign * 0.96,
          columnTop - 0.37,
        );
        shape.quadraticCurveTo(x + sign * 0.7, columnTop - 0.63, x + sign * 0.26, columnTop - 0.56);
        shape.lineTo(x, columnTop - 0.68);
        shape.closePath();
        append(
          'zhonghe-inlay',
          new THREE.ExtrudeGeometry(shape, { depth: 0.23, bevelEnabled: false, curveSegments: 6 })
            .translate(0, 0, half - 0.04)
            .rotateY(turn),
        );
      }

    // The south face has four lattice leaves in each bay; the other faces have
    // four central leaves with lattice windows on brick sills at either side.
    const wallZ = inner[3];
    for (let bay = 0; bay < 3; bay++) {
      const door = south || bay === 1;
      const span = inner[bay + 1] - inner[bay] - 0.55;
      const x = (inner[bay] + inner[bay + 1]) / 2;
      const sill = floor + (door ? 1.06 : 1.58);
      const head = columnTop - 0.54;
      put('wood', x, (floor + columnTop) / 2, wallZ, span + 0.14, wallHeight, 0.34);
      if (!door)
        put('zhonghe-brick', x, (floor + sill) / 2, wallZ + 0.16, span, sill - floor, 0.26);
      const leafWidth = span / 4;
      for (let leaf = 0; leaf < 4; leaf++) {
        const center = x + (leaf - 1.5) * leafWidth;
        const clear = leafWidth - 0.15;
        const low = sill + 0.13;
        const high = head - 0.15;
        const latticeHeight = high - low;
        put('screen', center, (sill + head) / 2, wallZ + 0.18, clear, head - sill, 0.075);
        for (const sign of [-1, 1]) {
          put(
            'dark',
            center + (sign * clear) / 2,
            (sill + head) / 2,
            wallZ + 0.23,
            0.05,
            head - sill,
            0.04,
          );
          put('gold', center, sign < 0 ? sill : head, wallZ + 0.23, clear * 0.7, 0.035, 0.035);
        }
        for (const slope of [-0.72, 0.72])
          for (let u = -latticeHeight; u < clear + latticeHeight; u += 0.245) {
            const a = -u / slope;
            const b = (clear - u) / slope;
            const from = Math.max(0, Math.min(a, b));
            const to = Math.min(latticeHeight, Math.max(a, b));
            if (to > from)
              beam(
                'wood',
                center - clear / 2 + u + slope * from,
                low + from,
                center - clear / 2 + u + slope * to,
                low + to,
                wallZ + 0.24,
                0.027,
              );
          }
        if (door) {
          put('screen', center, floor + 0.45, wallZ + 0.19, clear, 0.63, 0.075);
          for (const side of [-1, 1])
            beam(
              'gold',
              center + side * clear * 0.33,
              floor + 0.4,
              center,
              floor + 0.58,
              wallZ + 0.24,
              0.034,
            );
        }
      }
      if (bay === 1) {
        put('wood', 0, head - 0.64, wallZ + 0.24, leafWidth * 2, 0.16, 0.12);
        put('zhonghe-inlay', 0, head - 0.64, wallZ + 0.31, leafWidth * 1.96, 0.035, 0.025);
      }
    }

    if (south) {
      const y = columnTop + 0.24;
      const z = half + 0.53;
      put('wood', 0, y, z, 1.82, 1.72, 0.2);
      put('zhonghe-plaque', 0, y, z + 0.12, 1.38, 1.38, 0.08);
      for (const sign of [-1, 1]) {
        put('zhonghe-inlay', sign * 0.82, y, z + 0.16, 0.11, 1.4, 0.07);
        put('zhonghe-inlay', 0, y + sign * 0.81, z + 0.15, 1.92, 0.1, 0.09);
      }
      const glyphs = [
        [
          [-0.13, 0.08, 0.13, 0.08],
          [0.13, 0.08, 0.13, -0.08],
          [0.13, -0.08, -0.13, -0.08],
          [-0.13, -0.08, -0.13, 0.08],
          [0, 0.17, 0, -0.17],
        ],
        [
          [-0.16, 0.12, -0.02, 0.15],
          [-0.15, 0.04, -0.01, 0.04],
          [-0.08, 0.14, -0.08, -0.14],
          [-0.08, 0.04, -0.17, -0.08],
          [-0.08, 0.03, 0, -0.06],
          [0.04, 0.09, 0.17, 0.09],
          [0.17, 0.09, 0.17, -0.1],
          [0.17, -0.1, 0.04, -0.1],
          [0.04, -0.1, 0.04, 0.09],
        ],
        [
          [-0.16, 0.13, -0.03, 0.13],
          [-0.16, 0.13, -0.16, -0.12],
          [-0.16, 0.06, -0.03, 0.06],
          [-0.17, -0.01, -0.04, -0.01],
          [-0.13, -0.02, -0.13, -0.1],
          [-0.07, -0.02, -0.07, -0.1],
          [-0.15, -0.1, -0.04, -0.1],
          [0.04, 0.11, 0.14, 0.11],
          [0.14, 0.11, 0.15, 0.03],
          [0.04, 0.02, 0.16, 0.02],
          [0.05, -0.02, 0.16, -0.13],
          [0.15, -0.02, 0.03, -0.13],
        ],
      ];
      glyphs.forEach((strokes, i) => {
        const line = y + (1 - i) * 0.42;
        for (const [x0, y0, x1, y1] of strokes)
          beam('gold', x0, line + y0, x1, line + y1, z + 0.17, 0.033);
      });
    }
  }

  addZhongheHallPlatform({ columnSpan, floor }, append);
  addZhongheHallRoof({ width, eaveY, rise: roofRise, columnSpan }, append);
  block.dispose();
  post.dispose();
}
