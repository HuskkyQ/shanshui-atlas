import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import layout, { terraceTierOutline } from '../src/palace-museum/layout.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

test('保和殿北侧四组踏步和大石雕齐接顶台，三层栏杆给各路留口', (t) => {
  const { group, dispose } = createPalaceMuseumModel();
  t.after(dispose);
  group.updateMatrixWorld(true);
  const terrace = group.getObjectByName('palace-baohe-north-terrace');
  const part = (name) => terrace.getObjectByName(`${terrace.name}-${name}`);
  const { height } = layout.terrace;
  const northEdges = [0, 1, 2].map((tier) =>
    Math.min(...terraceTierOutline(tier).map(({ z }) => z)),
  );
  const northZ = northEdges.at(-1);
  const ramp = part('sculpture');
  const box = new THREE.Box3().setFromObject(ramp);
  const run = Math.sqrt((16.57 + 2 * 3.25) ** 2 - height ** 2);
  const footZ = northZ - run;
  assert.ok(Math.abs(box.max.x - box.min.x - 3.07) < 1e-5, '大石雕宽度与官方资料相符');
  const relief = part('relief');
  const reliefBounds = new THREE.Box3().setFromObject(relief);
  assert.ok(reliefBounds.min.x >= box.min.x && reliefBounds.max.x <= box.max.x, '浮雕留在石面内');
  assert.ok(reliefBounds.min.z - footZ < 0.55, '坡脚有海水江崖浮雕');
  assert.ok(northZ - reliefBounds.max.z < 0.6, '浮雕延伸到上方短石');
  const reliefVertices = relief.geometry.getAttribute('position');
  let maximumRelief = 0;
  for (let i = 0; i < reliefVertices.count; i++) {
    const slabY = ((reliefVertices.getZ(i) - footZ) * height) / run;
    maximumRelief = Math.max(maximumRelief, reliefVertices.getY(i) - slabY);
  }
  assert.ok(maximumRelief > 0.08 && maximumRelief < 0.32, '浮雕从石面抬起且保持浅浮雕比例');
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);

  for (const progress of [0.01, 0.25, 0.5, 0.75, 0.99]) {
    const z = footZ + progress * run;
    ray.set(new THREE.Vector3(0, height + 2, z), down);
    assert.ok(Math.abs(ray.intersectObject(ramp)[0].point.y - height * progress) < 1e-5);
  }

  const slabs = [1, 2, 3].map((tier) => group.getObjectByName(`palace-terrace-tier-${tier}`));
  for (const [x, kind] of [
    [-11.8, 'outer-steps'],
    [-2.3, 'inner-steps'],
    [2.3, 'inner-steps'],
    [11.8, 'outer-steps'],
  ]) {
    const stairs = part(kind);
    for (let step = 0; step < 42; step++) {
      ray.set(new THREE.Vector3(x, height + 2, footZ + ((step + 0.5) * run) / 42), down);
      const hit = ray.intersectObjects([stairs, ...slabs])[0];
      assert.equal(hit.object, stairs, '踏步在下层台面上方可见');
      assert.ok(Math.abs(hit.point.y - (height * (step + 1)) / 42) < 1e-5);
    }
  }

  const rails = group.getObjectByName('palace-three-terraces-balustrades');
  ray.far = 2;
  for (const [tier, z] of northEdges.entries()) {
    const y = (height * (tier + 1)) / 3 + 1.08;
    for (const x of [-11.8, -2.3, 0, 2.3, 11.8]) {
      ray.set(new THREE.Vector3(x, y, z - 0.5), new THREE.Vector3(0, 0, 1));
      assert.equal(ray.intersectObject(rails).length, 0, '北侧台沿横栏在踏道处断开');
    }
    for (const x of [-30, -4.5, 4.5, 30]) {
      ray.set(new THREE.Vector3(x, y, z - 0.5), new THREE.Vector3(0, 0, 1));
      assert.ok(ray.intersectObject(rails).length > 0, '踏道之间保留台沿栏杆');
    }
  }
});
