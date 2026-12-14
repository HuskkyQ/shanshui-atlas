import * as THREE from 'three';
import { planRect } from './layout.js';
import { qinanHallRect } from './plan-inner.js';
import { qinanPlatform } from './qinan-hall.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function qinanCourtLayout(x, gateZ, floor) {
  const { min, max } = planRect(...qinanHallRect);
  const centerZ = (min.z + max.z) / 2;
  return {
    x,
    centerZ,
    south: gateZ - 0.21,
    north: centerZ - 7.45,
    wallHalf: 20.9,
    wallThickness: 0.59,
    entryHalf: 1.78,
    floor,
    hallFront: centerZ + qinanPlatform.south + qinanPlatform.stairRun,
    trees: [
      [0, 20, 1.09, 9.2],
      [-4.5, 14.1, 0.55, 10.4],
      [4.2, 13.6, 0.52, 10.2],
      [-9.4, 13.7, 0.59, 9.7],
      [8.8, 12.4, 0.55, 9.4],
      [-16.5, 15.8, 0.54, 8.1],
      [16.8, 16.5, 0.5, 8.9],
      [-17.1, -2.4, 0.54, 8.2],
      [16, -4.7, 0.47, 8.5],
    ].map(([dx, dz, radius, height]) => ({ x: x + dx, z: centerZ + dz, radius, height })),
    burners: [-1, 1].map((side) => ({ x: x + side * 4.9, z: centerZ + 15.15, radius: 1.07 })),
    pavilions: [-1, 1].map((side) => ({ x: x + side * 17.6, z: centerZ + 19.3, radius: 2.9 })),
  };
}

export function addQinanCourt(parent, layout) {
  const { x, south, north, floor, wallHalf, wallThickness } = layout;
  const group = new THREE.Group();
  group.name = 'palace-qinan-court';
  parent.add(group);
  const colors = {
    brick: '#837a6b',
    wall: '#a4493c',
    roof: '#ab7e3e',
    trim: '#c09a53',
    paving: '#938b7d',
    'axis-stone': '#c1b6a2',
    wood: '#864338',
    trunk: '#80786c',
    leaves: '#41634d',
    bronze: '#42483e',
  };
  const materials = Object.fromEntries(
    Object.entries(colors).map(([kind, color]) => [
      kind,
      new THREE.MeshStandardMaterial({
        color,
        roughness: kind === 'bronze' ? 0.6 : 0.91,
        metalness: kind === 'bronze' ? 0.28 : 0,
        flatShading: kind === 'leaves',
      }),
    ]),
  );
  const mesh = (kind, geometry, name = kind) => {
    const object = new THREE.Mesh(geometry, materials[kind]);
    object.name = `palace-qinan-court-${name}`;
    object.receiveShadow = object.castShadow = true;
    group.add(object);
  };
  const box = (kind, px, y, z, w, h, d, name) =>
    mesh(kind, new THREE.BoxGeometry(w, h, d).translate(px, y, z), name);
  const groundZ = (south + north) / 2;
  const floorW = wallHalf * 2;
  const floorD = south - north;
  box('paving', x, floor / 2 - 0.02, groundZ, floorW, floor - 0.04, floorD, 'ground');

  const columns = Math.ceil(floorW / 0.76);
  const rows = Math.ceil(floorD / 1.03);
  const pitchX = floorW / columns;
  const pitchZ = floorD / rows;
  const stones = new THREE.InstancedMesh(
    new THREE.BoxGeometry(pitchX - 0.018, 0.037, pitchZ - 0.021),
    materials.paving,
    columns * rows,
  );
  stones.name = 'palace-qinan-court-stone-paving';
  stones.receiveShadow = true;
  const matrix = new THREE.Matrix4();
  const tone = new THREE.Color();
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const px = x - wallHalf + (i + 0.5) * pitchX;
      const z = north + (j + 0.5) * pitchZ;
      const value = 0.9 + 0.06 * Math.sin(31 * i + 13 * j);
      stones.setMatrixAt(i * rows + j, matrix.makeTranslation(px, floor - 0.02, z));
      stones.setColorAt(i * rows + j, tone.setRGB(value, value, value));
    }
  }
  group.add(stones);
  const axisNorth = layout.hallFront - 0.1;
  const axisSlabs = Math.ceil((south - axisNorth) / 1.04);
  const axisPitch = (south - axisNorth) / axisSlabs;
  for (let i = 0; i < axisSlabs; i++)
    box(
      'axis-stone',
      x,
      floor + 0.003,
      axisNorth + (i + 0.5) * axisPitch,
      2.52,
      0.01,
      axisPitch - 0.023,
      'axis-paving',
    );

  function wall(px, z, span, sideways) {
    const panel = (kind, y, height, across, overhang = 0) =>
      box(
        kind,
        px,
        y,
        z,
        sideways ? across : span + overhang,
        height,
        sideways ? span + overhang : across,
      );
    panel('brick', 0.55, 1.1, wallThickness + 0.09);
    panel('wall', 2, 1.92, wallThickness);
    panel('trim', 3.01, 0.16, wallThickness + 0.21, 0.14);
    panel('roof', 3.14, 0.12, wallThickness + 0.35, 0.18);
  }
  wall(x, north, floorW, false);
  for (const side of [-1, 1]) {
    const px = x + side * wallHalf;
    const portal = layout.centerZ + 10.3;
    const opening = 1.92;
    const rearEnd = portal - opening / 2;
    const frontStart = portal + opening / 2;
    wall(px, (north + rearEnd) / 2, rearEnd - north, true);
    wall(px, (south + frontStart) / 2, south - frontStart, true);
    box('wall', px, floor + 2.55, portal, 0.61, 0.64, opening + 0.17, 'side-gate-lintel');
    box('roof', px, floor + 2.97, portal, 1.05, 0.19, opening + 0.53, 'side-gate-coping');
    box('wood', px, floor + 1.06, portal, 0.22, 2.16, opening, 'side-gate-leaves');
    wall(x + side * ((20 + wallHalf) / 2), south, wallHalf - 20, false);
  }

  function branch(a, b, r0, r1) {
    const delta = b.clone().sub(a);
    mesh(
      'trunk',
      new THREE.CylinderGeometry(r1, r0, delta.length(), 9)
        .applyQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize()),
        )
        .translate(...a.clone().lerp(b, 0.5)),
    );
  }
  for (const [index, tree] of layout.trees.entries()) {
    const { x: tx, z, radius, height } = tree;
    box('axis-stone', tx, floor + 0.021, z, radius * 2.48, 0.048, radius * 2.44, 'tree-pit');
    const split = index === 0 ? [-0.56, 0.55] : [0];
    if (index === 0) {
      const a = new THREE.Vector3(tx - 0.77, floor + 2.95, z);
      const b = new THREE.Vector3(tx + 0.97, floor + 4.03, z - 0.1);
      branch(a, b, 0.31, 0.28);
    }
    for (const tilt of split) {
      const base = new THREE.Vector3(tx + tilt * 0.76, floor - 0.03, z);
      const elbow = new THREE.Vector3(tx + tilt * 1.45 + 0.38, floor + height * 0.47, z - 0.21);
      const tip = new THREE.Vector3(tx + tilt * 0.88 + 0.32, floor + height * 0.82, z + 0.42);
      branch(base, elbow, radius * 0.48, radius * 0.34);
      branch(elbow, tip, radius * 0.34, radius * 0.14);
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4 + index;
        const r = 0.88 + (i % 3) * 0.29;
        const crown = new THREE.Vector3(
          tip.x + Math.cos(a) * r,
          tip.y + 0.7 + (i % 3) * 0.37,
          tip.z + Math.sin(a) * r,
        );
        branch(elbow, crown, radius * 0.19, radius * 0.055);
        mesh(
          'leaves',
          new THREE.IcosahedronGeometry(1, 1)
            .scale(1.25 + r * 0.51, 0.88, 1.16 + r * 0.43)
            .translate(...crown),
        );
      }
    }
  }

  // A pair of dark square vessels flanks the foot of the hall stair.
  for (const item of layout.burners) {
    const { x, z } = item;
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        box('bronze', x + i * 0.67, floor + 0.24, z + j * 0.52, 0.2, 0.48, 0.24);
    box('bronze', x, floor + 0.76, z, 1.6, 0.7, 1.23);
    box('bronze', x, floor + 1.15, z, 1.85, 0.19, 1.46);
    mesh('bronze', new THREE.CylinderGeometry(0.13, 0.23, 0.22, 10).translate(x, floor + 1.33, z));
  }
  for (const item of layout.pavilions) {
    const { x, z } = item;
    const facing = x < layout.x ? 1 : -1;
    box('axis-stone', x, floor + 0.2, z, 3.94, 0.4, 3.74, 'incense-pavilion-base');
    box('wall', x, floor + 1.61, z, 2.17, 2.42, 2.08, 'incense-pavilion-body');
    for (let i = -1; i <= 1; i++) {
      box('wood', x + facing * 1.13, floor + 1.55, z + i * 0.62, 0.11, 2.25, 0.58);
      box('trim', x + facing * 1.2, floor + 0.88, z + i * 0.62, 0.03, 0.07, 0.33);
    }
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        mesh(
          'wood',
          new THREE.CylinderGeometry(0.13, 0.15, 2.65, 9).translate(
            x + i * 1.27,
            floor + 1.68,
            z + j * 1.27,
          ),
        );
    for (const i of [-1, 1]) {
      box('wood', x, floor + 2.98, z + i * 1.28, 3.32, 0.25, 0.22);
      box('wood', x + i * 1.28, floor + 2.98, z, 0.22, 0.25, 3.32);
    }
    mesh(
      'roof',
      createPalaceRoofGeometry({ width: 4.3, depth: 3.72, rise: 1.34, type: 'gableHip' })
        .rotateY(Math.PI / 2)
        .translate(x, floor + 3.12, z),
      'incense-pavilion-roof',
    );
    box('trim', x, floor + 4.48, z, 0.16, 0.14, 3.1);
    mesh(
      'axis-stone',
      new THREE.CylinderGeometry(0.62, 0.71, 0.72, 8).translate(
        x + facing * 2.34,
        floor + 0.36,
        z + 3.65,
      ),
      'carved-stone-stand',
    );
  }

  return () => {
    group.removeFromParent();
    group.traverse((object) => object.geometry?.dispose());
    stones.dispose();
    for (const material of Object.values(materials)) material.dispose();
  };
}
