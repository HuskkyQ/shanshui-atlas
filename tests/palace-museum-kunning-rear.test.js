import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createPalaceArchitecture,
  disposePalaceArchitecture,
} from '../src/palace-museum/architecture.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { planPoint } from '../src/palace-museum/layout.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

const palace = majorBuildings.find(({ id }) => id === 'kunning-palace');

test('坤宁宫北面三间各有四扇菱花门，两翼各自退到檐廊后方', (t) => {
  const hall = createPalaceArchitecture(palace);
  t.after(() => disposePalaceArchitecture(hall));
  hall.updateMatrixWorld(true);
  const face = palace.depth * 0.36;
  const width = palace.width * 0.89;
  const panel = hall.getObjectByName(`${hall.name}-kunning-north-panel`);
  const lattice = hall.getObjectByName(`${hall.name}-kunning-north-lattice`);
  const eastInfill = hall.getObjectByName(`${hall.name}-kunning-north-infill`);
  assert.ok(panel && lattice && eastInfill, '北檐必须建出独立于南檐的隔扇和退进墙面');
  const ray = new THREE.Raycaster();
  for (const [left, right] of [
    [-0.219, -0.082],
    [-0.082, 0.082],
    [0.082, 0.219],
  ]) {
    for (let leaf = 0; leaf < 4; leaf++) {
      const x = (left + ((right - left) * (leaf + 0.5)) / 4) * width;
      ray.set(new THREE.Vector3(x, palace.baseHeight + 1, -face - 2), new THREE.Vector3(0, 0, 1));
      const hit = ray.intersectObject(panel)[0];
      assert.ok(hit && hit.point.z < -face + 0.5, '北面格扇在外柱线附近');
    }
  }
  const infillBounds = new THREE.Box3().setFromObject(eastInfill);
  assert.ok(infillBounds.min.z > -face + 1.2, '东侧的浅色墙留出北外廊');
  assert.ok(infillBounds.min.x > width * 0.2, '浅色墙位于北立面的东段');
});

test('坤宁宫北台基由两侧踏步接通，丹陛与琉璃栏保留中央轴线', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const { group } = model;
  group.updateMatrixWorld(true);
  const topZ = planPoint(598, 469).z;
  const stair = group.getObjectByName('palace-kunning-north-treads');
  const carving = group.getObjectByName('palace-kunning-north-relief-stone');
  const rail = group.getObjectByName('palace-kunning-north-glaze');
  const paving = group.getObjectByName('palace-kunning-north-paving');
  assert.ok(stair && carving && rail && paving, '楼梯、丹陛、栏墙和北院铺地均在正式模型内');
  const ray = new THREE.Raycaster();
  for (const side of [-1, 1]) {
    for (let step = 0; step < 15; step++) {
      const z = topZ - 8.1 + (step + 0.5) * 0.54;
      ray.set(new THREE.Vector3(palace.center.x + side * 5, 8, z), new THREE.Vector3(0, -1, 0));
      const hit = ray.intersectObject(stair)[0];
      assert.ok(hit && Math.abs(hit.point.y - (3 * (step + 1)) / 15) < 1e-5, '踏步逐级连续');
    }
  }
  ray.set(new THREE.Vector3(palace.center.x, 8, topZ - 4), new THREE.Vector3(0, -1, 0));
  assert.ok(ray.intersectObject(carving).length, '中轴有连续的丹陛石面');
  assert.equal(ray.intersectObject(stair).length, 0, '丹陛不占用两列踏步');
  const chimney = group.getObjectByName('palace-kunning-west-chimney');
  assert.ok(chimney);
  const bounds = new THREE.Box3().setFromObject(chimney);
  assert.ok(Math.abs(bounds.min.y - 0.035) < 1e-5, '烟囱落到北侧下院地面');
  assert.ok(bounds.max.x < palace.center.x - palace.width / 2, '烟囱位于西暖殿外');
});
