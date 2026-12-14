import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createPalaceArchitecture,
  disposePalaceArchitecture,
} from '../src/palace-museum/architecture.js';
import { palaceBuildingViews } from '../src/palace-museum/landmarks.js';
import { wenyuanBridgeHeight, wenyuanCourtPlan } from '../src/palace-museum/wenyuan-court.js';
import { createWenyuanNavigation } from '../src/palace-museum/wenyuan-walk.js';

const pavilion = palaceBuildingViews.find(({ viewId }) => viewId === 'wenyuange');
const rear = palaceBuildingViews.find(({ viewId }) => viewId === 'zhujingdian');

test('文渊阁保留黑瓦绿剪边、独立碑亭及可见池水', (t) => {
  const building = createPalaceArchitecture({ ...pavilion, detail: 'coarse' });
  t.after(() => disposePalaceArchitecture(building));
  building.updateMatrixWorld(true);
  const mesh = (name) => building.getObjectByName(`palace-architecture-wenyuan-pavilion-${name}`);
  const canopy = new THREE.Box3().setFromObject(mesh('roof'));
  const monument = new THREE.Box3().setFromObject(mesh('wenyuan-monument-roof'));
  assert.ok(canopy.max.x < monument.min.x && monument.max.y < canopy.max.y);
  assert.equal(mesh('roof').material.color.getHexString(), '303431');
  assert.equal(mesh('wenyuan-glaze').material.color.getHexString(), '4f794b');

  for (const x of [-12, 12]) {
    const ray = new THREE.Raycaster(new THREE.Vector3(x, 3, 17), new THREE.Vector3(0, -1, 0));
    const [water] = ray.intersectObject(building, true);
    assert.equal(water.object, mesh('wenyuan-water'));
  }
  const { bridgeStart, bridgeEnd } = wenyuanCourtPlan;
  for (const z of [bridgeStart + 0.5, (bridgeStart + bridgeEnd) / 2, bridgeEnd - 0.5]) {
    const ray = new THREE.Raycaster(new THREE.Vector3(0, 3, z), new THREE.Vector3(0, -1, 0));
    const [deck] = ray.intersectObject(building, true);
    assert.equal(deck.object, mesh('platform-paving'));
    assert.ok(Math.abs(deck.point.y - wenyuanBridgeHeight(z)) < 0.005);
  }
});

test('从主敬殿北阶沿池桥直达文渊阁前廊，池岸阻挡横向移动', () => {
  const { locate, move, spawn } = createWenyuanNavigation(pavilion, rear);
  assert.equal(spawn.roadId, 'wenyuan-court');
  let camera = spawn;
  const visited = new Set();
  for (let i = 0; i < 220; i++) {
    camera = move(camera, 0, -0.1);
    visited.add(camera.roadId);
  }
  assert.deepEqual(
    [...visited],
    ['wenyuan-court', 'wenyuan-bridge', 'wenyuan-stairs', 'wenyuan-porch'],
  );
  assert.ok(camera.z - pavilion.center.z > 4.95);
  assert.ok(camera.z - pavilion.center.z < 5.3);
  assert.equal(camera.y, pavilion.baseHeight);

  const bridge = locate(pavilion.center.x, pavilion.center.z + 17);
  const edge = move(bridge, 8, 0);
  assert.equal(edge.roadId, 'wenyuan-bridge');
  assert.ok(edge.x - pavilion.center.x < wenyuanCourtPlan.bridgeHalfWidth);
  assert.equal(locate(pavilion.center.x + 12, pavilion.center.z + 17), null);
});
