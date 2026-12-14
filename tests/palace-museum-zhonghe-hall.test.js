import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  createPalaceArchitecture,
  disposePalaceArchitecture,
} from '../src/palace-museum/architecture.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';

const spec = majorBuildings.find(({ id }) => id === 'zhonghe-hall');

function mount(t) {
  const hall = createPalaceArchitecture(spec);
  t.after(() => disposePalaceArchitecture(hall));
  return hall;
}

function hit(hall, origin, direction, far = Infinity) {
  return new THREE.Raycaster(origin, direction, 0, far).intersectObject(hall, true)[0];
}

test('中和殿四面外廊贯通，南面次间是格扇，其他三面次间为砖槛墙', (t) => {
  const hall = mount(t);
  const roof = hall.getObjectByName(`${hall.name}-roof`);
  roof.geometry.computeBoundingBox();
  const peak = hit(hall, new THREE.Vector3(0, 24, 0), new THREE.Vector3(0, -1, 0));
  assert.equal(peak?.object.name, `${hall.name}-gold`, '中央宝顶高于屋面');
  assert.ok(peak.point.y > roof.geometry.boundingBox.max.y + 1);
  const down = new THREE.Vector3(0, -1, 0);
  const half = spec.columnWidth / 2;
  for (const [x, z] of [
    [0, half + 0.7],
    [half / 12, half + 1.28],
  ]) {
    const top = hit(hall, new THREE.Vector3(x, 20, z), down);
    assert.match(top?.object.name, /-(roof|tile)$/, '斗栱与竖匾位于屋面下方');
  }
  const up = new THREE.Vector3(0, 1, 0);
  for (const [index, turn] of [0, Math.PI / 2, Math.PI, -Math.PI / 2].entries()) {
    const direction = new THREE.Vector3(0, 0, -1).applyAxisAngle(up, turn);
    const origin = (x, y) => new THREE.Vector3(x, spec.baseHeight + y, 13).applyAxisAngle(up, turn);
    assert.equal(hit(hall, origin(1.1, 2.2), direction, 3.5), undefined, '檐柱与门扇之间留外廊');
    const door = hit(hall, origin(1.1, 2.2), direction, 5);
    assert.match(door?.object.name, /-(wood|screen|dark)$/);
    for (const x of [-6.2, 6.2]) {
      const base = hit(hall, origin(x, 0.5), direction, 5);
      assert.match(base?.object.name, index === 0 ? /-(wood|screen|gold)$/ : /-zhonghe-brick$/);
    }
  }
});

test('中和殿北侧同一外檐线上有六根独立柱身和柱础', (t) => {
  const hall = mount(t);
  const wood = hall.getObjectByName(`${hall.name}-wood`);
  const stone = hall.getObjectByName(`${hall.name}-stone`);
  const half = spec.columnWidth / 2;
  const north = -half - 1;
  const inward = new THREE.Vector3(0, 0, 1);
  for (const position of [-1, -0.73, -0.3, 0.3, 0.73, 1]) {
    const x = position * half;
    assert.ok(hit(wood, new THREE.Vector3(x, spec.baseHeight + 2, north), inward, 1.5));
    assert.ok(hit(stone, new THREE.Vector3(x, spec.baseHeight + 0.08, north), inward, 1.5));
  }
  for (const position of [-0.87, -0.5, 0, 0.5, 0.87]) {
    const origin = new THREE.Vector3(position * half, spec.baseHeight + 2, north);
    assert.equal(hit(wood, origin, inward, 1.5), undefined, '相邻柱身之间保留开敞外廊');
  }
});

test('中和殿南北御路与两侧宽阶、东西中央阶均接至殿台', (t) => {
  const hall = mount(t);
  const edge = (spec.columnWidth + 2.1) / 2;
  const run = 2.35;
  const up = new THREE.Vector3(0, 1, 0);
  const down = new THREE.Vector3(0, -1, 0);
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const northSouth = turn % Math.PI === 0;
    const sample = (x, offset) =>
      hit(hall, new THREE.Vector3(x, 3, edge + offset).applyAxisAngle(up, turn), down);
    for (const x of northSouth ? [-7, 7] : [0]) {
      let last = 0;
      for (let i = 0; i < 6; i++) {
        const step = sample(x, (run * (5.5 - i)) / 6);
        assert.equal(step?.object.name, `${hall.name}-zhonghe-steps`);
        assert.ok(step.point.y > last + 0.1);
        last = step.point.y;
      }
      assert.ok(Math.abs(last - spec.baseHeight) < 1e-5);
    }
    if (northSouth) {
      for (const t of [0.16, 0.53, 0.89]) {
        const slope = sample(0, run * t);
        assert.equal(slope?.object.name, `${hall.name}-platform-ramp`);
        assert.ok(slope.face.normal.y > 0.8 && slope.face.normal.y < 0.98);
        assert.ok(Math.abs(slope.point.y - THREE.MathUtils.lerp(spec.baseHeight, 0.035, t)) < 1e-5);
      }
    } else assert.equal(sample(7, run / 2), undefined);
  }
});
