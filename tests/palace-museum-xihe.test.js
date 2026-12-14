import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPalaceMuseumModel } from '../src/palace-museum/model.js';
import { majorBuildings } from '../src/palace-museum/landmarks.js';
import layout from '../src/palace-museum/layout.js';
import { xiheApproach } from '../src/palace-museum/xihe-approach.js';
import { xieheRampBounds, xihePlatform } from '../src/palace-museum/xiehe-platform.js';
import { createXiheNavigation } from '../src/palace-museum/xiehe-walk.js';

const gate = majorBuildings.find(({ id }) => id === 'xihe-gate');
const bridge = layout.wuyingBridges[1];
const local = (south, west) => ({ x: gate.center.x - west, z: gate.center.z + south });

test('熙和门朝向广场的慢道向南展开，中门和武英门石桥步行连续', (t) => {
  const model = createPalaceMuseumModel({ detail: 'coarse' });
  t.after(model.dispose);
  model.group.updateMatrixWorld(true);
  const architecture = model.group.getObjectByName('palace-architecture-xihe-gate');
  assert.equal(architecture.rotation.y, -Math.PI / 2);
  const { deckBack, deckFront, rampRun, height } = xihePlatform;
  const plaza = xieheRampBounds(deckBack - rampRun, xihePlatform);
  const outer = xieheRampBounds(deckFront + rampRun, xihePlatform);
  assert.ok(plaza.right > -plaza.left && plaza.right - plaza.left > outer.right - outer.left);
  const through = (offset) => {
    const start = local(offset, -7.8);
    return new THREE.Raycaster(
      new THREE.Vector3(start.x, height + 1.65, start.z),
      new THREE.Vector3(-1, 0, 0),
      0,
      15.6,
    ).intersectObject(architecture, true);
  };
  assert.deepEqual(through(0), []);
  assert.ok(through(6.1).some(({ object }) => object.name.endsWith('-xiehe-door')));
  assert.ok(through(-6.1).some(({ object }) => object.name.endsWith('-xiehe-door')));

  const nav = createXiheNavigation(gate);
  let point = nav.spawn;
  const visited = new Set();
  const end = { x: bridge.center.x, z: bridge.center.z - bridge.depth / 2 + 0.17 };
  const targets = [
    local(0, 26),
    ...xiheApproach.points.slice(1).map(([south, west]) => local(south, west)),
    end,
  ];
  for (const target of targets) {
    const dx = target.x - point.x;
    const dz = target.z - point.z;
    const steps = Math.ceil(Math.hypot(dx, dz) / 0.1);
    for (let i = 0; i < steps; i++) {
      point = nav.move(point, dx / steps, dz / steps);
      visited.add(point.roadId);
    }
    assert.ok(Math.hypot(point.x - target.x, point.z - target.z) < 0.08, JSON.stringify(target));
  }
  assert.deepEqual(
    [...visited],
    [
      'xihe-plaza',
      'xihe-east-ramp',
      'xihe-gate',
      'xihe-west-ramp',
      'xihe-wuying-approach',
      'xihe-wuying-bridge',
    ],
  );
  assert.equal(nav.locate(bridge.center.x + bridge.width / 2, bridge.center.z), null);

  for (const [i, [south, west]] of xiheApproach.points.slice(1).entries()) {
    const start = local(...xiheApproach.points[i]);
    const target = local(south, west);
    const ray = new THREE.Vector3(target.x - start.x, 0, target.z - start.z);
    const length = ray.length();
    ray.normalize();
    const clearHalfWidth = xiheApproach.width / 2 - 0.25;
    for (const offset of [-clearHalfWidth, 0, clearHalfWidth]) {
      const origin = new THREE.Vector3(start.x - ray.z * offset, 1.68, start.z + ray.x * offset);
      const [obstruction] = new THREE.Raycaster(origin, ray, 0, length).intersectObject(
        model.group,
        true,
      );
      assert.ok(!obstruction, obstruction?.object.name);
    }
    for (const step of [0.23, 0.51, 0.79]) {
      const x = start.x + (target.x - start.x) * step;
      const z = start.z + (target.z - start.z) * step;
      const [paving] = new THREE.Raycaster(
        new THREE.Vector3(x, 2.4, z),
        new THREE.Vector3(0, -1, 0),
      ).intersectObject(model.group, true);
      assert.equal(paving.object.name, 'palace-architecture-xihe-gate-xiehe-approach');
    }
  }
  const center = nav.locate(bridge.center.x, bridge.center.z);
  const [deck] = new THREE.Raycaster(
    new THREE.Vector3(center.x, 2.8, center.z),
    new THREE.Vector3(0, -1, 0),
  ).intersectObject(model.group, true);
  assert.equal(deck.object.name, 'wuying-bridge-central-deck');
  assert.ok(Math.abs(deck.point.y - center.y) < 0.005);
});
