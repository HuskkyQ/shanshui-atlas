import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import layout, { northeastMoatPlan, planPoint } from '../src/palace-museum/layout.js';
import { southeastCornerTower } from '../src/palace-museum/southeast-corner-tower-layout.js';
import { northeastCornerTower } from '../src/palace-museum/northeast-corner-tower-layout.js';
import { southwestCornerTower } from '../src/palace-museum/southwest-corner-tower-layout.js';
import { locateNortheastWall, northeastWallWalkPath } from '../src/palace-museum/northeast-wall-walk.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

function mount(t) {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  return model.group;
}

function topHit(group, x, z, startY = 50) {
  const ray = new THREE.Raycaster(new THREE.Vector3(x, startY, z), new THREE.Vector3(0, -1, 0));
  return ray.intersectObject(group, true)[0];
}

test('东北角楼宝顶、双向护城河和墙顶步道保持模型高程', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const { group } = model;
  group.updateMatrixWorld(true);
  const { center } = northeastCornerTower;
  assert.ok(Math.abs(topHit(group, center.x, center.z).point.y - 27.5) < 0.01);

  const water = group.getObjectByName('palace-northeast-moat-water');
  const { innerX, outerX, innerZ, outerZ } = northeastMoatPlan;
  for (const distance of [0.03, 51.97]) {
    assert.ok(topHit(water, innerX - 25, innerZ - distance));
    assert.ok(topHit(water, innerX + distance, innerZ + 40));
  }
  assert.equal(topHit(water, innerX - 25, outerZ - 0.03), undefined);
  assert.equal(topHit(water, outerX + 0.03, innerZ + 40), undefined);

  for (let i = 1; i < northeastWallWalkPath.length; i += 1) {
    const from = northeastWallWalkPath[i - 1];
    const to = northeastWallWalkPath[i];
    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      const x = THREE.MathUtils.lerp(from.x, to.x, progress);
      const z = THREE.MathUtils.lerp(from.z, to.z, progress);
      const { y } = locateNortheastWall(x, z);
      assert.ok(Math.abs(topHit(group, x, z, y + 0.15).point.y - y) < 0.05);
    }
  }
});

test('故宫首帧保留太和殿屋顶与柱网，拉近补上屋瓦几何', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  const hall = model.group.getObjectByName('palace-architecture-taihe-hall');
  const roof = hall.getObjectByName('palace-architecture-taihe-hall-roof');
  const columns = hall.getObjectByName('palace-architecture-taihe-hall-wood');
  assert.ok(roof?.geometry);
  assert.ok(columns?.geometry);
  const tileVertices = () =>
    hall.children
      .filter((part) => part.name === 'palace-architecture-taihe-hall-tile')
      .reduce((sum, part) => sum + part.geometry.getAttribute('position').count, 0);
  const coarseTiles = tileVertices();
  assert.equal(hall.userData.detailState, 'coarse');
  const terrace = model.group.getObjectByName('palace-baohe-north-terrace');
  const stairs = terrace.getObjectByName('palace-baohe-north-terrace-outer-steps');
  const reliefName = 'palace-baohe-north-terrace-relief';
  assert.ok(stairs?.geometry);
  assert.equal(terrace.getObjectByName(reliefName), undefined);
  assert.equal(model.loadDetails(), true);
  assert.equal(hall.userData.detailState, 'full');
  assert.ok(tileVertices() > coarseTiles);
  assert.equal(hall.getObjectByName(roof.name), roof);
  assert.equal(hall.getObjectByName(columns.name), columns);
  assert.equal(terrace.getObjectByName(stairs.name), stairs);
  assert.ok(terrace.getObjectByName(reliefName)?.geometry);
  assert.equal(model.loadDetails(), false);
});

test('内金水河有可见下沉水面，两座广场与轴线分段接到桥头', (t) => {
  const group = mount(t);
  const river = topHit(group, 8.5, layout.bridges[2].center.z);
  assert.equal(river.object.name, 'palace-river-water-surface');
  assert.ok(river.point.y < 0);
  for (const name of [
    'palace-jinshui-court-north',
    'palace-jinshui-court-south',
    'palace-taihe-court',
  ]) {
    const court = group.getObjectByName(name);
    assert.ok(court.geometry.attributes.position.count > 3);
  }
  for (const y of [1710, 1605, 1549, 1498, 1290]) {
    const { z } = planPoint(598, y);
    const axis = topHit(group, 0, z, 1);
    assert.match(axis.object.name, /^palace-axis-/);
    assert.ok(axis.point.y < 0.1);
  }
});

test('五座独立拱桥均有敞开的桥洞和实体桥面', (t) => {
  const group = mount(t);
  assert.equal(layout.bridges.length, 5);
  const decks = layout.bridges.map((bridge) => group.getObjectByName(`${bridge.id}-deck`));
  assert.equal(new Set(decks).size, 5);
  for (const bridge of layout.bridges) {
    const { center, width, depth } = bridge;
    assert.match(
      topHit(group, center.x, center.z).object.name,
      new RegExp(`^${bridge.id}-(deck|paving|joints)$`),
    );
    const landing = topHit(group, center.x, center.z + depth / 2 - 0.04);
    assert.match(landing.object.name, new RegExp(`^${bridge.id}-(deck|paving|joints)$`));
    assert.ok(landing.point.y < 0.1);
    const opening = new THREE.Raycaster(
      new THREE.Vector3(center.x - width / 2 - 0.1, -0.65, center.z),
      new THREE.Vector3(1, 0, 0),
    );
    assert.equal(opening.intersectObject(group.getObjectByName(bridge.id), true).length, 0);
  }
});

test('五座内金水桥均有透空分格石栏、雕饰望柱与贴合拱面的铺装', (t) => {
  const group = mount(t);
  for (const bridge of layout.bridges) {
    const { id, center, width, depth, archRise } = bridge;
    const object = group.getObjectByName(id);
    const crown = (z) => 0.035 + (archRise - 0.55) * (1 - (Math.abs(z) / (depth / 2)) ** 1.65);
    for (const kind of ['balustrade', 'carvings', 'paving', 'joints', 'arch-stones']) {
      const part = object.getObjectByName(`${id}-${kind}`);
      assert.ok(part?.isMesh, `${id} ${kind}`);
      assert.ok([...part.geometry.attributes.position.array].every(Number.isFinite));
    }
    assert.equal(object.position.x, center.x);
    assert.equal(object.position.z, center.z);
    assert.ok(object.children.length <= 8, '细节按部件合批');
    for (const z of [-depth / 4, 0, depth / 4]) {
      const hit = topHit(object, center.x, center.z + z);
      assert.match(hit.object.name, new RegExp(`^${id}-(paving|joints)$`));
      assert.ok(Math.abs(hit.point.y - crown(z)) < 0.04, '铺装紧贴弧面而非悬浮');
    }
    for (const sign of [-1, 1]) {
      const head = topHit(object, center.x, center.z + sign * (depth / 2 + 0.5));
      assert.equal(head.object.name, `${id}-paving`);
      assert.ok(head.point.y >= 0.022 && head.point.y < 0.08, '桥头平顺接回广场');
    }
    let openings = 0,
      supports = 0;
    for (let z = -5; z <= 5; z += 0.1) {
      const ray = new THREE.Raycaster(
        new THREE.Vector3(center.x - width / 2 - 1, crown(z) + 0.8, center.z + z),
        new THREE.Vector3(1, 0, 0),
        0,
        width + 2,
      );
      if (ray.intersectObject(object, true).length) supports++;
      else openings++;
    }
    assert.ok(openings > 10 && supports > 10, '上半栏板有实体短柱与真实透空');
  }
});

test('三台为连续三层，顶面高 8.13 米，踏步逐级抵达台面', (t) => {
  const group = mount(t);
  for (let tier = 1; tier <= 3; tier++) {
    const level = group.getObjectByName(`palace-terrace-tier-${tier}`);
    const top = new THREE.Box3().setFromObject(level).max.y;
    assert.ok(Math.abs(top - (8.13 / 3) * tier) < 1e-5);
    const edge = new THREE.Box3().setFromObject(level).max.z;
    for (const x of [-22, 22]) {
      let previous = (8.13 / 3) * (tier - 1);
      for (let step = 0; step < 13; step++) {
        const z = edge + (13 - step - 0.5) * 0.33;
        const height = topHit(group, x, z).point.y;
        assert.ok(height > previous + 0.01, '两侧宽阶逐级上升');
        previous = height;
      }
      assert.ok(Math.abs(previous - top) < 1e-4, '最高一级接到本层台面');
    }
  }
  assert.equal(topHit(group, 20, -230).object.name, 'palace-terrace-tier-3');
  assert.equal(topHit(group, 32, -230).object.name, 'palace-terrace-tier-1');
});

test('地块、桥和建筑轮廓都落在底座边界内，释放可重复执行', () => {
  const model = createPalaceMuseumModel();
  const bounds = new THREE.Box3().setFromObject(model.group);
  for (const edge of ['X', 'Z']) {
    const axis = edge.toLowerCase();
    assert.ok(bounds.min[axis] >= layout.bounds[`min${edge}`] - 1e-4);
    assert.ok(bounds.max[axis] <= layout.bounds[`max${edge}`] + 1e-4);
  }
  model.dispose();
  model.dispose();
  assert.equal(model.group.children.length, 0);
});

test('宫城按官方长宽定标，四角楼和端门均在图示位置成模', (t) => {
  const group = mount(t);
  const { min, max } = layout.enclosure;
  assert.ok(Math.abs(max.x - min.x - 753) < 1e-6);
  assert.ok(Math.abs(max.z - min.z - 961) < 1e-6);
  const northwest = planPoint(62, 216);
  assert.match(topHit(group, northwest.x, northwest.z).object.name, /^palace-architecture-northwest-corner-tower-/);
  const southeast = southeastCornerTower.center;
  assert.match(topHit(group, southeast.x, southeast.z).object.name, /^palace-architecture-southeast-corner-tower-/);
  const northeast = northeastCornerTower.center;
  assert.match(topHit(group, northeast.x, northeast.z).object.name, /^palace-architecture-northeast-corner-tower-/);
  const southwest = southwestCornerTower.center;
  assert.match(topHit(group, southwest.x, southwest.z).object.name, /^palace-architecture-southwest-corner-tower-/);
  const duanmen = planPoint(598, 1985);
  assert.match(topHit(group, duanmen.x, duanmen.z).object.name, /^palace-architecture-duanmen-/);
  for (const point of [
    [86, 995],
    [1080, 1587],
  ]) {
    const { x, z } = planPoint(...point);
    assert.equal(topHit(group, x, z).object.name, 'palace-river-water-surface');
  }
});

test('午门两侧是带灰砖步道和垛口的收分城墙，与侧翼相接', (t) => {
  const group = mount(t);
  const walls = group.getObjectByName('palace-plan-rampart');
  assert.ok(walls, '南城墙独立于旧绿色压顶成模');
  const transform = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  for (const [index, side, px] of [
    [0, 'west', 250],
    [1, 'east', 940],
  ]) {
    walls.getMatrixAt(index, transform);
    transform.decompose(position, rotation, scale);
    assert.ok(Math.abs(scale.z - 8.62) < 1e-4, '城墙底宽按官方资料');
    const vertices = walls.geometry.attributes.position;
    const topZ = [],
      bottomZ = [];
    for (let i = 0; i < vertices.count; i++) {
      (vertices.getY(i) > 0 ? topZ : bottomZ).push(vertices.getZ(i));
    }
    assert.ok(Math.abs((Math.max(...topZ) - Math.min(...topZ)) * scale.z - 6.66) < 1e-4);
    assert.ok(Math.abs((Math.max(...bottomZ) - Math.min(...bottomZ)) * scale.z - 8.62) < 1e-4);
    const x = planPoint(px, 1685).x;
    const deck = topHit(group, x, position.z);
    assert.match(deck.object.name, /^palace-plan-rampart-(deck|joint)$/);
    assert.ok(Math.abs(deck.point.y - 9.9) < 0.04, '灰砖步道在城墙顶部');
    assert.ok(deck.point.y > position.y + scale.y / 2 + 0.01, '铺砖面与墙身顶面错层，避免共面闪烁');
    const inner = topHit(group, x, position.z - 3.14);
    assert.equal(inner.object.name, 'palace-plan-rampart-parapet');
    assert.ok(inner.point.y > 10.7);
    const outerHeights = [];
    for (let dx = -3; dx <= 3; dx += 0.15)
      outerHeights.push(topHit(group, x + dx, position.z + 3.14).point.y);
    assert.ok(Math.max(...outerHeights) - Math.min(...outerHeights) > 0.4, '外侧垛口有高低间隔');
    const wallBounds =
      walls.geometry.boundingBox ?? new THREE.Box3().setFromBufferAttribute(vertices);
    const box = wallBounds.clone().applyMatrix4(transform);
    const wing = group.getObjectByName(`palace-architecture-wumen-${side}-wing`);
    assert.ok(box.intersectsBox(new THREE.Box3().setFromObject(wing)), '墙身接入午门侧翼');
    const formerWideCap = topHit(group, x, position.z + 10);
    assert.ok(formerWideCap.point.y < 0.1, '移除超过真实墙宽的宽大压顶');
  }
});

test('北、东、西城垣沿各自轴线收分，普通宫墙采用窄瓦帽', (t) => {
  const group = mount(t);
  const precincts = group.getObjectByName('palace-precincts');
  for (const [px, py, outsideX, outsideZ] of [
    [320, 200.5, 0, -1],
    [41.5, 1020, -1, 0],
    [1152.5, 1020, 1, 0],
  ]) {
    const { x, z } = planPoint(px, py);
    const deck = topHit(precincts, x, z);
    assert.match(deck.object.name, /^palace-plan-rampart-(deck|joint)$/);
    assert.ok(Math.abs(deck.point.y - 9.918) < 0.01);
    const outside = topHit(precincts, x + outsideX * 3.145, z + outsideZ * 3.145);
    assert.equal(outside.object.name, 'palace-plan-rampart-parapet');
    const heights = [];
    for (let along = -1.2; along < 1.2; along += 0.2) {
      heights.push(
        topHit(
          precincts,
          x + outsideX * 3.145 + outsideZ * along,
          z + outsideZ * 3.145 - outsideX * along,
        ).point.y,
      );
    }
    assert.ok(Math.max(...heights) - Math.min(...heights) > 0.4, '垛口朝向城外');
  }

  const walls = precincts.getObjectByName('palace-plan-wall');
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < walls.count; i++) {
    walls.getMatrixAt(i, matrix);
    const scale = new THREE.Vector3().setFromMatrixScale(matrix);
    assert.ok(Math.min(scale.x, scale.z) <= 1.351, '院墙厚度独立于斜视图投影宽度');
  }
  const coping = precincts.getObjectByName('palace-plan-wall-coping');
  assert.equal(coping.count, walls.count);
  const wall = planPoint(165, 282);
  assert.equal(topHit(coping, wall.x, wall.z).object, coping);
  assert.equal(topHit(coping, wall.x, wall.z + 2), undefined, '瓦帽没有变成宽平板');
});

test('午门前两侧廊房连续接到门殿和侧翼，三条门道均能横穿', (t) => {
  const group = mount(t);
  const forecourt = group.getObjectByName('palace-wumen-forecourt');
  for (const [side, x] of [
    ['west', 510],
    ['east', 686],
  ]) {
    for (const y of [1777, 1814, 1850, 1930]) {
      const point = planPoint(x, y);
      const hit = topHit(forecourt, point.x, point.z);
      assert.match(
        hit.object.name,
        new RegExp(`^palace-architecture-wumen-${side}-forecourt-.*-(roof|trim)$`),
      );
    }
    const gate = forecourt.getObjectByName(`palace-architecture-wumen-${side}-forecourt-gate`);
    const north = forecourt.getObjectByName(`palace-architecture-wumen-${side}-forecourt-north`);
    const south = forecourt.getObjectByName(`palace-architecture-wumen-${side}-forecourt-south`);
    const wing = group.getObjectByName(`palace-architecture-wumen-${side}-wing`);
    const wingPoint = planPoint(x, 1750);
    assert.match(
      topHit(group, wingPoint.x, wingPoint.z).object.name,
      new RegExp(`^palace-architecture-wumen-${side}-(wing|south-tower)-`),
      '南翼延长到原先灰瓦长廊的位置',
    );
    assert.ok(
      north.userData.structure.width < wing.userData.structure.width * 0.25,
      '北段灰瓦廊应明显短于午门翼楼',
    );
    const gateBox = new THREE.Box3().setFromObject(gate);
    assert.ok(new THREE.Box3().setFromObject(north).intersectsBox(gateBox));
    assert.ok(new THREE.Box3().setFromObject(south).intersectsBox(gateBox));
    assert.ok(
      new THREE.Box3().setFromObject(north).intersectsBox(new THREE.Box3().setFromObject(wing)),
    );
    const spacing = gate.userData.structure.columnWidth / 5;
    for (const offset of [-spacing, 0, spacing]) {
      const direction = side === 'west' ? -1 : 1;
      const ray = new THREE.Raycaster(
        new THREE.Vector3(0, 3, gate.position.z + offset),
        new THREE.Vector3(direction, 0, 0),
        0,
        100,
      );
      assert.equal(ray.intersectObject(gate, true).length, 0, `${side} gate opening ${offset}`);
    }
  }
});
