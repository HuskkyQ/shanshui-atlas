import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { palaceBuildingViews, replacedRoofRects } from '../src/palace-museum/landmarks.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { northwestCornerPlinth, northwestCornerTower } from '../src/palace-museum/northwest-corner-tower-layout.js';

test('西北角楼替换旧屋面，内侧抱厦更深，宝顶和护城河采用馆方尺度', (t) => {
  const { group, dispose } = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(dispose);
  group.updateMatrixWorld(true);

  const { center, id, rect } = northwestCornerTower;
  assert.ok(replacedRoofRects.has(rect.join(',')));
  assert.equal(palaceBuildingViews.find((view) => view.viewId === id).name, '西北角楼');

  const tower = group.getObjectByName(`palace-architecture-${id}`);
  const roof = tower.getObjectByName(`${tower.name}-roof`);
  assert.ok(roof.isMesh);
  assert.ok(tower.getObjectByName(`${tower.name}-corner-tower-soffit`).isMesh);
  assert.equal(tower.userData.structure.eaves, 3);
  assert.equal(new THREE.Box3().setFromObject(tower).max.y, 27.5);
  const ray = new THREE.Raycaster();
  function downOn(mesh, x, z) {
    ray.set(new THREE.Vector3(x, 40, z), new THREE.Vector3(0, -1, 0));
    return ray.intersectObject(mesh, false)[0]?.point.y;
  }
  assert.ok(downOn(roof, center.x + 8.65, center.z + 0.33) > 15);
  assert.ok(downOn(roof, center.x + 0.33, center.z + 8.65) > 15);
  assert.equal(downOn(roof, center.x - 8.65, center.z + 0.33), undefined);
  assert.equal(downOn(roof, center.x + 0.33, center.z - 8.65), undefined);

  const westShore = center.x + northwestCornerPlinth.west - 20;
  const northShore = center.z + northwestCornerPlinth.north - 20;
  const moat = group.getObjectByName('palace-northwest-moat-water');
  for (const cut of [0.03, 51.97]) {
    assert.ok(downOn(moat, center.x + 43, northShore - cut) < 0);
    assert.ok(downOn(moat, westShore - cut, center.z + 43) < 0);
  }
  assert.equal(downOn(moat, center.x + 43, northShore - 52.03), undefined);
  assert.equal(downOn(moat, westShore + 0.03, center.z + 43), undefined);
});
