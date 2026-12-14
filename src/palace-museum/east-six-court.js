import * as THREE from 'three';
import { eastSixByKey } from './east-six-plan.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addEastSixCourt(spec, append, detail) {
  const plan = eastSixByKey[spec.eastSix];
  const { center, court, gatePoint, screen } = plan;
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.08, 1, 9);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const z = screen.z - center.z;
  const end = gatePoint.z - center.z;
  const wingZ = end * 0.55;
  const wingLength = end * 0.64;
  const aisle = 14.8;
  box('side-palace-court', 0, 0.027, end / 2, 2 * aisle - 0.25, 0.054, end);
  for (const side of [-1, 1]) {
    const x = side > 0 ? court.max.x - center.x - 3.6 : court.min.x - center.x + 3.6;
    const bound = Math.abs(x) - 1.95;
    box('platform-body', x, 0.24, wingZ, 4.1, 0.48, wingLength);
    box('wall', x + side * 1.32, 1.91, wingZ, 1.03, 2.9, wingLength - 0.17);
    for (let i = 0; i <= 3; i++) {
      const along = wingZ + (i / 3 - 0.5) * (wingLength - 0.23);
      append('wood', post.clone().scale(0.17, 2.9, 0.17).translate(side * bound, 1.91, along));
    }
    for (let i = 0; i < 3; i++) {
      const along = wingZ + ((i + 0.5) / 3 - 0.5) * (wingLength - 0.23);
      const wall = side * (bound + 0.57);
      box('side-palace-wood', wall, 1.63, along, 0.18, 2.32, wingLength / 3 - 0.24);
      box('side-palace-infill', wall - side * 0.1, 2.05, along, 0.09, 1.16, wingLength / 3 - 0.55);
      detail(() => {
        for (let j = 1; j < 12; j++) box('side-palace-lattice', wall - side * 0.16, 2.05,
          along + (j / 12 - 0.5) * (wingLength / 3 - 0.5), 0.045, 1.14, 0.033);
      });
    }
    append('roof', createPalaceRoofGeometry({ width: wingLength + 0.9, depth: 4.8, type: 'gable', rise: 1.45, steps: 7 })
      .rotateY(Math.PI / 2).translate(x, 3.4, wingZ));
  }

  if (screen.type === 'stone') {
    const h = 2.65;
    box('platform-body', 0, 0.18, z, screen.width + 0.36, 0.36, screen.depth + 0.26);
    box('lingzhao-stone', 0, h / 2 + 0.13, z, screen.width, h - 0.27, screen.depth);
    box('platform-trim', 0, h - 0.31, z, screen.width + 0.22, 0.21, screen.depth + 0.22);
    append('platform-body', createPalaceRoofGeometry({ width: screen.width + 0.5, depth: screen.depth + 0.52, type: 'hip', rise: 0.44, steps: 6 })
      .translate(0, h, z));
    for (const face of [-1, 1]) {
      box('platform-relief', 0, 1.5, z + face * screen.depth / 2, screen.width * 0.77, 1.51, 0.065);
      for (const side of [-1, 1]) box('platform-trim', side * screen.width * 0.4, 1.42,
        z + face * (screen.depth / 2 + 0.09), 0.14, 1.9, 0.075);
    }
  } else {
    const open = screen.type === 'passage';
    const green = screen.type === 'green';
    const h = green ? 3.15 : 2.93;
    const w = screen.width;
    const floor = open ? 0.12 : 0.21;
    const opening = 2.33;
    box('platform-body', 0, floor / 2, z, w + 0.17, floor, screen.depth + 0.39);
    if (open) {
      for (const side of [-1, 1]) box('wood', side * (w + opening) / 4, floor + h * 0.45, z,
        (w - opening) / 2, h * 0.9, 0.24);
    } else {
      box(green ? 'paint' : 'wall', 0, floor + h * 0.43, z, w - 0.2, h * 0.85, 0.28);
      for (const x of [-0.35, -0.12, 0.12, 0.35]) {
        box(green ? 'side-palace-painted' : 'wood', x * w, floor + h * 0.42, z + 0.16, w * 0.22, h * 0.81, 0.12);
        if (green) append('gold', new THREE.CircleGeometry(0.18, 12).translate(x * w, floor + h * 0.52, z + 0.24));
      }
    }
    for (const side of [-1, 1]) {
      append('wood', post.clone().scale(0.17, h, 0.17).translate(side * (w / 2 - 0.09), floor + h / 2, z));
      box('platform-trim', side * (w / 2 - 0.09), floor + 0.13, z, 0.44, 0.26, 0.39);
    }
    box('paint', 0, floor + h - 0.17, z, w, 0.37, 0.48);
    append('roof', createPalaceRoofGeometry({ width: w + 0.96, depth: screen.depth + 1.43, type: 'gableHip', rise: 0.88, steps: 8 })
      .translate(0, floor + h, z));
  }
  detail(() => {
    for (let i = 1; i < 13; i++) box('shunzhen-paving-dark', 0, 0.056, (i / 13) * end, 2 * aisle - 0.28, 0.004, 0.022);
    for (let i = -10; i <= 10; i++) box('shunzhen-paving-dark', i * 1.32, 0.056, end / 2, 0.024, 0.004, end - 0.04);
  });
  post.dispose();
  block.dispose();
}
