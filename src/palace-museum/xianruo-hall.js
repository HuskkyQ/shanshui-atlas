import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { appendCiningLattice } from './cining-garden-lattice.js';

export function addXianruoHall(spec, append, detail) {
  const width = spec.width - 1.25;
  const depth = spec.depth - 1.55;
  const porchWidth = 14.5;
  const porchDepth = 5.0;
  const floor = spec.baseHeight;
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.08, 1, 10);
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const column = (x, z, h, r = 0.2) => {
    append('wood', post.clone().scale(r, h, r).translate(x, floor + h / 2, z));
    box('stone', x, floor + 0.1, z, r * 2.5, 0.2, r * 2.5);
  };
  const roof = (x, z, y, w, d, rise, roundedRidge = false) => {
    const geometry = createPalaceRoofGeometry({
      width: w,
      depth: d,
      rise,
      type: 'gableHip',
      steps: 10,
      roundedRidge,
    }).translate(x, y, z);
    append('roof', geometry);
    const profile = geometry.userData.profile;
    for (const curve of profile.eaves) {
      append(
        'tile',
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(curve.map(([a, b, c]) => new THREE.Vector3(a + x, b + y + 0.01, c + z))),
          12,
          0.075,
          5,
        ),
      );
    }
    for (const curve of profile.hips) {
      append(
        'trim',
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(curve.map(([a, b, c]) => new THREE.Vector3(a + x, b + y + 0.07, c + z))),
          12,
          0.1,
          5,
        ),
      );
    }
    if (!roundedRidge) box('trim', x, y + rise + 0.1, z, w * 0.72, 0.18, 0.18);
  };
  const facade = (z, direction, spans, h = 4.8, rear = false) => {
    for (let i = 0; i < spans.length - 1; i++) {
      const left = spans[i];
      const bay = spans[i + 1] - left;
      const center = left + bay / 2;
      const centerOpening = !rear && i === 2;
      const panelY = floor + 1.8;
      box('side-palace-wood', center, panelY, z, bay - 0.16, h - 0.55, 0.18);
      box(centerOpening ? 'screen' : 'side-palace-infill', center, floor + 2.35, z + direction * 0.12, bay - 0.38, 4.1, 0.08);
      for (const x of [left + 0.08, spans[i + 1] - 0.08]) column(x, z, h, 0.16);
      box('wood', center, floor + 0.45, z + direction * 0.16, bay - 0.12, 0.12, 0.12);
      box('wood', center, floor + 4.45, z + direction * 0.16, bay - 0.12, 0.15, 0.12);
      detail(() => {
        if (centerOpening) return;
        for (let j = 1; j < 6; j++) {
          const x = left + bay * j / 6;
          box('side-palace-lattice', x, floor + 2.65, z + direction * 0.19, 0.035, 3.25, 0.04);
        }
        for (let j = 1; j < 4; j++)
          box('side-palace-lattice', center, floor + 1.15 + j * 0.8, z + direction * 0.2, bay - 0.5, 0.035, 0.04);
      });
    }
  };

  const bodyH = 4.9;
  const mainZ = 0;
  const mainFront = mainZ + depth / 2;
  const mainRear = mainZ - depth / 2;
  const hallWidth = width * 0.88;
  const spans = Array.from({ length: 6 }, (_, i) => -hallWidth / 2 + hallWidth * i / 5);

  // 高台、栏板和双向主阶，保证建筑在花园动线中有明确落脚关系。
  box('platform-body', 0, floor / 2, mainZ, width, floor, depth + 0.7);
  box('platform-paving', 0, floor + 0.05, mainZ, width + 0.12, 0.1, depth + 0.82);
  box('platform-trim', 0, 0.1, mainZ, width + 0.2, 0.2, depth + 0.9);
  const step = (x, z, w) => {
    const rise = floor / 4;
    const tread = 0.34;
    for (let i = 0; i < 4; i++) {
      const h = rise * (i + 1);
      box('platform-steps', x, h / 2, z - i * tread, w - i * 0.08, h, tread + 0.04);
    }
  };
  const pairedSteps = (z, totalWidth, centerStrip = 1.2) => {
    const flight = (totalWidth - centerStrip) / 2;
    step(-(centerStrip / 2 + flight / 2), z, flight);
    step(centerStrip / 2 + flight / 2, z, flight);
    const ramp = new THREE.Shape();
    ramp.moveTo(z - 1.47, 0);
    ramp.lineTo(z - 1.47, floor);
    ramp.lineTo(z + 0.17, 0.06);
    ramp.lineTo(z + 0.17, 0);
    ramp.closePath();
    append('shunzhen-glaze-green',
      new THREE.ExtrudeGeometry(ramp, { depth: centerStrip, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(centerStrip / 2, 0, 0));
  };

  facade(mainFront, 1, spans, bodyH);
  facade(mainRear, -1, spans, bodyH, true);
  addQianqingPaintedBeam(append, detail, { posts: spans, y: floor + 4.72, z: mainFront, height: 0.62, turn: 0, secondary: true });
  addQianqingPaintedBeam(append, detail, { posts: spans, y: floor + 4.72, z: -mainRear, height: 0.62, turn: Math.PI, secondary: true });
  // 侧面围廊与柱网，采用五开间正殿的完整围廊比例。
  for (const z of [mainFront + 0.15, mainRear - 0.15])
    for (const x of spans) column(x, z, 4.75, 0.17);
  for (const x of [-hallWidth / 2, hallWidth / 2]) {
    for (const z of [mainRear, mainZ, mainFront]) column(x, z, 4.75, 0.17);
    box('wood', x, floor + 4.7, mainZ, 0.18, 0.45, depth);
  }
  box('wood', 0, floor + 4.72, mainFront + 0.1, hallWidth + 0.35, 0.35, 0.22);
  box('wood', 0, floor + 4.72, mainRear - 0.1, hallWidth + 0.35, 0.35, 0.22);
  roof(0, mainZ, floor + 5.15, spec.width, spec.depth, spec.roofRise);

  // 南侧三开间卷棚抱厦：单独屋顶、檐柱和中央主阶，构成正立面主要识别点。
  const porchFront = mainFront + porchDepth;
  const porchSpans = [-porchWidth / 2, -porchWidth / 6, porchWidth / 6, porchWidth / 2];
  const porchH = 4.3;
  const sill = porchFront - 0.52;
  const baseZ = (mainFront + porchFront) / 2;
  box('platform-body', 0, floor / 2, baseZ, porchWidth + 0.75, floor, porchDepth + 0.18);
  box('platform-trim', 0, floor - 0.06, baseZ, porchWidth + 0.86, 0.18, porchDepth + 0.27);
  for (const x of porchSpans) column(x, mainFront + 0.2, porchH, 0.18);
  for (const x of porchSpans) column(x, porchFront - 0.15, porchH, 0.18);

  function panel(px, py, w, h) {
    box('qianqing-wood', px, py, sill, w, h, 0.19);
    box('side-palace-infill', px, py, sill + 0.11, w - 0.17, h - 0.15, 0.045);
    for (const s of [-1, 1]) {
      box('qianqing-trim', px + s * (w - 0.11) / 2, py, sill + 0.155, 0.042, h - 0.08, 0.04);
      box('qianqing-trim', px, py + s * (h - 0.075) / 2, sill + 0.155, w - 0.10, 0.044, 0.04);
    }
    detail(() => appendCiningLattice(w - 0.22, h - 0.25,
      (part) => append('side-palace-lattice', part.translate(px, py, sill + 0.156))));
  }
  for (const side of [-1, 1]) {
    const cx = side * porchWidth / 3;
    box('wall', cx, floor + 2.05, sill - 0.13, porchWidth / 3 - 0.12, 4.10, 0.27);
    box('rear-brick', cx, floor + 0.45, sill + 0.02, porchWidth / 3 - 0.15, 0.90, 0.075);
    for (let i = 0; i < 4; i += 1) panel(cx + (i - 1.5) * 1.00, floor + 2.34, 0.96, 2.05);
    panel(side * 1.61, floor + 2.29, 0.82, 1.49);
    box('qianqing-palace-door', side * 1.61, floor + 0.77, sill + 0.09, 0.81, 1.12, 0.15);
    box('qianqing-trim', side * 1.61, floor + 1.33, sill + 0.183, 0.82, 0.057, 0.032);
  }
  box('screen', 0, floor + 1.39, sill - 0.56, 3.65, 2.78, 0.11);
  panel(0, floor + 3.30, 3.90, 0.51);
  addQianqingPaintedBeam(append, detail, { posts: porchSpans, y: floor + 3.98, z: porchFront, height: 0.49, turn: 0 });
  box('wood', 0, floor + porchH + 0.05, mainFront + porchDepth / 2, porchWidth + 0.4, 0.38, porchDepth + 0.35);
  roof(0, mainFront + porchDepth / 2, floor + 4.65, porchWidth + 0.9, porchDepth + 0.9, 1.65, true);
  pairedSteps(porchFront + 1.35, 6.5, 1.2);
  const plaqueY = floor + 4.16;
  box('qianqing-trim', 0, plaqueY, porchFront + 0.18, 2.12, 0.58, 0.13);
  append('side-palace-plaque', new THREE.PlaneGeometry(1.98, 0.47).translate(0, plaqueY, porchFront + 0.249));
  detail(() => {
    for (const x of [-porchWidth / 2, porchWidth / 2])
      append('gold', new THREE.SphereGeometry(0.09, 8, 5).translate(x, floor + 4.35, porchFront - 0.1));
  });
}
