import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { ciningGardenPlan, ciningGardenWalkPath, lanshengGate, linxiPavilion } from '../src/palace-museum/cining-garden-layout.js';
import { createCiningGardenNavigation } from '../src/palace-museum/cining-garden-walk.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

test('从揽胜门经过临溪亭台阶和明间可连续抵达咸若馆，临溪亭下单券贯通', (t) => {
  const { min, max } = ciningGardenPlan.bounds;
  assert.ok(Math.abs(max.x - min.x - 50) < 0.01);
  assert.ok(Math.abs(max.z - min.z - 130) < 0.01);
  assert.equal(lanshengGate.center.x, max.x);
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const { group } = model;
  group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const hits = (origin, direction, part = group, far = Infinity) => {
    ray.set(new THREE.Vector3(...origin), new THREE.Vector3(...direction));
    ray.far = far;
    return ray.intersectObject(part, true);
  };
  const down = [0, -1, 0];
  const nav = createCiningGardenNavigation();
  let state = nav.spawn;
  const traveled = new Set();
  for (const [i, endpoint] of nav.checkpoints.entries()) {
    const start = ciningGardenWalkPath[i];
    const samples = Math.ceil(Math.hypot(endpoint.x - start.x, endpoint.z - start.z) / 0.31);
    for (let j = 1; j <= samples; j += 1) {
      const x = THREE.MathUtils.lerp(start.x, endpoint.x, j / samples);
      const z = THREE.MathUtils.lerp(start.z, endpoint.z, j / samples);
      state = nav.move(state, x - state.x, z - state.z);
      assert.ok(Math.hypot(state.x - x, state.z - z) < 0.02, `步行在第 ${i + 1} 段被阻断`);
      const floor = hits([x, state.y + 0.085, z], down, group, 0.15)[0];
      assert.ok(floor && Math.abs(floor.point.y - state.y) < 0.055, `第 ${i + 1} 段的步行面与模型不齐`);
      traveled.add(state.roadId);
    }
  }
  assert.ok(traveled.has('lansheng-gate'));
  assert.ok(traveled.has('linxi-stairs'));
  assert.ok(traveled.has('linxi-pavilion'));
  assert.ok(Math.hypot(state.x - ciningGardenPlan.hallApron.x, state.z - ciningGardenPlan.hallApron.z) < 0.02);

  const gate = lanshengGate.center;
  assert.equal(hits([gate.x + 2.6, 1.7, gate.z], [-1, 0, 0], group, 5.2).length, 0);
  assert.ok(hits([gate.x + 2.6, 1.7, gate.z + 1.7], [-1, 0, 0], group, 5.2).length > 0);
  const { x, z } = linxiPavilion.center;
  assert.equal(hits([x, 2.30, z + 5.5], [0, 0, -1], group, 11).length, 0);
  const arch = group.getObjectByName('palace-cining-garden-single-arch');
  assert.equal(hits([x + 6, -0.15, z], [-1, 0, 0], arch, 12).length, 0);
  assert.ok(hits([x + 6, 0.74, z], [-1, 0, 0], arch, 12).length > 0);
  const water = hits([x + 7.8, 1, z], down)[0];
  assert.equal(water.object.name, 'palace-cining-garden-pool-water');
  assert.ok(water.point.y < 0);
});
