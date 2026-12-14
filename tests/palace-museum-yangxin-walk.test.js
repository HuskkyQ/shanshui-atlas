import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { createYangxinNavigation } from '../src/palace-museum/yangxin-walk.js';
import { yangxinApproachLayout as layout } from '../src/palace-museum/yangxin-layout.js';

const navigation = createYangxinNavigation();

test('遵义门经值房院、养心门和影壁抵达养心殿前', () => {
  let state = navigation.locate(navigation.spawn.x, navigation.spawn.z);
  assert.equal(state?.roadId, 'zunyi-lane');
  for (const point of layout.walkPath.slice(1)) {
    state = navigation.move(state, point.x - state.x, point.z - state.z);
    assert.ok(Math.hypot(state.x - point.x, state.z - point.z) < 0.05, `route point ${point.x},${point.z}`);
  }
  assert.equal(state.roadId, 'yangxin-front-court');
});

test('入口门洞与门侧墙体保持正确的可通行边界', () => {
  const gate = layout.gates.yangxin;
  assert.ok(navigation.locate(gate.x, gate.z));
  assert.equal(navigation.locate(gate.x + gate.width / 2 - 0.25, gate.z), null);
  const screen = layout.screens.north;
  assert.equal(navigation.locate(screen.x, screen.z)?.roadId, 'yangxin-screen-passage');
  assert.equal(navigation.locate(screen.x + screen.opening / 2 + 0.3, screen.z), null);
});

test('影壁、低矮翼房与门框的实体位置不能被导航穿过', () => {
  const candidates = layout.blockers
    .map((rect) => ({ x: (rect.min.x + rect.max.x) / 2, z: (rect.min.z + rect.max.z) / 2 }))
    .filter(({ x, z }) => layout.walkable.some((rect) => x >= rect.min.x && x <= rect.max.x && z >= rect.min.z && z <= rect.max.z));
  assert.ok(candidates.length >= 4);
  for (const point of candidates) assert.equal(navigation.locate(point.x, point.z), null, `blocked ${point.x},${point.z}`);
});

test('遵义门、养心门和木照壁的模型开口与步行范围一致', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const look = (a, b) => {
    const origin = new THREE.Vector3(a.x, 1.55, a.z);
    const direction = new THREE.Vector3(b.x, 1.55, b.z).sub(origin);
    ray.far = direction.length();
    ray.set(origin, direction.normalize());
    return ray.intersectObject(model.group, true)[0];
  };
  const path = layout.walkPath;
  for (let i = 1; i < path.length; i++)
    assert.equal(look(path[i - 1], path[i]), undefined, `visible route segment ${i}`);

  const { x, z } = layout.screens.north;
  assert.equal(look({ x, z: z + 1.4 }, { x, z: z - 1.4 }), undefined);
  assert.match(look({ x: x + 1.55, z: z + 1.4 }, { x: x + 1.55, z: z - 1.4 }).object.name, /yangxin-hall/);
});
