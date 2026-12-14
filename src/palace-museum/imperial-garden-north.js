import * as THREE from 'three';
import { chengruiLayout } from './imperial-garden-north-plan.js';
import { addFubiGround } from './fubi-ground.js';
import { addFubiPavilion } from './fubi-pavilion.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addImperialGardenNorth(spec, append, detail) {
  if (spec.style === 'bridge') {
    addFubiGround(append, detail, chengruiLayout);
    addFubiPavilion(append, detail);
    append('side-palace-plaque', new THREE.PlaneGeometry(0.57, 0.86).translate(0, 3.15, 7.72));
    return;
  }
  const { width, depth, wallHeight: wall, roofRise: rise, baseHeight: floor, style } = spec;
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const column = (x, z, y, h, r = 0.15) => {
    append('wood', post.clone().scale(r, h, r).translate(x, y + h / 2, z));
    box('platform-trim', x, y + 0.07, z, 2.55 * r, 0.14, 2.55 * r);
  };
  function roof(w, d, y, z, h, type, roundedRidge = false) {
    const form = createPalaceRoofGeometry({ width: w, depth: d, rise: h, type, roundedRidge, steps: 9 });
    append('roof', form.translate(0, y, z));
    for (const curve of form.userData.profile.eaves) {
      const points = curve.map(([x, v, u]) => new THREE.Vector3(x, y + v + 0.035, z + u));
      append('trim', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.065, 5));
    }
  }
  const deck = (w, d, y, z = 0) => {
    box('platform-body', 0, y / 2, z, w, y, d);
    box('platform-paving', 0, y - 0.033, z, w + 0.055, 0.068, d + 0.055);
  };
  function steps(w, front, stepCount = 3) {
    for (let i = 0; i < stepCount; i++) {
      const h = floor * (stepCount - i) / stepCount;
      box('platform-steps', 0, h / 2, front + (i + 0.5) * 0.29, w, h, 0.3);
    }
  }
  function nameboard(y, z, w = 0.57, h = 0.78) {
    append('side-palace-plaque', new THREE.PlaneGeometry(w, h).translate(0, y, z));
  }
  function frame(x, y, z, w, h) {
    box('side-palace-wood', x, y + h * 0.49, z, w, h * 0.98, 0.14);
    box('side-palace-infill', x, y + h * 0.66, z + 0.09, w * 0.83, h * 0.48, 0.075);
    detail(() => {
      for (let i = -4; i <= 4; i++) box('side-palace-lattice', x + w * i / 11, y + h * 0.66,
        z + 0.145, 0.04, h * 0.46, 0.04);
      for (let i = 0; i < 5; i++) box('side-palace-lattice', x, y + h * (0.46 + i * 0.103),
        z + 0.147, w * 0.82, 0.039, 0.035);
    });
  }

  if (style === 'hall' || style === 'tower') {
    const tower = style === 'tower';
    const bays = tower ? 3 : 5;
    const front = depth * 0.45;
    deck(width * 0.95, depth * 0.97, floor);
    steps(width * 0.3, depth * 0.485);
    for (const [y, level] of tower ? [[floor, 0], [floor + wall, 1]] : [[floor, 0]]) {
      const inside = width * (level ? 0.78 : 0.88);
      const f = front * (level ? 0.74 : 0.91);
      box('wall', 0, y + wall * 0.45, -f, inside, wall * 0.9, 0.22);
      for (const side of [-1, 1]) box('wall', side * inside / 2, y + wall * 0.45, 0, 0.23, wall * 0.9, 2 * f);
      for (let i = 0; i <= bays; i++) column(inside * (i / bays - 0.5), front, y, wall, 0.16);
      for (let i = 0; i < bays; i++) frame(inside * ((i + 0.5) / bays - 0.5), y + 0.18, f - 0.3, inside / bays - 0.14, wall * 0.81);
      box('paint', 0, y + wall - 0.21, front, width * 0.94, 0.38, 0.34);
      box('trim', 0, y + wall - 0.43, front, width * 0.94, 0.066, 0.37);
    }
    if (tower) {
      box('side-palace-painted', 0, floor + wall, 0, width * 0.93, 0.33, depth * 0.9);
      for (const side of [-1, 1]) {
        box('wood', 0, floor + wall + 0.9, side * front, width * 0.95, 0.12, 0.14);
        for (let i = 0; i <= 14; i++) box('wood', width * 0.94 * (i / 14 - 0.5), floor + wall + 0.45, side * front,
          0.1, 0.81, 0.12);
      }
      roof(width, depth, floor + 2 * wall, 0, rise, 'gableHip');
    } else roof(width, depth, floor + wall, 0, rise, 'gable');
    nameboard(floor + (tower ? wall * 1.78 : wall * 0.78), front + 0.11);
  } else if (style === 'shrine') {
    const rad = width * 0.4;
    const basis = new THREE.CylinderGeometry(rad + 0.39, rad + 0.39, floor, 8).rotateY(Math.PI / 8);
    append('platform-body', basis.translate(0, floor / 2, 0));
    deck(width * 0.76, depth * 0.72, floor, depth * 0.46);
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * Math.PI / 4;
      column(rad * Math.cos(a), rad * Math.sin(a), floor, wall, 0.155);
    }
    append('side-palace-wood', new THREE.CylinderGeometry(rad * 0.71, rad * 0.71, wall * 0.83, 8)
      .rotateY(Math.PI / 8).translate(0, floor + wall * 0.42, 0));
    append('roof', new THREE.ConeGeometry(width * 0.56, rise, 8).rotateY(Math.PI / 8)
      .translate(0, floor + wall + rise / 2, 0));
    append('gold', new THREE.SphereGeometry(0.17, 12, 8).translate(0, floor + wall + rise + 0.09, 0));
    for (const side of [-1, 1]) {
      const x = side * width * 0.31;
      column(x, depth * 0.71, floor, wall * 0.86);
      box('wood', x, floor + 0.47, depth * 0.47, 0.21, 0.14, 2.6);
    }
    roof(width * 0.83, depth * 0.66, floor + wall * 0.87, depth * 0.48, 1.03, 'gableHip', true);
    box('paint', 0, floor + wall * 0.81, depth * 0.71, width * 0.74, 0.3, 0.27);
    frame(0, floor + 0.1, rad * 0.7 + 0.17, width * 0.36, wall * 0.79);
    steps(width * 0.57, depth * 0.82);
    nameboard(floor + wall * 0.69, depth * 0.75);
  } else {
    const pitch = width * 0.32;
    deck(width * 0.85, depth * 0.85, floor);
    steps(width * 0.48, depth * 0.425);
    for (const x of [-pitch, pitch]) for (const z of [-pitch, pitch]) column(x, z, floor, wall, 0.13);
    for (const side of [-1, 1]) {
      box('paint', 0, floor + wall - 0.2, side * pitch, pitch * 2, 0.27, 0.23);
      box('paint', side * pitch, floor + wall - 0.2, 0, 0.23, 0.27, pitch * 2);
      box('wood', side * pitch, floor + 0.49, 0, 0.21, 0.11, pitch * 2);
    }
    box('wood', 0, floor + 0.49, -pitch, pitch * 2, 0.11, 0.21);
    addCheckerRoof(append, width, rise, floor + wall);
    nameboard(floor + wall * 0.78, pitch + 0.15, 0.37, 0.57);
  }
  block.dispose();
  post.dispose();
}

function addCheckerRoof(append, width, rise, y) {
  const tileKinds = ['shunzhen-glaze-gold', 'blue', 'fubi-glaze-green'];
  const panels = [[], [], []];
  const halfWidth = width / 2;
  const across = 9;
  const rows = 7;
  for (let side = 0; side < 4; side++) {
    const yaw = side * Math.PI / 2;
    const sample = (s, t) => new THREE.Vector3(s * halfWidth * (1 - t), y + rise * (
      0.18 * t + 0.82 * t * t + 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5), halfWidth * (1 - t))
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    for (let j = 0; j < rows; j++) for (let i = 0; i < across; i++) {
      const s = i / across * 2 - 1;
      const next = (i + 1) / across * 2 - 1;
      const a = sample(s, j / rows);
      const b = sample(next, j / rows);
      const c = sample(s, (j + 1) / rows);
      const d = sample(next, (j + 1) / rows);
      const positions = panels[(i + j * 2) % 3];
      for (const vertex of [a, b, c, b, d, c]) positions.push(vertex.x, vertex.y, vertex.z);
    }
  }
  panels.forEach((positions, index) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    append(tileKinds[index], geometry);
  });
  append('gold', new THREE.SphereGeometry(0.14, 10, 8).translate(0, y + rise + 0.07, 0));
}
