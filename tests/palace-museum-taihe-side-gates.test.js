import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { planRect, taiheGalleryPlans, taiheSideGatePlans } from '../src/palace-museum/layout.js';

function mount(t) {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  return model.group;
}

function architecture(group, id) {
  return group.getObjectByName(`palace-architecture-${id}`);
}

function planCenter(rect) {
  const { min, max } = planRect(...rect);
  return { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2 };
}

test('贞度门与昭德门中心、轮廓遵循官方图，并位于太和门东西两侧', (t) => {
  const group = mount(t);
  const major = group.getObjectByName('palace-major-buildings');
  const taihe = architecture(group, 'taihe-gate');
  assert.ok(taihe);

  const gateGroups = taiheSideGatePlans.map(({ id, rect }, index) => {
    const gate = architecture(group, id);
    const expected = planCenter(rect);
    assert.ok(gate, `${id} geometry exists`);
    assert.ok(Math.abs(gate.position.x - expected.x) < 1e-6);
    assert.ok(Math.abs(gate.position.z - expected.z) < 1e-6);
    const footprint = new THREE.Box3().setFromObject(gate);
    const plan = planRect(...rect);
    // Roofs and front steps intentionally project beyond the source footprint,
    // but the projection must remain a bounded architectural margin.
    assert.ok(footprint.min.x >= plan.min.x - 4.5);
    assert.ok(footprint.max.x <= plan.max.x + 4.5);
    assert.ok(footprint.min.z >= plan.min.z - 3);
    assert.ok(footprint.max.z <= plan.max.z + 3.5);
    assert.ok(
      gate.position.z < taihe.position.z,
      'both side gates stay north of the Wumen forecourt',
    );
    return gate;
  });
  assert.ok(gateGroups[0].position.x < taihe.position.x);
  assert.ok(gateGroups[1].position.x > taihe.position.x);
  assert.equal(major.children.filter(({ name }) => /zhendu|zhaode/.test(name)).length, 2);
});

test('两门保留单檐开敞柱廊、内退中央闭门、落地台基与无中线栏杆', (t) => {
  const group = mount(t);
  for (const { id } of taiheSideGatePlans) {
    const gate = architecture(group, id);
    const structure = gate.userData.structure;
    assert.equal(structure.eaves, 1);
    assert.equal(structure.bays, 3);
    assert.equal(structure.depthBays, 3);
    assert.equal(structure.baseHeight, 2.1);
    for (const kind of ['stone', 'wood', 'dark', 'roof'])
      assert.ok(gate.getObjectByName(`palace-architecture-${id}-${kind}`), `${id} ${kind}`);

    const stone = gate.getObjectByName(`palace-architecture-${id}-stone`);
    const wood = gate.getObjectByName(`palace-architecture-${id}-wood`);
    const dark = gate.getObjectByName(`palace-architecture-${id}-dark`);
    const stoneBox = new THREE.Box3().setFromObject(stone);
    const woodBox = new THREE.Box3().setFromObject(wood);
    const darkBox = new THREE.Box3().setFromObject(dark);
    assert.ok(stoneBox.min.y <= 0.01, 'front steps and platform reach ground');
    assert.ok(
      woodBox.max.z > darkBox.max.z + 1,
      'front column line is ahead of recessed closed door',
    );

    // The approach centre must remain clear of the side balustrade.  Test the
    // merged stone vertices in the local model coordinates, excluding the
    // central stair run which starts farther forward.
    const positions = stone.geometry.attributes.position;
    let centerRail = false;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        y = positions.getY(i),
        z = positions.getZ(i);
      if (Math.abs(x) < 0.22 && y > 0.4 && z > 3 && z < 4.2) centerRail = true;
    }
    assert.equal(centerRail, false, 'no railing closes the central approach');
  }
});

test('四段连庑按官方墙轴线连接两门与太和门，旧墙不穿过门体', (t) => {
  const group = mount(t);
  const major = group.getObjectByName('palace-major-buildings');
  const taihe = architecture(group, 'taihe-gate');
  const gateBoxes = taiheSideGatePlans.map(({ id }) =>
    new THREE.Box3().setFromObject(architecture(group, id)),
  );
  const taiheBox = new THREE.Box3().setFromObject(taihe);

  assert.equal(taiheGalleryPlans.length, 4);
  for (const { id, rect } of taiheGalleryPlans) {
    const gallery = architecture(group, id);
    assert.ok(gallery, `${id} geometry exists`);
    const expected = planCenter(rect);
    assert.ok(Math.abs(gallery.position.x - expected.x) < 1e-6);
    assert.ok(Math.abs(gallery.position.z - expected.z) < 1e-6);
    const box = new THREE.Box3().setFromObject(gallery);
    assert.ok(box.intersectsBox(taiheBox) || gateBoxes.some((gate) => box.intersectsBox(gate)));
  }

  const wall = group.getObjectByName('palace-plan-wall');
  const unit = new THREE.Box3(
    new THREE.Vector3(-0.5, -0.5, -0.5),
    new THREE.Vector3(0.5, 0.5, 0.5),
  );
  const matrix = new THREE.Matrix4();
  for (const { rect } of taiheSideGatePlans) {
    const plan = planRect(...rect);
    const gateVolume = new THREE.Box3(
      new THREE.Vector3(plan.min.x, 0, plan.min.z),
      new THREE.Vector3(plan.max.x, 15, plan.max.z),
    );
    for (let index = 0; index < wall.count; index++) {
      wall.getMatrixAt(index, matrix);
      assert.equal(unit.clone().applyMatrix4(matrix).intersectsBox(gateVolume), false);
    }
  }
  assert.equal(
    major.children.filter(({ userData }) => userData.structure?.variant === 'taihe-gallery').length,
    4,
  );
});
