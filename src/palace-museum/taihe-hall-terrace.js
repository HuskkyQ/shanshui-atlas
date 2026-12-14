import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/*
 * Southern face of the three-tier Taihe Hall terrace.
 *
 * The supplied level coordinates are deliberately kept in the same world
 * coordinate system as the palace model.  The visual proportions here are
 * photo/panorama based; they are not a survey and must not be read as one.
 * +Z is the south/forecourt direction.  Consequently each flight starts at
 * edgeZ and runs towards increasing Z, while its top step remains at top.
 */
export function addTaiheHallTerraceDetails(parent, levels, materials) {
  const group = new THREE.Group();
  group.name = 'palace-taihe-front-terrace';
  group.userData.reference = 'DPM Taihe Hall panorama; visual proportion study';
  parent.add(group);

  const unit = new THREE.BoxGeometry(1, 1, 1);
  const post = new THREE.CylinderGeometry(0.11, 0.14, 1, 8);
  const finial = new THREE.SphereGeometry(0.18, 8, 5);
  const scroll = new THREE.TorusGeometry(0.23, 0.045, 6, 14, Math.PI * 1.55);
  const matrix = new THREE.Matrix4();
  const axisZ = new THREE.Vector3(0, 0, 1);
  const batches = new Map();

  function mesh(kind, geometry, position, scale = [1, 1, 1], rotation = [0, 0, 0]) {
    const quaternion = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(rotation[0], rotation[1], rotation[2]),
    );
    matrix.compose(
      new THREE.Vector3(position[0], position[1], position[2]),
      quaternion,
      new THREE.Vector3(scale[0], scale[1], scale[2]),
    );
    const transformed = geometry.clone().applyMatrix4(matrix);
    const geometries = batches.get(kind) || [];
    geometries.push(transformed);
    batches.set(kind, geometries);
  }

  function block(kind, x, y, z, width, height, depth, rotation = [0, 0, 0]) {
    return mesh(kind, unit, [x, y, z], [width, height, depth], rotation);
  }

  function beam(kind, a, b, width, height = width) {
    const start = new THREE.Vector3(a[0], a[1], a[2]);
    const end = new THREE.Vector3(b[0], b[1], b[2]);
    const direction = end.clone().sub(start);
    const middle = start.clone().add(end).multiplyScalar(0.5);
    const rotation = new THREE.Quaternion().setFromUnitVectors(axisZ, direction.normalize());
    matrix.compose(middle, rotation, new THREE.Vector3(width, height, start.distanceTo(end)));
    const geometries = batches.get(kind) || [];
    geometries.push(unit.clone().applyMatrix4(matrix));
    batches.set(kind, geometries);
  }

  function routeLayout() {
    // These centres and widths follow the photograph: the two broad side
    // flights are visibly separated from the two narrow walks and the royal
    // ramp.  left/right are retained as an assertion boundary, not a scale
    // factor: the shared mother terrace already supplies sufficient width.
    const centres = [-22, -3.85, 0, 3.85, 22];
    const widths = [10, 2.2, 4.8, 2.2, 10];
    return centres.map((center, index) => ({
      center,
      left: center - widths[index] / 2,
      right: center + widths[index] / 2,
      width: widths[index],
    }));
  }

  function stepTop(level, index) {
    return level.bottom + ((level.top - level.bottom) * (index + 1)) / 13;
  }

  function stepZ(level, index) {
    return level.edgeZ + (13 - index - 0.5) * 0.33;
  }

  function stairFlight(level, route, index) {
    const rise = (level.top - level.bottom) / 13;
    const y = stepTop(level, index);
    const z = stepZ(level, index);
    block(
      'stone',
      (route.left + route.right) / 2,
      level.bottom + (y - level.bottom) / 2,
      z,
      route.width,
      y - level.bottom,
      0.334,
    );
    block(
      'paving',
      (route.left + route.right) / 2,
      y - 0.015,
      z - 0.005,
      route.width - 0.08,
      0.03,
      0.285,
    );
    // The white stone stair noses stay continuous, but are shallow enough to
    // read as individual slabs rather than a second opaque platform.
    if (index > 0)
      block(
        'stone',
        (route.left + route.right) / 2,
        y - 0.045,
        z - 0.145,
        route.width,
        0.055,
        0.035,
      );
    return { y, z, rise };
  }

  function addBottlePost(x, y, z, scale = 1) {
    mesh('rail', post, [x, y + 0.43 * scale, z], [scale, 0.86 * scale, scale]);
    mesh('rail', finial, [x, y + 0.94 * scale, z], [scale, scale, scale]);
  }

  function addOpenPanel(a, b, y) {
    beam('rail', [a[0], y + 0.31, a[2]], [b[0], y + 0.31, b[2]], 0.08, 0.08);
    beam('rail', [a[0], y + 0.84, a[2]], [b[0], y + 0.84, b[2]], 0.12, 0.12);
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const count = Math.max(1, Math.ceil(length / 1.45));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = THREE.MathUtils.lerp(a[0], b[0], t);
      const z = THREE.MathUtils.lerp(a[2], b[2], t);
      addBottlePost(x, y, z, i === 0 || i === count ? 1.12 : 0.74);
    }
    // Two empty rectangles preserve the透空栏板 reading without adding a
    // high-poly carved baluster wall.
    for (const t of [0.28, 0.72]) {
      const x = THREE.MathUtils.lerp(a[0], b[0], t);
      const z = THREE.MathUtils.lerp(a[2], b[2], t);
      beam('rail', [x - 0.33, y + 0.43, z], [x + 0.33, y + 0.43, z], 0.035, 0.035);
    }
  }

  function addSlopedRail(level, route, side) {
    const x = side < 0 ? route.left : route.right;
    const first = { x, y: level.top, z: level.edgeZ + 0.04 };
    const last = { x, y: level.bottom, z: level.edgeZ + 13 * 0.33 - 0.04 };
    beam('rail', [first.x, first.y + 1.03, first.z], [last.x, last.y + 1.03, last.z], 0.13, 0.15);
    const count = 5;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const z = THREE.MathUtils.lerp(first.z, last.z, t);
      const stepIndex = Math.min(12, Math.max(0, Math.floor((level.edgeZ + 13 * 0.33 - z) / 0.33)));
      const stairY = stepTop(level, stepIndex);
      addBottlePost(x, stairY, z, i === 0 || i === count ? 1.1 : 0.7);
    }
  }

  function addRouteRails(level, routes) {
    // Wide side stairs receive an outside return and an inner short handrail.
    // Narrow paths receive both edges; the imperial ramp is deliberately open.
    addSlopedRail(level, routes[0], -1);
    addSlopedRail(level, routes[0], 1);
    addSlopedRail(level, routes[1], -1);
    addSlopedRail(level, routes[1], 1);
    addSlopedRail(level, routes[3], -1);
    addSlopedRail(level, routes[3], 1);
    addSlopedRail(level, routes[4], -1);
    addSlopedRail(level, routes[4], 1);
  }

  function addRoyalRamp(level, route) {
    const run = 13 * 0.33;
    const bottom = level.bottom - 0.08;
    const x0 = route.left;
    const x1 = route.right;
    const z0 = level.edgeZ;
    const z1 = level.edgeZ + run;
    const vertices = new Float32Array([
      x0,
      level.top,
      z0,
      x1,
      level.top,
      z0,
      x1,
      level.bottom,
      z1,
      x0,
      level.bottom,
      z1,
      x0,
      bottom,
      z0,
      x1,
      bottom,
      z0,
      x1,
      bottom,
      z1,
      x0,
      bottom,
      z1,
    ]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.setAttribute(
      'uv',
      new THREE.BufferAttribute(
        new Float32Array([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]),
        2,
      ),
    );
    geometry.setIndex([
      0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1,
      2, 6, 1, 6, 5,
    ]);
    geometry.computeVertexNormals();
    const rampParts = batches.get('paving') || [];
    rampParts.push(geometry);
    batches.set('paving', rampParts);
    const face = (z) => level.top - ((z - z0) / run) * (level.top - level.bottom) + 0.015;
    for (const z of [
      level.edgeZ + run * 0.18,
      level.edgeZ + run * 0.42,
      level.edgeZ + run * 0.66,
      level.edgeZ + run * 0.88,
    ]) {
      beam(
        'relief',
        [route.left + 0.28, face(z), z],
        [route.right - 0.28, face(z), z],
        0.045,
        0.045,
      );
    }
    // Paired abstract cloud/dragon curls. They are surface relief, not a
    // solid replacement for the sloping imperial ramp.
    for (const z of [
      level.edgeZ + run * 0.28,
      level.edgeZ + run * 0.58,
      level.edgeZ + run * 0.82,
    ]) {
      for (const side of [-1, 1]) {
        const x = (route.left + route.right) / 2 + side * route.width * 0.22;
        const slope = Math.atan2(level.top - level.bottom, run);
        mesh('relief', scroll, [x, face(z), z], [0.9, 0.9, 0.9], [slope - Math.PI / 2, 0, 0]);
      }
    }
  }

  function addFrontTrim(level, routes) {
    const openings = routes.map((route) => [route.left - 0.1, route.right + 0.1]);
    const spans = [];
    let cursor = level.frontLeft;
    for (const opening of openings) {
      if (opening[0] > cursor) spans.push([cursor, opening[0]]);
      cursor = opening[1];
    }
    if (cursor < level.frontRight) spans.push([cursor, level.frontRight]);
    for (const [left, right] of spans) {
      if (right - left < 0.18) continue;
      block(
        'stone',
        (left + right) / 2,
        level.top - 0.12,
        level.edgeZ - 0.04,
        right - left,
        0.18,
        0.25,
      );
      addOpenPanel(
        [left, level.top + 0.02, level.edgeZ - 0.1],
        [right, level.top + 0.02, level.edgeZ - 0.1],
        level.top,
      );
      block(
        'stone',
        (left + right) / 2,
        level.top - 0.34,
        level.edgeZ - 0.025,
        right - left,
        0.08,
        0.18,
      );
    }
    // A thin axis line on each landing ties the five routes into the original
    // paving without introducing a coplanar duplicate of the mother terrace.
    block('paving', 0, level.top + 0.012, level.edgeZ - 0.22, 0.075, 0.025, 0.42);
  }

  function addDrainageDragon(level) {
    for (const x of [-14.2, 14.2]) {
      const y = level.top + 0.08;
      block('relief', x, y, level.edgeZ - 0.18, 0.24, 0.12, 0.42);
      beam(
        'relief',
        [x - 0.12, y + 0.08, level.edgeZ - 0.4],
        [x + 0.12, y + 0.08, level.edgeZ - 0.4],
        0.045,
        0.045,
      );
    }
  }

  levels.forEach((level) => {
    const routes = routeLayout();
    [0, 1, 3, 4].forEach((routeIndex) => {
      for (let step = 0; step < 13; step++) stairFlight(level, routes[routeIndex], step);
    });
    addRoyalRamp(level, routes[2]);
    addRouteRails(level, routes);
    addFrontTrim(level, routes);
    addDrainageDragon(level);
    // Keep an inspectable description for camera/QA tools without relying on
    // labels in the visible scene.
    group.userData[`tier${level.tier}`] = {
      routeWidths: routes.map((route) => Number(route.width.toFixed(3))),
      stepCount: 13,
      tread: 0.33,
    };
  });

  for (const [kind, geometries] of batches) {
    const geometry = mergeGeometries(geometries, false);
    geometries.forEach((part) => part.dispose());
    geometry.computeBoundingSphere();
    const item = new THREE.Mesh(geometry, materials[kind]);
    item.castShadow = item.receiveShadow = true;
    item.name = `taihe-front-${kind}-batch`;
    group.add(item);
  }

  [unit, post, finial, scroll].forEach((geometry) => geometry.dispose());
  return group;
}
