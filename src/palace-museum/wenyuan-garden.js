import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 文渊阁后园以阁体中心为原点，北侧为 -z。档案图中后湖石山贴着北墙，
// 西侧以曲折小径接到阁后，东侧留下较开敞的观景空地。
export function addWenyuanGarden(spec = {}, append, detail) {
  const boxTemplate = new THREE.BoxGeometry();
  const rockTemplate = new THREE.DodecahedronGeometry(1, 0);
  const trunkTemplate = new THREE.CylinderGeometry(0.8, 1, 1, 9);
  const crownTemplate = new THREE.IcosahedronGeometry(1, 1);
  const box = (kind, x, y, z, width, height, depth, yaw = 0) =>
    append(kind, boxTemplate.clone().scale(width, height, depth).rotateY(yaw).translate(x, y, z));
  const rock = (x, y, z, scale, yaw = 0) =>
    append(
      'wenhua-stone',
      rockTemplate
        .clone()
        .scale(...scale)
        .rotateY(yaw)
        .translate(x, y, z),
    );
  const tree = (x, z, height, lean = 0, dark = false) => {
    append(
      'wenhua-tree-trunk',
      trunkTemplate
        .clone()
        .scale(0.3, height * 0.72, 0.3)
        .rotateZ(lean * 0.1)
        .translate(x, height * 0.36, z),
    );
    const foliageKind = dark ? 'wenhua-tree-dark' : 'wenhua-tree-green';
    for (const [layer, spread, offset] of [
      [0, 1.55, -0.75],
      [1, 1.8, 0],
      [2, 1.35, 0.72],
    ]) {
      const y = height * (0.47 + layer * 0.12);
      append(
        foliageKind,
        crownTemplate
          .clone()
          .scale(spread, 0.62, 0.85)
          .translate(x + lean * (layer + 1) * 0.22, y, z + offset * 0.22),
      );
      box(
        'wenhua-tree-trunk',
        x + lean * (layer + 1) * 0.24,
        y - 0.1,
        z + offset * 0.2,
        spread * 1.18,
        0.13,
        0.15,
        lean * 0.16,
      );
    }
  };
  const pathSegment = (x1, z1, x2, z2, width = 1.65) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    box(
      'platform-paving',
      (x1 + x2) / 2,
      0.05,
      (z1 + z2) / 2,
      Math.hypot(dx, dz),
      0.1,
      width,
      -Math.atan2(dz, dx),
    );
  };

  // The garden section joins the existing east/west walls at z=+26.3 and the back wall at z=-24.2.
  const sideWall = (x) => {
    const south = 26.3;
    const north = -24.2;
    const length = south - north;
    const center = (south + north) / 2;
    box('wenhua-brick', x, 0.62, center, 0.78, 1.24, length);
    box('wenhua-wall', x, 2.5, center, 0.66, 3.1, length);
    append(
      'qianqing-coping',
      createPalaceRoofGeometry({ width: length + 0.55, depth: 1.35, rise: 0.4, type: 'gable' })
        .rotateY(Math.PI / 2)
        .translate(x, 4.08, center),
    );
  };
  const west = -30.1;
  const east = 36.45;
  sideWall(west);
  sideWall(east);
  const rearWallWidth = east - west;
  const rearWallCenter = (east + west) / 2;
  box('wenhua-brick', rearWallCenter, 0.62, -24.2, rearWallWidth, 1.24, 0.78);
  box('wenhua-wall', rearWallCenter, 2.62, -24.2, rearWallWidth, 2.91, 0.66);
  append(
    'qianqing-coping',
    createPalaceRoofGeometry({
      width: rearWallWidth + 0.55,
      depth: 1.35,
      rise: 0.4,
      type: 'gable',
    }).translate(rearWallCenter, 4.08, -24.2),
  );

  const northRocks = [
    [-20.8, -20.4, 2.5, 2.3, 1.4],
    [-16.4, -21.0, 3.0, 2.7, 1.6],
    [-11.5, -20.8, 2.3, 2.0, 1.25],
    [-6.6, -21.5, 3.2, 2.5, 1.5],
    [-1.4, -20.7, 2.5, 2.1, 1.3],
    [3.8, -21.4, 2.9, 2.4, 1.35],
    [8.4, -20.9, 2.2, 1.9, 1.2],
    [13.0, -21.3, 2.7, 2.3, 1.4],
  ];
  northRocks.forEach(([x, z, h, w, d], index) =>
    rock(x, h * 0.28, z, [w, h * 0.6, d], index * 0.37),
  );
  const westRocks = [
    [-22.7, -16.8, 2.8, 2.5, 1.45],
    [-23.7, -12.2, 3.4, 3.0, 1.8],
    [-22.3, -7.9, 2.4, 2.3, 1.25],
    [-20.9, -3.2, 3.0, 2.4, 1.65],
    [-20.0, 1.6, 2.5, 2.2, 1.35],
  ];
  westRocks.forEach(([x, z, h, w, d], index) =>
    rock(x, h * 0.28, z, [w, h * 0.6, d], 0.4 + index * 0.28),
  );

  for (const points of [
    [
      [-19.0, 8.2],
      [-21.8, 4.8],
      [-19.8, 0.1],
      [-22.0, -4.5],
      [-19.4, -9.0],
      [-15.0, -12.5],
      [-9.4, -14.3],
    ],
    [
      [18.8, 8.7],
      [21.7, 5.2],
      [21.0, 0.2],
      [22.7, -4.2],
      [18.8, -8.7],
    ],
  ])
    for (let i = 1; i < points.length; i++)
      pathSegment(...points[i - 1], ...points[i], i === points.length - 1 ? 1.6 : 1.5);

  for (const [x, z, height, lean, dark] of [
    [-24.5, -18.0, 8.7, -0.8, true],
    [-19.0, -22.1, 9.8, 0.4, true],
    [-8.2, -22.4, 8.1, -0.3, true],
    [5.6, -22.7, 9.2, 0.2, true],
    [15.8, -20.8, 7.8, 0.5, false],
    [-25.0, -5.0, 7.4, -0.2, false],
    [-23.8, 3.4, 8.4, 0.3, true],
    [24.0, 4.8, 7.2, -0.2, false],
    [24.4, -7.6, 8.1, 0.3, true],
    [-26.5, 14.0, 7.3, -0.3, true],
    [-28.4, 20.2, 8.2, 0.4, false],
    [29.0, 14.8, 7.6, 0.2, false],
    [31.8, 21.8, 8.4, -0.4, true],
  ])
    tree(x, z, height, lean, dark);

  detail(() => {
    for (const [x, z, sx, sz] of [
      [-20.4, 5.1, 0.45, 0.7],
      [-20.0, -1.1, 0.35, 0.55],
      [-20.3, -8.0, 0.55, 0.8],
      [-14.4, -13.5, 0.45, 0.6],
      [21.1, 4.1, 0.4, 0.65],
      [22.0, -3.2, 0.35, 0.55],
    ])
      rock(x, 0.42, z, [sx, 0.8, sz], 0.3);
    for (let z = -23.1; z < -9.6; z += 1.48) box('wenhua-stone', -13.2, 0.115, z, 3.1, 0.04, 0.08);
    for (let x = -25.8; x < 25.6; x += 1.54) box('wenhua-stone', x, 0.115, -24.0, 0.08, 0.04, 3.1);
    for (const [x, z] of [
      [-17.8, -18.7],
      [-11.5, -18.9],
      [1.8, -18.7],
      [10.4, -18.8],
      [-21.0, -14.8],
    ])
      box('wenhua-grass', x, 0.08, z, 1.6, 0.08, 0.9);
  });
  void spec;
}
