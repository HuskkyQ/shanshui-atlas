import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { duixiuLayout, duixiuStairSegments } from '../src/palace-museum/duixiu-layout.js';
import { createDuixiuNavigation } from '../src/palace-museum/duixiu-walk.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

const { center, floor, summit, west, east, gardenPaths, caveView, outlook, terrace } = duixiuLayout;
const navigation = createDuixiuNavigation();
const fork = gardenPaths[0].points.at(-1);

test('从钦安殿东侧经山脚园路，两条登道均可往返御景亭外平台', () => {
  assert.equal(
    navigation.locate(navigation.spawn.x, navigation.spawn.z).roadId,
    'qinan-east-approach',
  );
  for (const stairs of [west, east]) {
    const waypoints = [
      fork,
      caveView,
      [stairs[0][0], fork[1]],
      ...stairs,
      [stairs.at(-1)[0], outlook[1]],
      outlook,
    ];
    let position = navigation.spawn;
    for (const [x, z] of [...waypoints, ...waypoints.slice(0, -1).reverse()]) {
      const dx = center.x + x - position.x;
      const dz = center.z + z - position.z;
      position = navigation.move(position, dx, dz);
      assert.ok(Math.hypot(position.x - (center.x + x), position.z - (center.z + z)) < 0.01);
      if (z === outlook[1]) assert.equal(position.y, summit);
    }
    assert.equal(position.y, floor);
  }
  assert.equal(navigation.locate(center.x, center.z, 0.25), null, '亭内没有步行入口');
  assert.equal(
    navigation.locate(center.x, center.z + terrace.maxZ, 0.25),
    null,
    '不能越过山顶栏杆',
  );
});

test('东西登道的踏面与转折处行走高度和模型一致', { timeout: 25000 }, () => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  try {
    model.group.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    const samples = duixiuStairSegments.flatMap(({ from, to }) => [
      [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2],
      to,
    ]);
    for (const [x, z] of [...samples, outlook]) {
      const step = navigation.locate(center.x + x, center.z + z);
      assert.ok(step, `登道不连通 ${x}, ${z}`);
      ray.set(new THREE.Vector3(step.x, step.y + 1.65, step.z), down);
      const [hit] = ray.intersectObject(model.group, true);
      assert.ok(
        hit && Math.abs(hit.point.y - step.y) < 0.03,
        `登道 ${x}, ${z} 的石面高度 ${hit?.point.y} 与步行高度 ${step.y} 不符`,
      );
    }
  } finally {
    model.dispose();
  }
});
