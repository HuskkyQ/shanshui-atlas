import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 文渊阁东侧碑亭。坐标以文渊阁主体为原点，东侧为正 X，南侧为正 Z。
// 档案照片显示四面红色墙板夹着中央开口，碑亭台基周围的白石栏杆属于前池。
export function addWenyuanMonument(spec, append, detail) {
  const boxTemplate = new THREE.BoxGeometry();
  const columnTemplate = new THREE.CylinderGeometry(1, 1.06, 1, 12);
  const centerX = spec.monumentOffsetX ?? 24.1;
  const centerZ = spec.monumentOffsetZ ?? 1.8;
  const floor = spec.baseHeight ?? 1.18;
  const platform = 8.1;
  const half = platform / 2;
  const wallHeight = 3.28;
  const eaveY = floor + wallHeight;
  const box = (kind, x, y, z, width, height, depth, yaw = 0) =>
    append(
      kind,
      boxTemplate
        .clone()
        .scale(width, height, depth)
        .rotateY(yaw)
        .translate(centerX + x, y, centerZ + z),
    );
  const column = (x, z, radius = 0.24) =>
    append(
      'wenyuan-monument-column',
      columnTemplate
        .clone()
        .scale(radius, wallHeight, radius)
        .translate(centerX + x, floor + wallHeight / 2, centerZ + z),
    );

  box('wenyuan-monument-platform', 0, floor / 2, 0, platform, floor, platform);
  box('wenyuan-monument-platform-cap', 0, floor + 0.08, 0, platform + 0.18, 0.16, platform + 0.18);
  box('wenyuan-monument-platform-trim', 0, floor + 0.2, 0, platform + 0.3, 0.15, platform + 0.3);

  const post = half - 0.72;
  for (const x of [-post, post]) for (const z of [-post, post]) column(x, z);
  // Red infill panels flank a real opening on every side. The northern opening
  // keeps a sightline through the tablet, while the south opening faces the path.
  const panel = (x, z, width, depth, yaw = 0) => {
    box('wenyuan-monument-wall', x, floor + 1.02, z, width, 2.04, depth, yaw);
    box('wenyuan-monument-platform-trim', x, floor + 0.15, z, width + 0.1, 0.18, depth + 0.1, yaw);
  };
  panel(-2.35, post, 1.72, 0.4);
  panel(2.35, post, 1.72, 0.4);
  panel(-2.35, -post, 1.72, 0.4);
  panel(2.35, -post, 1.72, 0.4);
  panel(-post, -2.35, 0.4, 1.72);
  panel(-post, 2.35, 0.4, 1.72);
  panel(post, -2.35, 0.4, 1.72);
  panel(post, 2.35, 0.4, 1.72);
  for (const side of [-1, 1]) {
    box('wenyuan-monument-beam', 0, eaveY - 0.25, side * post, platform * 0.9, 0.34, 0.34);
    box('wenyuan-monument-beam', side * post, eaveY - 0.25, 0, 0.34, 0.34, platform * 0.9);
    box('wenyuan-monument-capital', side * post, eaveY - 0.15, side * post, 0.62, 0.24, 0.62);
  }

  // Stele stands behind the south opening and faces the approach.
  box('wenyuan-monument-stele-base', 0, floor + 0.28, -0.12, 1.72, 0.38, 0.86);
  box('wenyuan-monument-stele', 0, floor + 1.55, -0.12, 1.22, 2.24, 0.22);
  box('wenyuan-monument-stele-cap', 0, floor + 2.73, -0.12, 1.42, 0.18, 0.38);

  const stairCount = 5;
  const stairRun = 2.35;
  for (let step = 0; step < stairCount; step++) {
    const rise = (floor * (stairCount - step)) / stairCount;
    box(
      'wenyuan-monument-stair',
      0,
      rise / 2,
      half + (step + 0.5) * (stairRun / stairCount),
      2.25,
      rise,
      stairRun / stairCount + 0.03,
    );
  }

  // A shallow pyramid provides the tile field. Curved tube ridges add the
  // characteristic helmet-like convex eaves and upswept four corners.
  const roof = createPalaceRoofGeometry({
    width: platform + 1.0,
    depth: platform + 1.0,
    rise: 3.15,
    type: 'pyramid',
    steps: 16,
  });
  roof.translate(centerX, eaveY + 0.12, centerZ);
  append('wenyuan-monument-roof', roof);
  const edge = platform * 0.52;
  const curve = (points, radius = 0.11) =>
    append(
      'wenyuan-monument-roof-edge',
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          points.map(([x, y, z]) => new THREE.Vector3(centerX + x, y, centerZ + z)),
        ),
        18,
        radius,
        6,
      ),
    );
  const crest = eaveY + 3.16;
  curve([
    [-edge, eaveY + 0.16, -edge],
    [-edge * 0.7, eaveY + 0.02, -edge * 0.55],
    [0, eaveY + 0.54, 0],
    [edge * 0.7, eaveY + 0.02, -edge * 0.55],
    [edge, eaveY + 0.16, -edge],
  ]);
  curve([
    [-edge, eaveY + 0.16, edge],
    [-edge * 0.7, eaveY + 0.02, edge * 0.55],
    [0, eaveY + 0.54, 0],
    [edge * 0.7, eaveY + 0.02, edge * 0.55],
    [edge, eaveY + 0.16, edge],
  ]);
  curve([
    [-edge, eaveY + 0.16, -edge],
    [-edge * 0.55, eaveY + 0.02, -edge * 0.7],
    [0, eaveY + 0.54, 0],
    [-edge * 0.55, eaveY + 0.02, edge * 0.7],
    [-edge, eaveY + 0.16, edge],
  ]);
  curve([
    [edge, eaveY + 0.16, -edge],
    [edge * 0.55, eaveY + 0.02, -edge * 0.7],
    [0, eaveY + 0.54, 0],
    [edge * 0.55, eaveY + 0.02, edge * 0.7],
    [edge, eaveY + 0.16, edge],
  ]);
  box('wenyuan-monument-roof-edge', 0, eaveY + 0.18, -edge, platform + 0.9, 0.16, 0.24);
  box('wenyuan-monument-roof-edge', 0, eaveY + 0.18, edge, platform + 0.9, 0.16, 0.24);
  box('wenyuan-monument-roof-edge', -edge, eaveY + 0.18, 0, 0.24, 0.16, platform + 0.9);
  box('wenyuan-monument-roof-edge', edge, eaveY + 0.18, 0, 0.24, 0.16, platform + 0.9);
  const finial = new THREE.SphereGeometry(0.48, 16, 12)
    .scale(0.78, 1.3, 0.78)
    .translate(centerX, crest + 0.58, centerZ);
  append('wenyuan-monument-finial', finial);
  append(
    'wenyuan-monument-finial',
    new THREE.CylinderGeometry(0.13, 0.2, 0.7, 10).translate(centerX, crest + 0.12, centerZ),
  );
  box('wenyuan-monument-finial', 0, crest - 0.1, 0, 0.7, 0.22, 0.7);

  detail(() => {
    // Small green lattice panels sit above the red infill and below the lintel.
    for (const side of [-1, 1]) {
      for (let x = -2.4; x <= 2.4; x += 0.42)
        box('wenyuan-monument-lattice', x, eaveY - 0.82, side * (post + 0.2), 0.055, 0.82, 0.045);
      for (let z = -2.4; z <= 2.4; z += 0.42)
        box('wenyuan-monument-lattice', side * (post + 0.2), eaveY - 0.82, z, 0.045, 0.82, 0.055);
    }
  });
}
