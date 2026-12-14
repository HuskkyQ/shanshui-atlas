import * as THREE from 'three';
import { planPoint, planRect } from './layout.js';
import { createCrownGeometry } from './tree-crown.js';
import { eastPlan } from './plan-east.js';
import { innerPlan } from './plan-inner.js';
import { outerPlan } from './plan-outer.js';
import { westPlan } from './plan-west.js';
import { replacedRoofRects, replacedWallRects } from './landmarks.js';

// Roofs are low-volume massing. Use one profile with a long ridge and four slopes.
function hipGeometry() {
  const eaves = [
    [-0.5, 0, -0.5],
    [0.5, 0, -0.5],
    [0.5, 0, 0.5],
    [-0.5, 0, 0.5],
  ];
  const left = [-0.3, 1, 0];
  const right = [0.3, 1, 0];
  const [a, b, c, d] = eaves;
  const positions = [
    a,
    left,
    right,
    a,
    right,
    b,
    b,
    right,
    c,
    c,
    right,
    left,
    c,
    left,
    d,
    d,
    left,
    a,
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function addPalacePrecincts(parent) {
  const plans = [outerPlan, westPlan, innerPlan, eastPlan];
  const entries = {
    court: [],
    wall: [],
    'wall-coping': [],
    body: [],
    hip: [],
    ridge: [],
    tree: [],
    rampart: [],
    'rampart-deck': [],
    'rampart-parapet': [],
    'rampart-joint': [],
  };
  const stone = '#aaa398';
  const red = '#9a4538';
  const gold = '#b98b42';
  const green = '#527466';

  const add = (list, x, y, z, w, h, d, color, angle = 0) =>
    entries[list].push({ x, y, z, w, h, d, color, angle });
  function roof(x, z, w, d, y, rise, color) {
    const turned = d > w;
    const angle = turned ? Math.PI / 2 : 0;
    const long = turned ? d : w;
    const short = turned ? w : d;
    add('hip', x, y, z, long, rise, short, color, angle);
    add('ridge', x, y + rise, z, long * 0.61, 0.3, 0.35, color, angle);
  }
  function building(x, z, w, d, ground, kind) {
    const wide = Math.min(w, d);
    const tiered = kind === 'tower';
    const gate = tiered || kind === 'gate';
    const base = kind === 'gate-base';
    const height = gate || base ? 10 : THREE.MathUtils.clamp(wide * 0.29, 2.2, 7.5);
    const rise = THREE.MathUtils.clamp(wide * 0.27, 1.1, 9);
    const color = kind === 'green' ? green : gold;
    add('body', x, ground + height / 2, z, w * 0.91, height, d * 0.87, red);
    if (base) return;
    const turned = d > w;
    const length = turned ? d * 0.87 : w * 0.91;
    const halfDepth = (turned ? w * 0.91 : d * 0.87) / 2;
    const bays = 2 * Math.max(1, Math.round((length / 3.6 - 1) / 2)) + 1;
    const bay = length / bays;
    add('body', x, ground + 0.19, z, w * 0.94, 0.38, d * 0.92, '#aaa396');
    add('body', x, ground + height - 0.21, z, w * 0.93, 0.36, d * 0.91, '#385653');
    for (const side of [-1, 1]) {
      for (let index = 0; index < bays; index++) {
        const along = (index - (bays - 1) / 2) * bay;
        const sill = index === (bays - 1) / 2 ? 0.38 : height * 0.34;
        const head = height - 0.48;
        add('body', x + (turned ? side * halfDepth : along), ground + (sill + head) / 2,
          z + (turned ? along : side * halfDepth), turned ? 0.09 : bay * 0.72, head - sill,
          turned ? bay * 0.72 : 0.09, '#59352f');
      }
    }
    roof(x, z, w, d, ground + height, rise, color);
    if (tiered) {
      add('body', x, ground + height + rise * 0.77, z, w * 0.63, rise * 0.7, d * 0.59, red);
      roof(x, z, w * 0.74, d * 0.68, ground + height + rise * 1.07, rise * 0.76, color);
    }
  }
  const fromRect = ([left, top, right, bottom]) => {
    const { min, max } = planRect(left, top, right, bottom);
    return { x: (max.x + min.x) / 2, z: (max.z + min.z) / 2, w: max.x - min.x, d: max.z - min.z };
  };
  // The city rampart has a measured section independent of the drawn band.
  for (const [start, end, wallColor = red] of outerPlan.ramparts) {
    const a = planPoint(...start);
    const b = planPoint(...end);
    const x = (a.x + b.x) / 2;
    const z = (a.z + b.z) / 2;
    const w = Math.hypot(b.x - a.x, b.z - a.z);
    const angle = Math.atan2(a.z - b.z, b.x - a.x);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const part = (kind, along, y, across, width, height, depth, color) =>
      add(
        kind,
        x + along * cos + across * sin,
        y,
        z - along * sin + across * cos,
        width,
        height,
        depth,
        color,
        angle,
      );
    part('rampart', 0, 9.9 / 2, 0, w, 9.9, 8.62, wallColor);
    part('rampart-deck', 0, 9.906, 0, w, 0.024, 6.66, '#a4a397');
    part('rampart-parapet', 0, 10.37, -3.145, w, 0.94, 0.37, '#92968c');
    part('rampart-parapet', 0, 10.85, -3.145, w, 0.06, 0.46, '#858b7f');
    part('rampart-parapet', 0, 10.29, 3.145, w, 0.78, 0.37, '#92968c');
    const merlons = Math.ceil(w / 2.4);
    const pitch = w / merlons;
    for (let i = 0; i < merlons; i++)
      part(
        'rampart-parapet',
        -w / 2 + (i + 0.5) * pitch,
        10.96,
        3.145,
        pitch * 0.57,
        0.56,
        0.37,
        '#92968c',
      );
    const courses = Math.ceil(w / 1.6);
    for (let i = 1; i < courses; i++)
      part('rampart-joint', -w / 2 + (w * i) / courses, 9.921, 0, 0.035, 0.006, 5.91, '#898c81');
  }
  for (const plan of plans) {
    for (const rect of plan.courts) {
      const { x, z, w, d } = fromRect(rect);
      add('court', x, 0.017, z, w, 0.025, d, stone);
    }
    for (const rect of plan.walls) {
      if (replacedWallRects.has(rect.join(','))) continue;
      const { x, z, w, d } = fromRect(rect);
      const eastWest = w > d;
      const length = Math.max(w, d);
      const thickness = Math.min(Math.min(w, d), 1.35);
      add(
        'wall',
        x,
        1.75,
        z,
        eastWest ? length : thickness,
        3.5,
        eastWest ? thickness : length,
        red,
      );
      add(
        'wall-coping',
        x,
        3.5,
        z,
        length + 0.25,
        0.41,
        thickness + 0.49,
        gold,
        eastWest ? 0 : Math.PI / 2,
      );
    }
    for (const rect of plan.galleries ?? []) {
      const { x, z, w, d } = fromRect(rect);
      building(x, z, w, d, 0);
    }
    for (const rect of plan.roofs) {
      if (replacedRoofRects.has(rect.slice(0, 4).join(','))) continue;
      const { x, z, w, d } = fromRect(rect);
      building(x, z, w, d, 0, rect[4]);
    }
    for (const [px, py] of plan.trees) {
      const { x, z } = planPoint(px, py);
      const seed = Math.abs(Math.sin(px * 13.13 + py * 3.7));
      const height = 5.1 + 3.8 * seed;
      const angle = (px + py) * 0.08;
      const cypress = seed > 0.63;
      const spread = cypress ? 1.6 : 2.45;
      add('body', x, height * 0.28, z, 0.42, height * 0.56, 0.42, '#634f3b', angle);
      for (let index = 0; index < 4; index++) {
        const heading = angle + index * 2.4;
        const reach = index === 3 ? 0 : spread * 0.46;
        add('tree', x + Math.cos(heading) * reach, height * (0.48 + index * 0.09), z + Math.sin(heading) * reach,
          spread * (0.9 - index * 0.09), height * (cypress ? 0.28 : 0.24), spread * 0.71,
          (cypress ? ['#384f40', '#47614b', '#425942', '#506947'] : ['#526843', '#617747', '#576e44', '#718856'])[index], heading);
      }
    }
  }

  const boxes = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardMaterial({ roughness: 0.94 });
  const courtMaterial = new THREE.MeshStandardMaterial({
    roughness: 1,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const rampart = new THREE.BoxGeometry();
  const section = rampart.attributes.position;
  for (let i = 0; i < section.count; i++)
    if (section.getY(i) > 0) section.setZ(i, section.getZ(i) * (6.66 / 8.62));
  rampart.computeVertexNormals();
  const coping = hipGeometry();
  const copingPoints = coping.attributes.position;
  for (let i = 0; i < copingPoints.count; i++)
    if (copingPoints.getY(i) > 0) copingPoints.setX(i, Math.sign(copingPoints.getX(i)) * 0.495);
  coping.computeVertexNormals();
  const geometry = {
    hip: hipGeometry(),
    'wall-coping': coping,
    tree: createCrownGeometry(),
    rampart,
  };
  const matrix = new THREE.Object3D();
  const tint = new THREE.Color();
  const group = new THREE.Group();
  group.name = 'palace-precincts';
  parent.add(group);
  for (const [kind, items] of Object.entries(entries)) {
    const mesh = new THREE.InstancedMesh(
      geometry[kind] ?? boxes,
      kind === 'court' ? courtMaterial : material,
      items.length,
    );
    mesh.name = `palace-plan-${kind}`;
    mesh.receiveShadow = true;
    mesh.castShadow = kind !== 'court' && kind !== 'rampart-joint';
    items.forEach(({ x, y, z, w, h, d, color, angle }, index) => {
      matrix.position.set(x, y, z);
      matrix.scale.set(w, h, d);
      matrix.rotation.y = angle;
      matrix.updateMatrix();
      mesh.setMatrixAt(index, matrix.matrix);
      mesh.setColorAt(index, tint.set(color));
    });
    group.add(mesh);
  }
  return () => {
    group.children.forEach((mesh) => mesh.dispose());
    boxes.dispose();
    Object.values(geometry).forEach((shape) => shape.dispose());
    material.dispose();
    courtMaterial.dispose();
    group.removeFromParent();
  };
}
