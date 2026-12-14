import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addBaoheStoneRelief } from './baohe-stone-relief.js';

const sculptureWidth = 3.07;
const sculptureLength = 16.57;
const upperStoneLength = 3.25;
const innerEdge = sculptureWidth / 2 + 1.45;
const outerCenter = 11.8;
const outerHalfWidth = 2.2;
const railPadding = 0.2;

export const baoheNorthRailOpenings = [
  [-outerCenter - outerHalfWidth - railPadding, -outerCenter + outerHalfWidth + railPadding],
  [-innerEdge - railPadding, innerEdge + railPadding],
  [outerCenter - outerHalfWidth - railPadding, outerCenter + outerHalfWidth + railPadding],
];

export function addBaoheNorthTerrace(
  parent,
  northZ,
  height,
  materials,
  { deferRelief = false } = {},
) {
  const group = new THREE.Group();
  group.name = 'palace-baohe-north-terrace';
  parent.add(group);

  const stoneLengths = [sculptureLength, upperStoneLength, upperStoneLength];
  const routeLength = stoneLengths.reduce((total, length) => total + length, 0);
  const run = Math.sqrt(routeLength ** 2 - height ** 2);
  const slope = Math.atan2(height, run);
  const count = 42;
  const tread = run / count;
  const rise = height / count;
  const unit = new THREE.BoxGeometry();
  const collar = new THREE.CylinderGeometry(1, 1, 1, 10);
  const cap = new THREE.SphereGeometry(1, 10, 6);
  const batches = new Map();

  function append(kind, geometry) {
    if (!batches.has(kind)) batches.set(kind, []);
    batches.get(kind).push(geometry);
  }

  function block(kind, x, y, z, width, thickness, length, tilt = 0) {
    append(kind, unit.clone().scale(width, thickness, length).rotateX(tilt).translate(x, y, z));
  }

  function pointAt(x, along, offset = 0) {
    return new THREE.Vector3(x, height * along, northZ - run + run * along).add(
      new THREE.Vector3(0, offset * Math.cos(slope), -offset * Math.sin(slope)),
    );
  }

  function addCentralBalustrade(x) {
    const center = pointAt(x, 0.5);
    const start = 0.012;
    const end = 0.988;
    const panels = 14;
    const panelLength = ((end - start) * routeLength) / panels;
    block('rails', x, center.y + 0.1, center.z, 0.32, 0.2, routeLength, -slope);

    for (let i = 0; i <= panels; i++) {
      const p = pointAt(x, THREE.MathUtils.lerp(start, end, i / panels));
      block('rails', x, p.y + 0.38, p.z, 0.25, 0.79, 0.28);
      block('rails', x, p.y + 0.06, p.z, 0.35, 0.18, 0.37);
      append(
        'rails',
        collar
          .clone()
          .scale(0.145, 0.38, 0.15)
          .translate(x, p.y + 0.93, p.z),
      );
      append(
        'rails',
        cap
          .clone()
          .scale(0.146, 0.08, 0.15)
          .translate(x, p.y + 1.12, p.z),
      );
      for (const y of [0.79, 0.88, 0.98, 1.07]) {
        append(
          'rails',
          collar
            .clone()
            .scale(0.149, 0.022, 0.153)
            .translate(x, p.y + y, p.z),
        );
      }
    }

    for (let i = 0; i < panels; i++) {
      const along = THREE.MathUtils.lerp(start, end, (i + 0.5) / panels);
      const p = pointAt(x, along);
      const span = panelLength - 0.19;
      block('rails', x, p.y + 0.29, p.z, 0.19, 0.37, span, -slope);
      block('rails', x, p.y + 0.49, p.z, 0.22, 0.07, span, -slope);
      block('rails', x, p.y + 0.75, p.z, 0.23, 0.13, span, -slope);
      for (const offset of [-0.26, 0, 0.26]) {
        const spindle = pointAt(x, along + (offset * span) / routeLength);
        append(
          'rails',
          cap
            .clone()
            .scale(0.071, 0.129, 0.096)
            .translate(x, spindle.y + 0.612, spindle.z),
        );
      }
    }
  }

  for (const sign of [-1, 1]) {
    for (const [left, right, kind] of [
      [sculptureWidth / 2, innerEdge, 'inner-steps'],
      [outerCenter - outerHalfWidth, outerCenter + outerHalfWidth, 'outer-steps'],
    ]) {
      for (let step = 0; step < count; step++) {
        const y = (step + 1) * rise;
        const z = northZ - run + (step + 0.5) * tread;
        const x = sign * ((left + right) / 2);
        block(kind, x, y / 2, z, right - left, y, tread);
        if (kind === 'inner-steps') {
          block('step-noses', x, y - 0.012, z - tread / 2 + 0.025, right - left, 0.045, 0.058);
        } else {
          block('joints', x, y + 0.006, z - tread / 2 + 0.045, right - left - 0.12, 0.018, 0.05);
        }
      }
    }

    addCentralBalustrade(sign * innerEdge);
    for (const x of [outerCenter - outerHalfWidth, outerCenter + outerHalfWidth]) {
      const center = pointAt(sign * x, 0.5);
      block('rails', center.x, center.y + 0.11, center.z, 0.28, 0.22, routeLength, -slope);
      block('rails', center.x, center.y + 0.86, center.z, 0.14, 0.15, routeLength, -slope);
      for (let post = 0; post <= 11; post++) {
        const position = pointAt(center.x, 0.012 + (0.976 * post) / 11);
        block('rails', position.x, position.y + 0.44, position.z, 0.26, 0.96, 0.24);
        block('rails', position.x, position.y + 0.94, position.z, 0.31, 0.12, 0.29);
      }
      for (let panel = 0; panel < 11; panel++) {
        const position = pointAt(center.x, (panel + 0.5) / 11);
        block(
          'rails',
          position.x,
          position.y + 0.43,
          position.z,
          0.11,
          0.27,
          routeLength / 11 - 0.3,
          -slope,
        );
      }
    }
  }

  const support = new THREE.Shape();
  support.moveTo(0, 0);
  support.lineTo(run, 0);
  support.lineTo(run, height);
  support.closePath();
  append(
    'sculpture-support',
    new THREE.ExtrudeGeometry(support, { depth: sculptureWidth, bevelEnabled: false })
      .rotateY(-Math.PI / 2)
      .translate(sculptureWidth / 2, -0.21, northZ - run),
  );
  let stoneStart = 0;
  for (const length of stoneLengths) {
    const center = pointAt(0, (stoneStart + length / 2) / routeLength, -0.095);
    block('sculpture', center.x, center.y, center.z, sculptureWidth, 0.19, length, -slope);
    if (stoneStart > 0) {
      const seam = pointAt(0, stoneStart / routeLength, 0.004);
      block('joints', seam.x, seam.y, seam.z, sculptureWidth - 0.22, 0.014, 0.045, -slope);
    }
    stoneStart += length;
  }
  for (const sign of [-1, 1]) {
    const border = pointAt(sign * (sculptureWidth / 2 - 0.12), 0.5, 0.016);
    block('sculpture', border.x, border.y - 0.02, border.z, 0.18, 0.046, routeLength, -slope);
  }

  function flush() {
    for (const [kind, geometries] of batches) {
      const geometry = mergeGeometries(geometries);
      geometries.forEach((part) => part.dispose());
      const mesh = new THREE.Mesh(geometry, materials[kind]);
      mesh.name = `${group.name}-${kind}`;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    batches.clear();
  }
  function addRelief() {
    addBaoheStoneRelief(append, pointAt, { width: sculptureWidth, lengths: stoneLengths });
    flush();
  }
  flush();
  if (!deferRelief) addRelief();
  [unit, collar, cap].forEach((geometry) => geometry.dispose());
  return { foot: northZ - run, addRelief, group };
}
