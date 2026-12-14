import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addNingshouSideGate(spec, append) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const { width, depth, baseHeight: floor, wallHeight: wall } = spec;
  const opening = Math.min(spec.opening, width * 0.25);
  const openingHeight = wall * 0.78;
  const front = depth / 2;
  const gap = 0.6;
  const unit = (width - gap * 2) / 3;
  const centers = [-unit - gap, 0, unit + gap];
  const heights = [wall, wall + 0.35, wall];
  // Official description: three freestanding glazed gates following the
  // wall line, with the center gate slightly higher.
  centers.forEach((center, index) => {
    const unitWidth = unit;
    const unitOpening = Math.min(opening, unitWidth * 0.74);
    const unitWall = heights[index];
    const left = center - unitWidth / 2;
    const right = center + unitWidth / 2;
    const openingLeft = center - unitOpening / 2;
    const openingRight = center + unitOpening / 2;
    box('wall', (left + openingLeft) / 2, floor + unitWall * 0.5, 0, openingLeft - left, unitWall, depth);
    box('wall', (openingRight + right) / 2, floor + unitWall * 0.5, 0, right - openingRight, unitWall, depth);
    box('wall', center, floor + openingHeight + (unitWall - openingHeight) / 2, 0, unitOpening, unitWall - openingHeight, depth);
    box('stone', center, floor + 0.13, 0, unitWidth + 0.3, 0.26, depth + 0.34);
    const closed = index === 1;
    if (closed) box('shunzhen-door', center, floor + openingHeight * 0.47, front + 0.08, unitOpening * 0.86, openingHeight * 0.82, 0.1);
    for (let row = 0; row < 5 && closed; row++) for (let col = 0; col < 7; col++)
      append('shunzhen-glaze-gold', new THREE.SphereGeometry(0.055, 6, 4).translate(center - unitOpening * 0.32 + col * unitOpening * 0.106, floor + 0.72 + row * openingHeight * 0.13, front + 0.16));
    for (const side of [-1, 1]) {
      const x = center + side * (unitOpening / 2 + 0.26);
      append('wood', post.clone().scale(0.23, openingHeight, 0.23).translate(x, floor + openingHeight / 2, front + 0.13));
      append('stone', post.clone().scale(0.33, 0.18, 0.33).translate(x, floor + 0.09, front + 0.13));
    }
    box('shunzhen-glaze-green', center, floor + openingHeight + 0.25, front + 0.12, unitOpening + 1.15, 0.5, 0.28);
    box('shunzhen-glaze-gold', center, floor + openingHeight + 0.58, front + 0.14, unitOpening + 0.95, 0.12, 0.18);
    for (const side of [-1, 1]) {
      const x = center + side * (unitOpening / 2 + 0.72);
      box('shunzhen-glaze-green', x, floor + openingHeight * 0.53, front + 0.15, 0.55, openingHeight * 0.66, 0.18);
      append('shunzhen-glaze-gold', new THREE.CircleGeometry(0.3, 14).translate(x, floor + openingHeight * 0.56, front + 0.26));
      append('shunzhen-glaze-gold', new THREE.TorusGeometry(0.33, 0.055, 6, 14).translate(x, floor + openingHeight * 0.56, front + 0.28));
    }
    const roof = createPalaceRoofGeometry({ width: unitWidth + 0.9, depth: depth + 0.85, rise: spec.roofRise + (index === 1 ? 0.12 : 0), type: 'hip', steps: 9 });
    append('roof', roof.translate(center, floor + unitWall, 0));
    for (const curve of roof.userData.profile?.eaves ?? []) {
      const points = curve.map(([x, y, z]) => new THREE.Vector3(center + x, floor + unitWall + y + 0.04, z));
      append('trim', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.07, 5));
    }
  });
  // Side wall returns join the north/south edges of the inner narrow court.
  const edge = width / 2;
  for (const [side, distance] of [[-1, spec.wallNorth], [1, spec.wallSouth]]) {
    const length = distance - edge;
    box('wall', side * (edge + length / 2), floor + wall * 0.5, 0, length, wall, 0.45);
    box('shunzhen-glaze-gold', side * (edge + length / 2), floor + wall - 0.2, 0.04, length, 0.18, 0.12);
  }
  append('gold', new THREE.BoxGeometry(1.5, 0.74, 0.08).translate(0, floor + wall * 0.77 + 0.25, front + 0.2));
  append('side-palace-plaque', new THREE.PlaneGeometry(1.28, 0.58).translate(0, floor + wall * 0.77 + 0.25, front + 0.26));
  for (const x of [-unit / 2 - gap / 2, unit / 2 + gap / 2]) box('wall', x, floor + wall * 0.5, 0, gap, wall, 0.45);
  block.dispose();
  post.dispose();
}
