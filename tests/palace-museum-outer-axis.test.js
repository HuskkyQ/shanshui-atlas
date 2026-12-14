import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import layout, { northeastMoatPlan, southwestMoatPlan, terraceTierOutline } from '../src/palace-museum/layout.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { createWumenNavigation } from '../src/palace-museum/wumen-walk.js';
import { wumenPassage } from '../src/palace-museum/wumen-wing.js';

const gate = majorBuildings.find(({ id }) => id === 'wumen');
const taihe = majorBuildings.find(({ id }) => id === 'taihe-gate');
const nav = createWumenNavigation(gate, taihe);
const model = createPalaceMuseumModel({ detail: 'coarse' });
const { group } = model;
group.updateMatrixWorld(true);
test.after(model.dispose);

function down(east, south, from = 5, root = group) {
  const ray = new THREE.Raycaster(new THREE.Vector3(east, from, south), new THREE.Vector3(0, -1, 0));
  return ray.intersectObject(root, true)[0];
}

test('筒子河四边与东南转角可见下沉水面，门前铺地不被水替换', () => {
  const { innerX: east, innerZ: north } = northeastMoatPlan;
  const { innerX: west, innerZ: south } = southwestMoatPlan;
  for (const distance of [1, 26, 51]) {
    for (const [across, along] of [[west - distance, -260], [east + distance, -260],
      [-112, north - distance], [112, north - distance], [-121, south + distance],
      [121, south + distance], [east + distance, south + distance]]) {
      const hit = down(across, along);
      assert.match(hit.object.name, /moat.*water/);
      assert.ok(Math.abs(hit.point.y + 1.15) < 1e-5);
    }
  }
  for (const [across, along] of [[0, north - 26], [0, south + 26], [west - 40, 45], [east + 40, 45]])
    assert.ok(down(across, along).point.y >= -0.001);
});

test('午门明三暗五：正楼柱网、两侧转角净空、北出口与马道坡面', () => {
  assert.ok(Math.abs(gate.width * 0.84 - 60.05) < 1e-6);
  assert.ok(Math.abs(gate.depth * 0.76 - 25) < 1e-6);
  const north = gate.center.z - gate.depth * 0.475;
  const bend = north + wumenPassage.turn;
  for (const sign of [-1, 1]) {
    const across = sign * wumenPassage.axis;
    const side = sign < 0 ? 'west' : 'east';
    const wing = group.getObjectByName('palace-architecture-wumen-' + side + '-wing');
    assert.ok(group.getObjectByName('palace-architecture-wumen-' + side + '-pavilion'));
    const entrance = new THREE.Raycaster(new THREE.Vector3(0, 2, bend), new THREE.Vector3(sign, 0, 0), 0, Math.abs(across));
    const exit = new THREE.Raycaster(new THREE.Vector3(across, 2, bend), new THREE.Vector3(0, 0, -1), 0, bend - north + 1);
    assert.equal(entrance.intersectObject(group, true).length, 0);
    assert.equal(exit.intersectObject(group, true).length, 0);
    const state = nav.move(nav.spawn, 0, bend - nav.spawn.z);
    const corner = nav.move(state, across, 0);
    assert.equal(corner.roadId, side + '-side-passage');
    assert.equal(nav.move(corner, 0, -44).roadId, 'taihe-square');
    assert.equal(nav.locate(across, bend + 4), null);
    const edge = Math.abs(across) + wing.userData.structure.depth / 2;
    for (const run of [2, 18, 34]) {
      const hit = down(sign * (edge + run), north + 15, 16, wing);
      assert.ok(Math.abs(hit.point.y - 12.3 * (1 - run / 36)) < 0.15);
    }
  }
});

test('五桥对称，从午门步行过桥到太和门，桥栏和河面不可横穿', () => {
  const river = layout.bridges[2].center.z;
  const start = nav.move(nav.spawn, 0, river + 19 - nav.spawn.z);
  assert.ok(Math.abs(start.z - river - 19) < 0.001);
  for (const [index, bridge] of layout.bridges.entries()) {
    const { x, z } = bridge.center;
    assert.ok(Math.abs(x + layout.bridges[4 - index].center.x) < 1e-6);
    const landing = nav.move(start, x, 0);
    const crest = nav.move(landing, 0, -19);
    assert.equal(crest.roadId, bridge.id);
    assert.ok(Math.abs(down(x, z).point.y - crest.y) < 0.04);
    assert.ok(nav.move(crest, 20, 0).x < x + bridge.width / 2);
    assert.ok(nav.move(crest, 0, -70).z < 24);
  }
  assert.equal(nav.locate(8.5, river), null);
  assert.equal(nav.locate(6, gate.center.z), null);
});

test('太和门两狮四鼎与太和殿十八鼎、龟鹤、日晷和嘉量均落在通道外', () => {
  const gateBronze = group.getObjectByName('palace-architecture-taihe-gate-taihe-bronze');
  const hall = group.getObjectByName('palace-architecture-taihe-hall');
  const hallBronze = hall.getObjectByName('palace-architecture-taihe-hall-taihe-bronze');
  const front = taihe.center.z + taihe.depth * 0.58;
  const edge = terraceTierOutline(2)[0].z;
  for (const sign of [-1, 1]) {
    assert.ok(down(18.8 * sign, front + 6.7, 6, gateBronze));
    for (const across of [19.5, 29.5]) assert.ok(down(across * sign, front - 1.55, 6, gateBronze));
    for (const across of [7, 11, 15, 29.5, 34, 38.5, 43.1, 47.2])
      assert.ok(down(across * sign, edge - 1.8, 14, hallBronze));
    for (const back of [6, 12, 18]) assert.ok(down(47.4 * sign, edge - back, 14, hallBronze));
    assert.ok(down(39 * sign, edge - 10, 14, hall).point.y > 11);
    for (const across of [0, 3.85, 22]) assert.equal(down(across * sign, edge - 1.8, 14, hallBronze), undefined);
  }
});
