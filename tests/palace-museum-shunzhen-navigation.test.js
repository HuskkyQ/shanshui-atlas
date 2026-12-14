import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { createShunzhenNavigation } from '../src/palace-museum/shunzhen-walk.js';
import { shunzhenLayout } from '../src/palace-museum/shunzhen-layout.js';

const nav = createShunzhenNavigation();
const { x, z, approach, forecourt, floor } = shunzhenLayout;
const eastGate = shunzhenLayout.sideGates[1];

const at = (state, px, pz) => nav.move(nav.move(state, 0, pz - state.z), px - state.x, 0);

test('园路转向延和门，沿中门慢道抵达神武门前', () => {
  let state = at(nav.spawn, eastGate.x, approach.turnZ);
  assert.equal(state.roadId, 'yanhe-gate-passage');
  state = at(state, x, approach.turnZ);
  assert.equal(state.roadId, 'shunzhen-pocket-court');
  state = at(state, x, z);
  assert.equal(state.roadId, 'shunzhen-gate-passage');
  assert.equal(state.y, 0.47);
  state = nav.move(state, 0, -70);
  assert.equal(state.roadId, 'shenwu-south-forecourt');
  assert.ok(state.z < forecourt.minZ + 0.44 && state.z >= forecourt.minZ + 0.24);
  assert.equal(state.y, floor);
});

test('承光门与顺贞门次门闭合，集福门连到门外铺地', () => {
  const start = nav.locate(x, approach.turnZ);
  const closedChengguang = nav.move(start, 0, 13);
  assert.ok(closedChengguang.z < shunzhenLayout.chengguang.z - 1);
  const flank = nav.move(start, 8.6, 0);
  const blocked = nav.move(flank, 0, -8);
  assert.ok(blocked.z > z + 2.52);
  const jifu = nav.move(start, -25, 0);
  assert.equal(jifu.roadId, 'jifu-gate-passage');
  assert.ok(jifu.x < shunzhenLayout.sideGates[0].x - 1);
});

test('步行高度与实际模型中的石慢道衔接，通路无门扇和树木阻挡', { timeout: 25000 }, () => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  const parent = model.group;
  parent.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const samples = [
    [approach.x, approach.spawnZ],
    [eastGate.x, approach.turnZ],
    [x, approach.turnZ],
    ...[-1, 1].flatMap((side) =>
      [3.8, 2.3, 1.9, 1.53, 0.1].map((distance) => [x, z + side * distance]),
    ),
    [x, forecourt.minZ + 1],
  ];
  try {
    for (const [px, pz] of samples) {
      const step = nav.locate(px, pz);
      assert.ok(step, `walkable at ${px}, ${pz}`);
      // Cast below the walkway's roof to sample obstacles at body height and the real tread.
      ray.set(new THREE.Vector3(px, 2.2, pz), down);
      const [hit] = ray.intersectObject(parent, true);
      assert.ok(
        hit && Math.abs(hit.point.y - step.y) < 0.038,
        `geometry matches nav: ${px}, ${pz}: geometry ${hit?.point.y} / nav ${step.y}`,
      );
    }
  } finally {
    model.dispose();
  }
});
