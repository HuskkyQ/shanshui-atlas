import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { majorBuildings, replacedRoofRects } from '../src/palace-museum/landmarks.js';
import { planPoint } from '../src/palace-museum/layout.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { sidePalaceBuildings, yanxiPoolRect } from '../src/palace-museum/side-palace-plan.js';

test('东西宫苑八处各有独立景点，灵沼轩保有真实券洞和下沉干池', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const { group } = model;
  group.updateMatrixWorld(true);

  for (const { id, viewId, rect, rear } of sidePalaceBuildings) {
    const building = majorBuildings.find((entry) => entry.id === id);
    const object = group.getObjectByName(`palace-architecture-${id}`);
    assert.equal(building.viewId, viewId);
    assert.equal(object.position.x, building.center.x);
    assert.equal(object.position.z, building.center.z);
    assert.ok(replacedRoofRects.has(rect.join(',')));
    if (rear) assert.ok(replacedRoofRects.has(rear.rect.join(',')));
    if (id !== 'yanxi-palace') {
      for (const kind of ['roof', 'wood', 'platform-steps'])
        assert.ok(object.getObjectByName(`${object.name}-${kind}`)?.isMesh);
    }
  }

  const pavilion = group.getObjectByName('palace-architecture-yanxi-palace');
  assert.equal(pavilion.getObjectByName(`${pavilion.name}-roof`), undefined);
  assert.ok(pavilion.getObjectByName(`${pavilion.name}-lingzhao-iron`)?.isMesh);
  const [west, north] = yanxiPoolRect;
  const { x, z } = planPoint(west, north);
  const ray = new THREE.Raycaster(
    new THREE.Vector3(x + 2.6, 0.3, z + 5),
    new THREE.Vector3(0, -1, 0),
  );
  const [bed] = ray.intersectObject(group, true);
  assert.match(bed.object.name, /lingzhao-pool-bed$/);
  assert.ok(bed.point.y < -1);

  const stone = pavilion.getObjectByName(`${pavilion.name}-lingzhao-stone`);
  const south = new THREE.Vector3(0, 0, -1);
  ray.set(pavilion.position.clone().add(new THREE.Vector3(0, 2, 4.3)), south);
  assert.equal(ray.intersectObject(stone).length, 0, '明间拱券贯通');
  ray.set(pavilion.position.clone().add(new THREE.Vector3(2.4, 2, 4.3)), south);
  assert.ok(ray.intersectObject(stone).length > 0, '窗间保有承重石墙');
});
