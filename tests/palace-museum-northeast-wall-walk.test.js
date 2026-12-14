import test from 'node:test';
import assert from 'node:assert/strict';
import { createDonghuaNavigation } from '../src/palace-museum/donghua-walk.js';
import {
  createNortheastWallNavigation,
  locateNortheastWall,
  northeastWallWalkPath,
} from '../src/palace-museum/northeast-wall-walk.js';

test('东北角楼路线从东华门终点连续到角楼台阶外', () => {
  const navigation = createNortheastWallNavigation();
  assert.equal(navigation.spawn.roadId, 'donghua-wall-platform');
  let state = navigation.spawn;
  for (const checkpoint of navigation.checkpoints) {
    state = navigation.move(state, checkpoint.x - state.x, checkpoint.z - state.z);
    assert.ok(Math.hypot(state.x - checkpoint.x, state.z - checkpoint.z) < 0.35);
    assert.ok(state.roadId);
  }
  assert.equal(state.roadId, 'northeast-corner-plinth');
});

test('东城墙长段每个采样点都落在可行走带内', () => {
  const start = northeastWallWalkPath[2];
  const end = northeastWallWalkPath[3];
  const samples = Math.ceil(Math.abs(end.z - start.z) / 2);
  assert.equal(locateNortheastWall(start.x, start.z).roadId, 'donghua-wall-platform');
  assert.equal(locateNortheastWall(end.x, end.z).roadId, 'northeast-corner-plinth');
  for (let index = 0; index <= samples; index += 1) {
    const t = index / samples;
    const point = locateNortheastWall(start.x, start.z + (end.z - start.z) * t);
    assert.ok(point, `东墙步道中断于第 ${index} 个采样点`);
  }
});

test('路线不会穿过东北角楼本体', () => {
  const tower = northeastWallWalkPath[4];
  assert.equal(locateNortheastWall(tower.x + 2, tower.z - 3), null);
});

test('东南角楼路线经过东华门后可以继续北行，平台外缘没有悬空的步行区', () => {
  const south = createDonghuaNavigation();
  let state = south.checkpoints.at(-1);
  assert.deepEqual(state, northeastWallWalkPath[0]);
  for (const point of northeastWallWalkPath.slice(1)) {
    state = south.move(state, point.x - state.x, point.z - state.z);
  }
  assert.equal(state.roadId, 'northeast-corner-plinth');
  const gateWest = northeastWallWalkPath[1];
  assert.equal(locateNortheastWall(gateWest.x, gateWest.z - 3.1), null);
});
