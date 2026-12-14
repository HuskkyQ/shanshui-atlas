import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { xiehePlatform, xieheRampBounds } from '../src/palace-museum/xiehe-platform.js';
import { xieheApproach } from '../src/palace-museum/xiehe-approach.js';
import { createXieheNavigation } from '../src/palace-museum/xiehe-walk.js';

const gate = majorBuildings.find(({ viewId }) => viewId === 'xiehemen');
const wenhua = majorBuildings.find(({ viewId }) => viewId === 'wenhuamen');
const locate = (north, east) => ({ x: gate.center.x + east, z: gate.center.z - north });

test('协和门西慢道向南放宽，中央门道贯通且两侧门扇可见', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const building = model.group.getObjectByName('palace-architecture-xiehe-gate');
  const { deckBack, deckFront, rampRun, height, westMouthWidth } = xiehePlatform;
  const west = xieheRampBounds(deckBack - rampRun);
  const top = xieheRampBounds(deckBack);
  assert.equal(west.right - west.left, westMouthWidth);
  assert.ok(west.left < -west.right);
  assert.equal(Math.abs(west.left - top.left) > Math.abs(west.right - top.right), true);
  assert.equal(deckFront - deckBack, 16);
  assert.equal(height, 2.62);

  const through = (north) => {
    const { x, z } = locate(north, -7.8);
    return new THREE.Raycaster(
      new THREE.Vector3(x, height + 1.65, z),
      new THREE.Vector3(1, 0, 0),
      0,
      15.6,
    ).intersectObject(building, true);
  };
  assert.equal(through(0).length, 0);
  for (const side of [-1, 1]) {
    assert.ok(through(side * 5.9).some(({ object }) => object.name.endsWith('-xiehe-door')));
  }
});

test('协和门两坡的步行采样贴合实体，广场经门道和树间路抵达文华门', (t) => {
  const navigation = createXieheNavigation(gate);
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const building = model.group.getObjectByName('palace-architecture-xiehe-gate');
  const down = ({ x, z }, y = 18) =>
    new THREE.Raycaster(new THREE.Vector3(x, y, z), new THREE.Vector3(0, -1, 0)).intersectObject(
      model.group,
      true,
    )[0];

  for (const east of [-26.7, -24, -19, -13, 13, 19, 24, 26.8]) {
    const point = locate(0, east);
    const state = navigation.locate(point.x, point.z);
    assert.ok(state);
    const hit = down(point);
    assert.ok(hit, `east=${east}`);
    assert.ok(Math.abs(hit.point.y - state.y) < 0.075, `east=${east}, ${hit.object.name}`);
  }
  let state = navigation.spawn;
  const route = new Set();
  const targets = [
    locate(0, 26),
    ...xieheApproach.points.slice(1).map(([north, east]) => locate(north, east)),
  ];
  for (const { x, z } of targets) {
    const start = state;
    const count = Math.ceil(Math.hypot(x - start.x, z - start.z) / 0.13);
    for (let i = 0; i < count; i++) {
      state = navigation.move(state, (x - start.x) / count, (z - start.z) / count);
      route.add(state.roadId);
    }
    assert.ok(Math.hypot(state.x - x, state.z - z) < 0.08);
  }
  assert.deepEqual(
    [...route],
    ['xiehe-plaza', 'xiehe-west-ramp', 'xiehe-gate', 'xiehe-east-ramp', 'xiehe-wenhua-approach'],
  );
  assert.ok(Math.abs(state.x - wenhua.center.x) < 0.3);
  assert.ok(state.z - wenhua.center.z > 13 && state.z - wenhua.center.z < 16);
  const xiehePaving = building.getObjectByName('palace-architecture-xiehe-gate-xiehe-approach');
  for (const [i, [north, east]] of xieheApproach.points.slice(1).entries()) {
    const [north0, east0] = xieheApproach.points[i];
    const start = locate(north0, east0);
    const end = locate(north, east);
    const direction = new THREE.Vector3(end.x - start.x, 0, end.z - start.z);
    const length = direction.length();
    const obstruction = new THREE.Raycaster(
      new THREE.Vector3(start.x, 1.68, start.z),
      direction.normalize(),
      0,
      length,
    ).intersectObject(model.group, true)[0];
    assert.equal(obstruction, undefined, obstruction?.object.name);
    for (const t of [0.2, 0.5, 0.8]) {
      const point = locate(north0 + (north - north0) * t, east0 + (east - east0) * t);
      const hit = down(point, 2.45);
      assert.ok(
        hit.object === xiehePaving ||
          hit.object.name === 'palace-architecture-wenhua-hall-wenhua-paving',
        hit.object.name,
      );
      assert.ok(Math.abs(hit.point.y - navigation.locate(point.x, point.z).y) < 0.015);
    }
  }

  const offPath = locate(6, 0);
  assert.equal(navigation.locate(offPath.x, offPath.z), null);
});
