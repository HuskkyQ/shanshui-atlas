import * as THREE from 'three';
import { addSidePalaceHall } from './side-palace-hall.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// Rear central precinct structures photographed from the official DPM
// panorama set in docs/palace-museum-references/pano/ningshou-rear-court.
// The caller supplies the station's placement and measured/plan-derived size;
// this module only emits local geometry and leaves walls, paving and routes to
// the scene owner.
export function addNingshouRear(spec, append, detail) {
  if (spec.id === 'yangxing-gate') {
    addYangxingGate(spec, append, detail);
    return;
  }
  addRearHall(spec, append, detail);
}

function addYangxingGate(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const width = spec.width ?? 15;
  const depth = spec.depth ?? 4.6;
  const floor = spec.baseHeight ?? 0.65;
  const wall = spec.wallHeight ?? 5.2;
  const bay = width / 5;
  const openingWidth = spec.entrance.opening;
  const openingHeight = spec.openingHeight ?? wall * 0.78;
  const front = depth / 2;
  const centers = [-bay, 0, bay];

  // Three documented red-leaf portal openings, with solid end bays and a
  // continuous painted lintel. The center remains an actual clear passage.
  let cursor = -width / 2;
  for (const c of centers) {
    const left = c - openingWidth / 2;
    if (left > cursor) box('wall', (cursor + left) / 2, floor + wall * 0.5, -0.75, left - cursor, wall, depth - 2.2);
    cursor = c + openingWidth / 2;
  }
  if (cursor < width / 2) box('wall', (cursor + width / 2) / 2, floor + wall * 0.5, -0.75, width / 2 - cursor, wall, depth - 2.2);
  box('wall', 0, floor + openingHeight + (wall - openingHeight) / 2, -0.75, width, wall - openingHeight, depth - 2.2);
  for (const c of centers) {
    for (const side of [-1, 1]) {
      const x = c + side * (openingWidth / 2 - 0.11);
      append('wood', post.clone().scale(0.22, openingHeight, 0.22).translate(x, floor + openingHeight / 2, front + 0.18));
      append('stone', post.clone().scale(0.31, 0.16, 0.31).translate(x, floor + 0.08, front + 0.18));
    }
    if (c !== 0) {
      box('kunning-gate-door-leaf', c, floor + openingHeight / 2, 0, openingWidth, openingHeight, 0.18);
      detail(() => {
        for (let row = 0; row < 7; row++) for (let col = -3; col <= 3; col++)
          append('kunning-gate-door-stud', new THREE.SphereGeometry(0.047, 7, 6)
            .translate(c + col * openingWidth / 8, floor + 0.32 + row * 0.40, 0.11));
      });
    }
  }
  box('side-palace-painted', 0, floor + wall * 0.86, front + 0.23, width - 0.5, 0.36, 0.26);
  box('bracket-dark', 0, floor + wall * 0.97, front + 0.17, width - 0.8, 0.24, 0.3);
  box('platform-body', 0, floor / 2, 0, width, floor, depth);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const step = (4 - i) * floor / 4;
      box('platform-steps', 0, step / 2, side * (front + (i + 0.5) * 0.60), width * 0.67, step, 0.61);
    }
  }
  detail(() => {
    for (let i = -13; i <= 13; i++) {
      const x = i * width / 28;
      box('bracket-dark', x, floor + wall * 0.96, front * 0.95, 0.34, 0.38, 0.69);
      box('blue', x, floor + wall * 0.86, front + 0.39, 0.69, 0.23, 0.065);
      box('gold', x, floor + wall * 0.86, front + 0.438, 0.24, 0.032, 0.062);
    }
  });

  const roof = createPalaceRoofGeometry({ width: width + 1.2, depth: depth + 0.9, rise: spec.roofRise ?? 1.8, type: 'gableHip', steps: 10 });
  append('roof', roof.translate(0, floor + wall, 0));
  for (const curve of roof.userData.profile.eaves ?? []) {
    const points = curve.map(([x, y, z]) => new THREE.Vector3(x, floor + wall + y + 0.04, z));
    append('tile', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.07, 5));
  }

  // One centered hanging plaque matches the photographed gate; no fabricated
  // side portals or lions are added because the station views do not confirm
  // them.
  box('gold', 0, floor + wall * 0.67, front + 0.28, 1.45, 1.9, 0.1);
  append('side-palace-plaque', new THREE.PlaneGeometry(1.22, 1.62).translate(0, floor + wall * 0.67, front + 0.34));
  block.dispose();
  post.dispose();
}

function addRearHall(spec, append, detail) {
  const id = spec.id ?? '';
  const width = spec.width ?? (id === 'leshou-hall' ? 36 : id === 'yihe-xuan' ? 22 : 30);
  const depth = spec.depth ?? (id === 'leshou-xuan' ? 13 : 16);
  const floor = spec.baseHeight ?? 0.65;
  const defaults = {
    ...spec,
    width,
    depth,
    baseHeight: floor,
    wallHeight: spec.wallHeight ?? (id === 'leshou-hall' ? 5.4 : 4.7),
    roofRise: spec.roofRise ?? (id === 'leshou-hall' ? 2.5 : 2.15),
    roofType: spec.roofType ?? 'gableHip',
    eaves: spec.eaves ?? 1,
    bays: spec.bays ?? (id === 'leshou-hall' ? 7 : id === 'yihe-xuan' ? 3 : 5),
    depthBays: spec.depthBays ?? 3,
    frontDeck: spec.frontDeck ?? 3.5,
    frontSteps: spec.frontSteps ?? [0],
    frontDeckWidth: spec.frontDeckWidth ?? width * 0.92,
    columnWidth: spec.columnWidth ?? width * 0.84,
    columnDepth: spec.columnDepth ?? depth * 0.72,
    rail: spec.rail ?? false,
  };
  addSidePalaceHall(defaults, append, detail);

  if (id === 'yangxing-hall' || id === 'yihe-xuan') {
    const block = new THREE.BoxGeometry();
    const { columnDepth, wallHeight } = spec;
    const spans = id === 'yangxing-hall' ? 4 : 5;
    const canopyWidth = id === 'yangxing-hall' ? width * 0.62 : width * 0.77;
    const eave = floor + wallHeight - 0.65;
    for (const side of id === 'yihe-xuan' ? [-1, 1] : [1]) {
      const start = side * (columnDepth * 0.45 + 2.3);
      const edge = start + side * 2.45;
      const canopy = createPalaceRoofGeometry({ width: canopyWidth, depth: 6.5, rise: 1.43,
        type: 'gable', roundedRidge: true, steps: 10 });
      append('roof', canopy.translate(0, eave, start));
      for (let i = 0; i <= spans; i++) {
        const x = canopyWidth * (i / spans - 0.5) * 0.92;
        append('wood', new THREE.CylinderGeometry(0.19, 0.22, eave - floor, 9)
          .translate(x, (eave + floor) / 2, edge));
        append('stone', block.clone().scale(0.48, 0.15, 0.48).translate(x, floor + 0.075, edge));
      }
      append('paint', block.clone().scale(canopyWidth * 0.95, 0.37, 0.37).translate(0, eave - 0.27, edge));
      append('gold', block.clone().scale(canopyWidth * 0.93, 0.05, 0.39).translate(0, eave - 0.49, edge));
    }
    block.dispose();
  }
}
