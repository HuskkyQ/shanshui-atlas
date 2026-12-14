import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 皇极门 is a glazed, three-opening 牌楼门 rather than a conventional closed
// gatehouse.  The local frame is deliberately independent of the site plan:
// callers place the returned batches at the survey/pano-derived centre.
// Local +Z is south (the public approach).
export function addHuangjiGate(spec, append, detail) {
  const width = spec.width ?? 18;
  const depth = spec.depth ?? 3.6;
  const floor = spec.baseHeight ?? 0.48;
  const openingWidths = spec.openingWidths ?? [3.0, 3.7, 3.0];
  const openingHeights = spec.openingHeights ?? [3.25, 3.55, 3.25];
  const openingCenters = spec.openingCenters ?? [-5.65, 0, 5.65];
  const bodyTop = spec.wallHeight ?? 5.15;
  const archRadiusFactor = spec.archRadiusFactor ?? 0.5;
  const block = new THREE.BoxGeometry();
  const finial = new THREE.SphereGeometry(1, 8, 5);

  function box(kind, x, y, z, w, h, d) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  }

  // One continuous wall preserves the real “随墙琉璃门” reading while the
  // three holes remain genuinely walkable in the scene.
  const wall = new THREE.Shape();
  wall.moveTo(-width / 2, 0);
  wall.lineTo(width / 2, 0);
  wall.lineTo(width / 2, bodyTop - floor);
  wall.lineTo(-width / 2, bodyTop - floor);
  wall.closePath();
  for (let i = 0; i < 3; i++) {
    const opening = openingWidths[i];
    const height = openingHeights[i];
    const centre = openingCenters[i];
    const radius = Math.min(opening * archRadiusFactor, height * 0.5);
    const spring = height - radius;
    const hole = new THREE.Path();
    hole.moveTo(centre - opening / 2, 0);
    hole.lineTo(centre + opening / 2, 0);
    hole.lineTo(centre + opening / 2, spring);
    hole.absarc(centre, spring, radius, 0, Math.PI, false);
    hole.lineTo(centre - opening / 2, 0);
    hole.closePath();
    wall.holes.push(hole);
    if (i !== 1) {
      const leaf = new THREE.Shape(hole.getPoints(16));
      append('kunning-gate-door-leaf', new THREE.ExtrudeGeometry(leaf, {
        depth: 0.16, bevelEnabled: false,
      }).translate(0, floor, 0.10));
      detail(() => {
        for (let row = 0; row < 6; row++) for (let column = -3; column <= 3; column++) {
          const x = centre + column * opening / 8;
          const y = floor + 0.28 + row * 0.29;
          for (const z of [0.09, 0.27])
            append('kunning-gate-door-stud', finial.clone().scale(0.041, 0.041, 0.033).translate(x, y, z));
        }
      });
    }
  }
  append(
    'shunzhen-plaster',
    new THREE.ExtrudeGeometry(wall, { depth, bevelEnabled: false, curveSegments: 12 })
      .translate(0, floor, -depth / 2),
  );

  // White marble xumizuo and a shallow south/north coping band.
  box('shunzhen-stone', 0, floor * 0.46, 0, width + 0.34, floor * 0.92, depth + 0.26);
  box('shunzhen-paving-light', 0, floor + 0.055, depth / 2 + 0.14, width + 0.12, 0.11, 0.23);
  box('shunzhen-paving-light', 0, floor + 0.055, -depth / 2 - 0.14, width + 0.12, 0.11, 0.23);
  box('shunzhen-glaze-green', 0, bodyTop - 0.22, depth / 2 + 0.08, width + 0.12, 0.19, 0.16);
  box('shunzhen-glaze-gold', 0, bodyTop - 0.34, depth / 2 + 0.12, width + 0.05, 0.065, 0.12);
  box('shunzhen-glaze-green', 0, bodyTop - 0.22, -depth / 2 - 0.08, width + 0.12, 0.19, 0.16);
  box('shunzhen-glaze-gold', 0, bodyTop - 0.34, -depth / 2 - 0.12, width + 0.05, 0.065, 0.12);

  // Yellow glazed jambs, pendant columns and arch outlines are the most
  // legible features in the official frontal photograph and panorama.
  for (let i = 0; i < 3; i++) {
    const opening = openingWidths[i];
    const height = openingHeights[i];
    const centre = openingCenters[i];
    const radius = Math.min(opening * archRadiusFactor, height * 0.5);
    const spring = floor + height - radius;
    for (const side of [-1, 1]) {
      const x = centre + side * opening / 2;
      for (const z of [-1, 1]) {
        box('shunzhen-glaze-gold', x, floor + height * 0.48, z * (depth / 2 + 0.075), 0.13, height * 0.96, 0.12);
        box('shunzhen-glaze-green', x, floor + 0.18, z * (depth / 2 + 0.09), 0.25, 0.13, 0.17);
      }
    }
    for (const z of [-1, 1]) {
      const points = [];
      for (let step = 0; step <= 16; step++) {
        const theta = (Math.PI * step) / 16;
        points.push(
          new THREE.Vector3(
            centre + Math.cos(theta) * radius,
            spring + Math.sin(theta) * radius,
            z * (depth / 2 + 0.105),
          ),
        );
      }
      append('shunzhen-glaze-gold', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, 0.055, 5, false));
      box('shunzhen-glaze-gold', centre, floor + height + 0.08, z * (depth / 2 + 0.105), opening, 0.11, 0.11);
    }
  }

  // The photograph shows three substantial canopies directly over the three
  // arches. Four narrower connecting/edge roofs sit between them; they are
  // not a second row floating above the wall.
  const towers = [
    { x: -8.0, w: 1.35, eave: 4.05, rise: 0.34 },
    { x: -5.65, w: 4.15, eave: 4.36, rise: 0.55 },
    { x: -2.78, w: 1.45, eave: 4.18, rise: 0.38 },
    { x: 0, w: 4.85, eave: 4.66, rise: 0.72 },
    { x: 2.78, w: 1.45, eave: 4.18, rise: 0.38 },
    { x: 5.65, w: 4.15, eave: 4.36, rise: 0.55 },
    { x: 8.0, w: 1.35, eave: 4.05, rise: 0.34 },
  ];
  for (const tower of towers) {
    for (const side of [-1, 1]) {
      const roofZ = side * (depth / 2 + 0.38);
      const roof = createPalaceRoofGeometry({ width: tower.w, depth: 1.56, rise: tower.rise, type: 'hip' });
      append('roof', roof.translate(tower.x, tower.eave, roofZ));
      box('trim', tower.x, tower.eave + tower.rise + 0.05, roofZ, tower.w * 0.56, 0.105, 0.14);
      for (const x of [-1, 1])
        append('trim', finial.clone().scale(0.11, 0.15, 0.10)
          .translate(tower.x + x * tower.w * 0.28, tower.eave + tower.rise + 0.15, roofZ));
      const front = side * (depth / 2 + 0.59);
      box('shunzhen-glaze-green', tower.x, tower.eave - 0.19, front, tower.w + 0.06, 0.16, 0.16);
      box('shunzhen-glaze-gold', tower.x, tower.eave - 0.30, front + side * 0.04, tower.w, 0.06, 0.11);
      box('shunzhen-glaze-green', tower.x, tower.eave - 0.39, front + side * 0.045, tower.w - 0.12, 0.06, 0.1);
    }
  }

  detail(() => {
    // Small yellow/green pendant beads and simplified 卷草雀替. Keep these in
    // the detail queue so coarse/overview architecture remains inexpensive.
    for (const tower of towers) {
      const h = tower.x === 0 ? 0.82 : tower.w > 3 ? 0.62 : 0.44;
      for (const side of [-1, 1]) {
        const z = side * (depth / 2 + 0.18);
        box('shunzhen-glaze-green', tower.x, tower.eave - 0.42 - h / 2, z, 0.16, h, 0.18);
        append('shunzhen-glaze-gold', finial.clone().scale(0.13, 0.17, 0.13).translate(tower.x, tower.eave - 0.42 - h, z));
      }
    }
  });
  block.dispose();
  finial.dispose();
}
