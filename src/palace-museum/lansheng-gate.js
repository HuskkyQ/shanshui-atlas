import * as THREE from 'three';
import { ciningGardenPlan } from './cining-garden-layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addLanshengGate(spec, append) {
  const { gateOpening, ground } = ciningGardenPlan;
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  const half = gateOpening / 2;
  const height = spec.wallHeight;
  box('platform-paving', 0, ground / 2, 0, spec.width, ground, spec.depth + 0.35);
  for (const sign of [-1, 1]) {
    const x = sign * (half + 0.65);
    box('wall', x, height / 2, 0, 1.30, height, 1.48);
    box('rear-brick', x, 0.22, 0, 1.30, 0.44, 1.51);
    box('side-palace-wood', sign * (half + 0.10), 1.41, 0, 0.20, 2.68, 1.37);
    // Render the two display leaves against the inside reveals.
    box('qianqing-palace-door', sign * (half + 0.09), 1.31, -0.83, 0.10, 2.5, 1.20);
  }
  box('wall', 0, height - 0.19, 0, spec.width - 0.10, 0.61, 1.54);
  box('platform-trim', 0, 2.71, 0.66, gateOpening + 0.36, 0.18, 0.30);
  box('side-palace-wood', 0, 2.99, 0.84, 1.95, 0.38, 0.11);
  append('side-palace-plaque', new THREE.PlaneGeometry(1.78, 0.32).translate(0, 2.99, 0.904));
  append('roof', createPalaceRoofGeometry({ width: spec.width + 0.47, depth: spec.depth, rise: spec.roofRise, type: 'gable' }).translate(0, height + 0.15, 0));
}
