import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addGardenSouthTianyi(parent, { x, gateZ, tianyi }) {
  const group = new THREE.Group();
  group.name = 'palace-garden-south-tianyi';
  parent.add(group);
  const colors = {
    brick: '#a8a59d',
    seam: '#99988e',
    stone: '#c0bcaa',
    arch: '#8b8a80',
    red: '#a54739',
    leaf: '#9d3830',
    timber: '#683a2d',
    gold: '#b9954b',
    blue: '#274f68',
    glaze: '#537255',
    tile: '#bf8b47',
  };
  const parts = new Map();
  function add(kind, geometry, px, y, z) {
    geometry.translate(px, y, z);
    const unindexed = geometry.index ? geometry.toNonIndexed() : geometry;
    if (unindexed !== geometry) geometry.dispose();
    if (!parts.has(kind)) parts.set(kind, []);
    parts.get(kind).push(unindexed);
  }
  function box(kind, px, y, z, w, h, d, roll = 0) {
    add(kind, new THREE.BoxGeometry(w, h, d).rotateZ(roll), px, y, z);
  }

  const { stairSouth, front: frontZ, ground, floor, depth, openingHalf: archHalf } = tianyi;
  const width = 7.44;
  const height = 4.25;
  const spring = 1.85;
  const archRise = 1.14;
  const wall = new THREE.Shape();
  wall.moveTo(-width / 2, 0);
  wall.lineTo(-archHalf, 0);
  wall.lineTo(-archHalf, spring);
  wall.absellipse(0, spring, archHalf, archRise, Math.PI, 0, true);
  wall.lineTo(archHalf, 0);
  wall.lineTo(width / 2, 0);
  wall.lineTo(width / 2, height);
  wall.lineTo(-width / 2, height);
  wall.closePath();
  add(
    'brick',
    new THREE.ExtrudeGeometry(wall, { depth, bevelEnabled: false, curveSegments: 22 }),
    x,
    floor,
    frontZ - depth,
  );

  // Recess the leaves into the returns for virtual access to the court.
  const leafZ = frontZ - 0.31;
  for (const side of [-1, 1]) {
    const leafX = x + side * (archHalf + 0.58);
    box('leaf', leafX, floor + spring * 0.46, leafZ, 0.7, spring * 0.92, 0.14);
    box('timber', leafX, floor + spring * 0.46, leafZ + 0.148, 0.055, spring * 0.88, 0.028);
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 3; col++)
        add(
          'gold',
          new THREE.SphereGeometry(0.049, 8, 5),
          leafX + (col / 2 - 0.5) * 0.48,
          floor + 0.19 + row * 0.256,
          leafZ + 0.158,
        );
  }

  const crown = Array.from({ length: 29 }, (_, i) => {
    const angle = (i / 28) * Math.PI;
    return new THREE.Vector3(
      Math.cos(angle) * (archHalf + 0.086),
      spring + Math.sin(angle) * (archRise + 0.08),
      0,
    );
  });
  add(
    'arch',
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crown), 28, 0.071, 6, false),
    x,
    floor,
    frontZ + 0.019,
  );
  for (let i = 0; i < 21; i++) {
    const y = 0.2 + i * 0.194;
    const archWidth =
      y < spring
        ? archHalf
        : (archHalf + 0.08) * Math.sqrt(Math.max(0, 1 - ((y - spring) / (archRise + 0.08)) ** 2));
    const spans =
      archWidth > 0
        ? [
            [-width / 2, -archWidth - 0.11],
            [archWidth + 0.11, width / 2],
          ]
        : [[-width / 2, width / 2]];
    for (const [a, b] of spans) {
      box('seam', x + (a + b) / 2, floor + y, frontZ + 0.007, b - a, 0.011, 0.011);
      for (let grid = -6; grid <= 6; grid++) {
        const px = (grid + (i % 2) * 0.5) * 0.56;
        if (px <= a + 0.12 || px >= b - 0.12) continue;
        box('seam', x + px, floor + y - 0.092, frontZ + 0.007, 0.011, 0.186, 0.011);
      }
    }
  }

  const plaqueY = floor + 3.53;
  box('timber', x, plaqueY, frontZ + 0.09, 1.75, 0.53, 0.15);
  box('blue', x, plaqueY, frontZ + 0.177, 1.57, 0.38, 0.043);
  for (const [at, strokes] of [
    [
      -0.45,
      [
        [-2, 2, 2, 2],
        [-3, 0, 3, 0],
        [0, 2, 0, -0.5],
        [0, -0.5, -3, -3],
        [0, -0.5, 3, -3],
      ],
    ],
    [0, [[-3, 0, 3, 0]]],
    [
      0.45,
      [
        [-2.8, -3, -2.8, 3],
        [-2.8, 3, 2.8, 3],
        [2.8, 3, 2.8, -3],
        [-2.8, 1, -0.5, 1],
        [0.5, 1, 2.8, 1],
        [-0.5, 3, -0.5, -0.3],
        [0.5, 3, 0.5, -0.3],
        [-2.8, -0.3, -0.5, -0.3],
        [0.5, -0.3, 2.8, -0.3],
      ],
    ],
  ]) {
    for (const [ax, ay, bx, by] of strokes)
      box(
        'gold',
        x + at + (ax + bx) * 0.019,
        plaqueY + (ay + by) * 0.022,
        frontZ + 0.202,
        Math.hypot((bx - ax) * 0.038, (by - ay) * 0.044),
        0.023,
        0.012,
        Math.atan2((by - ay) * 0.044, (bx - ax) * 0.038),
      );
  }

  const eaveY = floor + height;
  const roofZ = frontZ - depth / 2;
  box('glaze', x, eaveY - 0.17, frontZ + 0.15, 7.78, 0.28, 0.31);
  box('gold', x, eaveY - 0.34, frontZ + 0.29, 7.77, 0.056, 0.079);
  for (let i = -12; i <= 12; i++) {
    box('glaze', x + i * 0.313, eaveY + 0.04, frontZ + 0.37, 0.135, 0.159, 0.34);
    box('gold', x + i * 0.313, eaveY - 0.17, frontZ + 0.312, 0.182, 0.077, 0.053);
  }
  const roof = createPalaceRoofGeometry({
    width: 8.42,
    depth: 3.28,
    rise: 1.23,
    type: 'gableHip',
    steps: 16,
  });
  const { eaves } = roof.userData.profile;
  add('tile', roof, x, eaveY + 0.16, roofZ);
  const bead = new THREE.SphereGeometry(0.086, 8, 5);
  for (const line of [eaves[0], eaves[2]]) {
    const edge = new THREE.CatmullRomCurve3(line.map((point) => new THREE.Vector3(...point)));
    add('gold', new THREE.TubeGeometry(edge, 24, 0.09, 6, false), x, eaveY + 0.15, roofZ);
    for (let i = 0; i <= 33; i++) {
      const p = edge.getPoint(i / 33);
      add('tile', bead.clone(), x + p.x, eaveY + 0.19 + p.y, roofZ + p.z);
    }
  }
  bead.dispose();
  box('gold', x, eaveY + 1.47, roofZ, 6.11, 0.18, 0.22);
  for (const side of [-1, 1])
    add(
      'gold',
      new THREE.TorusGeometry(0.156, 0.055, 6, 12).rotateY(Math.PI / 2),
      x + side * 3.02,
      eaveY + 1.62,
      roofZ,
    );

  for (let i = 0; i < tianyi.stairCount; i++) {
    const south = stairSouth - i * tianyi.stairTread;
    const back = frontZ - depth;
    const h = ((i + 1) * (floor - ground)) / tianyi.stairCount;
    box('stone', x, ground + h / 2, (south + back) / 2, tianyi.stairHalf * 2, h, south - back);
    box('arch', x, ground + h - 0.018, south - 0.023, tianyi.stairHalf * 2 + 0.04, 0.038, 0.051);
  }

  for (const side of [-1, 1]) {
    const near = width / 2 - 0.12;
    const panelX = x + side * (near + 2.13);
    const span = 20 - near;
    const wallX = x + side * (near + span / 2);
    box('brick', wallX, ground + 0.24, gateZ - 0.21, span, 0.48, 0.62);
    box('red', wallX, ground + 1.46, gateZ - 0.21, span, 2.44, 0.55);
    box('glaze', wallX, ground + 2.73, gateZ - 0.21, span, 0.115, 0.71);
    box('tile', wallX, ground + 2.86, gateZ - 0.21, span + 0.16, 0.17, 0.85);
    box('glaze', panelX, ground + 1.55, gateZ + 0.132, 3.55, 1.88, 0.12);
    box('gold', panelX, ground + 1.55, gateZ + 0.207, 3.4, 1.72, 0.054);
    box('red', panelX, ground + 1.55, gateZ + 0.241, 3.19, 1.52, 0.038);
    box('gold', panelX, ground + 1.55, gateZ + 0.269, 0.88, 0.88, 0.055, Math.PI / 4);
    box('glaze', panelX, ground + 1.55, gateZ + 0.307, 0.67, 0.67, 0.036, Math.PI / 4);
  }

  for (const [kind, geometries] of parts) {
    const mesh = new THREE.Mesh(
      mergeGeometries(geometries),
      new THREE.MeshStandardMaterial({
        color: colors[kind],
        roughness: kind === 'tile' ? 0.64 : 0.88,
      }),
    );
    mesh.name = `palace-tianyi-${kind}`;
    mesh.castShadow = kind !== 'seam';
    mesh.receiveShadow = true;
    group.add(mesh);
    geometries.forEach((geometry) => geometry.dispose());
  }
  return () => {
    for (const { geometry, material } of group.children) {
      geometry.dispose();
      material.dispose();
    }
    group.removeFromParent();
  };
}
