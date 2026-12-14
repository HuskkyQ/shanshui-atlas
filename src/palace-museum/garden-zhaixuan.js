import * as THREE from 'three';
import { addSidePalaceHall } from './side-palace-hall.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// Garden small buildings. The parent scene applies each spec's map placement
// and yaw; local +Z is the photographed facade direction before that yaw.
export function addGardenZhaiXuan(spec, append, detail = () => {}) {
  if (spec.id === 'jiangxue-xuan') addJiangxue(spec, append, detail);
  else if (spec.id === 'yangxing-zhai') addYangxing(spec, append, detail);
}

function addJiangxue(spec, append, detail) {
  // Keep the established hall builder for the five-bay hard-mountain body.
  addSidePalaceHall({
    ...spec,
    roofType: 'gable',
    frontSteps: spec.frontSteps ?? [0],
    frontDeck: spec.frontDeck ?? 3.1,
    frontDeckWidth: spec.frontDeckWidth ?? spec.width * 0.9,
    rail: false,
  }, append, detail);
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const floor = spec.baseHeight ?? 0.38;
  const h = spec.wallHeight ?? 3.7;
  const front = (spec.depth ?? 10.8) * 0.4 + (spec.frontDeck ?? 3.1);
  const porchWidth = Math.min(spec.width * 0.64, 11.5);
  const porchDepth = 3.1;
  const porchZ = front - 0.53;
  for (const x of [-porchWidth / 2, -porchWidth / 6, porchWidth / 6, porchWidth / 2]) {
    append('wood', post.clone().scale(0.18, h * 0.72, 0.18).translate(x, floor + h * 0.36, porchZ));
    box('stone', x, floor + 0.1, porchZ, 0.38, 0.2, 0.38);
  }
  box('side-palace-painted', 0, floor + h * 0.78, porchZ, porchWidth + 0.25, 0.28, 0.3);
  const roofCenter = porchZ - porchDepth * 0.25;
  const roof = createPalaceRoofGeometry({ width: porchWidth + 0.7, depth: porchDepth + 1.6, rise: 1.12,
    type: 'gableHip', roundedRidge: true, steps: 10 });
  append('roof', roof.translate(0, floor + h * 0.78, roofCenter));
  for (const curve of roof.userData.profile?.eaves ?? []) {
    const points = curve.map(([x, y, z]) => new THREE.Vector3(x, floor + h * 0.78 + y + 0.04, roofCenter + z));
    append('trim', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.06, 5));
  }
  // The official entry identifies the glazed flower bed and fossil in front;
  // leave their exact garden placement to the parent court scene.
  const planter = front + 4.2;
  box('platform-body', 0, 0.09, planter, 4.95, 0.18, 2.64);
  box('shunzhen-glaze-gold', 0, 0.23, planter, 4.85, 0.18, 2.55);
  box('stone', 0, 0.35, planter, 4.75, 0.09, 2.45);
  box('fubi-pool-bed', 0, 0.41, planter, 4.3, 0.045, 2.02);
  for (const side of [-1, 1]) {
    box('shunzhen-glaze-green', 0, 0.56, planter + side * 1.13, 4.62, 0.3, 0.13);
    box('shunzhen-glaze-green', side * 2.25, 0.56, planter, 0.13, 0.3, 2.21);
    for (const x of [-2.25, 0, 2.25]) box('wood', x, 0.6, planter + side * 1.13, 0.18, 0.43, 0.19);
  }
  append('lingzhao-stone', new THREE.IcosahedronGeometry(1, 1).scale(1.42, 0.42, 0.40).rotateY(0.15).translate(0, 0.65, planter));
  block.dispose();
  post.dispose();
}

function addYangxing(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const floor = spec.baseHeight ?? 0.55;
  const width = spec.width ?? 22.5;
  const depth = spec.depth ?? 12.4;
  const lowerH = 3.0;
  const upperH = 2.75;
  const centralW = width * 0.48;
  const wingW = width * 0.25;
  const wingD = depth * 0.62;
  const wingZ = depth * 0.2;
  const front = depth / 2;
  box('platform-body', 0, floor * 0.48, 0, width + 0.7, floor, depth + 0.65);
  box('platform-paving', 0, floor + 0.05, 0, width + 0.82, 0.1, depth + 0.75);

  function panels(x, span, z, y, h, count) {
    for (let i = 0; i < count; i++) {
      const at = x + span * ((i + 0.5) / count - 0.5);
      const w = span / count * 0.84;
      box('side-palace-wood', at, y + h * 0.42, z, w, h * 0.73, 0.18);
      box('side-palace-infill', at, y + h * 0.55, z + 0.105, w * 0.83, h * 0.42, 0.07);
      detail(() => {
        for (let j = -3; j <= 3; j++) {
          box('side-palace-lattice', at + j * w * 0.10, y + h * 0.55, z + 0.16, 0.04, h * 0.42, 0.045);
          box('side-palace-lattice', at, y + h * (0.55 + j * 0.055), z + 0.16, w * 0.83, 0.038, 0.04);
        }
      });
    }
    box('paint', x, y + h * 0.83, z + 0.07, span, 0.32, 0.29);
  }

  function level(y, h, roofY) {
    box('wall', 0, y + h / 2, -depth * 0.16, centralW, h * 0.88, depth * 0.62);
    panels(0, centralW, depth * 0.155, y, h, 3);
    for (const side of [-1, 1]) {
      const x = side * (centralW / 2 + wingW / 2);
      box('wall', x, y + h / 2, wingZ, wingW, h * 0.88, wingD);
      const z = wingZ + wingD / 2 + 0.105;
      panels(x, wingW, z, y, h, 2);
      append('wood', post.clone().scale(0.2, h, 0.2).translate(x - side * wingW * 0.35, y + h / 2, z));
      append('wood', post.clone().scale(0.2, h, 0.2).translate(x + side * wingW * 0.35, y + h / 2, z));
      const wingRoof = createPalaceRoofGeometry({ width: wingD + 1.5, depth: wingW + 1.25, rise: roofY,
        type: 'hip', steps: 9 });
      append('roof', wingRoof.rotateY(Math.PI / 2).translate(x, y + h + 0.03, wingZ));
    }
    for (const x of [-centralW / 2, centralW / 2]) {
      append('wood', post.clone().scale(0.22, h, 0.22).translate(x, y + h / 2, front * 0.56));
      box('stone', x, y + 0.11, front * 0.56, 0.43, 0.22, 0.43);
    }
    box('side-palace-painted', 0, y + h * 0.82, front * 0.56, centralW + 0.24, 0.28, 0.3);
    const roof = createPalaceRoofGeometry({ width: width + 0.6, depth: depth * 0.75, rise: roofY, type: 'hip', steps: 10 });
    append('roof', roof.translate(0, y + h, -depth * 0.17));
    for (const curve of roof.userData.profile?.eaves ?? []) {
      const points = curve.map(([a, b, c]) => new THREE.Vector3(a, y + h + b + 0.04, c - depth * 0.17));
      append('trim', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.06, 5));
    }
  }
  level(floor, lowerH, 0.82);
  level(floor + lowerH + 0.72, upperH, 0.74);
  // East-facing lower entry and the two projecting turns are intentionally
  // recessed/stepped; the parent supplies the garden rockery and route.
  append('side-palace-plaque', new THREE.PlaneGeometry(0.68, 0.94).translate(0, floor + lowerH + upperH * 0.9, depth * 0.172));
  block.dispose();
  post.dispose();
}
