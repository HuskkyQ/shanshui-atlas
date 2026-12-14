import * as THREE from 'three';
import { planPoint } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addWuyingCourt(spec, append, detail) {
  const floor = spec.baseHeight;
  const zAt = (y) => planPoint(262, y).z - spec.center.z;
  const rear = zAt(1375.5);
  const gate = zAt(1494);
  const moonStart = 11.4;
  const moonEnd = 22.2;
  const moonHalf = 10.7;
  const routeHalf = 3.8;
  const routeEnd = gate - 11.15;
  const hallHalf = 19.6;
  const block = new THREE.BoxGeometry();

  function box(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, block.clone().scale(w, h, d).rotateY(turn).translate(x, y, z));
  }

  function rail(from, to, y = floor) {
    const [x1, z1] = from;
    const [x2, z2] = to;
    const length = Math.hypot(x2 - x1, z2 - z1);
    const count = Math.ceil(length / 2.07);
    const turn = Math.atan2(z1 - z2, x2 - x1);
    for (let i = 0; i <= count; i++) {
      const x = THREE.MathUtils.lerp(x1, x2, i / count);
      const z = THREE.MathUtils.lerp(z1, z2, i / count);
      box('platform-rails', x, y + 0.55, z, 0.22, 1.1, 0.22);
      box('platform-trim', x, y + 1.12, z, 0.32, 0.16, 0.32);
      if (i === count) continue;
      const midX = THREE.MathUtils.lerp(x1, x2, (i + 0.5) / count);
      const midZ = THREE.MathUtils.lerp(z1, z2, (i + 0.5) / count);
      const span = length / count - 0.22;
      box('platform-body', midX, y + 0.36, midZ, span, 0.42, 0.16, turn);
      box('platform-rails', midX, y + 0.71, midZ, span, 0.14, 0.17, turn);
      detail(() => {
        for (const offset of [-0.096, 0.096]) {
          box(
            'platform-relief',
            midX + offset * Math.sin(turn),
            y + 0.36,
            midZ + offset * Math.cos(turn),
            span - 0.23,
            0.24,
            0.024,
            turn,
          );
        }
        for (const side of [-1, 1]) {
          box(
            'platform-rails',
            midX + side * 0.23 * span * Math.cos(turn),
            y + 0.58,
            midZ - side * 0.23 * span * Math.sin(turn),
            0.09,
            0.31,
            0.11,
            turn,
          );
        }
      });
    }
  }

  function platform(x, z, width, depth) {
    box('platform-body', x, (floor - 0.22) / 2, z, width, floor - 0.22, depth);
    box('platform-trim', x, 0.13, z, width + 0.17, 0.26, depth + 0.17);
    box('platform-trim', x, floor - 0.19, z, width + 0.16, 0.17, depth + 0.16);
    box('wuying-terrace-paving', x, floor - 0.06, z, width + 0.06, 0.12, depth + 0.06);
  }

  function stairs(x, z, width, run, turn) {
    for (let i = 0; i < 7; i++) {
      const depth = run * (1 - i / 7);
      const distance = depth / 2;
      const height = (floor * (i + 1)) / 7;
      box(
        'platform-steps',
        x + distance * Math.sin(turn),
        height / 2,
        z + distance * Math.cos(turn),
        width,
        height,
        depth,
        turn,
      );
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const t = i * 0.78;
        box(
          'platform-rails',
          x + side * (width / 2 + 0.12) * Math.cos(turn) + t * run * Math.sin(turn),
          floor * (1 - t) + 0.27,
          z - side * (width / 2 + 0.12) * Math.sin(turn) + t * run * Math.cos(turn),
          0.26,
          0.57,
          0.27,
          turn,
        );
      }
    }
  }

  platform(0, 0, hallHalf * 2, moonStart * 2);
  platform(0, rear, hallHalf * 2, 18.6);
  platform(0, (moonStart + moonEnd) / 2, moonHalf * 2, moonEnd - moonStart);
  platform(0, (moonEnd + routeEnd) / 2, routeHalf * 2, routeEnd - moonEnd);
  for (const side of [-1, 1]) {
    rail([side * hallHalf, -11.34], [side * hallHalf, 11.34]);
    rail([side * hallHalf, 11.34], [side * moonHalf, 11.34]);
    rail([side * hallHalf, -11.34], [side * 4.2, -11.34]);
    rail([side * moonHalf, moonStart], [side * moonHalf, moonStart + 2.7]);
    rail([side * moonHalf, moonStart + 5.6], [side * moonHalf, moonEnd]);
    rail([side * moonHalf, moonEnd], [side * routeHalf, moonEnd]);
    rail([side * routeHalf, moonEnd], [side * routeHalf, routeEnd - 0.22]);
    rail([side * hallHalf, rear - 9.3], [side * hallHalf, rear + 9.3]);
    rail([side * hallHalf, rear - 9.3], [side * 1.68, rear - 9.3]);
    rail([side * hallHalf, rear + 9.3], [side * 4.2, rear + 9.3]);
    stairs(side * moonHalf, moonStart + 4.15, 2.76, 2.65, (side * Math.PI) / 2);
    stairs(side * 5.88, moonEnd, 2.74, 2.64, 0);
  }
  stairs(0, rear - 9.3, 3.35, 2.8, Math.PI);
  box(
    'platform-steps',
    0,
    floor + 0.014,
    (moonStart + routeEnd) / 2,
    2.05,
    0.03,
    routeEnd - moonStart,
  );
  detail(() => {
    for (let z = moonStart + 1.7; z < routeEnd; z += 2.15)
      box('platform-relief', 0, floor + 0.032, z, 2.03, 0.015, 0.038);
  });

  // 正殿背面与敬思殿前檐之间为工字穿廊，两端落在同一座石台。
  const from = rear + 6.8;
  const to = -9.3;
  const middle = (from + to) / 2;
  const span = to - from;
  const galleryWidth = 7.5;
  platform(0, middle, 8.3, span + 0.12);
  append(
    'roof',
    createPalaceRoofGeometry({
      width: span + 1.42,
      depth: 9.05,
      rise: 2.55,
      type: 'gable',
      steps: 21,
    })
      .rotateY(Math.PI / 2)
      .translate(0, floor + 4.38, middle),
  );
  const post = new THREE.CylinderGeometry(1, 1.05, 1, 12);
  for (const side of [-1, 1]) {
    const x = (side * galleryWidth) / 2;
    const bays = 3;
    const bayLength = span / bays;
    for (let i = 0; i <= bays; i++) {
      const z = from + bayLength * i;
      append(
        'qianqing-palace-column',
        post
          .clone()
          .scale(0.22, 4.2, 0.22)
          .translate(x, floor + 2.1, z),
      );
      box('platform-trim', x, floor + 0.085, z, 0.56, 0.17, 0.56);
      if (i === bays) continue;
      const panelZ = z + bayLength / 2;
      box('qianqing-wood', x, floor + 2, panelZ, 0.25, 3.84, bayLength - 0.35);
      box(
        i === 1 ? 'qianqing-door' : 'qianqing-palace-window',
        x + side * 0.14,
        floor + 2.2,
        panelZ,
        0.07,
        i === 1 ? 3.55 : 1.96,
        bayLength - 0.67,
      );
      box('qianqing-paint', x + side * 0.12, floor + 4.04, panelZ, 0.21, 0.38, bayLength);
      detail(() => {
        for (let j = 1; j < 11; j++)
          box(
            'qianqing-palace-lattice',
            x + side * 0.194,
            floor + 2.2,
            panelZ + ((j - 5.5) / 11) * (bayLength - 0.63),
            0.05,
            1.96,
            0.065,
          );
      });
    }
  }

  const courtNorth = zAt(1355);
  const courtSouth = zAt(1498);
  const courtHalf = 42.1;
  box(
    'wuying-court',
    0,
    0.027,
    (courtNorth + courtSouth) / 2,
    courtHalf * 2,
    0.038,
    courtSouth - courtNorth,
  );
  const apron = [
    [199, 1497],
    [322, 1497],
    [307, 1513],
    [284, 1522],
    [267, 1524],
    [246, 1523],
    [229, 1518],
    [213, 1510],
  ];
  const outline = new THREE.Shape(
    apron.map(([x, y]) => new THREE.Vector2(planPoint(x, y).x - spec.center.x, -zAt(y))),
  );
  append(
    'wuying-court',
    new THREE.ShapeGeometry(outline).rotateX(-Math.PI / 2).translate(0, 0.041, 0),
  );
  detail(() => {
    const positions = [];
    function joint(x, minZ, w, depth, y) {
      const left = x - w / 2;
      const right = x + w / 2;
      const farZ = minZ + depth;
      positions.push(left, y, minZ, left, y, farZ, right, y, minZ);
      positions.push(right, y, minZ, left, y, farZ, right, y, farZ);
    }
    for (const [span, from, to, y] of [
      [courtHalf, courtNorth, courtSouth, 0.051],
      [moonHalf, moonStart, moonEnd, floor + 0.011],
      [hallHalf, -moonStart, moonStart, floor + 0.011],
      [hallHalf, rear - 9.3, rear + 9.3, floor + 0.011],
      [routeHalf, moonEnd, routeEnd, floor + 0.011],
    ]) {
      for (let row = 0; from + row * 1.27 < to; row++) {
        const z = from + row * 1.27;
        joint(0, z, span * 2, 0.025, y);
        for (let x = -span + 1.4 + (row % 2) * 0.71; x < span; x += 1.42)
          joint(x, z + 0.025, 0.021, Math.min(1.24, to - z), y);
      }
    }
    const pavingJoints = new THREE.BufferGeometry();
    pavingJoints.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    pavingJoints.computeVertexNormals();
    append('wuying-court-joint', pavingJoints);
  });

  function enclosure(a, b) {
    const [x1, z1] = a;
    const [x2, z2] = b;
    const turn = Math.atan2(z1 - z2, x2 - x1);
    const len = Math.hypot(x2 - x1, z2 - z1);
    const x = (x1 + x2) / 2;
    const z = (z1 + z2) / 2;
    box('wall', x, 1.77, z, len + 0.2, 3.53, 0.97, turn);
    box('rear-brick', x, 0.32, z, len + 0.25, 0.63, 1.12, turn);
    box('qianqing-coping', x, 3.59, z, len + 0.22, 0.28, 1.24, turn);
  }

  const southWall = gate + 0.15;
  enclosure([-courtHalf, courtNorth], [courtHalf, courtNorth]);
  for (const side of [-1, 1]) {
    enclosure([side * courtHalf, courtNorth], [side * courtHalf, southWall]);
    enclosure([side * courtHalf, southWall], [side * 16.2, southWall]);
  }

  // 桥间白石岸栏在三个过桥口处断开。
  const innerBank = [
    [209, 1509],
    [233, 1520.5],
    [245, 1523.3],
    [279, 1523.7],
    [296, 1518.8],
    [316, 1508.9],
  ];
  const outerBank = [
    [205, 1517],
    [231, 1530],
    [245, 1534],
    [279, 1534],
    [299, 1528],
    [321, 1516],
  ];
  const local = ([x, y]) => [planPoint(x, y).x - spec.center.x, zAt(y)];
  for (const bank of [innerBank, outerBank]) {
    for (const i of [0, 1, 3, 4]) rail(local(bank[i]), local(bank[i + 1]), 0.04);
    const y = bank === innerBank ? 1524.4 : 1535;
    for (const [a, b] of [
      [254.0, 257.8],
      [266.2, 270.0],
    ])
      rail(local([a, y]), local([b, y]), 0.04);
  }
}
