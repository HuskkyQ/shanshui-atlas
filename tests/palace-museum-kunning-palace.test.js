import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createPalaceArchitecture,
  disposePalaceArchitecture,
} from '../src/palace-museum/architecture.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';

test('坤宁宫东一次间开门、明间设窗，南外廊有后退的侧墙和门洞', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'kunning-palace');
  const hall = createPalaceArchitecture({ ...spec, detail: 'coarse' });
  t.after(() => disposePalaceArchitecture(hall));
  hall.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  function hit(x, y, z, dz) {
    return hits(x, y, z, dz)[0];
  }
  function hits(x, y, z, dz) {
    ray.set(new THREE.Vector3(x, y, z), new THREE.Vector3(0, 0, dz));
    return ray.intersectObject(hall, true);
  }
  const door = hit(spec.width * 0.108, 2.3, 18, -1);
  assert.equal(door?.object.name, hall.name + '-kunning-door');
  const window = hit(0, 2.6, 18, -1);
  assert.equal(window?.object.name, hall.name + '-kunning-paper');
  assert.equal(hit(0, 1.65, 18, -1)?.object.name, hall.name + '-kunning-recess');
  const porchFace = spec.depth * 0.36;
  assert.ok(door.point.z < porchFace - 2.55, 'board door is recessed behind the veranda');
  assert.ok(window.point.z < porchFace - 2.7, 'window sits behind the outer colonnade');
  for (const [z, height] of [
    [porchFace - 1.4, spec.baseHeight],
    [porchFace + 1.6, spec.baseHeight],
    [porchFace + 2, spec.baseHeight * 0.52],
  ]) {
    ray.set(new THREE.Vector3(3, 2, z), new THREE.Vector3(0, -1, 0));
    const tread = ray.intersectObject(hall, true)[0];
    assert.equal(tread?.object.name, hall.name + '-kunning-stone');
    assert.ok(
      Math.abs(tread.point.y - height) < 0.001,
      'veranda floor and lower step are distinct',
    );
  }
  const columnLine = spec.width * 0.89;
  for (const side of [-1, 1]) {
    assert.equal(
      hit(side * (columnLine * 0.082 + 0.41), 2.3, 18, -1)?.object.name,
      hall.name + '-kunning-column',
      'the outer veranda has substantial round columns',
    );
  }
  const westEntry = hit(-columnLine * 0.36, 2.3, 18, -1);
  assert.ok(
    westEntry && westEntry.point.z < porchFace - 4,
    'west doorway retains a recessed landing',
  );
  const passageLeft = columnLine * 0.409 + 0.26;
  const passageRight = columnLine * 0.5 - 0.47;
  const passageCenter = (passageLeft + passageRight) / 2;
  assert.equal(
    hit(passageCenter, 2.3, porchFace + 1, -1),
    undefined,
    'the easternmost passage remains open at walking height',
  );
  assert.equal(
    hit(columnLine * 0.374, 2.6, 18, -1)?.object.name,
    hall.name + '-kunning-paper',
    'the bay before the passage is a closed window bay',
  );
  const portalHits = hits(passageCenter, spec.baseHeight + 4.4, porchFace + 1, -1)
    .filter(({ object }) => object.name === hall.name + '-kunning-door')
    .map(({ point }) => point.z);
  const portalPlanes = [...new Set(portalHits.map((z) => z.toFixed(3)))].map(Number);
  assert.equal(portalPlanes.length, 3, 'the passage has distinct front, inner, and far portals');
  assert.ok(
    Math.max(...portalPlanes) - Math.min(...portalPlanes) > 10,
    'the passage portals preserve visible depth',
  );
  const screenJamb = hit(passageCenter + (passageRight - passageLeft) * 0.28, 2.3, porchFace + 1, -1);
  assert.ok(screenJamb?.point.z > -4 && screenJamb.point.z < -2, 'the red screen is recessed inside the east passage');
  ray.set(new THREE.Vector3(passageCenter, 2.3, porchFace - 1), new THREE.Vector3(1, 0, 0));
  assert.equal(ray.intersectObject(hall, true)[0]?.object.name, hall.name + '-kunning-end-panel');
  const sashHeight = spec.baseHeight + spec.wallHeight - 2.86;
  const sash = hit(3, sashHeight, 18, -1);
  assert.equal(sash?.object.name, hall.name + '-kunning-lattice');
  assert.ok(sash.point.z > porchFace - 0.46, 'open sash projects almost to the column line');

  const westPassageLeft = -columnLine * 0.5 + 0.47;
  const westPassageRight = -columnLine * 0.409 - 0.26;
  const westPassageCenter = (westPassageLeft + westPassageRight) / 2;
  assert.equal(
    hit(westPassageCenter + (westPassageRight - westPassageLeft) * 0.28, 2.3, porchFace + 1, -1),
    undefined,
    'the west passage remains broad through the middle and at the exit',
  );

  assert.equal(hall.userData.loadDetails(), true);
  const meshes = hall.children;
  assert.ok(meshes.some(({ name }) => name === hall.name + '-tile'));
  for (const mesh of meshes)
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite), mesh.name);
});
