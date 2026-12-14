import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { planRect, taiheHallSideGatePlans } from '../src/palace-museum/layout.js';
import { taiheHallSideGates, taiheHallPartitionWalls } from '../src/palace-museum/landmarks.js';

function mount(t) {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  return model.group;
}

function hit(object, origin, direction, far = Infinity) {
  return new THREE.Raycaster(
    new THREE.Vector3(...origin),
    new THREE.Vector3(...direction),
    0,
    far,
  ).intersectObject(object, true)[0];
}

test('太和殿中右门与中左门保留原图坐标，替换原孤立屋顶体块', (t) => {
  const group = mount(t);
  const oldBodies = group.getObjectByName('palace-plan-body');
  const matrix = new THREE.Matrix4();
  const oldCenter = new THREE.Vector3();
  for (const { id, rect } of taiheHallSideGatePlans) {
    const gate = group.getObjectByName(`palace-architecture-${id}`);
    const { min, max } = planRect(...rect);
    const x = (min.x + max.x) / 2,
      z = (min.z + max.z) / 2;
    assert.ok(gate, `${id}为独立门殿`);
    assert.ok(Math.abs(gate.position.x - x) < 1e-6);
    assert.ok(Math.abs(gate.position.z - z) < 1e-6);
    assert.equal(gate.position.y, 0);
    assert.equal(gate.userData.structure.roofType, 'gableHip');
    assert.equal(gate.userData.structure.bays, 3);
    for (let i = 0; i < oldBodies.count; i++) {
      oldBodies.getMatrixAt(i, matrix);
      oldCenter.setFromMatrixPosition(matrix);
      assert.ok(Math.hypot(oldCenter.x - x, oldCenter.z - z) > 0.1, '旧实心体块不与新门重复');
    }
  }
});

test('两座门三个门间均为真实贯通通道，南北阶梯齐接门台', (t) => {
  const group = mount(t);
  for (const spec of taiheHallSideGates) {
    const gate = group.getObjectByName(`palace-architecture-${spec.id}`);
    for (const x of [-spec.width * 0.26, 0, spec.width * 0.26]) {
      const obstruction = hit(
        group,
        [spec.center.x + x, spec.baseHeight + 1.6, spec.center.z + 15],
        [0, 0, -1],
        30,
      );
      assert.ok(!obstruction, `门间不被旧体块、门窗条或卡墙封死：${obstruction?.object.name}`);
    }
    const stairs = gate.getObjectByName(`palace-architecture-${spec.id}-stone`);
    for (const side of [-1, 1]) {
      let previous = 0;
      for (let i = 0; i < 13; i++) {
        const z = spec.center.z + side * (spec.depth * 0.45 + (13 - i - 0.5) * 0.4);
        const step = hit(stairs, [spec.center.x, 20, z], [0, -1, 0]);
        assert.ok(step && step.point.y > previous + 0.01, '前后踏步均单调上升');
        previous = step.point.y;
      }
      assert.ok(Math.abs(previous - spec.baseHeight) < 0.01, '最高一级与门台齐平');
    }
  }
});

test('两侧卡墙沿三台逐级升高，门外接长庑、门内接太和殿', (t) => {
  const group = mount(t);
  const terrain = [
    'palace-ground',
    'palace-terrace-tier-1',
    'palace-terrace-tier-2',
    'palace-terrace-tier-3',
  ].map((name) => group.getObjectByName(name));
  for (const side of ['west', 'east']) {
    const inner = taiheHallPartitionWalls.filter(({ id }) =>
      id.startsWith(`taihe-hall-${side}-inner-wall-`),
    );
    assert.equal(inner.length, 4);
    for (const [i, spec] of inner.entries()) {
      const wall = group.getObjectByName(`palace-architecture-${spec.id}`);
      const bounds = new THREE.Box3().setFromObject(wall);
      assert.ok(Math.abs(spec.center.y - (8.13 * i) / 3) < 1e-6);
      assert.ok(Math.abs(bounds.min.y - spec.center.y) < 0.001, '墙根与所在台面齐平');
      const sample = terrain
        .map((object) => hit(object, [spec.center.x, 20, spec.center.z + 1.5], [0, -1, 0]))
        .filter(Boolean)
        .sort((a, b) => b.point.y - a.point.y)[0];
      assert.ok(Math.abs(sample.point.y - bounds.min.y) < 0.001, '墙段有真实地面或台面承托');
      assert.ok(
        hit(wall, [spec.center.x, spec.center.y + 1.6, spec.center.z + 3], [0, 0, -1], 6),
        '连墙确实隔开前后院落',
      );
      if (i > 0) {
        const previous = new THREE.Box3().setFromObject(
          group.getObjectByName(`palace-architecture-${inner[i - 1].id}`),
        );
        assert.ok(
          bounds.min.x <= previous.max.x && bounds.max.x >= previous.min.x,
          '墙段端部连续无缝',
        );
      }
    }
    const outer = group.getObjectByName(`palace-architecture-taihe-hall-${side}-outer-wall`);
    assert.ok(outer, '门外接向原有长庑轴线');
  }
});
