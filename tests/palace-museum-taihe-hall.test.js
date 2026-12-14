import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import layout from '../src/palace-museum/layout.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

function mount(t) {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  const hall = model.group.getObjectByName('palace-architecture-taihe-hall');
  return { group: model.group, hall, spec: hall.userData.structure };
}

function hit(object, origin, direction, far = Infinity) {
  return new THREE.Raycaster(
    new THREE.Vector3(...origin),
    new THREE.Vector3(...direction),
    0,
    far,
  ).intersectObject(object, true)[0];
}

test('太和殿保留布局与柱位总跨度，十一间前廊开放、隔扇退在柱后', (t) => {
  const { hall, spec } = mount(t);
  const original = layout.buildings.find(({ id }) => id === 'taihe-hall');
  assert.equal(hall.position.x, original.center.x);
  assert.equal(hall.position.z, original.center.z);
  assert.equal(hall.position.y, 8.13);
  assert.equal(spec.bays, 11);
  assert.equal(spec.depthBays, 5);
  assert.ok(Math.abs(spec.width * 0.84 - 63.96) < 1e-6);
  assert.ok(Math.abs(spec.depth * 0.76 - 37.17) < 1e-6);
  const wood = hall.getObjectByName('palace-architecture-taihe-hall-wood');
  const half = 63.96 / 2;
  const front = hall.position.z + 37.17 / 2;
  const y = hall.position.y + spec.baseHeight + 2.5;
  const runs = [];
  for (let i = 0; i <= 900; i++) {
    const x = THREE.MathUtils.lerp(-half - 0.7, half + 0.7, i / 900);
    if (!hit(wood, [hall.position.x + x, y, front + 1.2], [0, 0, -1], 2.3)) continue;
    if (runs.length && runs.at(-1).to === i - 1) runs.at(-1).to = i;
    else runs.push({ from: i, to: i });
  }
  assert.equal(runs.length, 12, '十一间应由十二根实际前檐柱划分');
  const centers = runs.map(({ from, to }) =>
    THREE.MathUtils.lerp(-half - 0.7, half + 0.7, (from + to) / 1800),
  );
  assert.ok(Math.abs(centers.at(-1) - centers[0] - 63.96) < 0.15);
  assert.ok(centers[6] - centers[5] > (centers[5] - centers[4]) * 1.2, '明间宽于次间');
  for (const x of [-8, 0, 8]) {
    assert.equal(hit(hall, [x, y, front + 0.5], [0, 0, -1], 2.8), undefined, '前廊不能被格窗封住');
    const inner = hit(hall, [x, y, front + 0.5], [0, 0, -1], 10);
    assert.ok(inner && inner.distance > 3, '柱后应有退后的实体隔扇');
  }
});

test('太和殿北立面只有中央三间格扇，两翼是实墙并接灰砖墙脚', (t) => {
  const { hall, spec } = mount(t);
  const { x, y, z } = hall.position;
  const rear = z - spec.depth * 0.38;
  const materialAt = (dx, dy) => hit(hall, [x + dx, y + dy, rear - 2], [0, 0, 1], 2)?.object.name;
  const prefix = hall.name;
  for (const dx of [-28, -23, -17, -12, 12, 17, 23, 28]) {
    assert.equal(materialAt(dx, 3), `${prefix}-rear-wall`);
    assert.match(materialAt(dx, 1.15), /rear-(brick|mortar)/);
  }
  for (const dx of [-7.2, 0.8, 7.2]) {
    assert.match(materialAt(dx, 3), /-(screen|wood|gold)$/);
  }
  for (const dx of [-7.2, 0.8, 7.2]) {
    let previous = y;
    for (let i = 0; i < 4; i++) {
      const treadZ = rear - 0.65 - (3.5 - i) * 0.38;
      const step = hit(hall, [x + dx, y + 2, treadZ], [0, -1, 0]);
      assert.equal(step?.object.name, `${prefix}-${Math.abs(dx) < 1 ? 'stone' : 'rear-step'}`);
      assert.ok(step.point.y > previous + 0.1, '向北门靠近时逐阶抬升');
      previous = step.point.y;
    }
    assert.ok(Math.abs(previous - y - spec.baseHeight) < 1e-5, '末级踏步与殿基齐平');
  }
});

test('太和殿上檐保持四坡庑殿，檐下细节有限、总高符合建筑资料', (t) => {
  const { hall, spec } = mount(t);
  const bounds = new THREE.Box3().setFromObject(hall);
  assert.ok(Math.abs(bounds.max.y - hall.position.y - 26.92) < 0.12, '建筑加吻部总高不得混作柱高');
  assert.ok(spec.wallHeight < 8, '裸外檐柱与包含斗栱的通高分开');
  const roof = hall.getObjectByName('palace-architecture-taihe-hall-roof');
  const highSide = hit(
    roof,
    [hall.position.x + spec.width, hall.position.y + 21, hall.position.z],
    [-1, 0, 0],
  );
  assert.ok(highSide && highSide.face.normal.y > 0.1, '上层山面为斜坡，不是歇山的竖直山花');
  for (const suffix of ['paint', 'blue', 'gold', 'trim', 'tile', 'bracket-dark']) {
    const mesh = hall.getObjectByName(`palace-architecture-taihe-hall-${suffix}`);
    assert.ok(mesh?.geometry.attributes.position.count > 20, `${suffix} 有真实细节`);
  }
  const roofRay = new THREE.Raycaster(
    new THREE.Vector3(0.28, 40, hall.position.z + 19.28),
    new THREE.Vector3(0, -1, 0),
  );
  const lowerRoof = roofRay
    .intersectObject(roof)
    .find(({ point }) => point.y < hall.position.y + 12);
  const bracketTop = roofRay.intersectObject(
    hall.getObjectByName('palace-architecture-taihe-hall-gold'),
  )[0];
  assert.ok(
    lowerRoof && bracketTop && bracketTop.point.y < lowerRoof.point.y,
    '前檐斗栱不得穿出下檐瓦面',
  );
  const rafterX = (spec.width / (2 * Math.ceil(spec.width / 0.55))) * 0.98;
  const rafterOrigin = [rafterX, 40, hall.position.z + spec.depth / 2 - 0.7];
  const rafterRoof = hit(roof, rafterOrigin, [0, -1, 0]);
  const rafter = hit(
    hall.getObjectByName('palace-architecture-taihe-hall-bracket-dark'),
    rafterOrigin,
    [0, -1, 0],
  );
  assert.ok(
    rafterRoof && rafter && rafter.point.y < rafterRoof.point.y - 0.16,
    '椽条应贴在瓦面底壳下',
  );
  const underEave = [0.12, hall.position.y + 7, hall.position.z + spec.depth / 2 - 0.7];
  assert.ok(
    hit(
      hall.getObjectByName('palace-architecture-taihe-hall-bracket-dark'),
      underEave,
      [0, 1, 0],
      2,
    ),
    '仰看檐底应命中深色木构',
  );
  assert.equal(hit(roof, underEave, [0, 1, 0], 2), undefined, '檐底不能继续使用金色瓦面材质');
  const tileOrigin = [0, 40, hall.position.z + 10];
  const tileTop = hit(
    hall.getObjectByName('palace-architecture-taihe-hall-tile'),
    tileOrigin,
    [0, -1, 0],
  );
  const roofTop = hit(roof, tileOrigin, [0, -1, 0]);
  assert.ok(
    tileTop &&
      roofTop &&
      tileTop.point.y > roofTop.point.y + 0.02 &&
      tileTop.point.y < roofTop.point.y + 0.1,
    '瓦垄贴随曲面略微隆起',
  );
  const upperFront = hall.position.z + (spec.depth * 0.61) / 2;
  const drumOrigin = [5, hall.position.y + 13, upperFront + 0.5];
  assert.equal(
    hit(hall.getObjectByName('palace-architecture-taihe-hall-blue'), drumOrigin, [0, 0, -1], 1),
    undefined,
    '上层斗栱区域不再铺重复蓝色彩画条纹',
  );
  assert.ok(
    hit(
      hall.getObjectByName('palace-architecture-taihe-hall-bracket-dark'),
      drumOrigin,
      [0, 0, -1],
      1,
    ),
    '上层彩画以上保留深色斗栱背景',
  );
  hall.traverse((object) => {
    if (object.geometry)
      assert.ok([...object.geometry.attributes.position.array].every(Number.isFinite), object.name);
  });
});

test('太和殿三台五路登台各自连接，御路为朝上的连续斜面', (t) => {
  const { group } = mount(t);
  const details = group.getObjectByName('palace-taihe-front-terrace');
  assert.ok(details);
  assert.equal(
    details.getObjectByName('taihe-front-bronze-batch'),
    undefined,
    '移除台阶旁两只简化香炉',
  );
  for (const name of ['zhonghe-hall', 'baohe-hall']) {
    const hall = group.getObjectByName(`palace-architecture-${name}`);
    const spec = majorBuildings.find(({ id }) => id === name);
    assert.equal(hall.position.x, spec.center.x);
    assert.equal(hall.position.z, spec.center.z);
    assert.equal(hall.position.y, 8.13);
  }
  const run = 13 * 0.33;
  for (let tier = 1; tier <= 3; tier++) {
    const level = group.getObjectByName(`palace-terrace-tier-${tier}`);
    const bounds = new THREE.Box3().setFromObject(level);
    const top = (8.13 * tier) / 3;
    const bottom = (8.13 * (tier - 1)) / 3;
    assert.ok(Math.abs(bounds.max.y - top) < 1e-5);
    for (const x of [-22, -3.85, 3.85, 22]) {
      let previous = bottom;
      for (let step = 0; step < 13; step++) {
        const z = bounds.max.z + (13 - step - 0.5) * 0.33;
        const sample = hit(details, [x, 20, z], [0, -1, 0]);
        assert.ok(sample && sample.point.y > previous + 0.01, `第${tier}层${x}处阶梯持续上升`);
        previous = sample.point.y;
      }
      assert.ok(Math.abs(previous - top) < 0.01, '最高踏步齐台面');
      assert.equal(
        hit(details, [x, top + 0.65, bounds.max.z + 0.6], [0, 0, -1], 1.2),
        undefined,
        '踏道上口不被横栏封死',
      );
    }
    for (const t of [0.13, 0.37, 0.63, 0.87]) {
      const z = bounds.max.z + run * t;
      const slope = hit(details, [0.7, 20, z], [0, -1, 0]);
      assert.ok(
        slope && slope.face.normal.y > 0.5 && slope.face.normal.y < 0.98,
        '御路为真实朝上坡面',
      );
      assert.ok(
        Math.abs(slope.point.y - (top - (top - bottom) * t)) < 0.06,
        '坡面按同一端点公式接到各层',
      );
    }
  }
});
