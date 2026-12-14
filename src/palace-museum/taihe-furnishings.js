import * as THREE from 'three';
import { terraceTierOutline } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

const bronze = 'taihe-bronze';
const patina = 'taihe-patina';
const dark = 'taihe-bronze-dark';

export function addTaiheFurnishings(spec, append, detail) {
  const box = (kind, east, up, south, width, height, depth) =>
    append(kind, new THREE.BoxGeometry(width, height, depth).translate(east, up, south));
  const oval = (kind, east, up, south, width, height, depth) =>
    append(kind, new THREE.SphereGeometry(1, 10, 7).scale(width, height, depth).translate(east, up, south));
  function lathe(kind, east, up, south, section) {
    const profile = section.map(([radius, level]) => new THREE.Vector2(radius, level));
    append(kind, new THREE.LatheGeometry(profile, 18).translate(east, up, south));
  }
  function curve(kind, radius, points) {
    const line = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
    append(kind, new THREE.TubeGeometry(line, points.length * 3, radius, 6));
  }
  function pedestal(east, south, width, height) {
    for (const [base, top, ratio] of [[0, 0.15, 1], [0.15, 0.28, 0.93], [0.28, 0.72, 0.82],
      [0.72, 0.81, 0.94], [0.81, 1, 1]]) {
      box('stone', east, (base + top) * height / 2, south, width * ratio, (top - base) * height, width * ratio);
    }
  }
  function ding(east, up, south) {
    box('stone', east, up + 0.075, south, 1.58, 0.15, 1.58);
    lathe(bronze, east, up, south, [
      [0, 0.6], [0.37, 0.63], [0.64, 0.82], [0.67, 1.05], [0.55, 1.38],
      [0.63, 1.46], [0.63, 1.53], [0.55, 1.57], [0.52, 1.88], [0.28, 2.01], [0, 2.03],
    ]);
    oval(patina, east, up + 2.13, south, 0.15, 0.18, 0.15);
    for (let index = 0; index < 3; index++) {
      const angle = index * 2 * Math.PI / 3;
      const leg = new THREE.CylinderGeometry(0.125, 0.071, 0.69, 7)
        .rotateX(-0.24).translate(0, 0.47, 0.49).rotateY(angle);
      append(bronze, leg.translate(east, up, south));
    }
    for (const side of [-1, 1])
      curve(patina, 0.054, [[east + side * 0.55, up + 1.29, south], [east + side * 0.81, up + 1.55, south],
        [east + side * 0.77, up + 1.9, south], [east + side * 0.52, up + 1.81, south]]);
    detail(() => {
      for (const [radius, lift] of [[0.65, 0.89], [0.61, 1.45], [0.55, 1.84]])
        append(patina, new THREE.TorusGeometry(radius, 0.034, 5, 20).rotateX(Math.PI / 2).translate(east, up + lift, south));
      for (let index = 0; index < 14; index++) {
        const angle = index * Math.PI / 7;
        oval(dark, east + 0.532 * Math.sin(angle), up + 1.7, south + 0.532 * Math.cos(angle), 0.055, 0.08, 0.055);
      }
    });
  }
  function lion(side, south) {
    const east = side * 18.8;
    pedestal(east, south, 2.7, 1.04);
    box(dark, east, 1.19, south, 2.25, 0.3, 2.15);
    box(patina, east, 1.355, south, 2.35, 0.07, 2.22);
    const part = (kind, across, up, forward, width, height, depth) =>
      oval(kind, east + side * across, up + 1.36, south + forward, width, height, depth);
    part(bronze, 0, 0.75, -0.34, 0.72, 0.78, 0.87);
    part(bronze, 0, 1.24, 0.19, 0.64, 0.85, 0.61);
    part(dark, 0, 2.03, 0.19, 0.78, 0.77, 0.57);
    part(patina, 0, 2.05, 0.52, 0.61, 0.57, 0.5);
    part(bronze, 0, 1.71, 0.78, 0.37, 0.16, 0.31);
    for (const sign of [-1, 1]) {
      part(bronze, sign * 0.6, 0.46, -0.42, 0.35, 0.47, 0.5);
      part(bronze, sign * 0.46, sign < 0 ? 0.96 : 0.69, 0.59, 0.2, 0.64, 0.21);
      part(patina, sign * 0.46, sign < 0 ? 0.64 : 0.14, 0.81, 0.26, 0.16, 0.32);
      part(bronze, sign * 0.5, 2.51, 0.46, 0.2, 0.22, 0.13);
      part(bronze, sign * 0.25, 2.16, 0.96, 0.16, 0.12, 0.067);
      part(dark, sign * 0.22, 2.16, 1.02, 0.079, 0.067, 0.05);
      part(patina, sign * 0.38, 1.99, 0.85, 0.2, 0.17, 0.12);
      part(bronze, sign * 0.13, 1.97, 1, 0.19, 0.13, 0.12);
    }
    part(dark, 0, 1.83, 1.01, 0.29, 0.082, 0.083);
    part(bronze, 0, 1.99, 1.1, 0.125, 0.082, 0.062);
    if (side > 0) part(patina, -0.46, 0.29, 0.9, 0.31, 0.31, 0.31);
    else {
      part(bronze, -0.51, 0.23, 0.88, 0.36, 0.22, 0.22);
      part(patina, -0.78, 0.36, 1.05, 0.25, 0.23, 0.22);
      for (const sign of [-1, 1]) {
        part(dark, -0.78 + sign * 0.09, 0.39, 1.25, 0.035, 0.03, 0.03);
        part(bronze, -0.78 + sign * 0.17, 0.51, 1.1, 0.08, 0.085, 0.064);
      }
    }
    detail(() => {
      for (const sign of [-1, 1]) {
        const brow = sign * side;
        curve(bronze, 0.062, [[east + brow * 0.07, 3.58, south + 1.006],
          [east + brow * 0.25, 3.67, south + 0.976], [east + brow * 0.46, 3.63, south + 0.87],
          [east + brow * 0.54, 3.71, south + 0.76]]);
        append(patina, new THREE.ConeGeometry(0.045, 0.13, 7).rotateZ(Math.PI)
          .translate(east + sign * 0.21, 3.2, south + 1.092));
        for (const toe of [-1, 0, 1])
          part(bronze, sign * 0.46 + toe * 0.122, sign < 0 ? 0.62 : 0.12, 1.025, 0.076, 0.098, 0.1);
      }
      for (let index = 0; index < 23; index++) {
        const angle = index * Math.PI * 2 / 23;
        const across = 0.71 * Math.cos(angle);
        const up = 2.05 + 0.69 * Math.sin(angle);
        part(bronze, across, up, 0.48, 0.145, 0.15, 0.17);
        append(patina, new THREE.TorusGeometry(0.085, 0.029, 5, 12, 5.4)
          .rotateZ(angle).translate(east + side * across, up + 1.36, south + 0.62));
      }
      for (let index = -4; index <= 4; index++)
        box('platform-trim', east + index * 0.21, 0.57, south + 1.113, 0.12, 0.29, 0.07);
      for (let index = -5; index <= 5; index++)
        oval(patina, east + index * 0.19, 1.19, south + 1.08, 0.055, 0.055, 0.033);
      for (let index = -3; index <= 3; index++)
        part(patina, index * 0.15, 1.24 + 0.025 * index ** 2, 0.78 - 0.017 * index ** 2, 0.09, 0.1, 0.08);
    });
  }
  if (spec.id === 'taihe-gate') {
    const front = spec.depth * 0.58;
    for (const side of [-1, 1]) {
      lion(side, front + 6.7);
      for (const across of [19.5, 29.5]) ding(side * across, spec.baseHeight, front - 1.55);
    }
    return;
  }

  const edge = terraceTierOutline(2)[0].z - spec.center.z;
  for (const side of [-1, 1]) {
    for (const across of [7, 11, 15, 29.5, 34, 38.5]) ding(across * side, 0, edge - 1.8);
    for (const back of [6, 12, 18]) ding(47.4 * side, 0, edge - back);
    const crane = side * 47.2;
    const turtle = side * 43.1;
    const row = edge - 2.05;
    pedestal(crane, row, 1.75, 0.59);
    pedestal(turtle, row, 2.04, 0.65);
    for (const sign of [-1, 1]) {
      const leg = crane + sign * 0.13;
      curve(bronze, 0.042, [[leg, 0.55, row], [leg, 1.1, row - 0.1], [leg, 1.63, row]]);
      oval(patina, leg, 1.08, row - 0.1, 0.067, 0.075, 0.067);
      for (const end of [-1, 1])
        oval(bronze, turtle + sign * 0.46, 0.79, row + end * 0.43, 0.12, 0.18, 0.18);
    }
    oval(bronze, crane, 1.73, row - 0.08, 0.29, 0.33, 0.61);
    curve(patina, 0.078, [[crane, 1.73, row + 0.33], [crane, 2.05, row + 0.32],
      [crane, 2.47, row + 0.19], [crane, 2.85, row + 0.27]]);
    oval(bronze, crane, 2.86, row + 0.3, 0.119, 0.125, 0.17);
    append(patina, new THREE.ConeGeometry(0.073, 0.45, 8).rotateX(1.28).translate(crane, 2.93, row + 0.6));
    oval(bronze, turtle, 1.04, row, 0.61, 0.36, 0.77);
    curve(patina, 0.11, [[turtle, 1, row + 0.42], [turtle, 1.13, row + 0.76], [turtle, 1.42, row + 0.81]]);
    oval(bronze, turtle, 1.45, row + 0.84, 0.155, 0.17, 0.24);
    detail(() => {
      for (const sign of [-1, 1]) {
        append(patina, new THREE.SphereGeometry(1, 10, 6).scale(0.092, 0.25, 0.54).rotateX(-0.4)
          .translate(crane + sign * 0.23, 1.7, row - 0.15));
        oval(dark, turtle + sign * 0.135, 1.49, row + 0.91, 0.04, 0.04, 0.04);
        curve(bronze, 0.035, [[turtle + sign * 0.08, 1.55, row + 0.79],
          [turtle + sign * 0.11, 1.65, row + 0.71], [turtle + sign * 0.13, 1.68, row + 0.63]]);
      }
      for (let index = -2; index <= 2; index++)
        append(bronze, new THREE.ConeGeometry(0.079, 0.67, 6).rotateX(-2.91)
          .translate(crane + index * 0.066, 1.35, row - 0.53));
    });
  }
  const station = edge - 10;
  pedestal(39, station, 2.36, 0.42);
  for (const across of [-0.47, 0.47]) for (const forward of [-0.47, 0.47])
    append('platform-body', new THREE.CylinderGeometry(0.18, 0.2, 1.48, 10)
      .translate(39 + across, 1.16, station + forward));
  box('stone', 39, 2, station, 1.92, 0.24, 1.92);
  box('platform-body', 39, 2.4, station, 0.85, 0.56, 0.85);
  append('stone', new THREE.CylinderGeometry(0.77, 0.77, 0.17, 32).rotateX(-0.87).translate(39, 2.96, station));
  append(bronze, new THREE.CylinderGeometry(0.02, 0.028, 2.06, 8).rotateX(-0.87).translate(39, 2.96, station));
  pedestal(-39, station, 2.36, 1.12);
  box('stone', -39, 1.43, station, 0.98, 0.62, 0.98);
  box('platform-trim', -39, 1.83, station, 2.08, 0.18, 2.08);
  for (const across of [-0.8, 0.8]) for (const forward of [-0.8, 0.8])
    box('stone', -39 + across, 2.39, station + forward, 0.26, 1.05, 0.26);
  lathe(bronze, -39, 1.92, station, [[0, 0], [0.45, 0], [0.45, 0.81], [0.39, 0.81], [0.39, 0.1], [0, 0.1]]);
  for (const sign of [-1, 1])
    lathe(patina, -39 + sign * 0.5, 2.09, station, [[0, 0], [0.12, 0], [0.12, 0.51], [0, 0.51]]);
  box('platform-body', -39, 2.91, station, 2.23, 0.2, 2.23);
  append('stone', createPalaceRoofGeometry({ width: 2.48, depth: 2.48, rise: 0.71, type: 'pyramid' })
    .translate(-39, 3, station));
  oval('stone', -39, 3.8, station, 0.12, 0.17, 0.12);
}
