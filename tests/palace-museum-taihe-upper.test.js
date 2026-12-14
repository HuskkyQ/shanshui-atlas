import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';

function mount(t) {
  const model = createPalaceMuseumModel();
  model.group.updateMatrixWorld(true);
  t.after(() => model.dispose());
  const gate = model.group.getObjectByName('palace-architecture-taihe-gate');
  assert.ok(gate, '太和门建筑组存在');
  return gate;
}

function part(gate, suffix) {
  const object = gate.getObjectByName(`palace-architecture-taihe-gate-${suffix}`);
  assert.ok(object, `太和门上部部件 ${suffix} 存在`);
  return object;
}

function geometryCount(object) {
  let count = 0;
  object.traverse((child) => {
    if (child.geometry?.attributes?.position) count += child.geometry.attributes.position.count;
  });
  return count;
}

function box(object) {
  return new THREE.Box3().setFromObject(object);
}

function finiteGeometry(object) {
  let hasGeometry = false;
  object.traverse((child) => {
    const positions = child.geometry?.attributes?.position?.array;
    if (!positions) return;
    hasGeometry = true;
    assert.ok([...positions].every(Number.isFinite), `${child.name} 顶点坐标应为有限数`);
  });
  assert.ok(hasGeometry, `${object.name} 应包含可渲染几何`);
}

function scanRuns(object, range, y, z, samples = 600) {
  const hits = [];
  for (let i = 0; i <= samples; i++) {
    const x = THREE.MathUtils.lerp(range.min.x, range.max.x, i / samples);
    const ray = new THREE.Raycaster(
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(0, 0, -1),
      0,
      Math.max(1, range.max.z - range.min.z + 4),
    );
    hits.push(ray.intersectObject(object, true).length > 0);
  }
  const runs = [];
  for (let i = 0; i < hits.length; i++) {
    if (!hits[i]) continue;
    const previous = runs.at(-1);
    if (previous && i === previous.to + 1) previous.to = i;
    else runs.push({ from: i, to: i });
  }
  return runs.map((run) => ({
    from: THREE.MathUtils.lerp(range.min.x, range.max.x, run.from / samples),
    to: THREE.MathUtils.lerp(range.min.x, range.max.x, run.to / samples),
  }));
}

function roofTriangles(roof) {
  const triangles = [];
  roof.traverse((child) => {
    const position = child.geometry?.attributes?.position;
    if (!position) return;
    const index = child.geometry.index;
    const vertex = (offset) => {
      const value = new THREE.Vector3().fromBufferAttribute(position, offset);
      return child.localToWorld(value);
    };
    const add = (a, b, c) => {
      const va = vertex(a);
      const vb = vertex(b);
      const vc = vertex(c);
      triangles.push({
        center: new THREE.Vector3()
          .add(va)
          .add(vb)
          .add(vc)
          .multiplyScalar(1 / 3),
      });
    };
    if (index) {
      for (let i = 0; i < index.count; i += 3)
        add(index.getX(i), index.getX(i + 1), index.getX(i + 2));
    } else {
      for (let i = 0; i < position.count; i += 3) add(i, i + 1, i + 2);
    }
  });
  return triangles;
}

test('太和门前檐十根柱按九间布置，明间宽于相邻次间', (t) => {
  const gate = mount(t);
  const columns = part(gate, 'taihe-columns');
  const structure = gate.userData.structure;
  assert.equal(structure.bays, 9, '太和门保留九间面阔');
  assert.equal(structure.depthBays, 4, '太和门保留四进深');

  const range = box(columns);
  const y = structure.baseHeight + Math.max(0.35, structure.wallHeight * 0.15);
  const runs = scanRuns(columns, range, y, range.max.z + 1.5);
  assert.equal(runs.length, 10, '前檐实际应有十根柱，而不是等分生成的抽象门洞');
  const centers = runs.map((run) => (run.from + run.to) / 2);
  const bayWidths = centers.slice(1).map((center, index) => center - centers[index]);
  assert.ok(bayWidths[4] > bayWidths[3] * 1.08, '中间明间应明显宽于西侧相邻次间');
  assert.ok(bayWidths[4] > bayWidths[5] * 1.08, '中间明间应明显宽于东侧相邻次间');
});

test('太和门中轴前廊留空、后部有木门，端间由实墙格窗收住', (t) => {
  const gate = mount(t);
  const columns = part(gate, 'taihe-columns');
  const doors = part(gate, 'taihe-doors');
  const walls = part(gate, 'taihe-walls');
  const structure = gate.userData.structure;
  const columnBox = box(columns);
  const doorBox = box(doors);
  const wallBox = box(walls);

  assert.ok(doorBox.max.z < columnBox.max.z - 0.1, '木门应退在前檐柱之后，而非与前廊齐平');
  assert.ok(doorBox.max.z - doorBox.min.z > 0.15, '木门具有真实进深，不是贴图或单薄线段');
  const doorY = THREE.MathUtils.clamp(
    structure.baseHeight + structure.wallHeight * 0.45,
    doorBox.min.y + 0.1,
    doorBox.max.y - 0.1,
  );
  const centerRay = new THREE.Raycaster(
    new THREE.Vector3(gate.position.x, doorY, columnBox.max.z + 1.2),
    new THREE.Vector3(0, 0, -1),
    0,
    columnBox.max.z - columnBox.min.z + 4,
  );
  const doorHits = centerRay.intersectObject(doors, true);
  assert.ok(doorHits.length > 0, '沿中轴穿过前廊后应命中后部木门/隔扇');
  assert.ok(doorHits[0].distance > 0.8, '中轴前檐至木门之间应保留可观察的廊下空间');

  const endY = THREE.MathUtils.clamp(
    structure.baseHeight + structure.wallHeight * 0.45,
    wallBox.min.y + 0.1,
    wallBox.max.y - 0.1,
  );
  const endInset = Math.max(0.2, (columnBox.max.x - columnBox.min.x) / 18);
  for (const x of [columnBox.min.x + endInset, columnBox.max.x - endInset]) {
    const endRay = new THREE.Raycaster(
      new THREE.Vector3(x, endY, columnBox.max.z + 1),
      new THREE.Vector3(0, 0, -1),
      0,
      columnBox.max.z - columnBox.min.z + 3,
    );
    assert.ok(endRay.intersectObject(walls, true).length > 0, '两端面阔应由实墙/格窗封住');
  }
});

test('太和门上下两层屋顶分离收进，斗栱、椽、彩画与匾额均为有限几何', (t) => {
  const gate = mount(t);
  const roof = part(gate, 'roof');
  const roofBox = box(roof);
  const structure = gate.userData.structure;
  finiteGeometry(roof);
  assert.ok(roofBox.max.y - roofBox.min.y > 1, '屋顶有上下层级的真实高度差');

  const positions = [];
  roof.traverse((child) => {
    const attribute = child.geometry?.attributes?.position;
    if (!attribute) return;
    for (let i = 0; i < attribute.count; i++) {
      const vertex = new THREE.Vector3().fromBufferAttribute(attribute, i);
      positions.push(vertex);
    }
  });
  const highest = Math.max(...positions.map((vertex) => vertex.y));
  const lowest = Math.min(...positions.map((vertex) => vertex.y));
  const upperVertices = positions.filter(
    (vertex) => vertex.y >= highest - (highest - lowest) * 0.12,
  );
  const lowerVertices = positions.filter((vertex) => vertex.y <= lowest + (highest - lowest) * 0.2);
  const span = (vertices) =>
    Math.max(...vertices.map((vertex) => vertex.x)) -
    Math.min(...vertices.map((vertex) => vertex.x));
  assert.ok(upperVertices.length > 2 && lowerVertices.length > 2, '上下层屋面均有可采样顶点');
  assert.ok(span(upperVertices) < span(lowerVertices) * 0.98, '上层屋面应较下层檐口收进');

  for (const suffix of [
    'taihe-brackets',
    'taihe-rafters',
    'taihe-paint',
    'taihe-gold',
    'taihe-sign',
  ]) {
    const object = part(gate, suffix);
    finiteGeometry(object);
    assert.ok(geometryCount(object) > 6, `${suffix} 不能是空占位对象`);
    assert.ok(geometryCount(object) < 500_000, `${suffix} 应保持合理批量，避免细节部件拖垮首屏`);
  }
  const signBox = box(part(gate, 'taihe-sign'));
  assert.ok(
    signBox.min.y < roofBox.max.y && signBox.max.y > structure.baseHeight,
    '牌匾位于上檐下方的建筑高度范围内',
  );
});

test('太和门下檐是围绕上层墙体的四面裙檐，上檐下方牌匾不穿出檐口', (t) => {
  const gate = mount(t);
  const roof = part(gate, 'roof');
  const paint = part(gate, 'taihe-paint');
  const sign = part(gate, 'taihe-sign');
  const structure = gate.userData.structure;
  const lowerEave = structure.baseHeight + structure.wallHeight + 0.9;
  const upperEave = lowerEave + 4;
  // The walls batch also contains the lower storey. Sample the upper green-painted
  // wall band itself, avoiding a guessed architectural width/depth.
  const paintY = upperEave - 2.25;
  const paintVertices = [];
  paint.traverse((child) => {
    const position = child.geometry?.attributes?.position;
    if (!position) return;
    for (let i = 0; i < position.count; i++) {
      const vertex = child.localToWorld(new THREE.Vector3().fromBufferAttribute(position, i));
      if (Math.abs(vertex.y - paintY) < 0.75) paintVertices.push(vertex);
    }
  });
  assert.ok(paintVertices.length > 0, '上层墙体彩画带应可在檐口下方采样');
  const wallBox = new THREE.Box3().setFromPoints(paintVertices);
  const roofRange = roofTriangles(roof).filter(
    ({ center }) => center.y >= lowerEave - 0.45 && center.y < upperEave - 0.1,
  );
  assert.ok(roofRange.length > 0, '下檐高度范围内应有可采样的裙檐三角片');
  const inside = roofRange.filter(
    ({ center }) =>
      center.x > wallBox.min.x + 0.05 &&
      center.x < wallBox.max.x - 0.05 &&
      center.z > wallBox.min.z + 0.05 &&
      center.z < wallBox.max.z - 0.05,
  );
  assert.equal(inside.length, 0, '上层墙体投影内部应留空，不能被完整下檐屋面穿过');
  assert.ok(box(sign).max.y < upperEave, '匾额顶部应低于上层檐口，不得穿出上檐');
});
