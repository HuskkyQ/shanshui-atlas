import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { qianqingGatePlatform } from '../src/palace-museum/qianqing-gate-platform.js';
import { planPoint } from '../src/palace-museum/layout.js';

test('乾清门三组后檐门扇前有开敞柱廊，两侧影壁与台基可正常渲染', (t) => {
  const model = createPalaceMuseumModel();
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const gate = model.group.getObjectByName('palace-architecture-qianqing-gate');
  const spec = majorBuildings.find(({ id }) => id === 'qianqing-gate');
  const part = (kind) => gate.getObjectByName(`${gate.name}-${kind}`);
  for (const mesh of gate.children) {
    for (const attribute of [mesh.geometry.attributes.position, mesh.geometry.attributes.normal]) {
      assert.ok(attribute.array.every(Number.isFinite), mesh.name);
    }
  }

  const ray = new THREE.Raycaster();
  const { x, z } = spec.center;
  for (const offset of [-spec.columnWidth * 0.24, 0.6, spec.columnWidth * 0.24]) {
    ray.set(
      new THREE.Vector3(x + offset, spec.baseHeight + 2.9, z + spec.depth / 2),
      new THREE.Vector3(0, 0, -1),
    );
    const hit = ray.intersectObject(gate, true)[0];
    assert.equal(hit?.object, part('qianqing-door'), '沿开敞柱廊可以看到后檐门扇');
    assert.ok(hit.point.z < z - spec.columnDepth / 6, '前厅透视仍能看到北侧内的门扇');
  }
  const northColumnZ = z - spec.columnDepth / 2;
  const northHit = (offset, height = 2.9) => {
    ray.set(
      new THREE.Vector3(x + offset, spec.baseHeight + height, z - spec.depth),
      new THREE.Vector3(0, 0, 1),
    );
    return ray.intersectObject(gate, true)[0];
  };
  for (const position of [-0.5, -0.323, -0.12, 0.12, 0.323, 0.5]) {
    const hit = northHit(spec.columnWidth * position);
    assert.equal(hit?.object, part('qianqing-rear-column'), '北檐六根柱身可从甬道看见');
    assert.ok(hit.point.z < northColumnZ - 0.35);
  }
  for (const offset of [-spec.columnWidth * 0.24, 0.6, spec.columnWidth * 0.24]) {
    const hit = northHit(offset);
    assert.equal(hit?.object, part('qianqing-rear-door'), '柱后中央三间可见朱漆门扇');
    assert.ok(hit.point.z > northColumnZ + spec.columnDepth * 0.2, '门扇与柱列之间留出檐廊');
  }
  const doorHeight = (spec.roofTop - spec.roofRise - 1.57 - spec.baseHeight) * 0.75;
  assert.equal(northHit(0.6, doorHeight * 0.935)?.object, part('qianqing-rear-door'));
  for (const position of [-0.24, 0.24]) {
    assert.equal(
      northHit(spec.columnWidth * position, doorHeight * 0.935)?.object,
      part('qianqing-wood'),
    );
  }
  for (const position of [-0.41, 0.41]) {
    const hit = northHit(spec.columnWidth * position);
    assert.equal(hit?.object, part('qianqing-rear-plaster'));
    assert.ok(hit.point.z > northColumnZ + spec.columnDepth * 0.2, '梢间正墙也在檐廊后方');
  }

  const porchZ = northColumnZ + spec.columnDepth * 0.15;
  for (const position of [-0.323, -0.12, 0.12, 0.323]) {
    ray.set(
      new THREE.Vector3(x + spec.columnWidth * position, spec.baseHeight + 2.9, porchZ),
      new THREE.Vector3(0, 0, 1),
    );
    const [jamb] = ray.intersectObject(gate, true);
    assert.equal(jamb?.object, part('qianqing-wood'), '廊内各间以木门框收口');
  }
  for (const side of [-1, 1]) {
    const porchX = x + side * spec.columnWidth * 0.41;
    for (const [height, kind] of [
      [2.9, 'qianqing-rear-plaster'],
      [0.6, 'qianqing-brick'],
    ]) {
      ray.set(
        new THREE.Vector3(porchX, spec.baseHeight + height, porchZ),
        new THREE.Vector3(side, 0, 0),
      );
      const [hit] = ray.intersectObject(gate, true);
      assert.equal(hit?.object, part(kind), '檐廊两端由垂直侧墙围合，灰砖墙裙延伸至转角');
      assert.ok(hit.face.normal.x * side < -0.99);
    }
    ray.set(new THREE.Vector3(porchX, spec.baseHeight + 0.6, porchZ), new THREE.Vector3(0, -1, 0));
    const [floor] = ray.intersectObject(gate, true);
    assert.ok(floor.point.y > spec.baseHeight && floor.point.y < spec.baseHeight + 0.04);
    ray.set(new THREE.Vector3(porchX, spec.baseHeight + 2.9, porchZ), new THREE.Vector3(0, 1, 0));
    const [ceiling] = ray.intersectObject(gate, true);
    assert.equal(ceiling?.object, part('bracket-dark'), '檐廊上方能看到檐底');
  }

  for (const side of [-1, 1]) {
    ray.set(
      new THREE.Vector3(x + side * (spec.columnWidth / 2 + 9), 4, z + spec.depth),
      new THREE.Vector3(0, 0, -1),
    );
    assert.ok(ray.intersectObject(part('qianqing-screen-wall')).length, '八字斜墙独立成形');
    const wall = part('qianqing-court-wall');
    ray.set(new THREE.Vector3(x + side * 46, 4.5, z + spec.depth), new THREE.Vector3(0, 0, -1));
    assert.ok(ray.intersectObject(wall).length, '影壁外侧接上连续立墙');
    ray.set(
      new THREE.Vector3(x + side * 46, 10, z + spec.depth * 0.64),
      new THREE.Vector3(0, -1, 0),
    );
    assert.equal(ray.intersectObject(wall).length, 0, '墙身以外保留广场空地');
  }
  const { front, back, stairRun } = qianqingGatePlatform;
  const frontZ = z + spec.depth * front;
  function heightAt(object, px, pz) {
    ray.set(new THREE.Vector3(px, 5, pz), new THREE.Vector3(0, -1, 0));
    return ray.intersectObject(object)[0]?.point.y;
  }
  assert.ok(heightAt(part('platform-ramp'), x, frontZ + stairRun * 0.3) > 0.9);
  assert.ok(heightAt(part('platform-ramp'), x, frontZ + stairRun * 0.9) < 0.3);
  for (const dx of [-7, -3, 3, 7]) {
    assert.ok(heightAt(part('qianqing-tread'), x + dx, frontZ + 0.15) > 1.49);
    assert.ok(heightAt(part('qianqing-tread'), x + dx, frontZ + stairRun - 0.15) < 0.2);
  }
  // The broad side flights are public approaches from the south square.  The
  // landing between the two flights contains the lions, but neither that
  // enclosure nor the balustrade may intrude into the outer stair corridor.
  const outerMin = qianqingGatePlatform.outerStart + 0.13;
  const outerMax = qianqingGatePlatform.outerEnd - 0.13;
  const lionHalf = 1.83 / 2;
  assert.ok(
    qianqingGatePlatform.lionX + lionHalf < outerMin,
    '石狮应位于外侧楼梯以内侧的独立平台，不得占用楼梯走线',
  );
  assert.ok(
    qianqingGatePlatform.lionX - lionHalf > qianqingGatePlatform.innerRail,
    '石狮与内侧楼梯之间应保留落脚平台',
  );
  for (const side of [-1, 1]) {
    for (const offset of [outerMin + 0.2, (outerMin + outerMax) / 2, outerMax - 0.2]) {
      for (const y of [0.18, 0.62, 1.05, 1.75]) {
        ray.set(
          new THREE.Vector3(x + side * offset, y, frontZ + stairRun + 4),
          new THREE.Vector3(0, 0, -1),
        );
        const blocking = ray
          .intersectObjects(
            [part('platform-rails'), part('qianqing-bronze'), part('platform-body')],
            false,
          )
          .filter(({ point }) => point.z > frontZ + 0.4);
        assert.equal(blocking.length, 0, '从广场到踏道不能被栏杆、狮座或铜狮横向封住');
      }
    }
  }
  const path = model.group.getObjectByName('palace-qianqing-inner-path-paving');
  const landing = heightAt(path, x, z + spec.depth * back - 0.1);
  assert.ok(Math.abs(landing - spec.baseHeight) < 0.01, '甬路与门台齐平');
  const posts = model.group.getObjectByName('palace-qianqing-inner-rail-post');
  const matrix = new THREE.Matrix4();
  for (const index of [0, posts.count / 2]) {
    posts.getMatrixAt(index, matrix);
    const [postX, postY, postZ] = matrix.elements.slice(12, 15);
    assert.ok(Math.abs(postX - x) > qianqingGatePlatform.innerPathWidth / 2 - 0.5);
    assert.ok(Math.abs(postZ - (z + spec.depth * back)) < 0.001);
    assert.ok(Math.abs(postY - 0.55 - spec.baseHeight) < 0.001);
  }
  const paving = model.group.getObjectByName('palace-qianqing-inner-path-center');
  assert.ok(paving.count > 20, '中轴保留连续分格石板');
});

test('乾清门北侧甬道两旁的石阶连通庭院和门台，栏杆让开踏道', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const gate = model.group.getObjectByName('palace-architecture-qianqing-gate');
  const part = (kind) => gate.getObjectByName(`${gate.name}-${kind}`);
  const spec = majorBuildings.find(({ id }) => id === 'qianqing-gate');
  const { back, rearStair } = qianqingGatePlatform;
  const { x, z } = spec.center;
  const rearZ = z + spec.depth * back;
  const foot = rearZ - rearStair.run;
  const ray = new THREE.Raycaster();

  for (const side of [-1, 1]) {
    for (const offset of [rearStair.inner + 0.4, rearStair.outer - 0.4]) {
      const px = x + side * offset;
      for (let i = 0; i < rearStair.treads; i++) {
        const pz = foot + ((i + 0.5) * rearStair.run) / rearStair.treads;
        ray.set(new THREE.Vector3(px, 5, pz), new THREE.Vector3(0, -1, 0));
        const [hit] = ray.intersectObject(part('qianqing-tread'));
        const expectedHeight = (spec.baseHeight * (i + 1)) / rearStair.treads;
        assert.ok(Math.abs(hit?.point.y - expectedHeight) < 0.001, '石阶从北院逐级升到门台');
      }
      ray.set(new THREE.Vector3(px, 2.15, foot - 0.5), new THREE.Vector3(0, 0, 1));
      assert.ok(
        ray.intersectObject(part('platform-rails')).every(({ point }) => point.z > rearZ + 0.4),
        '门台的横栏在踏道入口处断开',
      );
    }
    for (const edge of [rearStair.inner, rearStair.outer]) {
      ray.set(
        new THREE.Vector3(x + side * edge, 5, (foot + rearZ) / 2),
        new THREE.Vector3(0, -1, 0),
      );
      const [rail] = ray.intersectObject(part('platform-rails'));
      const [cheek] = ray.intersectObject(part('platform-body'));
      assert.ok(rail?.point.y > 1.4 && cheek?.point.y > 0.7, '两边的斜栏板由石帮承托');
    }
  }
  ray.set(new THREE.Vector3(x, 5, (foot + rearZ) / 2), new THREE.Vector3(0, -1, 0));
  const [path] = ray.intersectObject(
    model.group.getObjectByName('palace-qianqing-inner-path-paving'),
  );
  assert.ok(Math.abs(path?.point.y - spec.baseHeight) < 0.001, '中轴甬道与门台保持齐平');
});

test('乾清门北侧横庑接上东西侧庑，日精门和月华门高出连廊且面向庭院', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const gate = majorBuildings.find(({ id }) => id === 'qianqing-gate');
  const ray = new THREE.Raycaster();
  const part = (id, kind) => model.group.getObjectByName(`palace-architecture-${id}-${kind}`);
  const roofHeight = (mesh, x, z) => {
    ray.set(new THREE.Vector3(x, 40, z), new THREE.Vector3(0, -1, 0));
    return ray.intersectObject(mesh)[0]?.point.y;
  };
  for (const [side, name, sign, joinedX, planY] of [
    ['west', 'yuehua-gate', -1, 507, 771],
    ['east', 'rijing-gate', 1, 688.5, 772],
  ]) {
    const galleryId = `qianqing-${side}-rear-gallery`;
    const rear = part(galleryId, 'roof');
    const innerEndX = planPoint(sign < 0 ? 562 : 633, 0).x;
    for (const x of [planPoint(joinedX - sign, 0).x, innerEndX]) {
      assert.ok(roofHeight(rear, x, planPoint(0, 824).z) > 6, '横庑延伸到乾清门屋面及转角');
    }
    const atGate = (offset) => gate.center.x + sign * offset;
    const columnZ = gate.center.z - gate.columnDepth / 2;
    assert.equal(roofHeight(rear, atGate(gate.columnWidth / 2 + 0.46), columnZ), undefined);
    const overlapX = atGate(gate.columnWidth / 2 + 0.94);
    const galleryHeight = roofHeight(rear, overlapX, columnZ);
    const gateHeight = roofHeight(part('qianqing-gate', 'roof'), overlapX, columnZ);
    assert.ok(galleryHeight > 4 && gateHeight - galleryHeight > 2, '高低屋檐搭接且互不穿插');

    const terrace = gate.width * qianqingGatePlatform.halfWidthRatio;
    const galleryBase = part(galleryId, 'qianqing-brick');
    assert.equal(roofHeight(galleryBase, atGate(terrace - 0.2), planPoint(0, 824).z), undefined);
    assert.ok(roofHeight(galleryBase, atGate(terrace + 0.2), planPoint(0, 824).z) > 0.5);

    const stairs = qianqingGatePlatform.galleryStair;
    const zAtStair = gate.center.z + stairs.centerZ;
    const tread = stairs.run / stairs.treads;
    const rise = (gate.baseHeight - stairs.floor) / (stairs.treads + 1);
    const gateTreads = part('qianqing-gate', 'qianqing-tread');
    const gateRail = part('qianqing-gate', 'platform-rails');
    const galleryColumns = part(galleryId, 'qianqing-rear-column');
    const galleryWall = part(galleryId, 'qianqing-wall');
    for (const offset of [-stairs.width * 0.3, 0, stairs.width * 0.3]) {
      const z = zAtStair + offset;
      for (let i = 0; i < stairs.treads; i++) {
        const height = roofHeight(gateTreads, atGate(terrace + (i + 0.5) * tread), z);
        assert.ok(Math.abs(height - (gate.baseHeight - (i + 1) * rise)) < 0.001);
      }
      assert.ok(
        Math.abs(roofHeight(galleryBase, atGate(terrace + stairs.run + 0.25), z) - stairs.floor) <
          0.001,
      );

      ray.set(
        new THREE.Vector3(atGate(terrace - 0.8), gate.baseHeight + 0.56, z),
        new THREE.Vector3(sign, 0, 0),
      );
      assert.ok(
        ray
          .intersectObjects([gateRail, galleryColumns, galleryWall])
          .every(({ distance }) => distance > stairs.run + 1.8),
        '从高台到低庑沿三个位置通行时，栏杆、墙柱均不横切踏道',
      );
    }

    const eave = gate.roofTop - gate.roofRise - 0.55;
    ray.set(
      new THREE.Vector3(atGate(gate.width * 0.6), eave - 1.65, gate.center.z),
      new THREE.Vector3(-sign, 0, 0),
    );
    const [sideWall] = ray.intersectObject(part('qianqing-gate', 'qianqing-wood'));
    assert.ok(Math.abs(sideWall?.point.x - atGate(gate.columnWidth / 2 + 0.125)) < 0.03);
    for (const [kind, lift] of [
      ['qianqing-gable-frame', gate.roofRise * 0.34 + 0.08],
      ['qianqing-gable-panel', gate.roofRise * 0.62],
    ]) {
      const gable = part('qianqing-gate', kind);
      ray.set(
        new THREE.Vector3(atGate(gate.width * 0.6), eave + lift, gate.center.z),
        new THREE.Vector3(-sign, 0, 0),
      );
      const [hit] = ray.intersectObject(gable);
      assert.ok(hit, '灰边和红色山花垂直立在歇山屋面上');
      assert.ok(Math.abs(hit.point.x - atGate(gate.width * 0.36)) < 0.03);
    }
    const sideGallery = part(`qianqing-${side}-court-gallery-south`, 'roof');
    const halfSpan = side === 'west' ? 7 : 7.5;
    for (const along of [-0.75, -0.35, 0.35, 0.75]) {
      // Each half of the corner is covered by just one roof. Across the
      // diagonal, both surfaces approach the same height.
      const a = planPoint(joinedX - sign * along * halfSpan, 824 - (along - 0.015) * 11);
      const b = planPoint(joinedX - sign * along * halfSpan, 824 - (along + 0.015) * 11);
      assert.equal(roofHeight(sideGallery, a.x, a.z), undefined);
      assert.equal(roofHeight(rear, b.x, b.z), undefined);
      assert.ok(Math.abs(roofHeight(rear, a.x, a.z) - roofHeight(sideGallery, b.x, b.z)) < 0.1);
    }
    const gateObject = model.group.getObjectByName(`palace-architecture-${name}`);
    const sideRoof = part(name, 'roof');
    const z = planPoint(0, planY).z;
    const height = roofHeight(sideRoof, gateObject.position.x, z);
    assert.ok(height > 9, name);
    for (const [direction, y] of [
      ['north', planY - 16],
      ['south', planY + 16],
    ]) {
      const point = planPoint(joinedX, y);
      assert.ok(
        roofHeight(part(`qianqing-${side}-court-gallery-${direction}`, 'roof'), point.x, point.z) <
          height,
        '侧门两头各有一道较低的连庑',
      );
    }
    ray.set(new THREE.Vector3(gate.center.x, 2.7, z), new THREE.Vector3(sign, 0, 0));
    const door = part(name, 'qianqing-door');
    const wall = part(name, 'qianqing-wall');
    assert.equal(ray.intersectObjects([door, wall])[0]?.object, door, '中央门扇朝向院内');
  }
});
