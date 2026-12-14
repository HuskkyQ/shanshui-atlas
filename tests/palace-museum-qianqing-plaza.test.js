import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { createJingyunNavigation, qianqingPlazaGates } from '../src/palace-museum/qianqing-plaza-gates.js';

test('景运门中门越过慢道通向乾清门广场，隆宗门保留闭合朱门', (t) => {
  const nav = createJingyunNavigation();
  let state = nav.spawn;
  for (const [index, point] of nav.checkpoints.entries()) {
    state = nav.move(state, point.x - state.x, point.z - state.z);
    assert.ok(Math.hypot(point.x - state.x, point.z - state.z) < 0.04);
    assert.equal(state.roadId, index === 0 ? 'jingyun-passage' : 'qianqing-plaza');
  }
  assert.equal(nav.locate(nav.spawn.x - 10.5, nav.spawn.z + 3), null);
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  for (const gate of qianqingPlazaGates) {
    const side = Math.sign(gate.yaw);
    const ray = new THREE.Raycaster(new THREE.Vector3(gate.point.x + side * 10, 2.45, gate.point.z + 0.35),
      new THREE.Vector3(-side, 0, 0), 0, 20);
    const name = ray.intersectObject(model.group, true)[0]?.object.name;
    assert.equal(name, gate.open ? undefined : `palace-architecture-${gate.id}-kunning-gate-door-leaf`);
  }
});
