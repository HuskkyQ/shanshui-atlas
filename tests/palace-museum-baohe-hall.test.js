import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  createPalaceArchitecture,
  disposePalaceArchitecture,
} from '../src/palace-museum/architecture.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';

test('保和殿十根南檐柱划出中央宽、两端窄的九间，门窗按同一柱网落位', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'baohe-hall');
  const hall = createPalaceArchitecture(spec);
  t.after(() => disposePalaceArchitecture(hall));
  const wood = hall.getObjectByName(`${hall.name}-wood`);
  const stone = hall.getObjectByName(`${hall.name}-stone`);
  const front = spec.depth * 0.38;
  const half = spec.width * 0.42;
  const inward = new THREE.Vector3(0, 0, -1);
  const ray = (x, height, far) =>
    new THREE.Raycaster(
      new THREE.Vector3(x, spec.baseHeight + height, front + 0.8),
      inward,
      0,
      far,
    );
  const groups = [];
  for (let i = 0; i <= 460; i++) {
    const x = THREE.MathUtils.lerp(-half - 0.55, half + 0.55, i / 460);
    if (!ray(x, 2.4, 1.06).intersectObject(wood).length) continue;
    if (groups.at(-1)?.end === i - 1) groups.at(-1).end = i;
    else groups.push({ start: i, end: i });
  }
  assert.equal(groups.length, 10);
  const centers = groups.map(({ start, end }) =>
    THREE.MathUtils.lerp(-half - 0.55, half + 0.55, (start + end) / 920),
  );
  const gaps = centers.slice(1).map((x, i) => x - centers[i]);
  for (const index of [0, 8])
    assert.ok(gaps[index] / gaps[1] > 0.54 && gaps[index] / gaps[1] < 0.61);
  assert.ok(gaps[4] / gaps[1] > 1.27 && gaps[4] / gaps[1] < 1.35);
  for (const x of centers)
    assert.ok(ray(x, 0.07, 1.2).intersectObject(stone).length, '柱身落在石础上');

  const screens = hall.getObjectByName(`${hall.name}-screen`);
  const centerDoor = ray(0.4, 2.4, 6).intersectObject(screens)[0];
  assert.ok(centerDoor, '中央明间有格扇实体');
  for (const bay of [0, 8]) {
    const x = (centers[bay] + centers[bay + 1]) / 2;
    const outward = Math.sign(x);
    const doorX = x - outward * 0.8;
    const endDoor = ray(doorX, 2.4, 6).intersectObject(screens)[0];
    assert.ok(endDoor && Math.abs(endDoor.point.z - centerDoor.point.z) < 0.001, '端门与中门同线');
    assert.equal(ray(doorX, 2.4, 4.6).intersectObject(hall, true).length, 0, '门前保留廊深');
    assert.ok(ray(doorX, 0.52, 6).intersectObject(hall, true).length, '门扇下部封至门槛');
    const sideHit = (height, depth) =>
      new THREE.Raycaster(
        new THREE.Vector3(outward * (half - 1.2), spec.baseHeight + height, front - depth),
        new THREE.Vector3(outward, 0, 0),
        0,
        2,
      ).intersectObject(hall, true)[0];
    for (const depth of [0.9, 3.5]) {
      const panel = sideHit(2.4, depth);
      assert.equal(panel?.object.name, `${hall.name}-baohe-end-panel`);
      assert.ok(
        panel.face.normal.dot(new THREE.Vector3(-outward, 0, 0)) > 0.999,
        '板面垂直于正立面',
      );
    }
    assert.equal(sideHit(1.69, 2.6)?.object.name, `${hall.name}-baohe-end-frame`);
    assert.equal(sideHit(0.52, 2.6)?.object.name, `${hall.name}-baohe-end-plinth`);
  }
  for (const bay of [1, 7]) {
    const x = (centers[bay] + centers[bay + 1]) / 2;
    assert.equal(
      ray(x, 0.52, 6).intersectObject(hall, true)[0]?.object.name,
      `${hall.name}-zhonghe-brick`,
    );
  }
  assert.equal(ray(0.4, 2.4, 4.3).intersectObject(hall, true).length, 0, '中央格扇后退，前廊可见');
});

test('保和殿北立面中间三间为门、两侧六间为连续红墙', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'baohe-hall');
  const hall = createPalaceArchitecture(spec);
  t.after(() => disposePalaceArchitecture(hall));
  const wood = hall.getObjectByName(`${hall.name}-wood`);
  const rearWall = hall.getObjectByName(`${hall.name}-rear-wall`);
  const rearMortar = hall.getObjectByName(`${hall.name}-rear-mortar`);
  const front = spec.depth * 0.38;
  const half = spec.width * 0.42;
  const inward = new THREE.Vector3(0, 0, -1);
  const northRay = (x, height, far = 2.2) =>
    new THREE.Raycaster(
      new THREE.Vector3(x, spec.baseHeight + height, -front - 0.8),
      new THREE.Vector3(0, 0, 1),
      0,
      far,
    );
  const southRay = (x, height, far = 2.2) =>
    new THREE.Raycaster(
      new THREE.Vector3(x, spec.baseHeight + height, front + 0.8),
      inward,
      0,
      far,
    );
  const groups = [];
  for (let i = 0; i <= 460; i++) {
    const x = THREE.MathUtils.lerp(-half - 0.55, half + 0.55, i / 460);
    if (!southRay(x, 2.4, 1.06).intersectObject(wood).length) continue;
    if (groups.at(-1)?.end === i - 1) groups.at(-1).end = i;
    else groups.push({ start: i, end: i });
  }
  const centers = groups.map(({ start, end }) =>
    THREE.MathUtils.lerp(-half - 0.55, half + 0.55, (start + end) / 920),
  );
  assert.equal(centers.length, 10, '北檐仍与南檐共用十根柱网');
  assert.ok(rearWall && rearMortar, '北侧实墙与低矮石基存在');
  const rearHits = (bay, height) => {
    const x = (centers[bay] + centers[bay + 1]) / 2;
    return [-0.2, 0, 0.2].flatMap((offset) =>
      northRay(x + offset, height, 5).intersectObject(hall, true),
    );
  };
  for (const bay of [0, 1, 2, 6, 7, 8]) {
    assert.equal(
      rearHits(bay, 2.4)[0]?.object.name,
      `${hall.name}-rear-wall`,
      `北檐第 ${bay + 1} 间为红墙`,
    );
    assert.ok(
      rearHits(bay, 0.42).some(({ object }) => object.name === `${hall.name}-rear-mortar`),
      `北檐第 ${bay + 1} 间有低矮石基`,
    );
  }
  for (const bay of [3, 4, 5]) {
    assert.ok(
      rearHits(bay, 2.4).some(({ object }) => object.name === `${hall.name}-screen`),
      `北檐第 ${bay + 1} 间为格扇门`,
    );
  }
});
