import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

function mount(t) {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(model.dispose);
  const gate = model.group.getObjectByName('palace-architecture-taihe-gate');
  assert.ok(gate, '太和门建筑组存在');
  return { model, gate };
}

function part(gate, suffix) {
  const mesh = gate.getObjectByName(`palace-architecture-taihe-gate-${suffix}`);
  assert.ok(mesh?.isMesh, `太和门台基部件 ${suffix} 存在且为合批网格`);
  return mesh;
}

function box(mesh) {
  return new THREE.Box3().setFromObject(mesh);
}

function verticalHit(mesh, x, z, startY = 20) {
  const ray = new THREE.Raycaster(new THREE.Vector3(x, startY, z), new THREE.Vector3(0, -1, 0));
  return ray.intersectObject(mesh, true)[0];
}

function roadKind(gate, x, z, startY = 20) {
  const names = new THREE.Raycaster(new THREE.Vector3(x, startY, z), new THREE.Vector3(0, -1, 0))
    .intersectObject(gate, true)
    .map(({ object }) => object.name);
  if (names.some((name) => name.endsWith('-platform-paving'))) return 'route';
  if (names.some((name) => name.endsWith('-platform-ramp'))) return 'route';
  if (names.some((name) => name.endsWith('-platform-steps'))) return 'steps';
  return null;
}

function scanRuns(gate, range, z) {
  const samples = [];
  for (let x = range.min.x; x <= range.max.x; x += 0.25)
    samples.push({ x, kind: roadKind(gate, x, z) });
  const runs = [];
  for (const sample of samples) {
    if (!sample.kind) continue;
    const previous = runs[runs.length - 1];
    if (previous && previous.kind === sample.kind && sample.x - previous.to < 0.4)
      previous.to = sample.x;
    else runs.push({ kind: sample.kind, from: sample.x, to: sample.x });
  }
  return runs.map((run) => ({ ...run, width: run.to - run.from + 0.25 }));
}

test('太和门台基横向交通顺序为宽阶、窄踏道、御路、窄踏道、宽阶', (t) => {
  const { gate } = mount(t);
  const paving = part(gate, 'platform-paving');
  const ramp = part(gate, 'platform-ramp');
  const steps = part(gate, 'platform-steps');
  const pavingBox = box(paving);
  const rampBox = box(ramp);
  const stepsBox = box(steps);
  const frontZ = pavingBox.max.z;
  const run = rampBox.max.z - rampBox.min.z;
  assert.ok(run > 0.5, '前方坡道具有实际进深');
  const sampleZ = rampBox.max.z - run * 0.5;
  const runs = scanRuns(gate, stepsBox, sampleZ);
  assert.deepEqual(
    runs.map((run) => run.kind),
    ['steps', 'steps', 'route', 'steps', 'steps'],
    '四组踏步与中间御路按真实相对顺序分开',
  );
  const pavingCenter = pavingBox.min.x + (pavingBox.max.x - pavingBox.min.x) / 2;
  assert.ok(
    roadKind(gate, pavingCenter, frontZ - Math.min(run * 0.5, 1)) === 'route',
    '中轴御路在台基前缘至门厅之间连续',
  );
  const widths = runs.map((run) => run.width);
  assert.ok(widths[0] > widths[1] * 1.15, '西侧外阶宽于西侧内踏道');
  assert.ok(widths[4] > widths[3] * 1.15, '东侧外阶宽于东侧内踏道');
  assert.ok(Math.abs(widths[1] - widths[3]) < Math.max(widths[1], widths[3]) * 0.3);
});

test('太和门四组阶梯从地面单调上升并齐接平台顶面', (t) => {
  const { gate } = mount(t);
  const steps = part(gate, 'platform-steps');
  const ramp = box(part(gate, 'platform-ramp'));
  const ranges = scanRuns(gate, box(steps), ramp.max.z - (ramp.max.z - ramp.min.z) * 0.5).filter(
    (run) => run.kind === 'steps',
  );
  assert.equal(ranges.length, 4);
  const baseHeight = gate.userData.structure.baseHeight;
  for (const range of ranges) {
    const x = (range.from + range.to) / 2;
    const heights = [];
    for (let i = 0; i <= 24; i++) {
      const z = ramp.max.z - ((ramp.max.z - ramp.min.z) * i) / 24;
      const hit = verticalHit(steps, x, z);
      if (hit) heights.push(hit.point.y);
    }
    assert.ok(heights.length >= 6, '每组阶梯有连续可采样的踏步');
    for (let i = 1; i < heights.length; i++)
      assert.ok(heights[i] + 1e-4 >= heights[i - 1], '阶梯高度沿进深单调上升');
    assert.ok(heights[0] <= 0.3, '最低一级贴地');
    assert.ok(Math.abs(heights.at(-1) - baseHeight) < 0.08, '最高一级齐接平台顶面');
  }
});

test('太和门台基南北中轴出口在行走高度不被栏杆堵住', (t) => {
  const { gate } = mount(t);
  const rails = part(gate, 'platform-rails');
  const spec = gate.userData.structure;
  const y = spec.baseHeight + 0.4;
  const halfBuildingDepth = spec.depth * 0.76 * 0.5;
  for (const [direction, sign] of [
    ['南', 1],
    ['北', -1],
  ]) {
    const origin = new THREE.Vector3(
      gate.position.x,
      y,
      gate.position.z + sign * (halfBuildingDepth + 0.45),
    );
    const ray = new THREE.Raycaster(origin, new THREE.Vector3(0, 0, sign), 0, 100);
    assert.equal(ray.intersectObject(rails, true).length, 0, `${direction}向中轴出口无栏杆阻挡`);
  }
});

test('太和门平台顶面齐 baseHeight，斜栏杆存在且道路中心留有开口', (t) => {
  const { gate } = mount(t);
  const spec = gate.userData.structure;
  const body = part(gate, 'platform-body');
  const paving = part(gate, 'platform-paving');
  const ramp = part(gate, 'platform-ramp');
  const rails = part(gate, 'platform-rails');
  assert.ok(Math.abs(box(paving).max.y - spec.baseHeight) < 1e-5);
  assert.ok(box(body).max.y <= box(paving).max.y, '须弥座腰身位于铺装以下');

  const rampBox = box(ramp);
  const pavingBox = box(paving);
  const railHeights = [0.18, 0.5, 0.82].map((t) => {
    const z = THREE.MathUtils.lerp(rampBox.min.z, rampBox.max.z, t);
    const hit = verticalHit(rails, rampBox.max.x + 0.25, z);
    assert.ok(hit, '御路侧栏在坡面上连续');
    return hit.point.y;
  });
  assert.ok(railHeights[0] > railHeights[2] + 0.8, '斜栏高度随踏道从平台降至地面');
  const runs = scanRuns(
    gate,
    box(part(gate, 'platform-steps')),
    rampBox.max.z - (rampBox.max.z - rampBox.min.z) * 0.5,
  );
  for (const run of runs) {
    const x = (run.from + run.to) / 2;
    const z = rampBox.max.z - (rampBox.max.z - rampBox.min.z) * 0.5;
    const ray = new THREE.Raycaster(
      new THREE.Vector3(x, spec.baseHeight + 2, z),
      new THREE.Vector3(0, -1, 0),
    );
    assert.equal(ray.intersectObject(rails, true).length, 0, '道路中心采样处没有栏杆封口');
  }
  assert.ok(Math.abs(pavingBox.max.z - rampBox.min.z) < 1e-4, '御路与平台前缘准确接合');
});
