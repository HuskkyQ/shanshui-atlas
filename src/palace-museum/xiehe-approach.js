import * as THREE from 'three';
import { xiehePlatform } from './xiehe-platform.js';

// 协和门局部 x 向北，z 向东。东慢道脚接入树间园路，止于文华门南阶前。
export const xieheApproach = {
  points: [
    [0, xiehePlatform.deckFront + xiehePlatform.rampRun],
    [0.7, 33],
    [8, 51],
    [13, 66],
    [15, 73.9],
    [19.3, 75.9],
    [24, 75.9],
  ],
  width: 7.6,
  height: 0.053,
  plazaStart: -31,
};

export function addApproachPaving({ points, width, height }, append, detail) {
  const block = new THREE.BoxGeometry();
  const box = (role, x, y, z, w, h, d, angle = 0) =>
    append(role, block.clone().scale(w, h, d).rotateY(angle).translate(x, y, z));

  function ribbon(role, stripWidth, y, offset = 0) {
    const position = [];
    const indices = [];
    for (const [i, [x, z]] of points.entries()) {
      const [beforeX, beforeZ] = points[Math.max(0, i - 1)];
      const [afterX, afterZ] = points[Math.min(points.length - 1, i + 1)];
      const dx = afterX - beforeX;
      const dz = afterZ - beforeZ;
      const length = Math.hypot(dx, dz);
      for (const side of [-1, 1]) {
        const across = offset + side * stripWidth * 0.5;
        position.push(x - (dz * across) / length, y, z + (dx * across) / length);
      }
      if (i > 0) {
        const start = (i - 1) * 2;
        indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    append(role, geometry);
  }

  ribbon('xiehe-approach', width, height);
  for (const side of [-1, 1])
    ribbon('xiehe-approach-edge', 0.26, height + 0.008, side * (width / 2 - 0.13));

  detail(() => {
    for (let i = 1; i < points.length; i++) {
      const [x0, z0] = points[i - 1];
      const [x1, z1] = points[i];
      const dx = x1 - x0;
      const dz = z1 - z0;
      const length = Math.hypot(dx, dz);
      for (let along = 1.2; along < length - 0.4; along += 1.48) {
        box(
          'wenhua-mortar',
          x0 + (dx * along) / length,
          height + 0.004,
          z0 + (dz * along) / length,
          width - 0.55,
          0.009,
          0.024,
          Math.atan2(dx, dz),
        );
      }
    }
  });
}

export function addXieheApproach(append, detail) {
  addApproachPaving(xieheApproach, append, detail);
  const { height, plazaStart } = xieheApproach;
  const block = new THREE.BoxGeometry();
  const box = (role, x, y, z, w, h, d, angle = 0) =>
    append(role, block.clone().scale(w, h, d).rotateY(angle).translate(x, y, z));
  const westFoot = xiehePlatform.deckBack - xiehePlatform.rampRun;
  box(
    'xiehe-approach',
    0,
    height / 2,
    (plazaStart + westFoot) / 2,
    12,
    height,
    westFoot - plazaStart,
  );

  const foliage = new THREE.IcosahedronGeometry(1, 2);
  const trunk = new THREE.CylinderGeometry(0.77, 1, 1, 8);
  for (const [x, z, treeHeight, spread] of [
    [-14.2, 23.4, 8.5, 2.4],
    [14.1, 23.1, 8.7, 2.2],
    [-6.2, 36.4, 7.2, 2.3],
    [10.1, 36.6, 9.1, 2.0],
    [-1.2, 45.7, 5.1, 2.5],
    [17.2, 46.1, 7.5, 2.6],
    [6.3, 69.1, 5.9, 2.5],
    [28.9, 67.1, 6.8, 2.8],
  ]) {
    box('wenhua-grass', x, 0.036, z, spread * 2.05, 0.037, 5.0, 0.21);
    append(
      'wenhua-tree-trunk',
      trunk
        .clone()
        .scale(0.26, treeHeight * 0.72, 0.26)
        .translate(x, treeHeight * 0.36, z),
    );
    for (const [j, [dx, dz, y]] of [
      [-0.56, -0.36, 0.67],
      [0.64, 0.3, 0.71],
      [-0.04, 0.07, 0.9],
    ].entries()) {
      append(
        j === 1 ? 'wenhua-tree-green' : 'wenhua-tree-dark',
        foliage
          .clone()
          .scale(spread * (j === 2 ? 0.66 : 0.86), treeHeight * 0.215, spread * 0.82)
          .translate(x + dx, treeHeight * y, z + dz),
      );
    }
  }
}
