import * as THREE from 'three';
import { fubiLayout } from './fubi-layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

const columns = [-3.93, -1.44, 1.44, 3.93];
const faces = [
  { yaw: 0, x: 0, z: 3.63 },
  { yaw: Math.PI, x: 0, z: -3.63 },
  { yaw: Math.PI / 2, x: 3.93, z: 0 },
  { yaw: -Math.PI / 2, x: -3.93, z: 0 },
];

// 馆方实景可从抱厦直望亭北。柱列、廊凳与石栏留在桥面中央通道之外。
export function addFubiPavilion(append, detail) {
  const floor = fubiLayout.deck;
  const unit = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, unit.clone().scale(w, h, d).translate(x, y, z));
  const line = (kind, points, radius) =>
    append(
      kind,
      new THREE.TubeGeometry(
        points.length === 2
          ? new THREE.LineCurve3(points[0], points[1])
          : new THREE.CatmullRomCurve3(points),
        points.length - 1,
        radius,
        7,
        false,
      ),
    );
  const porchFront = 7.48;
  const mainEave = floor + 3.47;
  const porchEave = floor + 3.09;
  for (const z of [-3.63, 3.63, porchFront]) {
    const height = z === porchFront ? 2.56 : 2.89;
    for (const x of columns) {
      box('fubi-column-base', x, floor + 0.084, z, 0.42, 0.168, 0.42);
      box('fubi-column', x, floor + 0.13 + height / 2, z, 0.31, height, 0.31);
    }
  }
  for (const side of [-1, 1]) {
    for (const z of [-1.24, 1.24]) {
      box('fubi-column-base', side * 3.93, floor + 0.084, z, 0.42, 0.168, 0.42);
      box('fubi-column', side * 3.93, floor + 1.575, z, 0.31, 2.89, 0.31);
    }
    box('fubi-beam', side * 3.63, floor + 0.47, 5.54, 0.38, 0.13, 3.32);
    for (const z of [4.04, 5.54, 7.04])
      box('fubi-column-base', side * 3.65, floor + 0.22, z, 0.28, 0.44, 0.28);
  }
  function paintedBeam({ yaw, x, z }, length, y, supports) {
    const add = (kind, span, height, normal, w, h, d) =>
      append(
        kind,
        unit.clone().scale(w, h, d).translate(span, height, normal).rotateY(yaw).translate(x, y, z),
      );
    add('fubi-beam', 0, 0, 0, length, 0.36, 0.34);
    add('fubi-painted-beam', 0, 0.04, 0, length, 0.31, 0.36);
    add('fubi-eave-board', 0, 0.25, 0, length + 0.21, 0.17, 0.44);
    for (const u of supports) {
      add('fubi-bracket', u, 0.13, 0, 0.43, 0.18, 0.58);
      add('fubi-bracket', u, 0.28, 0, 0.27, 0.16, 0.69);
    }
    detail(() => {
      for (const [i, end] of supports.slice(1).entries()) {
        const start = supports[i];
        const span = end - start;
        add('fubi-plaque', (start + end) / 2, 0.038, 0.189, span * 0.64, 0.17, 0.016);
        add('fubi-gold-trim', (start + end) / 2, 0.131, 0.202, span * 0.64, 0.022, 0.016);
        add('fubi-gold-trim', (start + end) / 2, -0.05, 0.202, span * 0.64, 0.022, 0.016);
        for (const spanEnd of [start + 0.22, end - 0.22])
          add('fubi-gold-trim', spanEnd, 0.04, 0.199, 0.045, 0.18, 0.014);
      }
    });
  }
  for (const face of faces)
    paintedBeam(
      face,
      face.x === 0 ? 8.31 : 7.7,
      mainEave - 0.34,
      face.x === 0 ? columns : [-3.63, -1.24, 1.24, 3.63],
    );
  paintedBeam({ yaw: 0, x: 0, z: porchFront }, 8.28, porchEave - 0.33, columns);
  for (const side of [-1, 1])
    paintedBeam(
      { yaw: (side * Math.PI) / 2, x: side * 3.93, z: 5.56 },
      4.1,
      porchEave - 0.33,
      [-1.92, 1.92],
    );

  const half = 4.55;
  const crown = 2.03;
  const main = createPalaceRoofGeometry({
    width: half * 2,
    depth: half * 2,
    rise: crown,
    type: 'pyramid',
    steps: 16,
  });
  append('fubi-glaze-green', main.translate(0, mainEave, 0));
  const edge = main.userData.profile.eaves[1];
  for (let side = 0; side < 4; side++) {
    const yaw = (side * Math.PI) / 2;
    const rotate = ([x, y, z]) =>
      new THREE.Vector3(x, y + mainEave + 0.014, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    line('fubi-glaze-gold', edge.map(rotate), 0.108);
    const hip = main.userData.profile.hips[3];
    line('fubi-glaze-gold', hip.map(rotate), 0.091);
    detail(() => {
      for (let tile = 0; tile < 44; tile++) {
        const localX = -half + ((tile + 0.5) * 2 * half) / 44;
        const tip = rotate([localX, crown * 0.13 * (Math.abs(localX) / half) ** 8, half + 0.032]);
        append(
          'fubi-glaze-gold',
          new THREE.CylinderGeometry(0.074, 0.077, 0.15, 8)
            .rotateX(Math.PI / 2)
            .rotateY(yaw)
            .translate(...tip.toArray()),
        );
      }
    });
  }
  const top = mainEave + crown;
  append(
    'fubi-glaze-gold',
    new THREE.LatheGeometry(
      [
        [0.25, 0],
        [0.26, 0.12],
        [0.16, 0.19],
        [0.23, 0.31],
        [0.21, 0.51],
        [0.095, 0.61],
        [0, 0.61],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      16,
    ).translate(0, top, 0),
  );

  // 南抱厦的东西向浅脊与主亭南坡相接，朱色博风板顺着屋面的曲线。
  const porchCenter = 5.82;
  const porchHalf = 2.53;
  const porchRise = 0.96;
  const porchRoof = createPalaceRoofGeometry({
    width: 9.22,
    depth: porchHalf * 2,
    rise: porchRise,
    type: 'gable',
    steps: 16,
  });
  append('fubi-glaze-green', porchRoof.translate(0, porchEave, porchCenter));
  const spans = [];
  for (let i = 0; i <= 20; i++) {
    const z = (2 * i) / 20 - 1;
    const t = 1 - Math.abs(z);
    spans.push([porchCenter + z * porchHalf, porchEave + porchRise * (0.18 * t + 0.82 * t * t)]);
  }
  for (const side of [-1, 1]) {
    const barge = new THREE.Shape();
    const [[firstZ, firstY]] = spans;
    barge.moveTo(firstZ, firstY);
    spans.slice(1).forEach(([z, y]) => barge.lineTo(z, y));
    spans.toReversed().forEach(([z, y]) => barge.lineTo(z, y - 0.48));
    barge.closePath();
    append(
      'fubi-porch-gable',
      new THREE.ExtrudeGeometry(barge, { depth: 0.13, bevelEnabled: false })
        .rotateY(-Math.PI / 2)
        .translate(side * 4.61 + 0.065, 0, 0),
    );
    line(
      'fubi-glaze-gold',
      spans.map(([z, y]) => new THREE.Vector3(side * 4.66, y + 0.02, z)),
      0.109,
    );
  }
  for (const [y, z, r] of [
    [porchEave, porchCenter + porchHalf, 0.11],
    [porchEave + porchRise, porchCenter, 0.12],
  ]) {
    line(
      'fubi-glaze-gold',
      [-4.65, 4.65].map((x) => new THREE.Vector3(x, y + 0.02, z)),
      r,
    );
  }
  detail(() => {
    for (let i = 0; i < 47; i++) {
      const x = -4.62 + ((i + 0.5) * 9.24) / 47;
      append(
        'fubi-glaze-gold',
        new THREE.CylinderGeometry(0.072, 0.078, 0.17, 8)
          .rotateX(Math.PI / 2)
          .translate(x, porchEave, porchCenter + porchHalf + 0.025),
      );
    }
  });

  const plaqueY = floor + 2.49;
  const plaqueZ = porchFront + 0.26;
  const plaqueBox = (kind, x, y, depth, w, h, angle = 0) =>
    append(
      kind,
      unit
        .clone()
        .scale(w, h, 0.04)
        .rotateZ(angle)
        .translate(x, y, depth)
        .rotateX(-0.17)
        .translate(0, plaqueY, plaqueZ),
    );
  plaqueBox('fubi-beam', 0, 0, 0, 0.81, 1.16);
  plaqueBox('fubi-plaque-gold', 0, 0, 0.028, 0.72, 1.02);
  plaqueBox('fubi-plaque', 0, 0, 0.055, 0.65, 0.96);
  // 左列为“浮碧亭”，右列以细线保留实景满文题款的布局。
  const strokes = [
    [
      [-0.118, 0.1],
      [-0.087, 0.073],
    ],
    [
      [-0.118, 0.027],
      [-0.087, 0.001],
    ],
    [
      [-0.122, -0.09],
      [-0.081, -0.045],
    ],
    [
      [-0.044, 0.096],
      [0.095, 0.118],
    ],
    [
      [-0.027, 0.05],
      [0.086, 0.055],
    ],
    [
      [-0.042, -0.022],
      [0.097, -0.022],
    ],
    [
      [0.019, 0.043],
      [0.04, -0.09],
    ],
    [
      [0.04, -0.09],
      [0.012, -0.117],
    ],
    [
      [-0.12, 0.079],
      [-0.008, 0.079],
    ],
    [
      [-0.064, 0.107],
      [-0.064, 0.016],
    ],
    [
      [-0.123, 0.029],
      [-0.008, 0.035],
    ],
    [
      [0.021, 0.098],
      [0.113, 0.098],
    ],
    [
      [0.113, 0.098],
      [0.113, 0.015],
    ],
    [
      [0.022, 0.015],
      [0.113, 0.015],
    ],
    [
      [0.022, 0.015],
      [0.022, 0.098],
    ],
    [
      [-0.02, 0.005],
      [-0.11, -0.059],
    ],
    [
      [-0.073, -0.028],
      [0.095, -0.028],
    ],
    [
      [0.095, -0.028],
      [0.095, -0.107],
    ],
    [
      [-0.073, -0.107],
      [0.095, -0.107],
    ],
    [
      [-0.073, -0.06],
      [-0.073, -0.107],
    ],
    [
      [-0.009, 0.119],
      [0.021, 0.083],
    ],
    [
      [-0.118, 0.071],
      [0.118, 0.071],
    ],
    [
      [-0.06, 0.033],
      [0.06, 0.033],
    ],
    [
      [-0.11, 0.007],
      [0.106, 0.007],
    ],
    [
      [-0.107, 0.007],
      [-0.108, -0.033],
    ],
    [
      [0.107, 0.007],
      [0.107, -0.033],
    ],
    [
      [-0.061, -0.026],
      [0.064, -0.026],
    ],
    [
      [0, -0.026],
      [0, -0.111],
    ],
    [
      [0, -0.111],
      [-0.043, -0.111],
    ],
  ];
  detail(() => {
    for (const [i, [a, b]] of strokes.entries()) {
      const row = i < 8 ? 0.31 : i < 20 ? 0 : -0.31;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      plaqueBox(
        'fubi-plaque-gold',
        (a[0] + b[0]) / 2 - 0.14,
        (a[1] + b[1]) / 2 + row,
        0.079,
        Math.hypot(dx, dy),
        0.018,
        Math.atan2(dy, dx),
      );
    }
    plaqueBox('fubi-plaque-gold', 0.123, 0.005, 0.079, 0.015, 0.77);
    for (let i = 0; i < 8; i++)
      plaqueBox(
        'fubi-plaque-gold',
        0.155,
        0.32 - i * 0.092,
        0.08,
        0.071,
        0.013,
        (i % 2 ? -1 : 1) * 0.4,
      );
  });

  // 百花天花与正中的八角藻井。可从桥面仰视，花纹采用馆方照片的颜色和分格。
  const ceiling = floor + 2.99;
  box('fubi-ceiling', 0, ceiling, 0, 7.76, 0.105, 7.26);
  box('fubi-ceiling', 0, floor + 2.62, 5.68, 7.82, 0.078, 3.9);
  detail(() => {
    for (const radius of [1.33, 1.11, 0.86]) {
      append(
        'fubi-ceiling-trim',
        new THREE.TorusGeometry(radius, 0.05, 6, 8)
          .rotateX(Math.PI / 2)
          .rotateY(Math.PI / 8)
          .translate(0, ceiling - 0.095, 0),
      );
    }
    append(
      'fubi-ceiling-gold',
      new THREE.SphereGeometry(0.109, 10, 7).scale(1, 0.64, 1).translate(0, ceiling - 0.14, 0),
    );
    for (const x of [-2.76, -1.83, -0.92, 0, 0.92, 1.83, 2.76]) {
      box('fubi-ceiling-trim', x + 0.46, ceiling - 0.059, 0, 0.024, 0.028, 7.19);
      box('fubi-ceiling-trim', 0, ceiling - 0.059, x + 0.46, 7.68, 0.028, 0.024);
      for (const z of [-2.76, -1.83, -0.92, 0, 0.92, 1.83, 2.76]) {
        if (Math.hypot(x, z) < 1.35) continue;
        for (const angle of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
          append(
            'fubi-ceiling-flower',
            unit
              .clone()
              .scale(0.194, 0.023, 0.069)
              .rotateY(angle)
              .translate(x, ceiling - 0.076, z),
          );
        }
      }
    }
  });
  unit.dispose();
}
