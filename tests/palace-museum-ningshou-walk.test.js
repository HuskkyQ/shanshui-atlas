import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { ningshouPlan as plan, ningshouTerrace } from '../src/palace-museum/ningshou-layout.js';
import { ningshouRearPath, ningshouRearPlan } from '../src/palace-museum/ningshou-rear-layout.js';
import { ningshouTheatrePath } from '../src/palace-museum/ningshou-theatre-layout.js';
import {
  createNingshouNavigation,
  ningshouEntrancePath,
  ningshouMainPath,
} from '../src/palace-museum/ningshou-walk.js';

test('宁寿宫区四段步行可沿通行路线抵达各自院落', () => {
  for (const [entry, checkpoints, destination] of [
    ['entrance', ningshouEntrancePath, 'ningshou-forecourt'],
    ['main', ningshouMainPath, 'ningshou-terrace'],
    ['rear', ningshouRearPath, 'ningshou-rear-court'],
    ['theatre', ningshouTheatrePath, 'ningshou-theatre-court'],
  ]) {
    const navigation = createNingshouNavigation(entry);
    let state = navigation.spawn;
    for (const p of checkpoints.slice(1)) {
      state = navigation.move(state, p.x - state.x, p.z - state.z);
      assert.ok(Math.hypot(state.x - p.x, state.z - p.z) < 0.05, JSON.stringify(p));
    }
    assert.equal(state.roadId, destination);
  }
});

test('宁寿宫区模型保留皇极门中券与宁寿门通道，左右皇极门门扇阻挡穿行', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  function cast(a, b, y) {
    const origin = new THREE.Vector3(a.x, y, a.z);
    const direction = new THREE.Vector3(b.x, y, b.z).sub(origin);
    ray.far = direction.length();
    ray.set(origin, direction.normalize());
    return ray.intersectObject(model.group, true)[0]?.object.name;
  }
  const gate = plan.frontGate;
  assert.equal(cast({ x: gate.x, z: gate.z + 8 }, { x: gate.x, z: gate.z - 8 }, 1.65), undefined);
  for (const side of [-1, 1]) {
    const x = gate.x + side * gate.sideOffset;
    assert.match(cast({ x, z: gate.z + 5 }, { x, z: gate.z - 5 }, 1.65), /door-leaf/);
    assert.equal(createNingshouNavigation().locate(x, gate.z), null);
  }
  const steps = ningshouTerrace.gateSteps[1];
  const middle = plan.northGate;
  assert.equal(cast({ x: middle.x, z: steps.min.z - 0.8 }, { x: middle.x, z: middle.z - 12 }, 2.9), undefined);
  const palacePath = ningshouMainPath.slice(4);
  for (let i = 1; i < palacePath.length; i++)
    assert.equal(cast(palacePath[i - 1], palacePath[i], 2.9), undefined, `route leg ${i}`);
  for (let i = 1; i < ningshouRearPath.length; i++)
    assert.equal(cast(ningshouRearPath[i - 1], ningshouRearPath[i], 1.65), undefined, `rear court leg ${i}`);
  for (let i = 1; i < ningshouTheatrePath.length; i++)
    assert.equal(cast(ningshouTheatrePath[i - 1], ningshouTheatrePath[i], 1.65), undefined, `theatre leg ${i}`);
  const rearGate = ningshouRearPlan.gate;
  assert.match(cast(
    { x: rearGate.x + rearGate.width / 5, z: rearGate.z + 10 },
    { x: rearGate.x + rearGate.width / 5, z: rearGate.z - 10 }, 1.65,
  ), /door-leaf/);
});
