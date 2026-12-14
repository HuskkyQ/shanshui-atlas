import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { xihuaGround, xihuaPlatformDepth } from './xihua-gate-layout.js';

export const xihuaApproach = { outer: 52, inner: 49, apronWidth: 57 };

export function addXihuaApproach(append, detail) {
  const half = xihuaPlatformDepth / 2;
  const { outer, inner, apronWidth } = xihuaApproach;
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  // Both aprons meet the floor of the through passage at the same datum.
  box('xihua-paving', 0, -0.9, (half + outer) / 2, apronWidth, 1.8 + xihuaGround * 2, outer - half + 0.08);
  box('xihua-paving', 0, xihuaGround / 2, -(half + inner) / 2, apronWidth, xihuaGround, inner - half + 0.08);
  detail(() => {
    for (const side of [-1, 1]) {
      for (const x of [-3.05, 3.05])
        box('xihua-paving-edge', x, xihuaGround + 0.006, side * 29.4, 0.12, 0.012, 31.7);
    }
  });

  const steleX = 17.6;
  const steleZ = 28.4;
  box('xihua-stele', steleX, xihuaGround + 0.13, steleZ, 1.48, 0.26, 0.85);
  box('xihua-stele', steleX, xihuaGround + 1.17, steleZ, 0.94, 1.82, 0.24);
  append('xihua-stele', createPalaceRoofGeometry({ width: 1.05, depth: 0.34, rise: 0.25, type: 'hip' })
    .translate(steleX, xihuaGround + 2.04, steleZ));

  // The adjacent screen buildings frame the gate on both sides. Show only
  // the nearby envelope and visible facade rhythm around the gate.
  for (const [x, width, height] of [[-40, 27.8, 15.6], [38, 24.3, 15.2]]) {
    const z = -11.9;
    box('wall', x, 4.0, z, width, 8.0, 7.8);
    box('xihua-screen-masonry', x, (8 + height) / 2, z, width - 0.72, height - 8, 7.35);
    for (const y of [8.07, 11.55, height - 0.09])
      box('xihua-stele', x, y, z, width + 0.14, 0.19, 8.05);
    for (let bay = 0; bay < 6; bay += 1) {
      const u = x + width * ((bay + 0.5) / 6 - 0.5);
      for (const y of [9.87, 13.45]) for (const side of [-1, 1]) {
        box('xihua-screen-frame', u, y, z + side * 3.73, width / 8.5, 1.84, 0.18);
        box('screen', u, y, z + side * 3.84, width / 11, 1.42, 0.08);
        box('xihua-screen-frame', u, y, z + side * 3.9, 0.09, 1.42, 0.10);
      }
    }
    append('xihua-screen-roof', createPalaceRoofGeometry({ width: width + 1.15, depth: 8.6, rise: 1.68, type: 'gableHip' })
      .translate(x, height, z));
  }

  // The five-bay north guard room has a grey tiled roof and painted framing.
  const guardX = -18.6;
  const guardZ = -24.7;
  const turn = Math.PI / 2;
  const guard = (kind, geometry) => append(kind, geometry.rotateY(turn).translate(guardX, 0, guardZ));
  const guardBox = (kind, x, y, z, w, h, d) =>
    guard(kind, new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  guardBox('xihua-stele', 0, 0.20, 0, 19.15, 0.40, 6.48);
  guardBox('wall', 0, 1.83, -0.57, 18.1, 3.05, 4.75);
  const posts = [-8.9, -5.34, -1.78, 1.78, 5.34, 8.9];
  for (const x of posts) {
    guardBox('wood', x, 2, 2.54, 0.31, 3.22, 0.31);
    guardBox('xihua-stele', x, 0.52, 2.54, 0.46, 0.22, 0.46);
  }
  for (const x of [-7.12, -3.56, 0, 3.56, 7.12]) {
    guardBox('qianqing-palace-door', x, 1.74, 1.88, 3.24, 2.70, 0.20);
    if (x === 0) continue;
    guardBox('side-palace-infill', x, 2.18, 2.01, 2.91, 1.47, 0.085);
    for (const offset of [-0.94, -0.47, 0, 0.47, 0.94])
      guardBox('wood', x + offset, 2.18, 2.075, 0.05, 1.49, 0.06);
  }
  addQianqingPaintedBeam(guard, detail, { posts, y: 3.43, z: 2.65, height: 0.45, turn: 0 });
  guard('xihua-guard-roof', createPalaceRoofGeometry({ width: 20.4, depth: 7.25, rise: 1.78, type: 'gable' })
    .translate(0, 3.76, 0));
}
