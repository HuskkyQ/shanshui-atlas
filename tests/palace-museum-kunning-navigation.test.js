import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createPalaceArchitecture,
  disposePalaceArchitecture,
} from '../src/palace-museum/architecture.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { createKunningNavigation } from '../src/palace-museum/kunning-walk.js';
import { imperialGardenSouthLayout } from '../src/palace-museum/garden-south-layout.js';
import { addImperialGardenSouth } from '../src/palace-museum/garden-south.js';
import {
  kunningNorthCourtEdge,
  kunningNorthStairLayout,
} from '../src/palace-museum/kunning-court.js';

const spec = majorBuildings.find(({ id }) => id === 'kunning-palace');
const gate = majorBuildings.find(({ id }) => id === 'kunning-gate');
const nav = createKunningNavigation(spec, gate);
const upper = spec.center.y + 0.032;
const deck = spec.center.y + spec.baseHeight + 0.11;

test('从南院走过东西穿堂后，脚下依次是台面、穿堂铺板和北廊', () => {
  const south = nav.locate(nav.spawn.x, nav.spawn.z);
  for (const side of ['west', 'east']) {
    const aligned = nav.move(south, nav.passages[side] - south.x, 0);
    assert.ok(Math.abs(aligned.x - nav.passages[side]) < 0.01);
    const inside = nav.move(aligned, 0, spec.center.z - aligned.z);
    assert.ok(Math.abs(inside.z - spec.center.z) < 0.01);
    assert.equal(inside.y, deck);
    assert.equal(inside.roadId, `kunning-${side}-passage`);
    const rear = nav.move(inside, 0, kunningNorthCourtEdge + 2 - inside.z);
    assert.equal(rear.roadId, 'kunning-rear-court');
    assert.equal(rear.y, upper);
    const back = nav.move(rear, 0, south.z - rear.z);
    assert.ok(Math.abs(back.z - south.z) < 0.01);
    assert.equal(back.y, upper);
  }
});

test('东穿堂窄门限制偏置行走，西穿堂同等偏置仍有通行余量', () => {
  const awayFromScreen = spec.center.z + 0.25;
  const inside = (side) => nav.locate(nav.passages[side] + 1.4, awayFromScreen);
  const west = nav.move(inside('west'), 0, -5.4);
  const east = nav.move(inside('east'), 0, -5.4);
  assert.ok(west.z < east.z - 2);
  const blocked = nav.move(nav.locate(nav.passages.east, spec.center.z), -20, 0);
  assert.ok(blocked.x > spec.center.x + 25);
});

test('北院与两列台阶相接，丹陛及两端琉璃栏墙阻止走落台基', () => {
  const stairs = kunningNorthStairLayout(spec.center.x, kunningNorthCourtEdge, spec.center.y);
  for (const sign of [-1, 1]) {
    const x = spec.center.x + sign * 5.7;
    const top = nav.locate(x, stairs.topZ + 2);
    const middle = nav.move(top, 0, (stairs.footZ + stairs.topZ) / 2 - top.z);
    assert.equal(middle.roadId, 'kunning-north-stairs');
    assert.ok(middle.y > 1.3 && middle.y < 1.8);
    const bottom = nav.move(middle, 0, stairs.footZ - 1 - middle.z);
    assert.equal(bottom.roadId, 'kunning-lower-court');
    assert.equal(bottom.y, 0.035);
    assert.equal(nav.move(bottom, 0, top.z - bottom.z).y, upper);
  }
  for (const x of [spec.center.x, nav.passages.west, nav.passages.east]) {
    const upperPlatform = nav.locate(x, stairs.topZ + 2);
    const stop = nav.move(upperPlatform, 0, -12);
    assert.ok(stop.z > stairs.topZ + 0.3);
    assert.equal(stop.y, upper);
  }
});

test('从坤宁宫北院沿侧阶穿过坤宁门，门扇限制偏置通行', () => {
  const south = nav.locate(gate.center.x + 2.32, gate.center.z + 8.2);
  const porch = nav.move(south, 0, -5.3);
  assert.equal(porch.roadId, 'kunning-gate-passage');
  const blocked = nav.move(porch, 0, -5);
  assert.ok(blocked.z > gate.center.z + 1.4);
  const centered = nav.move(blocked, -2.32, 0);
  const through = nav.move(centered, 0, gate.center.z - 2.8 - centered.z);
  assert.ok(Math.abs(through.z - (gate.center.z - 2.8)) < 0.01);
  const northFlight = nav.move(through, 2.32, 0);
  const garden = nav.move(northFlight, 0, -6.2);
  assert.equal(garden.roadId, 'kunning-garden-entrance');
  assert.equal(garden.y, 0.035);
});

test('坤宁门保持中轴通透，南向槛窗与北向红墙各有对应的立面', (t) => {
  const hall = createPalaceArchitecture(gate);
  t.after(() => disposePalaceArchitecture(hall));
  hall.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  function hits(x, side) {
    ray.set(new THREE.Vector3(x, gate.baseHeight + 2, side * 13), new THREE.Vector3(0, 0, -side));
    return ray.intersectObject(hall, true);
  }
  assert.equal(hits(0, 1).length, 0);
  assert.ok(hits(2.4, 1).some(({ object }) => object.name.endsWith('gate-door-leaf')));
  assert.match(hits(6.3, 1)[0].object.name, /(?:lattice|recess)$/);
  assert.match(hits(6.3, -1)[0].object.name, /kunning-door$/);
});

test('御花园南段可绕过香炉走到天一门前，横路连通且花坛会阻挡通行', () => {
  const garden = imperialGardenSouthLayout(gate);
  const entry = nav.locate(garden.x, garden.south - 1);
  const incense = nav.move(entry, 0, -22);
  assert.equal(incense.roadId, 'kunning-garden-axis');
  assert.ok(incense.z >= garden.burnerZ + 1.2);
  const besideIncense = nav.move(incense, 2.08, 0);
  const tianyi = nav.move(besideIncense, 0, -24);
  assert.equal(tianyi.roadId, 'tianyi-gate-stairs');
  assert.ok(tianyi.z > garden.tianyi.front + 0.25);
  assert.ok(tianyi.z < garden.tianyi.front + 0.46);
  assert.equal(tianyi.y, garden.tianyi.floor);
  const crossing = nav.locate(garden.x + 2, garden.crossZ);
  const east = nav.move(crossing, 11, 0);
  assert.ok(east.x > garden.x + 12.9);
  assert.ok(nav.move(east, 0, -7).z > garden.beds[3].front);
});

test('御花园南段的园路接到坤宁门北阶，重做花坛和天一门有独立几何', (t) => {
  const group = new THREE.Group();
  const garden = imperialGardenSouthLayout(gate);
  const dispose = addImperialGardenSouth(group, garden);
  t.after(dispose);
  group.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(
    new THREE.Vector3(garden.x, 4, garden.south - 0.3),
    new THREE.Vector3(0, -1, 0),
  );
  const hit = ray.intersectObject(group, true)[0];
  assert.equal(hit.object.name, 'palace-garden-axis-stone');
  assert.ok(Math.abs(hit.point.y - 0.035) < 0.005);
  assert.equal(group.getObjectByName('palace-garden-planter-earth').count, 4);
  const tianyi = group.getObjectByName('palace-garden-south-tianyi');
  ray.set(new THREE.Vector3(garden.x + 2.36, 2, garden.north + 1), new THREE.Vector3(0, 0, -1));
  assert.ok(ray.intersectObject(tianyi, true).some(({ object }) => object.name.endsWith('-leaf')));
});

test('从御花园走过天一门，绕开院树抵达钦安殿丹陛前', (t) => {
  const garden = imperialGardenSouthLayout(gate);
  const { qinanCourt: court, tianyi } = garden;
  const group = new THREE.Group();
  t.after(addImperialGardenSouth(group, garden));
  group.updateMatrixWorld(true);
  let state = nav.locate(nav.qinanSpawn.x, nav.qinanSpawn.z);
  const walkTo = (x, z) => {
    state = nav.move(state, x - state.x, z - state.z);
    assert.ok(Math.hypot(state.x - x, state.z - z) < 0.001);
    const ray = new THREE.Raycaster(new THREE.Vector3(x, state.y + 0.045, z), new THREE.Vector3(0, -1, 0));
    const ground = ray.intersectObject(group, true)[0];
    assert.ok(ground && Math.abs(ground.point.y - state.y) < 0.025, state.roadId);
  };
  walkTo(court.x, tianyi.stairSouth - 0.75);
  assert.equal(state.roadId, 'tianyi-gate-stairs');
  assert.ok(state.y > 0.35 && state.y < 0.45);
  walkTo(court.x, tianyi.front - 0.5);
  assert.equal(state.roadId, 'tianyi-gate-passage');
  walkTo(court.x, court.centerZ + 22.5);
  assert.equal(state.roadId, 'qinan-court-axis');
  assert.ok(nav.move(state, 0, -5).z > court.trees[0].z + court.trees[0].radius);
  walkTo(court.x + 2.5, court.centerZ + 22.1);
  walkTo(court.x + 2.5, court.centerZ + 17.7);
  walkTo(court.x, court.centerZ + 16.5);
  walkTo(court.x, court.hallFront + 0.65);
  assert.equal(state.y, court.floor);
  assert.ok(nav.move(state, 0, -3).z > court.hallFront + 0.24);
  assert.ok(nav.move(state, -40, 0).x > court.x - court.wallHalf);
});
