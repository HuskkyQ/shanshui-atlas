import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { ningshouGardenGround } from './ningshou-garden-layout.js';

const cube = new THREE.BoxGeometry();
const roundPost = new THREE.CylinderGeometry(1, 1.08, 1, 10);

function addBox(append, kind, x, y, z, width, height, depth) {
  append(kind, cube.clone().scale(width, height, depth).translate(x, y, z));
}

function addColumn(append, x, z, floor, height, radius = 0.22) {
  append('wood', roundPost.clone().scale(radius, height, radius).translate(x, floor + height / 2, z));
  addBox(append, 'stone', x, floor + 0.1, z, radius * 2.5, 0.2, radius * 2.5);
}

function addRoof(append, spec, type = spec.roofType ?? 'gableHip') {
  const roof = createPalaceRoofGeometry({
    width: spec.roofWidth ?? spec.width + 1.1,
    depth: spec.roofDepth ?? spec.depth + 0.95,
    rise: spec.roofRise,
    type,
    roundedRidge: spec.roundedRidge ?? false,
    steps: 10,
  });
  append('roof', roof.translate(0, spec.baseHeight + spec.wallHeight, 0));
  for (const curve of roof.userData.profile.eaves ?? []) {
    const points = curve.map(([x, y, z]) => new THREE.Vector3(x, spec.baseHeight + spec.wallHeight + y + 0.04, z));
    append('tile', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.065, 5));
  }
  for (const curve of roof.userData.profile.hips ?? []) {
    const points = curve.map(([x, y, z]) => new THREE.Vector3(x, spec.baseHeight + spec.wallHeight + y + 0.09, z));
    append('shunzhen-glaze-green', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.07, 5));
  }
}

function addOpenLattice(append, x, z, width, height, floor, side) {
  addBox(append, 'wood', x, floor + height * 0.52, z, 0.11, height, 0.11);
  for (let i = -2; i <= 2; i++) {
    addBox(append, 'side-palace-infill', x + i * width / 5, floor + height * 0.52, z + side * 0.03, 0.06, height * 0.84, 0.055);
    addBox(append, 'gold', x, floor + height * (0.28 + (i + 2) * 0.12), z + side * 0.06, width * 0.82, 0.045, 0.045);
  }
}

function addGuhuaXuan(spec, append, detail) {
  const floor = spec.baseHeight;
  const front = spec.depth / 2;
  const back = -front;
  const eaveY = floor + spec.wallHeight;
  addBox(append, 'stone', 0, floor / 2, 0, spec.width + 0.9, floor, spec.depth + 0.9);

  // Three-bay open轩: the official view confirms open bays and a continuous
  //回廊, so no opaque wall block is introduced.
  for (const z of [front, back]) {
    for (const x of [-spec.width / 3, 0, spec.width / 3]) addColumn(append, x, z, floor, spec.wallHeight);
    addBox(append, 'paint', 0, eaveY - 0.28, z, spec.width, 0.34, 0.28);
    addBox(append, 'trim', 0, eaveY - 0.51, z, spec.width + 0.18, 0.08, 0.31);
  }
  for (const x of [-spec.width / 2, spec.width / 2]) {
    addColumn(append, x, 0, floor, spec.wallHeight, 0.2);
    addBox(append, 'paint', x, eaveY - 0.28, 0, 0.28, 0.34, spec.depth);
  }
  for (const z of [front + 0.22, back - 0.22]) {
    for (const x of [-spec.width / 6, spec.width / 6]) addOpenLattice(append, x, z, spec.width / 3, 2.1, floor + 0.38, z > 0 ? 1 : -1);
  }
  addBox(append, 'stone', 0, floor + 0.14, front + 0.74, spec.width + 1.4, 0.16, 1.35);
  addRoof(append, spec);
  append('side-palace-plaque', new THREE.PlaneGeometry(1.55, 0.72).translate(0, floor + spec.wallHeight * 0.72, front + 0.36));
  detail(() => {
    for (const z of [front + 0.18, back - 0.18]) {
      for (let i = -10; i <= 10; i++) addBox(append, 'gold', i * spec.width / 22, eaveY - 0.56, z, 0.13, 0.08, 0.08);
    }
  });
}

function addBambooRail(append, x, z, width, floor) {
  addBox(append, 'stone', x, floor + 0.55, z, width, 0.11, 0.12);
  for (let i = -3; i <= 3; i++) addBox(append, 'stone', x + i * width / 6, floor + 0.29, z, 0.16, 0.58, 0.16);
}

function addXishangTing(spec, append, detail) {
  const floor = spec.baseHeight;
  const front = spec.depth / 2;
  addBox(append, 'stone', 0, floor / 2, 0, spec.width + 1.1, floor, spec.depth + 1.1);
  for (const x of [-spec.width / 3, 0, spec.width / 3]) {
    for (const z of [-spec.depth / 3, spec.depth / 3]) addColumn(append, x, z, floor, spec.wallHeight, 0.2);
  }
  for (const z of [-spec.depth / 2, spec.depth / 2]) addBox(append, 'paint', 0, floor + spec.wallHeight - 0.28, z, spec.width, 0.32, 0.25);
  for (const x of [-spec.width / 2, spec.width / 2]) addBox(append, 'paint', x, floor + spec.wallHeight - 0.28, 0, 0.25, 0.32, spec.depth);
  // Convex east-facing抱厦: open front with a shallow projected roof and stone steps.
  addBox(append, 'stone', 0, floor + 0.1, front + 0.72, spec.width * 0.78, 0.2, 1.25);
  addBambooRail(append, -spec.width * 0.39, front + 1.18, spec.width * 0.22, floor);
  addBambooRail(append, spec.width * 0.39, front + 1.18, spec.width * 0.22, floor);
  addRoof(append, spec);
  // A compact central宝顶 approximates the documented four-corner finial.
  const cap = createPalaceRoofGeometry({ width: 2.5, depth: 2.5, rise: 0.78, type: 'pyramid', steps: 8 });
  append('roof', cap.translate(0, floor + spec.wallHeight + spec.roofRise + 0.04, 0));
  addBox(append, 'gold', 0, floor + spec.wallHeight + spec.roofRise + 0.9, 0, 0.25, 0.7, 0.25);
  detail(() => {
    for (const z of [-spec.depth / 2 - 0.08, spec.depth / 2 + 0.08]) {
      for (let i = -8; i <= 8; i++) addBox(append, 'gold', i * spec.width / 16, floor + spec.wallHeight - 0.58, z, 0.12, 0.07, 0.06);
    }
  });
}

function addFlowingCupChannel(append, spec) {
  // The documented channel is 27m overall, while this local model only shows
  // the visible抱厦 segment (roughly 7m) on top of the pavilion floor.
  const frontOffset = spec.depth / 2 + 0.5;
  const points = ningshouGardenGround.streamPoints.map(([x, y, z]) => new THREE.Vector3(x, spec.baseHeight + 0.08, z * 0.55 + frontOffset));
  append('fubi-water', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 36, 0.17, 6, false));
  for (const side of [-1, 1]) {
    const rimPoints = ningshouGardenGround.streamPoints.map(([x, y, z]) => new THREE.Vector3(x + side * 0.24, spec.baseHeight + 0.11, z * 0.55 + frontOffset + side * 0.12));
    append('stone', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPoints), 36, 0.1, 5, false));
  }
}

function addGardenGround(spec, append, detail) {
  addFlowingCupChannel(append, spec);
  // Only the documented open stone approach and the pavilion platform are
  // added; no closed garden perimeter or unsupported watercourse is inferred.
  addBox(append, 'stone', 0, 0.05, spec.depth * 0.9, spec.width * 1.4, 0.1, 2.2);
  detail(() => {
    for (let i = -5; i <= 5; i++) addBox(append, 'stone', i * 0.72, 0.09, spec.depth * 0.9 + 0.8, 0.52, 0.06, 0.28);
  });
}

export function addNingshouGarden(spec, append, detail = () => {}) {
  if (spec.id === 'guhua-xuan') addGuhuaXuan(spec, append, detail);
  else if (spec.id === 'xishang-ting') {
    addXishangTing(spec, append, detail);
    addGardenGround(spec, append, detail);
  }
}
