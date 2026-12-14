import * as THREE from 'three';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

// 畅音阁 and 阅是楼, emitted in local coordinates.  Both facades use +Z;
// the scene supplies the world yaw (畅音阁 is rotated by Math.PI there).
export function addNingshouTheatre(spec, append, detail = () => {}) {
  if (spec.id === 'yueshi-tower') {
    addYueshiLou(spec, append, detail);
  } else {
    addChangyinGe(spec, append, detail);
  }
}

function addChangyinGe(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const { width, depth, baseHeight: floor } = spec;
  const tierHeights = [6.6, 5.1, 4.43];
  const widthScale = [1, 0.83, 0.67];
  const depthScale = [1, 0.79, 0.61];
  const roofRises = [1.36, 1.21, 2.181];
  const tiers = [];
  let y = floor;

  box('platform-body', 0, floor * 0.48, 0, width + 1.1, floor, depth + 0.8);
  box('platform-paving', 0, floor + 0.06, depth * 0.08, width + 1.2, 0.12, depth + 0.9);
  for (let level = 0; level < 3; level++) {
    const w = width * widthScale[level];
    const d = depth * depthScale[level];
    const h = tierHeights[level];
    const front = d / 2;
    const back = -d / 2;
    tiers.push({ w, d, y, h, front });
    // Rear wall and the two side returns are solid; the north-facing stage
    // remains open between the front columns, matching the official view.
    box('wall', 0, y + h * 0.5, back + 0.08, w - 0.7, h * 0.88, 0.32);
    box('wall', -w / 2 + 0.16, y + h * 0.5, 0, 0.32, h * 0.88, d);
    box('wall', w / 2 - 0.16, y + h * 0.5, 0, 0.32, h * 0.88, d);
    for (const x of [-w / 2 + 0.38, w / 2 - 0.38]) {
      append('paint', post.clone().scale(0.34 - level * 0.045, h, 0.34 - level * 0.045).translate(x, y + h / 2, front - 0.14));
      box('shunzhen-glaze-gold', x, y + h * 0.53, front + 0.08, 0.12, h * 0.52, 0.08);
    }
    box('shunzhen-glaze-green', 0, y + h * 0.86, front + 0.05, w - 0.55, 0.32, 0.28);
    box('shunzhen-glaze-gold', 0, y + h * 0.78, front + 0.08, w - 0.8, 0.1, 0.14);
    // Balcony/edge railing is visible at the second and third stages.
    if (level > 0) {
      box('platform-paving', 0, y + 0.08, front + 0.34, w + 0.2, 0.16, 0.75);
      for (let i = 0; i <= 5; i++) {
        const x = -w / 2 + (w * i) / 5;
        box('platform-rails', x, y + 0.47, front + 0.65, 0.1, 0.72, 0.1);
      }
      box('wood', 0, y + 0.8, front + 0.65, w, 0.1, 0.1);
    }
    const roof = level === 2 ? createPalaceRoofGeometry({
      width: w + 1.55, depth: d + 1.15, rise: roofRises[level], type: 'gableHip', roundedRidge: true, steps: 12,
    }) : createPalaceSkirtGeometry({
      width: w + 1.55,
      depth: d + 1.15,
      innerWidth: w * 0.72,
      innerDepth: d * 0.64,
      rise: roofRises[level],
      steps: 10,
    });
    append(level === 2 ? 'shunzhen-glaze-green' : 'roof', roof.translate(0, y + h, 0));
    addRoofEdges(roof, y + h, append, 'trim');
    // Each stage has a single centered blue/gold hanging board rather than
    // repeated plaques across every bay.
    append(level === 0 ? 'blue' : 'side-palace-plaque', new THREE.PlaneGeometry(Math.min(3.8, w * 0.27), 0.72).translate(0, y + h * 0.71, front + 0.2));
    y += h + roofRises[level] * 0.7;
  }
  detail(() => {
    // Copper-toned vertical screens/plates visible at the stage edges.
    for (const tier of tiers) {
      for (const side of [-1, 1]) box('shunzhen-bronze', side * (tier.w / 2 - 0.75), tier.y + tier.h * 0.45, tier.front + 0.1, 0.16, tier.h * 0.5, 0.08);
    }
  });
}

function addYueshiLou(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const { width, depth, baseHeight: floor } = spec;
  const lower = 4.2;
  const upper = 3.3;
  const bay = width / 5;
  const front = depth / 2;
  box('platform-body', 0, floor * 0.48, 0, width + 0.8, floor, depth + 0.65);
  box('platform-paving', 0, floor + 0.06, 0, width + 0.9, 0.12, depth + 0.75);
  box('wall', 0, floor + lower * 0.5, -depth / 2 + 0.12, width - 0.35, lower * 0.92, 0.3);
  box('wall', -width / 2 + 0.15, floor + lower * 0.5, 0, 0.3, lower * 0.92, depth);
  box('wall', width / 2 - 0.15, floor + lower * 0.5, 0, 0.3, lower * 0.92, depth);
  for (let i = 0; i <= 5; i++) {
    const x = -width / 2 + bay * i;
    append('wood', post.clone().scale(0.28, lower, 0.28).translate(x, floor + lower / 2, front));
    box('stone', x, floor + 0.13, front, 0.5, 0.2, 0.5);
  }
  // Five-bay lower façade and a continuous upper balcony.
  for (let i = 0; i < 5; i++) {
    const x = -width / 2 + bay * (i + 0.5);
    box('side-palace-wood', x, floor + lower * 0.43, front + 0.1, bay * 0.7, lower * 0.6, 0.12);
    box('side-palace-lattice', x, floor + lower * 0.62, front + 0.18, bay * 0.52, lower * 0.25, 0.04);
  }
  const upperY = floor + lower;
  box('wall', 0, upperY + upper * 0.5, -depth / 2 + 0.12, width - 0.45, upper * 0.9, 0.3);
  for (let i = 0; i <= 5; i++) {
    const x = -width / 2 + bay * i;
    append('wood', post.clone().scale(0.23, upper, 0.23).translate(x, upperY + upper / 2, front - 0.12));
    box('side-palace-lattice', x, upperY + upper * 0.55, front + 0.02, bay * 0.55, upper * 0.45, 0.06);
  }
  box('platform-paving', 0, upperY + 0.08, front + 0.38, width + 0.25, 0.16, 0.75);
  box('platform-rails', 0, upperY + 0.76, front + 0.68, width, 0.1, 0.1);
  for (let i = 0; i <= 10; i++) box('platform-rails', -width / 2 + (width * i) / 10, upperY + 0.42, front + 0.68, 0.09, 0.7, 0.09);
  for (let i = 0; i < 3; i++) {
    const height = floor * (i + 1) / 3;
    box('platform-paving', 0, height / 2, front + 0.88 - i * 0.29, bay + 0.55, height, 0.34);
  }
  const roof = createPalaceRoofGeometry({ width: width + 1.25, depth: depth + 0.95, rise: spec.roofRise, type: 'gableHip', roundedRidge: true, steps: 12 });
  append('roof', roof.translate(0, upperY + upper, 0));
  addRoofEdges(roof, upperY + upper, append, 'shunzhen-glaze-green');
  append('side-palace-plaque', new THREE.PlaneGeometry(2.2, 0.72).translate(0, upperY + upper * 0.66, front + 0.24));
  detail(() => {
    box('shunzhen-glaze-green', 0, upperY + upper * 0.83, front + 0.18, width - 0.7, 0.26, 0.24);
  });
}

function addRoofEdges(roof, y, append, kind) {
  for (const curve of roof.userData.profile?.eaves ?? []) {
    const points = curve.map(([x, h, z]) => new THREE.Vector3(x, y + h + 0.04, z));
    append(kind, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.07, 5));
  }
}
