import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { planPoint, southwestMoatPlan } from '../src/palace-museum/layout.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { southwestCornerTower, southwestCornerWallJoins } from '../src/palace-museum/southwest-corner-tower-layout.js';
import { xihuaGate, xihuaWallJoins } from '../src/palace-museum/xihua-gate-layout.js';
import { createXihuaNavigation } from '../src/palace-museum/xihua-walk.js';

test('西华门中券贯通，西南角楼抱厦朝向正确并衔接两段城墙与护城河', (t) => {
  const { group, dispose } = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(dispose);
  group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const down = (part, x, z, y = 40) => {
    ray.set(new THREE.Vector3(x, y, z), new THREE.Vector3(0, -1, 0));
    return ray.intersectObject(part, true)[0];
  };

  const gate = group.getObjectByName('palace-architecture-xihua-gate');
  assert.ok(gate.getObjectByName('palace-architecture-xihua-gate-xihua-guard-roof'));
  const { center } = xihuaGate;
  ray.far = 40;
  for (const distance of [0, -8.45, 8.45]) {
    ray.set(new THREE.Vector3(center.x - 20, 2, center.z + distance), new THREE.Vector3(1, 0, 0));
    assert.equal(ray.intersectObject(gate, true).length > 0, distance !== 0);
  }
  ray.far = Infinity;

  const navigation = createXihuaNavigation();
  let state = navigation.spawn;
  for (const [end, expected] of [['xihua-central-passage', 0], ['xihua-inner-apron', 39]]) {
    while (state.x < center.x + expected - 0.01) {
      const next = navigation.move(state, Math.min(0.5, center.x + expected - state.x), 0);
      assert.ok(next.x > state.x);
      assert.ok(Math.abs(down(group, next.x, next.z, next.y + 0.10).point.y - next.y) < 0.02);
      state = next;
    }
    assert.equal(state.roadId, end);
  }

  const corner = southwestCornerTower.center;
  const tower = group.getObjectByName('palace-architecture-southwest-corner-tower');
  const roof = tower.getObjectByName(`${tower.name}-roof`);
  assert.ok(Math.abs(down(tower, corner.x, corner.z).point.y - 27.5) < 0.01);
  assert.ok(down(roof, corner.x + 8.65, corner.z + 0.33));
  assert.ok(down(roof, corner.x + 0.33, corner.z - 8.65));
  assert.equal(down(roof, corner.x - 8.65, corner.z + 0.33), undefined);
  assert.equal(down(roof, corner.x + 0.33, corner.z + 8.65), undefined);

  for (const [x, z] of [[41.5, xihuaWallJoins.north], [41.5, xihuaWallJoins.south],
    [41.5, southwestCornerWallJoins.west], [southwestCornerWallJoins.south, 1685]]) {
    const point = planPoint(x, z);
    assert.ok(Math.abs(down(group, point.x, point.z, 10.08).point.y - 9.9) < 0.08);
  }
  const water = group.getObjectByName('palace-southwest-moat-water');
  const { innerX, innerZ, outerX, outerZ } = southwestMoatPlan;
  for (const distance of [0.03, 51.97]) {
    assert.ok(down(water, innerX - distance, innerZ - 35));
    assert.ok(down(water, innerX + 40, innerZ + distance));
  }
  assert.equal(down(water, outerX - 0.03, innerZ - 35), undefined);
  assert.equal(down(water, innerX + 40, outerZ + 0.03), undefined);
});
