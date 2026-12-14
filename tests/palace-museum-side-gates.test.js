import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { palaceBuildingViews, replacedRoofRects } from '../src/palace-museum/landmarks.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { palacePhotos } from '../src/palace-museum/photos.js';
import { sidePalaceGates } from '../src/palace-museum/side-palace-gates-plan.js';
import { eastSixPlans } from '../src/palace-museum/east-six-plan.js';
import { westSixGates } from '../src/palace-museum/west-six-plan.js';
import { zhaigongGate } from '../src/palace-museum/zhaigong-layout.js';

test('东西宫苑的宫门和穿堂保留各自门扇状态，旧宫墙不封住当前门道', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const { group } = model;
  group.updateMatrixWorld(true);
  const south = new THREE.Vector3(0, 0, -1);
  const ray = new THREE.Raycaster();
  for (const { id, viewId, name, gate } of sidePalaceGates) {
    assert.equal(palaceBuildingViews.find((view) => view.viewId === viewId).name, name);
    const building = group.getObjectByName(`palace-architecture-${id}`);
    const { x, z } = building.position;
    assert.ok(building.getObjectByName(`${building.name}-roof`)?.isMesh);
    const reach = gate.type === 'ceremonial' ? 15 : 6;
    const courtGate = [...eastSixPlans.map(({ gate }) => gate), ...westSixGates, zhaigongGate].find((spec) => spec.id === id);
    ray.set(new THREE.Vector3(x + 0.45, 2, z + reach), south);
    ray.far = reach + (courtGate ? courtGate.roofDepth / 2 + 0.3 : 5);
    const [hit] = ray.intersectObject(group, true);
    if (gate.open) assert.equal(hit?.object.name, undefined, `${name}明间贯通`);
    else assert.equal(hit.object.name, `${building.name}-kunning-gate-door-leaf`);

    const { src, sourceImage, sourceUrl, alt } = palacePhotos[viewId];
    assert.match(alt, new RegExp(name));
    assert.equal(new URL(courtGate ? sourceUrl : sourceImage).protocol, 'https:');
    assert.equal(readFileSync(new URL(src)).readUInt16BE(0), 0xffd8);
  }
  assert.ok(replacedRoofRects.has('411,488,471,501'));
  assert.ok(replacedRoofRects.has('431,510,466,538'));
});
