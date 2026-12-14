import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { eastSixPlans } from '../src/palace-museum/east-six-plan.js';
import { createEastSixNavigation } from '../src/palace-museum/east-six-walk.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

test('东六宫的五道主门通至正殿，独立的影壁和木屏门阻挡直行并保留绕行', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const cast = (a, b) => {
    const source = new THREE.Vector3(a.x, 1.65, a.z);
    const vector = new THREE.Vector3(b.x, 1.65, b.z).sub(source);
    ray.far = vector.length();
    ray.set(source, vector.normalize());
    return ray.intersectObject(model.group, true)[0]?.object.name;
  };
  for (const { key, gatePoint, screen } of eastSixPlans) {
    const { move, locate, points, spawn } = createEastSixNavigation(key);
    let state = spawn;
    for (const point of points) {
      assert.equal(cast(state, point), undefined, `${key} ${JSON.stringify(point)}`);
      state = move(state, point.x - state.x, point.z - state.z);
      assert.ok(Math.hypot(state.x - point.x, state.z - point.z) < 0.05);
    }
    assert.equal(state.roadId, `${key}-court`);
    assert.equal(locate(gatePoint.x + 2.7, gatePoint.z), null);
    assert.equal(Boolean(locate(gatePoint.x, screen.z)), screen.type === 'passage');
  }
});
