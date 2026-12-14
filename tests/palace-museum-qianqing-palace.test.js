import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  createPalaceArchitecture,
  disposePalaceArchitecture,
} from '../src/palace-museum/architecture.js';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import { qianqingGatePlatform } from '../src/palace-museum/qianqing-gate-platform.js';
import {
  qianqingPalaceApproach,
  qianqingPalaceCourtStairs,
  qianqingPalaceSideStairs,
  qianqingPalaceTerraceCapRatio,
  qianqingPalaceTerraceBack,
  qianqingPalaceTerraceFront,
} from '../src/palace-museum/qianqing-palace-platform.js';
import { planPoint } from '../src/palace-museum/layout.js';
import { qianqingCausewayPlan } from '../src/palace-museum/plan-inner.js';

test('乾清宫正面从月台可见上下檐彩画和完整匾额', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const hall = createPalaceArchitecture({ ...spec, detail: 'coarse' });
  t.after(() => disposePalaceArchitecture(hall));
  hall.updateMatrixWorld();
  const eye = new THREE.Vector3(0, spec.baseHeight + 1.7, 68);
  const ray = new THREE.Raycaster();
  const eave = spec.baseHeight + 0.57 + spec.wallHeight;
  const hitFromTerrace = (x, y, z) => {
    ray.set(eye, new THREE.Vector3(x, y, z).sub(eye).normalize());
    return ray.intersectObject(hall, true)[0]?.object.name.slice(hall.name.length + 1);
  };
  const lowerZ = spec.depth * 0.325 + 0.42;
  const upperZ = spec.depth * 0.34 + 0.12;
  assert.equal(hitFromTerrace(9, eave - 0.79, lowerZ), 'qianqing-blue');
  assert.equal(hitFromTerrace(9, eave - 1.46, lowerZ), 'qianqing-paint');
  assert.equal(hitFromTerrace(10, eave + 3.11, upperZ), 'qianqing-paint');
  for (const y of [eave + 1.85, eave + 3.55])
    assert.equal(hitFromTerrace(0, y, upperZ + 1.99), 'qianqing-palace-sign');
});

test('乾清宫北檐中央三间设隔扇，两翼红墙内退，尽间保留穿堂', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const hall = createPalaceArchitecture({ ...spec, detail: 'coarse' });
  t.after(() => disposePalaceArchitecture(hall));
  hall.updateMatrixWorld();
  const floor = spec.baseHeight + 0.57;
  const ray = new THREE.Raycaster();
  function fromNorth(x, height) {
    ray.set(new THREE.Vector3(x, floor + height, -spec.depth), new THREE.Vector3(0, 0, 1));
    return ray.intersectObject(hall, true)[0];
  }
  const centerDoors = [-8.9, 0.9, 8.9].map((x) => fromNorth(x, 4.9));
  const columnZ = fromNorth(4.15, 4.9).point.z;
  for (const hit of centerDoors) {
    assert.equal(hit.object.name, `${hall.name}-qianqing-recess`);
    assert.ok(hit.point.z > columnZ && hit.point.z < columnZ + 1.2);
  }
  for (const side of [-1, 1]) {
    for (const x of [14, 23]) {
      const wall = fromNorth(side * x, 4.9);
      assert.equal(wall.object.name, `${hall.name}-rear-wall`);
      assert.ok(wall.point.z - centerDoors[1].point.z > 3);
    }
    const reveal = fromNorth(side * 28.5, 4.9);
    assert.equal(reveal.object.name, `${hall.name}-qianqing-rear-plaster`);
    assert.ok(reveal.point.z > centerDoors[1].point.z);
    for (const x of [26.3, 27.4]) assert.equal(fromNorth(side * x, 1.6), undefined);
  }
});

test('乾清宫东西穿堂两端开口，侧壁、顶棚和铺地贯穿殿身', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const hall = createPalaceArchitecture({ ...spec, detail: 'coarse' });
  t.after(() => disposePalaceArchitecture(hall));
  hall.updateMatrixWorld();
  const floor = spec.baseHeight + 0.57;
  const ray = new THREE.Raycaster();
  function hit(x, y, z, dx, dy, dz) {
    ray.set(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, dy, dz));
    return ray.intersectObject(hall, true)[0];
  }
  for (const x of [-26.5, 26.5]) {
    for (const end of [-1, 1]) {
      assert.equal(hit(x, floor + 1.65, end * spec.depth, 0, 0, -end), undefined);
      assert.equal(
        hit(x, floor + 3.77, end * spec.depth, 0, 0, -end)?.object.name,
        `${hall.name}-qianqing-wood`,
      );
    }
    for (const z of [-8, 0, 8]) {
      for (const side of [-1, 1])
        assert.equal(
          hit(x, floor + 1.65, z, side, 0, 0)?.object.name,
          `${hall.name}-qianqing-passage-wall`,
        );
      const ceiling = hit(x, floor + 1.65, z, 0, 1, 0);
      assert.ok(ceiling.point.y - floor > 3.5 && ceiling.point.y - floor < 3.8);
      const paving = hit(x, floor + 1.65, z, 0, -1, 0);
      assert.ok(paving.point.y > floor && paving.point.y - floor < 0.05);
    }
  }
});

test('乾清宫两端穿堂贯通，三间隔扇门和两侧槛窗退在南檐柱后', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const spec = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const group = model.group.getObjectByName('palace-architecture-qianqing-palace');
  const part = (kind) => group.getObjectByName(`${group.name}-${kind}`);
  const ray = new THREE.Raycaster();
  const { x, z } = spec.center;
  const faceHeight = spec.baseHeight + 3.25;
  function fromSouth(offset) {
    ray.set(new THREE.Vector3(x + offset, faceHeight, z + spec.depth), new THREE.Vector3(0, 0, -1));
    return ray.intersectObject(group, true)[0];
  }
  let previous = null;
  let columnCount = 0;
  for (let offset = -spec.width / 2; offset < spec.width / 2; offset += 0.2) {
    const mesh = fromSouth(offset)?.object;
    if (mesh === part('qianqing-palace-column') && mesh !== previous) columnCount++;
    previous = mesh;
  }
  assert.equal(columnCount, 10);
  for (const offset of [-8.9, 0.9, 8.9]) {
    const hit = fromSouth(offset);
    assert.equal(hit?.object, part('qianqing-palace-door'));
    assert.ok(hit.point.z < z + spec.depth * 0.25);
  }
  for (const offset of [-17.4, 17.4])
    assert.equal(fromSouth(offset)?.object, part('qianqing-palace-window'));
  for (const offset of [-27.4, 27.4]) assert.equal(fromSouth(offset), undefined);

  assert.equal(part('qianqing-palace-lattice'), undefined);
  assert.ok(model.loadDetails());
  assert.ok(part('qianqing-palace-lattice').geometry.attributes.position.count > 1000);
  assert.ok(part('tile').geometry.attributes.position.array.every(Number.isFinite));
  const roof = new THREE.Box3().setFromObject(part('roof'));
  assert.ok(roof.max.y - spec.baseHeight > 20, '正脊高出月台二十余米');
});

test('乾清宫保留开阔月台，南面与东西两侧踏步都能接到月台', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const palace = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const gate = majorBuildings.find(({ id }) => id === 'qianqing-gate');
  const terrace = model.group.getObjectByName('palace-architecture-qianqing-palace');
  const paving = model.group.getObjectByName('palace-qianqing-inner-path-paving');
  const landingZ = palace.center.z + qianqingPalaceApproach(palace);
  assert.ok(Math.abs(landingZ - planPoint(0, qianqingCausewayPlan[1]).z) < 0.001);
  const ray = new THREE.Raycaster();
  function heightAt(object, dx, z) {
    ray.set(new THREE.Vector3(palace.center.x + dx, 4.2, z), new THREE.Vector3(0, -1, 0));
    return ray.intersectObject(object, true)[0]?.point.y;
  }
  for (const dx of [-3.5, 3.5]) {
    assert.ok(Math.abs(heightAt(paving, dx, landingZ + 0.05) - gate.baseHeight) < 0.001);
    let height = gate.baseHeight;
    for (let i = 0.04; i <= 4; i += 0.09) {
      const next = heightAt(terrace, dx, landingZ - i);
      assert.ok(next >= height - 0.015 && next - height < 0.24, `踏步高程 ${next} / ${height}`);
      height = next;
    }
    assert.ok(Math.abs(height - palace.baseHeight) < 0.06);
  }

  const frontZ = palace.center.z + qianqingPalaceTerraceFront(palace);
  const columnZ = palace.center.z + palace.depth * 0.325;
  const terracePaving = model.group.getObjectByName('palace-qianqing-terrace-paving');
  const terraceAxis = model.group.getObjectByName('palace-qianqing-terrace-axis');
  assert.ok(frontZ - columnZ > 30, '月台外沿与南檐柱之间保留开阔铺地');
  for (const fraction of [0.1, 0.5, 0.9]) {
    const z = THREE.MathUtils.lerp(columnZ, frontZ, fraction);
    assert.ok(Math.abs(heightAt(terraceAxis, 0, z) - palace.baseHeight - 0.049) < 0.001);
    for (const dx of [-20, 20])
      assert.ok(Math.abs(heightAt(terracePaving, dx, z) - palace.baseHeight - 0.038) < 0.001);
    assert.equal(heightAt(terrace, palace.width * 0.56, z), undefined, '月台两侧留出低院');
  }
  const court = qianqingPalaceCourtStairs;
  const courtCenter = qianqingGatePlatform.innerPathWidth / 2 - 0.23 + court.gap + court.width / 2;
  const courtFoot = frontZ + court.run;
  const courtPaving = model.group.getObjectByName('palace-qianqing-court-paving');
  const rails = terrace.getObjectByName(`${terrace.name}-platform-rails`);
  const steps = terrace.getObjectByName(`${terrace.name}-qianqing-tread`);
  const sideStairs = qianqingPalaceSideStairs;
  const sideZ = planPoint(0, sideStairs.planY).z;
  const sideHead = palace.width * qianqingPalaceTerraceCapRatio;
  const sideFoot = sideHead + sideStairs.run;
  for (const side of [-1, 1]) {
    for (const offset of [-1.8, 0, 1.8]) {
      const dx = side * courtCenter + offset;
      let height = heightAt(courtPaving, dx, courtFoot + 0.12);
      assert.ok(height < 0.05);
      for (let z = courtFoot - 0.06; z >= frontZ - 0.4; z -= 0.09) {
        const next = heightAt(terrace, dx, z);
        assert.ok(
          next >= height - 0.015 && next - height < 0.24,
          `低院踏步高程 ${next} / ${height}`,
        );
        height = next;
      }
      assert.ok(Math.abs(height - palace.baseHeight) < 0.06);
      ray.set(
        new THREE.Vector3(palace.center.x + dx, palace.baseHeight + 0.4, frontZ + 6),
        new THREE.Vector3(0, 0, -1),
      );
      assert.ok(
        ray.intersectObject(rails).every(({ point }) => point.z < frontZ - 0.2),
        '月台栏杆在低院踏步入口处断开',
      );
    }
    assert.equal(heightAt(steps, side * palace.width * 0.273, frontZ + 1), undefined);

    const towardTerrace = new THREE.Vector3(-side, 0, 0);
    for (const offset of [-sideStairs.width / 3, 0, sideStairs.width / 3]) {
      const z = sideZ + offset;
      let height = heightAt(courtPaving, side * (sideFoot + 0.1), z);
      assert.ok(height < 0.05);
      for (let x = sideFoot - 0.06; x >= sideHead - 0.8; x -= 0.085) {
        const next = heightAt(terrace, side * x, z);
        assert.ok(
          next >= height - 0.015 && next - height < 0.24,
          `横向踏道高程 ${next} / ${height}`,
        );
        height = next;
      }
      assert.ok(Math.abs(height - palace.baseHeight) < 0.06);
      ray.set(
        new THREE.Vector3(palace.center.x + side * (sideFoot + 0.2), palace.baseHeight + 0.38, z),
        towardTerrace,
      );
      assert.equal(ray.intersectObject(rails).length, 0, '东西侧的栏杆在踏道口留开口');
    }
    ray.set(
      new THREE.Vector3(
        palace.center.x + side * (sideFoot + 0.2),
        palace.baseHeight + 0.38,
        sideZ + sideStairs.width / 2 + 0.55,
      ),
      towardTerrace,
    );
    assert.ok(ray.intersectObject(rails).length > 0);
  }
});

test('乾清宫两侧各有三道檐阶，侧墙门洞与月台铺地相通', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const { center, width, baseHeight } = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const hall = model.group.getObjectByName('palace-architecture-qianqing-palace');
  const wall = hall.getObjectByName(`${hall.name}-qianqing-court-wall`);
  const wallZ = new THREE.Box3().setFromObject(wall).getCenter(new THREE.Vector3()).z;
  const ray = new THREE.Raycaster();
  const plinthEdge = width * 0.42 + 0.61;

  for (const side of [-1, 1]) {
    const apron = model.group.getObjectByName(
      `palace-qianqing-side-paving-${side < 0 ? 'west' : 'east'}`,
    );
    const stepHeights = [1.45, 1, 0.6, 0.2, -0.16].map((offset) => {
      ray.set(
        new THREE.Vector3(center.x + side * (plinthEdge + offset), baseHeight + 1, center.z),
        new THREE.Vector3(0, -1, 0),
      );
      return ray.intersectObjects([hall, apron], true)[0].point.y;
    });
    for (let step = 1; step <= 3; step++) {
      const rise = stepHeights[step] - stepHeights[step - 1];
      assert.ok(rise > 0.16 && rise < 0.2, `檐阶高差 ${rise}`);
    }
    assert.ok(Math.abs(stepHeights[4] - stepHeights[3]) < 0.001);

    for (const y of [baseHeight + 0.2, baseHeight + 1.8]) {
      ray.set(new THREE.Vector3(center.x + side * 33.5, y, wallZ + 1), new THREE.Vector3(0, 0, -1));
      assert.equal(ray.intersectObject(wall).length, 0, '横墙近殿处保留通行门洞');
    }
    ray.set(
      new THREE.Vector3(center.x + side * 42, baseHeight + 1.8, wallZ + 1),
      new THREE.Vector3(0, 0, -1),
    );
    assert.ok(ray.intersectObject(wall).length > 0, '横墙从台基向东西庑连续延伸');
  }
});

test('乾清宫北檐低阶、后院石铺地和交泰殿接在同一台面', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(() => model.dispose());
  model.group.updateMatrixWorld(true);
  const palace = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const jiaotai = majorBuildings.find(({ id }) => id === 'jiaotai-hall');
  const rearJoin = palace.center.z + qianqingPalaceTerraceBack(palace);
  const pavement = model.group.getObjectByName('palace-inner-shared-court-paving');
  const apron = model.group.getObjectByName('palace-qianqing-rear-apron-paving');
  const sideCourt = model.group.getObjectByName('palace-jiaotai-side-court-paving');
  const hall = model.group.getObjectByName('palace-architecture-jiaotai-hall');
  const ray = new THREE.Raycaster();
  for (const x of [-26.5, 3, 26.5]) {
    for (const [z, mesh] of [
      [rearJoin + 0.3, apron],
      [rearJoin - 0.3, pavement],
      [rearJoin - 5, pavement],
    ]) {
      ray.set(new THREE.Vector3(x, 4, z), new THREE.Vector3(0, -1, 0));
      const hit = ray.intersectObject(model.group, true)[0];
      assert.equal(hit?.object.name, mesh.name);
      assert.ok(Math.abs(hit.point.y - palace.baseHeight) < 0.04);
    }
    ray.set(
      new THREE.Vector3(x, palace.baseHeight + 0.35, rearJoin + 0.5),
      new THREE.Vector3(0, 0, -1),
    );
    ray.far = 6;
    assert.equal(ray.intersectObject(model.group, true).length, 0);
    ray.far = Infinity;
  }
  for (const side of [-1, 1]) {
    for (const [x, meshName] of [
      [14, pavement.name],
      [26.5, sideCourt.name],
    ]) {
      ray.set(new THREE.Vector3(side * x, 6, jiaotai.center.z - 6), new THREE.Vector3(0, -1, 0));
      assert.equal(ray.intersectObject(model.group, true)[0]?.object.name, meshName);
    }
    const stair = model.group.getObjectByName('palace-jiaotai-side-steps');
    const heights = [17.5, 19.5, 21.5].map((x) => {
      ray.set(new THREE.Vector3(side * x, 6, jiaotai.center.z), new THREE.Vector3(0, -1, 0));
      return ray.intersectObject(stair)[0]?.point.y;
    });
    assert.ok(heights[0] < palace.baseHeight && heights[0] > heights[1] && heights[1] > heights[2]);
    const glaze = model.group.getObjectByName('palace-jiaotai-glaze');
    ray.set(
      new THREE.Vector3(side * 13, palace.baseHeight + 0.72, jiaotai.center.z),
      new THREE.Vector3(side, 0, 0),
    );
    ray.far = 6;
    assert.equal(ray.intersectObject(glaze).length, 0);
    ray.ray.origin.z -= 6;
    assert.ok(ray.intersectObject(glaze).length > 0);
    ray.far = Infinity;
  }
  assert.equal(hall.position.y, palace.baseHeight);
  const roof = hall.getObjectByName('palace-architecture-jiaotai-hall-roof');
  assert.ok(roof);
  const tread = hall.getObjectByName('palace-architecture-jiaotai-hall-jiaotai-brick');
  ray.set(
    new THREE.Vector3(
      jiaotai.center.x,
      jiaotai.center.y + 0.6,
      jiaotai.center.z + jiaotai.width * 0.39 + 2.6,
    ),
    new THREE.Vector3(0, -1, 0),
  );
  const stair = ray.intersectObject(tread)[0];
  assert.ok(
    stair.point.y > pavement.position.y && stair.point.y < jiaotai.center.y + jiaotai.baseHeight,
  );
});

test('交泰殿四面明间为四扇门，仅南次间装槛窗，低石沿绕殿连续', (t) => {
  const spec = majorBuildings.find(({ id }) => id === 'jiaotai-hall');
  const hall = createPalaceArchitecture(spec);
  t.after(() => disposePalaceArchitecture(hall));
  hall.updateMatrixWorld();
  const ray = new THREE.Raycaster();
  const up = new THREE.Vector3(0, 1, 0);
  const edge = spec.width * 0.39;
  const leafWidth = (spec.width * 0.78 * 0.45 - 0.55) / 4;
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const inward = new THREE.Vector3(0, 0, -1).applyAxisAngle(up, turn);
    for (const leaf of [-1.5, -0.5, 0.5, 1.5]) {
      const eye = new THREE.Vector3(leaf * leafWidth, spec.baseHeight + 0.73, edge + 4);
      ray.set(eye.applyAxisAngle(up, turn), inward);
      assert.match(ray.intersectObject(hall, true)[0].object.name, /(?:inlay|carving)$/);
    }
    const eye = new THREE.Vector3(edge * 0.725, spec.baseHeight + 2.2, edge + 4);
    ray.set(eye.applyAxisAngle(up, turn), inward);
    assert.ok(
      ray.intersectObject(hall, true)[0].object.name.endsWith(turn === 0 ? 'lattice' : 'plaster'),
    );
    const treadHeights = [2.6, 2.1, 1.7].map((extension) => {
      const eye = new THREE.Vector3(0, 5, edge + extension).applyAxisAngle(up, turn);
      ray.set(eye, new THREE.Vector3(0, -1, 0));
      return ray.intersectObject(hall, true)[0].point.y;
    });
    assert.ok(treadHeights[0] < treadHeights[1] && treadHeights[1] < treadHeights[2]);
  }
});
