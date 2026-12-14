import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 馆刊总平标出珍妃井北侧门址，门屋按可见院墙与开间作体量近似。
export function addNingshouZhenshun(spec, append, detail) {
  const { width, depth, baseHeight: floor, opening } = spec;
  const block = new THREE.BoxGeometry();

  function box(kind, x, y, z, w, h, d) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  }

  const side = (width - opening) / 2;
  box('shunzhen-stone', 0, floor + 0.13, 0, width + 0.32, 0.26, depth + 0.28);
  box('shunzhen-plaster', -(opening / 2 + side / 2), floor + 1.25, 0, side, 2.5, depth);
  box('shunzhen-plaster', opening / 2 + side / 2, floor + 1.25, 0, side, 2.5, depth);
  box('shunzhen-plaster', 0, floor + 2.24, 0, opening, 0.62, depth);

  // Passage and two green-latticed side bays visible in the north-end station.
  box('shunzhen-door', 0, floor + 1.16, depth / 2 + 0.05, opening, 2.08, 0.10);
  for (const sideSign of [-1, 1]) {
    const x = sideSign * (opening / 2 + side * 0.47);
    box('kunning-north-frame', x, floor + 1.35, depth / 2 + 0.065, side * 0.7, 1.22, 0.08);
    for (let i = -2; i <= 2; i++) box('kunning-north-lattice', x + i * side * 0.11, floor + 1.35, depth / 2 + 0.11, 0.035, 1.08, 0.035);
    for (let i = 0; i < 4; i++) box('kunning-north-lattice', x, floor + 0.92 + i * 0.27, depth / 2 + 0.11, side * 0.58, 0.035, 0.035);
  }
  box('shunzhen-glaze-green', 0, floor + 2.38, depth / 2 + 0.1, width + 0.12, 0.14, 0.16);
  box('shunzhen-glaze-gold', 0, floor + 2.26, depth / 2 + 0.13, width, 0.06, 0.1);

  const roof = createPalaceRoofGeometry({ width: width + 0.66, depth: depth + 0.72, rise: 0.66, type: 'gableHip', steps: 8 });
  append('rear-step', roof.translate(0, floor + 2.56, 0));
  box('rear-brick', 0, floor + 2.61, depth / 2 + 0.54, width + 0.82, 0.12, 0.14);
  box('rear-brick', 0, floor + 2.61, -depth / 2 - 0.54, width + 0.82, 0.12, 0.14);

  detail(() => {
    for (const sideSign of [-1, 1]) {
      const x = sideSign * (width / 2 - 0.28);
      box('shunzhen-glaze-gold', x, floor + 2.1, depth / 2 + 0.13, 0.14, 0.5, 0.1);
      box('shunzhen-glaze-gold', x, floor + 1.63, depth / 2 + 0.13, 0.18, 0.1, 0.1);
    }
  });
  block.dispose();
}
