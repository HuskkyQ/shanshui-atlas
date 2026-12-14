import * as THREE from 'three';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

function roofEdges(roof, y, append, kind = 'taihe-gold') {
  const profile = roof.userData.profile ?? {};
  for (const curve of [...(profile.eaves ?? []), ...(profile.hips ?? [])]) {
    const points = curve.map(([x, h, z]) => new THREE.Vector3(x, y + h + 0.045, z));
    append(kind, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.075, 5));
  }
}

export function addTwinPavilion(spec, append, detail = () => {}) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.07, 1, 10);
  const { width, depth, baseHeight: floor, lowerHeight, waistHeight, upperHeight } = spec;
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const column = (x, y, z, h, r, kind = 'taihe-columns') => {
    append(kind, post.clone().scale(r, h, r).translate(x, y + h / 2, z));
    box('stone', x, y + 0.1, z, r * 2.35, 0.2, r * 2.35);
  };
  const bay = width / 9;
  const lowerEave = floor + lowerHeight;
  const upperFloor = lowerEave + waistHeight;
  const upperEave = upperFloor + upperHeight;

  box('platform-body', 0, floor * 0.48, 0, width + 1.05, floor, depth + 0.92);
  box('platform-paving', 0, floor + 0.06, 0, width + 1.18, 0.12, depth + 1.05);
  box('platform-trim', 0, floor - 0.12, 0, width + 1.28, 0.12, depth + 1.14);
  const front = depth / 2 + 0.51;
  const stairs = 17;
  const tread = 0.38;
  for (const side of [-1, 1]) {
    for (let i = 0; i < stairs; i++) {
      const y = floor * (1 - i / stairs);
      box('platform-steps', side * 3.44, y / 2, front + (i + 0.5) * tread, 3.4, y, tread + 0.014);
    }
    const y = floor + 0.57;
    const pipe = new THREE.LineCurve3(new THREE.Vector3(side * 5.36, y, front),
      new THREE.Vector3(side * 5.36, 0.57, front + stairs * tread));
    append('platform-rails', new THREE.TubeGeometry(pipe, 1, 0.097, 6));
    for (let i = 0; i <= 9; i++) {
      box('platform-trim', side * 5.36, (1 - i / 9) * floor + 0.32, front + i / 9 * stairs * tread,
        0.22, 0.63, 0.23);
    }
  }
  const ramp = new THREE.Shape();
  ramp.moveTo(front, 0);
  ramp.lineTo(front, floor);
  ramp.lineTo(front + stairs * tread, 0);
  ramp.closePath();
  append('platform-ramp', new THREE.ExtrudeGeometry(ramp, { depth: 3.55, bevelEnabled: false })
    .rotateY(-Math.PI / 2).translate(1.775, 0, 0));
  for (const [y, height] of [[floor, lowerHeight], [upperFloor, upperHeight]]) {
    for (const side of [-1, 1]) box('taihe-walls', side * width * 0.49, y + height * 0.46, 0, 0.28, height * 0.92, depth * 0.78);
    box('taihe-walls', 0, y + height * 0.46, -depth * 0.37, width * 0.98, height * 0.92, 0.31);
  }

  // Lower storey: nine bays on the principal face, central board door, and
  // the documented one-code-three-arrow straight-lattice windows.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 9; i++) column(-width / 2 + i * bay, floor, side * depth * 0.38, lowerHeight - 0.52, 0.23);
    box('taihe-wood', 0, lowerEave - 0.3, side * depth * 0.38, width + 0.55, 0.55, 0.42);
  }
  for (const i of [0, 1, 2, 3, 5, 6, 7, 8]) {
    const x = -width / 2 + bay * (i + 0.5);
    box('taihe-walls', x, floor + lowerHeight * 0.48, depth * 0.39, bay * 0.82, lowerHeight * 0.83, 0.18);
    if (i === 0 || i === 8) continue;
    box('taihe-recess', x, floor + lowerHeight * 0.59, depth * 0.505, bay * 0.66, lowerHeight * 0.48, 0.045);
    for (let j = -4; j <= 4; j++) box('taihe-wood', x + j * bay * 0.064, floor + lowerHeight * 0.59, depth * 0.54, 0.045, lowerHeight * 0.45, 0.05);
    for (const y of [0.36, 0.59, 0.8]) box('taihe-wood', x, floor + y * lowerHeight, depth * 0.54, bay * 0.68, 0.06, 0.05);
  }
  box('taihe-doors', 0, floor + lowerHeight * 0.42, depth * 0.505, bay * 0.9, lowerHeight * 0.76, 0.12);
  for (const side of [-1, 1]) {
    box('taihe-wood', side * (bay * 0.42), floor + lowerHeight * 0.42, depth * 0.58, 0.1, lowerHeight * 0.76, 0.08);
    box('taihe-gold', side * (bay * 0.2), floor + lowerHeight * 0.42, depth * 0.58, 0.04, lowerHeight * 0.68, 0.05);
  }
  append('side-palace-plaque', new THREE.PlaneGeometry(0.96, 1.32).translate(0, floor + lowerHeight * 0.82, depth * 0.57));

  const waistRoof = createPalaceSkirtGeometry({
    width: width + 1.32,
    depth: depth + 1.12,
    innerWidth: width * 0.78,
    innerDepth: depth * 0.69,
    rise: spec.lowerRoofRise,
    steps: 10,
  });
  append('roof', waistRoof.translate(0, lowerEave, 0));
  roofEdges(waistRoof, lowerEave, append);
  // Twenty-four square supporting posts around the projecting pingzuo.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) column(-width * 0.43 + (width * 0.86 * i) / 7, lowerEave + 0.12, side * (depth * 0.51), waistHeight - 0.12, 0.14, 'taihe-wood');
    for (let i = 1; i < 4; i++) column(side * width * 0.49, lowerEave + 0.12, -depth * 0.42 + (depth * 0.84 * i) / 4, waistHeight - 0.12, 0.14, 'taihe-wood');
  }
  for (const side of [-1, 1]) {
    box('platform-rails', 0, upperFloor - 0.28, side * (depth * 0.57), width * 0.94, 0.14, 0.12);
    box('platform-rails', side * (width * 0.5), upperFloor - 0.28, 0, 0.12, 0.14, depth * 0.9);
    for (let i = 0; i <= 12; i++) {
      const x = -width * 0.47 + (width * 0.94 * i) / 12;
      box('platform-rails', x, upperFloor - 0.62, side * (depth * 0.57), 0.12, 0.7, 0.12);
    }
  }

  // Upper seven-bay storey with open four-sided eaves and lattice-like panels.
  const upperBay = width / 7;
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 7; i++) column(-width / 2 + i * upperBay, upperFloor, side * depth * 0.38, upperHeight - 0.48, 0.2);
    box('taihe-wood', 0, upperEave - 0.28, side * depth * 0.38, width + 0.46, 0.52, 0.38);
  }
  for (const i of Array.from({ length: 7 }, (_, index) => index)) {
    const x = -width / 2 + upperBay * (i + 0.5);
    box('taihe-walls', x, upperFloor + upperHeight * 0.49, depth * 0.39, upperBay * 0.84, upperHeight * 0.82, 0.16);
    box('taihe-recess', x, upperFloor + upperHeight * 0.54, depth * 0.5, upperBay * 0.7, upperHeight * 0.55, 0.05);
    detail(() => {
      for (let j = 1; j < 5; j++) box('taihe-gold', x + upperBay * (j / 5 - 0.5), upperFloor + upperHeight * 0.54, depth * 0.54, 0.035, upperHeight * 0.52, 0.04);
      for (let j = 1; j < 4; j++) box('taihe-gold', x, upperFloor + upperHeight * (0.27 + j * 0.16), depth * 0.54, upperBay * 0.7, 0.035, 0.04);
    });
  }
  const upperRoof = createPalaceRoofGeometry({ width: width + 1.35, depth: depth + 1.16, rise: spec.roofRise, type: 'hip', steps: 12 });
  append('roof', upperRoof.translate(0, upperEave, 0));
  roofEdges(upperRoof, upperEave, append);
  detail(() => {
    for (const y of [lowerEave - 0.72, upperEave - 0.72]) {
      for (let x = -width / 2 + 0.7; x < width / 2; x += 1.35) {
        box('taihe-brackets', x, y, depth * 0.55, 0.32, 0.28, 0.48);
        box('taihe-gold', x, y - 0.2, depth * 0.58, 0.16, 0.05, 0.28);
      }
    }
  });
  block.dispose();
  post.dispose();
}
