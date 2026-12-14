import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { createDonghuaNavigation, donghuaWalkPath } from '../src/palace-museum/donghua-walk.js';
import { donghuaGround, donghuaPlatformDepth, donghuaPlatformHeight, donghuaRamps } from '../src/palace-museum/donghua-gate-layout.js';

test('东华门外方内圆、两侧马道折返，东南角楼至门楼西侧有连续步行面', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const { group } = model;
  group.updateMatrixWorld(true);
  const gate = group.getObjectByName('palace-architecture-donghua-gate');
  const ramp = gate.getObjectByName(`${gate.name}-donghua-ramp-paving`);
  const ray = new THREE.Raycaster();
  const local = (x, y, z) => gate.localToWorld(new THREE.Vector3(x, y, z));
  const half = donghuaPlatformDepth / 2;

  // At the same height and offset, the near arch shoulder closes the western
  // side while the eastern lintel leaves a rectangular cut through the fascia.
  ray.set(local(2.80, 5.63, -half - 1), new THREE.Vector3(1, 0, 0));
  const inner = ray.intersectObject(gate, true)[0];
  assert.match(inner.object.name, /-wall$/);
  assert.ok(inner.distance < 1.10);
  ray.set(local(2.80, 5.63, half + 1), new THREE.Vector3(-1, 0, 0));
  assert.ok(ray.intersectObject(gate, true)[0].distance > 5.0);
  ray.set(local(9.15 + 0.4, 4.4, half + 1), new THREE.Vector3(-1, 0, 0));
  assert.match(ray.intersectObject(gate, true)[0].object.name, /-qianqing-palace-door$/);
  gate.userData.loadDetails();
  gate.updateMatrixWorld(true);
  const studs = gate.getObjectByName(`${gate.name}-donghua-door-stud`).geometry;
  assert.equal(studs.attributes.position.count, 6 * 8 * 9 * 9 * (6 - 1) * 6);
  assert.ok(Math.abs(donghuaPlatformHeight - donghuaGround - 9.635) < 1e-8);

  for (const { sign, upper, lower, landing } of donghuaRamps) {
    assert.ok(upper[0].y > upper[1].y && lower[0].y < lower[1].y);
    assert.equal(upper[1].x, lower[1].x);
    for (const [a, b] of [upper, lower]) {
      const y = (a.y + b.y) / 2;
      ray.set(local(sign * (a.x + b.x) / 2, y + 0.11, (a.z + b.z) / 2 - a.width / 2),
        new THREE.Vector3(0, -1, 0));
      assert.ok(Math.abs(ray.intersectObject(ramp)[0].point.y - y) < 0.002);
    }
    ray.set(local(sign * (landing.x + 1), landing.y + 0.11, landing.z - landing.width / 2),
      new THREE.Vector3(0, -1, 0));
    assert.ok(Math.abs(ray.intersectObject(ramp)[0].point.y - landing.y) < 0.002);
  }

  const nav = createDonghuaNavigation();
  for (let i = 1; i < donghuaWalkPath.length; i++) {
    const a = donghuaWalkPath[i - 1], b = donghuaWalkPath[i];
    const count = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.36);
    for (let step = 0; step <= count; step++) {
      const x = THREE.MathUtils.lerp(a.x, b.x, step / count);
      const z = THREE.MathUtils.lerp(a.z, b.z, step / count);
      const { y } = nav.locate(x, z);
      ray.set(new THREE.Vector3(x, y + 0.086, z), new THREE.Vector3(0, -1, 0));
      assert.ok(Math.abs(ray.intersectObject(group, true)[0].point.y - y) < 0.17);
    }
  }
  const end = nav.checkpoints.at(-1);
  assert.equal(nav.locate(end.x, end.z).roadId, 'donghua-wall-platform');
  assert.equal(nav.locate(nav.spawn.x + 1.5, nav.spawn.z), null);
  assert.equal(nav.locate(gate.position.x, gate.position.z), null);
});
