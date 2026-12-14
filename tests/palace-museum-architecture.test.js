import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceRoofGeometry } from '../src/palace-museum/roof-geometry.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import layout from '../src/palace-museum/layout.js';

test('弧面屋顶上下两面均能命中，歇山有竖直山花，攒尖只有中央顶点', () => {
  const meshes = new Map();
  for (const type of ['hip', 'gableHip', 'pyramid', 'gable']) {
    const geometry = createPalaceRoofGeometry({ width: 80, depth: 40, rise: 12, type });
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
    meshes.set(type, mesh);
    assert.ok([...geometry.attributes.position.array].every(Number.isFinite));
    const down = new THREE.Raycaster(new THREE.Vector3(0.2, 30, 0.2), new THREE.Vector3(0, -1, 0));
    const up = new THREE.Raycaster(new THREE.Vector3(0.2, -5, 0.2), new THREE.Vector3(0, 1, 0));
    assert.ok(down.intersectObject(mesh)[0].face.normal.y > 0);
    assert.ok(up.intersectObject(mesh)[0].face.normal.y < 0);
  }
  const side = new THREE.Raycaster(new THREE.Vector3(60, 9, 0), new THREE.Vector3(-1, 0, 0));
  const gable = side.intersectObject(meshes.get('gableHip'))[0];
  assert.ok(Math.abs(gable.point.x - 80 * 0.36) < 1e-4);
  assert.ok(gable.face.normal.x > 0.99, 'upper gable end is vertical');
  assert.ok(side.intersectObject(meshes.get('hip'))[0].face.normal.y > 0.1);
  const above = new THREE.Raycaster(new THREE.Vector3(16, 30, 0), new THREE.Vector3(0, -1, 0));
  assert.ok(above.intersectObject(meshes.get('pyramid'))[0].point.y < 8);
  assert.ok(above.intersectObject(meshes.get('hip'))[0].point.y > 11.9);
  const ridgeEnd = new THREE.Raycaster(new THREE.Vector3(35, 30, 0.1), new THREE.Vector3(0, -1, 0));
  assert.ok(ridgeEnd.intersectObject(meshes.get('gable'))[0].point.y > 11);
  assert.ok(ridgeEnd.intersectObject(meshes.get('hip'))[0].point.y < 8);
  meshes.forEach((mesh) => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
});

test('宫城城台门道真实贯通，主要建筑保留图示中心及中和殿方形', (t) => {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  for (const spec of majorBuildings) {
    const building = model.group.getObjectByName(`palace-architecture-${spec.id}`);
    assert.ok(building, spec.name);
    assert.equal(building.position.x, spec.center.x);
    assert.equal(building.position.z, spec.center.z);
  }
  for (const id of ['wumen', 'shenwu-gate', 'duanmen']) {
    const spec = majorBuildings.find((item) => item.id === id);
    const building = model.group.getObjectByName(`palace-architecture-${id}`);
    const offset =
      id === 'wumen'
        ? ((spec.width * 0.84) / spec.bays) * 2
        : (spec.gateOpeningSpacing ?? (spec.gateBaseWidth ?? spec.width * 1.08) * 0.235);
    const distance = spec.gateBaseDepth ?? spec.depth;
    for (const x of [-offset, 0, offset]) {
      for (const side of [-1, 1]) {
        const ray = new THREE.Raycaster(
          new THREE.Vector3(spec.center.x + x, 2, spec.center.z + side * distance),
          new THREE.Vector3(0, 0, -side),
          0,
          distance * 2,
        );
        assert.equal(
          ray.intersectObject(building, true).length,
          0,
          `${spec.name}: ${x} must be open`,
        );
      }
    }
  }
  const middle = model.group.getObjectByName('palace-architecture-zhonghe-hall');
  const roof = new THREE.Box3().setFromObject(
    middle.getObjectByName('palace-architecture-zhonghe-hall-roof'),
  );
  assert.ok(Math.abs(roof.max.x - roof.min.x - (roof.max.z - roof.min.z)) < 1e-4);
});

test('神武门北门额遮住内券，南拱口露出完整的券顶', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'shenwu-gate');
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const gate = model.group.getObjectByName('palace-architecture-shenwu-gate');
  const face = spec.gateBaseDepth / 2 + 0.5;
  const hits = (side, x, y, range = 0.8) =>
    new THREE.Raycaster(
      new THREE.Vector3(spec.center.x + x, y, spec.center.z + side * face),
      new THREE.Vector3(0, 0, -side),
      0,
      range,
    ).intersectObject(gate, true).length;

  assert.ok(hits(-1, 0, 7.3), '北面中央门额为实体');
  assert.equal(hits(1, 0, 7.3), 0, '南面中央拱顶高于北门额');
  assert.equal(hits(-1, 2.85, 6.9), 0, '北面方口上角开敞');
  assert.ok(hits(-1, 2.85, 6.9, 3.6), '同一位置继续向内命中券肩');
  assert.ok(hits(1, 2.85, 6.9), '南面外侧拱肩为实体');
  assert.equal(hits(1, spec.gateOpeningSpacing, 6.85), 0, '南面侧券低于明券并保留券顶');
  assert.ok(hits(1, spec.gateOpeningSpacing, 7.5), '超过侧券顶后命中城台');

  const roof = new THREE.Box3().setFromObject(
    gate.getObjectByName('palace-architecture-shenwu-gate-roof'),
  );
  assert.ok(roof.min.y > 18 && roof.min.y < 21);
  assert.ok(roof.max.y > 30 && roof.max.y < 31);
});

test('武英门与正殿月台由同高甬路相连，工字穿廊接通前后两殿', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  const [hall, gate, rear] = ['wuying-hall', 'wuying-gate', 'wuying-jingsi-hall'].map((id) =>
    model.group.getObjectByName(`palace-architecture-${id}`),
  );
  assert.equal(hall.position.x, gate.position.x);
  assert.equal(hall.position.x, rear.position.x);
  assert.ok(rear.position.z < hall.position.z && hall.position.z < gate.position.z);

  const south = gate.position.z + 13;
  const throughGate = new THREE.Raycaster(
    new THREE.Vector3(gate.position.x, 2.8, south),
    new THREE.Vector3(0, 0, -1),
    0,
    26,
  );
  assert.equal(throughGate.intersectObject(gate, true).length, 0);

  const platformHeight = hall.userData.structure.baseHeight;
  for (const z of [hall.position.z + 15, hall.position.z + 28, gate.position.z - 9]) {
    const floor = new THREE.Raycaster(
      new THREE.Vector3(hall.position.x, 2.4, z),
      new THREE.Vector3(0, -1, 0),
    );
    const [hit] = floor.intersectObjects([hall, gate], true);
    assert.ok(Math.abs(hit.point.y - platformHeight) < 0.06, '石板甬路连续接到门内平台');
  }

  const gallery = new THREE.Raycaster(
    new THREE.Vector3(hall.position.x, 3.5, hall.position.z - 8.1),
    new THREE.Vector3(0, 0, -1),
    0,
    hall.position.z - rear.position.z - 15,
  );
  assert.equal(gallery.intersectObjects([hall, rear], true).length, 0);
  const midway = (hall.position.z + rear.position.z) / 2;
  const aboveGallery = new THREE.Raycaster(
    new THREE.Vector3(hall.position.x, 15, midway),
    new THREE.Vector3(0, -1, 0),
  );
  assert.match(aboveGallery.intersectObject(hall, true)[0].object.name, /-roof$/);

  assert.equal(layout.bridges.length, 5);
  assert.equal(layout.wuyingBridges.length, 3);
  for (const bridge of layout.wuyingBridges) {
    assert.ok(bridge.center.z > gate.position.z);
    const deck = model.group.getObjectByName(`${bridge.id}-deck`);
    const down = new THREE.Raycaster(
      new THREE.Vector3(bridge.center.x, 5, bridge.center.z),
      new THREE.Vector3(0, -1, 0),
    );
    assert.ok(down.intersectObject(deck)[0].point.y > 1);
  }
});

test('文华门明间、同高甬路及文华殿工字穿廊由实体构件围合', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const [hall, gate, rear, east, west] = [
    'wenhua-hall',
    'wenhua-gate',
    'wenhua-zhujing-hall',
    'wenhua-benrendian',
    'wenhua-jiyidian',
  ].map((id) => model.group.getObjectByName(`palace-architecture-${id}`));
  const { x } = hall.position;
  assert.equal(gate.position.x, x);
  assert.equal(rear.position.x, x);
  assert.ok(rear.position.z < hall.position.z && hall.position.z < gate.position.z);
  assert.ok(west.position.x < x && x < east.position.x);

  const gateEdge = gate.position.z - gate.userData.structure.depth / 2;
  const ray = new THREE.Raycaster(
    new THREE.Vector3(x, 3.2, gateEdge - 1),
    new THREE.Vector3(0, 0, 1),
    0,
    22,
  );
  assert.equal(ray.intersectObject(gate, true).length, 0, '文华门明间贯通');
  ray.ray.origin.x += 7.6;
  assert.ok(ray.intersectObject(gate, true).length, '明间旁的门扇闭合');

  const floor = hall.userData.structure.baseHeight;
  const down = new THREE.Raycaster(new THREE.Vector3(x, 2.6, 0), new THREE.Vector3(0, -1, 0));
  for (const z of [hall.position.z + 14, hall.position.z + 30, gateEdge - 0.13, gateEdge + 0.13]) {
    down.ray.origin.z = z;
    const [hit] = down.intersectObjects([hall, gate], true);
    assert.ok(hit && Math.abs(hit.point.y - floor) < 0.04, '月台、甬路和门内地坪连续');
  }

  const galleryZ = (rear.position.z + hall.position.z) / 2;
  down.ray.origin.z = galleryZ;
  assert.ok(Math.abs(down.intersectObject(hall, true)[0].point.y - floor) < 0.04);
  down.ray.origin.y = 16;
  assert.match(down.intersectObject(hall, true)[0].object.name, /-roof$/);
});

test('午门南面三个矩形门口，北面保留拱券，两翼南段为实墙', (t) => {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  const gate = model.group.getObjectByName('palace-architecture-wumen');
  const spec = gate.userData.structure;
  const halfDepth = (spec.gateBaseDepth ?? spec.depth * 0.95) / 2;
  const spacing = ((spec.width * 0.84) / spec.bays) * 2;
  for (const center of [-spacing, 0, spacing]) {
    for (const offset of [-2.3, 0, 2.3]) {
      const x = gate.position.x + center + offset;
      const clear = new THREE.Raycaster(
        new THREE.Vector3(x, 4.7, gate.position.z + halfDepth + 1),
        new THREE.Vector3(0, 0, -1),
        0,
        halfDepth * 2 + 2,
      );
      assert.equal(clear.intersectObject(gate, true).length, 0, '矩形门口两角真实贯通');
      const lintel = new THREE.Raycaster(
        new THREE.Vector3(x, 6.7, gate.position.z + halfDepth + 1),
        new THREE.Vector3(0, 0, -1),
        0,
        1.1,
      );
      assert.ok(lintel.intersectObject(gate, true).length, '南面平门额封住旧圆拱轮廓');
    }
    const back = new THREE.Raycaster(
      new THREE.Vector3(gate.position.x + center, 6.7, gate.position.z - halfDepth - 1),
      new THREE.Vector3(0, 0, 1),
      0,
      1.2,
    );
    assert.equal(back.intersectObject(gate, true).length, 0, '北面仍为较高拱口');
    back.ray.origin.x += 3.1;
    back.ray.origin.y = 9;
    assert.ok(back.intersectObject(gate, true).length, '北门拱肩仍是实体墙');
  }
  for (const [side, direction] of [
    ['west', -1],
    ['east', 1],
  ]) {
    const wing = model.group.getObjectByName(`palace-architecture-wumen-${side}-wing`);
    const ray = new THREE.Raycaster(
      new THREE.Vector3(0, 2, wing.position.z + 15),
      new THREE.Vector3(direction, 0, 0),
      0,
      100,
    );
    assert.ok(ray.intersectObject(wing, true).length, '庭院侧墙没有误开的侧门洞');
  }
});

test('午门三门按上层柱网集中排列，中门比左右门更宽更高', (t) => {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  const gate = model.group.getObjectByName('palace-architecture-wumen');
  const spec = gate.userData.structure;
  const wall = gate.getObjectByName('palace-architecture-wumen-wall');
  const bay = (spec.width * 0.84) / spec.bays;
  const z = gate.position.z + (spec.depth * 0.95) / 2 - 0.2;
  const dimensions = [-2 * bay, 0, 2 * bay].map((x) => {
    const origin = new THREE.Vector3(gate.position.x + x, 2, z);
    const across = new THREE.Raycaster(origin, new THREE.Vector3(1, 0, 0));
    const upwards = new THREE.Raycaster(origin, new THREE.Vector3(0, 1, 0));
    return {
      width: across.intersectObject(wall)[0].distance * 2,
      height: upwards.intersectObject(wall)[0].point.y,
    };
  });
  assert.ok(dimensions[1].width > dimensions[0].width * 1.2);
  assert.ok(dimensions[1].height > dimensions[0].height * 1.2);
  assert.ok(Math.abs(dimensions[0].width - dimensions[2].width) < 1e-4);
  for (const sign of [-1, 1]) {
    const oldPosition = new THREE.Raycaster(
      new THREE.Vector3(gate.position.x + sign * spec.gateBaseWidth * 0.235, 2, z + 2),
      new THREE.Vector3(0, 0, -1),
      0,
      3,
    );
    assert.ok(oldPosition.intersectObject(wall).length, '旧的过远侧门位置已封实');
  }
});

test('午门隔扇转角闭合，侧墙不会插入正面柱间并伸出檐廊', (t) => {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  const gate = model.group.getObjectByName('palace-architecture-wumen');
  const spec = gate.userData.structure;
  const y = spec.gateBaseHeight + spec.wallHeight * 0.5;
  const front = gate.position.z + (spec.depth * 0.56) / 2;
  for (const sign of [-1, 1]) {
    const corridor = new THREE.Raycaster(
      new THREE.Vector3(gate.position.x + sign * (spec.width * 0.35 + 1), y, front + 0.8),
      new THREE.Vector3(-sign, 0, 0),
      0,
      2,
    );
    assert.equal(corridor.intersectObject(gate, true).length, 0, '正面廊道没有垂直插入的隔扇');
    const side = new THREE.Raycaster(
      new THREE.Vector3(gate.position.x + sign * (spec.width * 0.42 + 2), y, front - 0.8),
      new THREE.Vector3(-sign, 0, 0),
      0,
      3,
    );
    assert.ok(side.intersectObject(gate, true).length, '隔扇在正面两端相接');
  }
});

test('整座模型释放时，各建筑合批几何、材质和瓦片纹理均只释放一次', () => {
  const model = createPalaceMuseumModel();
  const resources = new Set();
  model.group.traverse((object) => {
    if (object.geometry) resources.add(object.geometry);
    for (const material of [].concat(object.material ?? [])) {
      resources.add(material);
      if (material.map) resources.add(material.map);
    }
  });
  const disposed = new Map();
  resources.forEach((resource) =>
    resource.addEventListener('dispose', () =>
      disposed.set(resource, (disposed.get(resource) ?? 0) + 1),
    ),
  );
  model.dispose();
  model.dispose();
  assert.equal(disposed.size, resources.size);
  assert.ok([...disposed.values()].every((count) => count === 1));
});
