import * as THREE from 'three';

// 文渊阁前院的局部坐标以阁体中心为原点，正南为 +z。
// 池水和石桥依据全景中可见的双池、中央通道和白石栏板组织，尺寸保持为建筑比例的近似值。
export const wenyuanCourtPlan = {
  poolBounds: { minX: -19.8, maxX: 19.8, minZ: 12.0, maxZ: 22.3 },
  waterY: 0.07,
  bridgeStart: 10.9,
  bridgeEnd: 22.65,
  bridgePeak: 0.48,
  bridgeHalfWidth: 3.72,
  sideCourtHalfWidth: 26.5,
  pavingY: 0.09,
};

export function wenyuanBridgeHeight(z) {
  const { bridgeStart, bridgeEnd, bridgePeak, pavingY } = wenyuanCourtPlan;
  const t = THREE.MathUtils.clamp((z - bridgeStart) / (bridgeEnd - bridgeStart), 0, 1);
  return pavingY + (bridgePeak - pavingY) * Math.sin(Math.PI * t);
}

export function addWenyuanCourt(append, detail) {
  const block = new THREE.BoxGeometry();
  const stoneShape = (points, depth, y, kind) => {
    const shape = new THREE.Shape();
    points.forEach(([x, z], index) => (index ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, y, 0);
    append(kind, geometry);
  };
  const stoneRing = (outer, inner, depth, y, kind) => {
    const shape = new THREE.Shape();
    outer.forEach(([x, z], index) => (index ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
    shape.closePath();
    const hole = new THREE.Path();
    [...inner]
      .reverse()
      .forEach(([x, z], index) => (index ? hole.lineTo(x, -z) : hole.moveTo(x, -z)));
    hole.closePath();
    shape.holes.push(hole);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, y, 0);
    append(kind, geometry);
  };
  const box = (kind, x, y, z, w, h, d, turn = 0) =>
    append(kind, block.clone().scale(w, h, d).rotateY(turn).translate(x, y, z));

  const poolShapes = [
    [
      [-19.0, 12.0],
      [-5.2, 12.0],
      [-3.8, 13.5],
      [-3.8, 20.8],
      [-5.2, 22.3],
      [-19.0, 22.3],
      [-19.8, 20.8],
      [-19.8, 13.5],
    ],
    [
      [19.0, 12.0],
      [5.2, 12.0],
      [3.8, 13.5],
      [3.8, 20.8],
      [5.2, 22.3],
      [19.0, 22.3],
      [19.8, 20.8],
      [19.8, 13.5],
    ],
  ];

  // The pale coping follows the curved pool outlines. A shallow dark basin under
  // each water surface gives the railings a visible edge from the pavilion steps.
  poolShapes.forEach((points) => {
    const poolCenterX = points.reduce((sum, [x]) => sum + x, 0) / points.length;
    const inner = points.map(([x, z]) => [
      poolCenterX + (x - poolCenterX) * 0.93,
      17.15 + (z - 17.15) * 0.88,
    ]);
    stoneShape(points, 0.1, -0.24, 'wenhua-stone');
    stoneRing(points, inner, 0.22, 0.025, 'platform-trim');
    stoneShape(inner, 0.025, wenyuanCourtPlan.waterY, 'wenyuan-water');
  });

  const rail = (from, to, alongBridge) => {
    const [x1, z1] = from;
    const [x2, z2] = to;
    const length = Math.hypot(x2 - x1, z2 - z1);
    const angle = -Math.atan2(z2 - z1, x2 - x1);
    const count = Math.ceil(length / 2.25);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = THREE.MathUtils.lerp(x1, x2, t);
      const z = THREE.MathUtils.lerp(z1, z2, t);
      const rise = alongBridge ? wenyuanBridgeHeight(z) - wenyuanCourtPlan.pavingY : 0;
      box('platform-rails', x, 0.68 + rise, z, 0.25, 1.16, 0.25);
      box('platform-trim', x, 1.25 + rise, z, 0.34, 0.13, 0.34);
      if (i < count) {
        const midX = THREE.MathUtils.lerp(x1, x2, (i + 0.5) / count);
        const midZ = THREE.MathUtils.lerp(z1, z2, (i + 0.5) / count);
        const height = alongBridge ? wenyuanBridgeHeight(midZ) - wenyuanCourtPlan.pavingY : 0;
        const span = length / count - 0.21;
        box('platform-body', midX, 0.31 + height, midZ, span, 0.34, 0.2, angle);
        box('platform-rails', midX, 0.83 + height, midZ, span, 0.13, 0.2, angle);
        for (const side of [-1, 1]) {
          const along = span * 0.24 * side;
          box(
            'platform-rails',
            midX + along * Math.cos(angle),
            0.62 + height,
            midZ - along * Math.sin(angle),
            0.19,
            0.39,
            0.17,
            angle,
          );
        }
        detail(() => {
          for (const side of [-1, 1]) {
            box(
              'platform-relief',
              midX + side * Math.sin(angle) * 0.1,
              0.32 + height,
              midZ + side * Math.cos(angle) * 0.1,
              span * 0.67,
              0.15,
              0.025,
              angle,
            );
          }
        });
      }
    }
  };

  // Continuous rails follow every pool edge. The narrow center corners flare
  // toward the bridge, while the long north and south edges stay straight.
  poolShapes.forEach((points) => {
    for (let i = 0; i < points.length; i++) {
      const next = points[(i + 1) % points.length];
      rail(points[i], next, Math.abs(points[i][0]) <= 5.2 && Math.abs(next[0]) <= 5.2);
    }
  });

  // Central white-stone bridge is level with the forecourt paving and remains
  // continuous to the pavilion stair foot and the open south approach.
  const { bridgeStart, bridgeEnd, bridgeHalfWidth } = wenyuanCourtPlan;
  const bridgeSegments = 24;
  const bridgeLength = (bridgeEnd - bridgeStart) / bridgeSegments;
  const bridgeBody = new THREE.BufferGeometry();
  const positions = [];
  const indices = [];
  for (let i = 0; i <= bridgeSegments; i++) {
    const z = bridgeStart + i * bridgeLength;
    const y = wenyuanBridgeHeight(z);
    positions.push(
      -bridgeHalfWidth,
      0,
      z,
      bridgeHalfWidth,
      0,
      z,
      -bridgeHalfWidth,
      y,
      z,
      bridgeHalfWidth,
      y,
      z,
    );
    if (i > 0) {
      const p = (i - 1) * 4;
      const n = i * 4;
      for (const [a, b, c, d] of [
        [p + 2, n + 2, n + 3, p + 3],
        [p, p + 1, n + 1, n],
        [p, n, n + 2, p + 2],
        [p + 1, p + 3, n + 3, n + 1],
      ])
        indices.push(a, b, c, a, c, d);
    }
  }
  bridgeBody.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  bridgeBody.setIndex(indices);
  bridgeBody.computeVertexNormals();
  append('platform-paving', bridgeBody);
  detail(() => {
    for (let i = 1; i < 12; i++) {
      const z = bridgeStart + (i * (bridgeEnd - bridgeStart)) / 12;
      box('wenhua-mortar', 0, wenyuanBridgeHeight(z) + 0.006, z, bridgeHalfWidth * 2, 0.012, 0.02);
    }
  });

  // The broad paving on both sides is a level turning court. It closes the
  // transition to the north-side rear hall without inventing a new stair run.
  box('platform-paving', -23.0, 0.045, 8.4, 7.0, 0.09, 37.0);
  box('platform-paving', 23.0, 0.045, 8.4, 7.0, 0.09, 37.0);
  box('platform-paving', 0, 0.045, 24.27, 39.05, 0.09, 3.72);
  box('platform-paving', 0, 0.045, 10.26, 39.05, 0.09, 3.44);
}
