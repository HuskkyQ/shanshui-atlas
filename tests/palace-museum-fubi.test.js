import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createDuixiuNavigation } from '../src/palace-museum/duixiu-walk.js';
import { fubiLayout } from '../src/palace-museum/fubi-layout.js';
import { fubiSpawn } from '../src/palace-museum/fubi-walk.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

const { center, floor, deck, riser, paths, northDeck, southDeck, tread, bankSouth, outlook, pool } =
  fubiLayout;
const navigation = createDuixiuNavigation();
const walkable = ([x, z], radius = 0.25) => navigation.locate(center.x + x, center.z + z, radius);

test('堆秀山脚步行经过浮碧亭池西、池南和两侧石阶，不能踏入池中', () => {
  let position = navigation.locate(fubiSpawn.x, fubiSpawn.z);
  assert.equal(position.roadId, 'duixiu-foot');
  const route = [
    ...paths[0].points,
    outlook,
    [0, bankSouth],
    [0, southDeck + tread * 1.5],
    [0, 0],
    [0, northDeck - tread * 1.5],
    paths.at(-1).points.at(-1),
  ];
  for (const [x, z] of [...route, ...route.slice(0, -1).reverse()]) {
    const px = center.x + x;
    const pz = center.z + z;
    position = navigation.move(position, px - position.x, pz - position.z);
    assert.ok(Math.hypot(position.x - px, position.z - pz) < 0.01, `园路转折 ${x}, ${z}`);
  }
  assert.equal(walkable([0, 0])?.y, deck);
  assert.equal(walkable([0, southDeck + tread * 1.5])?.y, floor + riser);
  assert.equal(walkable([0, northDeck - tread * 1.5])?.y, floor + riser);
  assert.equal(walkable([pool.west + 1, 0]), null);
  const bank = walkable([fubiLayout.bankWest, 0]);
  assert.ok(navigation.move(bank, 5, 0).x < center.x + pool.west - 0.2);
});

test('桥面与踏步吻合导航，池水下沉且东西券洞贯通', { timeout: 25000 }, () => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  try {
    model.group.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    for (const point of [
      [fubiLayout.bankWest, 0],
      outlook,
      [0, southDeck + 1.5 * tread],
      [0, southDeck + 0.5 * tread],
      [0, 6.4],
      [0, 0],
      [0, -3.6],
      [0, northDeck - 0.5 * tread],
      [0, northDeck - 1.5 * tread],
    ]) {
      const step = walkable(point);
      assert.ok(step, `步行点 ${point}`);
      ray.set(new THREE.Vector3(step.x, step.y + 1.6, step.z), down);
      const [hit] = ray.intersectObject(model.group, true);
      assert.ok(
        hit && Math.abs(hit.point.y - step.y) < 0.032,
        `步行点 ${point} 的几何高度 ${hit?.point.y} 与导航高度 ${step.y} 不符`,
      );
    }
    ray.set(new THREE.Vector3(center.x + pool.west + 1.2, 0.5, center.z + 1.4), down);
    const [water] = ray.intersectObject(model.group, true);
    assert.match(water?.object.name ?? '', /fubi-water/);
    assert.ok(Math.abs(water.point.y - pool.water) < 0.03);

    const bridge = model.group.getObjectByName('palace-architecture-fubi-pavilion-fubi-bridge');
    assert.ok(bridge, '池中有独立券桥石体');
    const east = new THREE.Vector3(1, 0, 0);
    ray.set(new THREE.Vector3(center.x - 5, -0.4, center.z), east);
    assert.equal(ray.intersectObject(bridge).length, 0);
    ray.set(new THREE.Vector3(center.x - 5, -0.4, center.z + 3), east);
    assert.ok(ray.intersectObject(bridge).length > 0);
  } finally {
    model.dispose();
  }
});
