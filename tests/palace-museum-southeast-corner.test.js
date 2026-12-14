import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { planPoint } from '../src/palace-museum/layout.js';
import { replacedRoofRects } from '../src/palace-museum/landmarks.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import {
  southeastCornerMassingRect, southeastCornerTower, southeastCornerWallJoins,
} from '../src/palace-museum/southeast-corner-tower-layout.js';

test('东南角楼以朝宫内的大抱厦承接南城墙和东城墙', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const { group } = model;
  group.updateMatrixWorld(true);
  assert.ok(replacedRoofRects.has(southeastCornerMassingRect.join(',')));

  const { center, id } = southeastCornerTower;
  const tower = group.getObjectByName(`palace-architecture-${id}`);
  assert.equal(new THREE.Box3().setFromObject(tower).max.y, 27.5);
  const roof = tower.getObjectByName(`${tower.name}-roof`);
  const deck = tower.getObjectByName(`${tower.name}-corner-tower-walkway`);
  const wall = group.getObjectByName('palace-plan-rampart');
  const ray = new THREE.Raycaster();
  function height(mesh, x, z) {
    ray.set(new THREE.Vector3(x, 42, z), new THREE.Vector3(0, -1, 0));
    return ray.intersectObject(mesh, false)[0]?.point.y;
  }
  assert.ok(height(roof, center.x - 8.65, center.z + 0.33) > 15, '西面大抱厦');
  assert.ok(height(roof, center.x + 0.33, center.z - 8.65) > 15, '北面大抱厦');
  assert.equal(height(roof, center.x + 8.65, center.z + 0.33), undefined, '东面小抱厦');
  assert.equal(height(roof, center.x + 0.33, center.z + 8.65), undefined, '南面小抱厦');

  const south = planPoint(southeastCornerWallJoins.south, 1685);
  const east = planPoint(1152.5, southeastCornerWallJoins.east);
  const plinth = tower.getObjectByName(`${tower.name}-corner-tower-masonry`);
  for (const [join, dx, dz] of [[south, 0.36, 0], [east, 0, 0.36]]) {
    assert.ok(height(wall, join.x - dx, join.z - dz) > 9.89);
    assert.ok(height(plinth, join.x + dx, join.z + dz) > 9.89);
    assert.ok(height(deck, join.x - dx, join.z - dz) > 10.07);
    assert.ok(height(deck, join.x + dx, join.z + dz) > 10.07);
  }
});
