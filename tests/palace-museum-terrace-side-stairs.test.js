import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import layout, { terraceTierOutline } from '../src/palace-museum/layout.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

test('三台侧踏道逐级连接地面和顶台，三层栏杆均留出开口', (t) => {
  const { group, dispose } = createPalaceMuseumModel();
  t.after(dispose);
  group.updateMatrixWorld(true);
  const { height, sideStairRun } = layout.terrace;
  const tiers = [0, 1, 2].map(terraceTierOutline);
  const hall = group.getObjectByName('palace-architecture-zhonghe-hall');
  const roof = new THREE.Box3().setFromObject(hall.getObjectByName(`${hall.name}-roof`));
  const rails = group.getObjectByName('palace-three-terraces-balustrades');
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);

  for (const [side, edge, sign] of [
    ['east', 5, 1],
    ['west', 11, -1],
  ]) {
    const a = tiers[2][edge];
    const b = tiers[2][edge + 1];
    const x = a.x;
    const z = (a.z + b.z) / 2;
    const lateralGap = Math.abs(x - (sign > 0 ? roof.max.x : roof.min.x));
    assert.ok(lateralGap > 7 && lateralGap < 8, '中和殿屋檐贴近顶台侧边');
    assert.ok(z - hall.position.z > 3 && z - hall.position.z < 6, '东西踏道位于中和殿略偏南处');
    const name = `palace-terrace-${side}-stair`;
    const stair = group.getObjectByName(name);
    assert.ok(stair?.isMesh);
    const bounds = new THREE.Box3().setFromObject(stair);
    assert.ok(Math.abs(bounds.min.y) < 1e-5);
    assert.ok(Math.abs(bounds.max.y - height) < 1e-5);

    for (let step = 0; step < 42; step++) {
      ray.set(
        new THREE.Vector3(x + (sign * (step + 0.5) * sideStairRun) / 42, height + 2, z),
        down,
      );
      const hit = ray.intersectObject(stair)[0];
      assert.ok(hit, `${side}侧第 ${step + 1} 级踏步存在`);
      assert.ok(Math.abs(hit.point.y - height * (1 - step / 42)) < 1e-5);
    }

    for (let tier = 0; tier < 2; tier++) {
      const slab = group.getObjectByName(`palace-terrace-tier-${tier + 1}`);
      ray.set(new THREE.Vector3(tiers[tier][edge].x - sign * 0.1, height + 2, z), down);
      const hit = ray.intersectObjects([slab, stair])[0];
      assert.equal(hit?.object.name, name, '侧踏道越过下层台面的边缘');
    }

    for (const [suffix, zSign] of [
      ['north', -1],
      ['south', 1],
    ]) {
      const curb = group.getObjectByName(`${name}-curb-${suffix}`);
      assert.ok(curb?.isMesh);
      const curbBounds = new THREE.Box3().setFromObject(curb);
      assert.ok(Math.abs(curbBounds.getCenter(new THREE.Vector3()).z - (z + zSign * 3.06)) < 1e-5);
    }

    const outward = new THREE.Vector3(sign, 0, 0);
    ray.far = 2;
    for (const [index, outline] of tiers.entries()) {
      const originX = outline[edge].x - sign;
      const y = (height * (index + 1)) / 3 + 1.08;
      for (const offset of [-2.8, 0, 2.8]) {
        ray.set(new THREE.Vector3(originX, y, z + offset), outward);
        assert.equal(ray.intersectObject(rails).length, 0, '踏道净宽内没有横栏');
      }
      for (const offset of [-3.5, 3.5]) {
        ray.set(new THREE.Vector3(originX, y, z + offset), outward);
        assert.ok(ray.intersectObject(rails).length > 0, '开口两侧保留原平台栏杆');
      }
    }
    ray.far = Infinity;
  }
});

test('两处凹口的台基逐层退台，转角石柱落在本层石面上', (t) => {
  const { group, dispose } = createPalaceMuseumModel();
  t.after(dispose);
  group.updateMatrixWorld(true);
  const { height, outline, sideStairEdges } = layout.terrace;
  const slabs = [1, 2, 3].map((tier) => group.getObjectByName(`palace-terrace-tier-${tier}`));
  const rails = group.getObjectByName('palace-three-terraces-balustrades');
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const matrix = new THREE.Matrix4();
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  const rotation = new THREE.Quaternion();

  for (const edge of sideStairEdges) {
    const inner = outline[edge];
    const outer = outline[edge - 1];
    const x = (inner.x + outer.x) / 2;
    const endZ = [inner.z, outline[edge + 1].z];
    for (const [end, z] of endZ.entries()) {
      const towardStone = Math.sign(z - endZ[1 - end]);
      for (let depth = -0.5; depth <= 20; depth += 0.25) {
        ray.set(new THREE.Vector3(x, height + 2, z + towardStone * depth), down);
        const supported = slabs.map((slab) => ray.intersectObject(slab).length > 0);
        assert.ok(!supported[1] || supported[0], '中层凹口转角下方必须有底层石台');
        assert.ok(!supported[2] || supported[1], '上层凹口转角下方必须有中层石台');
      }
      ray.set(new THREE.Vector3(x, height + 2, z + towardStone * 0.55), down);
      assert.ok(ray.intersectObject(slabs[0]).length > 0);
      assert.equal(ray.intersectObject(slabs[1]).length, 0, '上下层侧边之间应露出平台');
    }
  }

  let posts = 0;
  for (let i = 0; i < rails.count; i++) {
    rails.getMatrixAt(i, matrix);
    matrix.decompose(center, rotation, size);
    if (size.x < 0.35 || size.y < 1.2) continue;
    posts++;
    const level = Math.round((center.y - 0.58) / (height / 3)) - 1;
    for (const xSign of [-1, 1])
      for (const zSign of [-1, 1]) {
        ray.set(
          new THREE.Vector3(center.x + xSign * 0.16, height + 2, center.z + zSign * 0.16),
          down,
        );
        assert.ok(ray.intersectObject(slabs[level]).length > 0, '转角石柱四角均有本层台面支撑');
      }
  }
  assert.equal(posts, slabs.length * outline.length, '每层的每个转角各有一根石柱');
});
