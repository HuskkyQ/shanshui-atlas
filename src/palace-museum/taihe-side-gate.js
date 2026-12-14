import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// Compact three-bay side gate used by 贞度门 and 昭德门. Local +Z faces south
// toward the court; placement handles the west/east plan orientation. Dimensions are
// photo-proportioned and remain independent from the main 太和门 generator.
export function addTaiheSideGate(spec, append) {
  const { width: w, depth: d, wallHeight: h, roofRise, baseHeight: floor } = spec;
  const bodyWidth = w * 0.74;
  const bodyDepth = d * 0.65;
  const frontZ = bodyDepth / 2;
  const rearZ = -bodyDepth / 2;
  const doorZ = frontZ - bodyDepth * 0.34;
  const weights = [0.72, 1.04, 1.22, 1.04, 0.72];
  const unit = bodyWidth / weights.reduce((sum, value) => sum + value, 0);
  const xs = [-bodyWidth / 2];
  weights.forEach((value) => xs.push(xs.at(-1) + value * unit));
  const boxTemplate = new THREE.BoxGeometry();
  const columnTemplate = new THREE.CylinderGeometry(1, 1.06, 1, 12);
  const sphereTemplate = new THREE.SphereGeometry(1, 8, 6);
  const matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);

  function place(kind, template, x, y, z, sx = 1, sy = 1, sz = 1, rotation) {
    matrix.compose(
      new THREE.Vector3(x, y, z),
      rotation ?? new THREE.Quaternion(),
      new THREE.Vector3(sx, sy, sz),
    );
    append(kind, template.clone().applyMatrix4(matrix));
  }
  const block = (kind, x, y, z, sx, sy, sz) => place(kind, boxTemplate, x, y, z, sx, sy, sz);
  function beam(kind, from, to, thickness, depth = thickness) {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const direction = b.clone().sub(a);
    const length = direction.length();
    const rotation = new THREE.Quaternion().setFromUnitVectors(up, direction.normalize());
    matrix.compose(
      a.add(b).multiplyScalar(0.5),
      rotation,
      new THREE.Vector3(thickness, length, depth),
    );
    append(kind, boxTemplate.clone().applyMatrix4(matrix));
  }
  function tube(kind, points, radius) {
    append(
      kind,
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))),
        16,
        radius,
        5,
        false,
      ),
    );
  }

  // Low white-stone platform and a central approach, leaving the side wings
  // open like the visitor photographs.
  block('stone', 0, floor * 0.5, 0, w * 0.92, floor, d * 0.9);
  block('stone', 0, floor - 0.08, 0, w * 0.96, 0.16, d * 0.94);
  const stairCount = Math.max(4, Math.ceil(floor / 0.22));
  const stairEdge = (d * 0.94) / 2;
  for (let index = 0; index < stairCount; index++) {
    const rise = (floor * (index + 1)) / stairCount;
    for (const direction of [-1, 1]) {
      block(
        'stone',
        0,
        rise / 2,
        direction * (stairEdge + (stairCount - index - 0.5) * 0.28),
        w * 0.34,
        rise,
        0.28,
      );
    }
  }
  // White-stone handrails frame the south approach while keeping its middle
  // passage open; the north stairs remain a deliberately simpler exit.
  const railX = w * 0.17 - 0.14;
  const outerZ = stairEdge + stairCount * 0.28;
  for (const x of [-railX, railX]) {
    for (const height of [0.35, 0.95]) {
      beam('stone', [x, floor + height, stairEdge], [x, height, outerZ], 0.1);
      beam('stone', [x, floor + height, frontZ + 0.4], [x, floor + height, stairEdge], 0.1);
    }
    for (let index = 0; index <= 4; index++) {
      const t = index / 4;
      const z = THREE.MathUtils.lerp(stairEdge, outerZ, t);
      const bottom = floor * (1 - t);
      place('stone', columnTemplate, x, bottom + 0.51, z, 0.14, 1.02, 0.14);
      place('stone', sphereTemplate, x, bottom + 1.11, z, 0.18, 0.2, 0.18);
    }
  }

  // Six front/rear columns and corner returns establish the open three-bay
  // façade while the rear screen provides the deep, shadowed doorway.
  for (const z of [frontZ, rearZ])
    xs.forEach((x) => {
      place('wood', columnTemplate, x, floor + h / 2, z, 0.38, h, 0.38);
      block('stone', x, floor + 0.14, z, 0.72, 0.28, 0.72);
    });
  for (const side of [-1, 1]) {
    for (let index = 1; index < 3; index++) {
      const z = THREE.MathUtils.lerp(frontZ, rearZ, index / 3);
      place('wood', columnTemplate, (side * bodyWidth) / 2, floor + h / 2, z, 0.38, h, 0.38);
      block('stone', (side * bodyWidth) / 2, floor + 0.14, z, 0.72, 0.28, 0.72);
    }
  }
  for (const z of [frontZ, rearZ]) block('wood', 0, floor + h - 0.35, z, bodyWidth, 0.5, 0.34);
  for (const side of [-1, 1])
    block('wood', (side * bodyWidth) / 2, floor + h - 0.35, 0, 0.34, 0.5, bodyDepth);

  function panel(cx, z, width, height, normal = 1, side = false) {
    const put = (kind, u, y, su, sy, sn) =>
      side
        ? block(kind, cx + normal * sn, floor + y, z + u, sn * 2, sy, su)
        : block(kind, cx + u, floor + y, z + normal * sn, su, sy, sn * 2);
    put('wall', 0, height / 2, width, height, 0.14);
    put('screen', 0, height * 0.56, width * 0.86, height * 0.68, 0.19);
    for (let i = 0; i <= 5; i++)
      put('wood', (i / 5 - 0.5) * width * 0.84, height * 0.56, 0.09, height * 0.68, 0.22);
    for (let i = 0; i <= 3; i++)
      put('wood', 0, height * (0.22 + i * 0.22), width * 0.84, 0.055, 0.22);
  }
  // End bays are solid/recessed; the central bay is a pair of dark red doors.
  for (const index of [1, 3]) {
    const bay = xs[index + 1] - xs[index];
    block(
      'wall',
      (xs[index] + xs[index + 1]) / 2,
      floor + (h - 1.3) / 2,
      doorZ,
      bay - 0.12,
      h - 1.3,
      0.28,
    );
  }
  const middle = xs[3] - xs[2];
  block('dark', 0, floor + (h - 1.1) / 2, doorZ, middle * 0.88, h - 1.1, 0.12);
  for (const sign of [-1, 1]) {
    const leafX = sign * middle * 0.22;
    block('wood', leafX, floor + (h - 1.25) / 2, doorZ + 0.08, middle * 0.44 - 0.02, h - 1.25, 0.2);
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 4; col++)
        place(
          'trim',
          sphereTemplate,
          leafX + (col / 3 - 0.5) * middle * 0.3,
          floor + (h - 1.25) * (0.15 + row * 0.11),
          doorZ + 0.2,
          0.025,
          0.025,
          0.02,
        );
  }
  // Four inner posts mark the boundaries of the three principal bays behind
  // the front colonnade, without filling the two open side corridors.
  for (const x of xs.slice(1, 5))
    place('wood', columnTemplate, x, floor + h / 2, doorZ, 0.3, h - 0.25, 0.3);
  for (const side of [-1, 1])
    for (let index = 1; index < 3; index++) {
      const z = THREE.MathUtils.lerp(frontZ, rearZ, index / 3);
      panel((side * bodyWidth) / 2, z, bodyDepth / 3 - 0.08, h - 1.2, side, true);
    }

  function paintedBay(uFrom, uTo, z, side = false) {
    const width = uTo - uFrom;
    const u = (uFrom + uTo) / 2;
    const normal = Math.sign(z);
    const put = (kind, u, y, su, sy, sn) =>
      side
        ? block(kind, z + normal * sn, y, u, sn * 2, sy, su)
        : block(kind, u, y, z + normal * sn, su, sy, sn * 2);
    for (const y of [floor + h - 1.2, floor + h - 0.55]) {
      put('paint', u, y, width, 0.48, 0.18);
      put('blue', u, y, width * 0.62, 0.3, 0.205);
      put('trim', u - width * 0.35, y, 0.04, 0.38, 0.23);
      put('trim', u + width * 0.35, y, 0.04, 0.38, 0.23);
    }
  }
  for (let index = 0; index < 5; index++) {
    paintedBay(xs[index], xs[index + 1], frontZ);
    paintedBay(xs[index], xs[index + 1], rearZ);
  }
  for (const side of [-1, 1])
    for (let index = 0; index < 3; index++)
      paintedBay(
        THREE.MathUtils.lerp(rearZ, frontZ, index / 3),
        THREE.MathUtils.lerp(rearZ, frontZ, (index + 1) / 3),
        (side * bodyWidth) / 2,
        true,
      );

  // Small bracket stacks and exposed rafter bars carry the painted beam line.
  for (const z of [frontZ, rearZ])
    xs.forEach((x) => {
      for (let level = 0; level < 3; level++) {
        block('paint', x, floor + h - 0.35 + level * 0.2, z, 0.75 + level * 0.18, 0.13, 0.5);
        block(
          'trim',
          x,
          floor + h - 0.2 + level * 0.2,
          z + Math.sign(z) * (0.27 + level * 0.12),
          0.16,
          0.08,
          0.34,
        );
      }
      beam(
        'trim',
        [x, floor + h + 0.1, z],
        [x, floor + h + 0.28, z + Math.sign(z) * 0.85],
        0.09,
        0.07,
      );
    });

  const roof = createPalaceRoofGeometry({
    width: w,
    depth: d,
    rise: roofRise,
    type: 'gableHip',
  });
  const profile = roof.userData.profile;
  for (const line of [...profile.hips, ...profile.eaves])
    tube(
      'trim',
      line.map(([x, y, z]) => [x, floor + h + y + 0.1, z]),
      0.08,
    );
  roof.translate(0, floor + h, 0);
  append('roof', roof);
  block('trim', 0, floor + h + roofRise + 0.14, 0, w * 0.7, 0.25, 0.3);
  for (const sign of [-1, 1]) {
    place('trim', sphereTemplate, sign * w * 0.36, floor + h + roofRise + 0.35, 0, 0.22, 0.3, 0.2);
    tube(
      'trim',
      [
        [sign * w * 0.36, floor + h + roofRise + 0.25, 0],
        [sign * (w * 0.36 + 0.25), floor + h + roofRise + 0.75, 0],
        [sign * (w * 0.36 - 0.05), floor + h + roofRise + 0.9, 0],
      ],
      0.11,
    );
  }

  // Blue plaque under the front eave. The engraved characters are represented
  // as gold strokes to keep the mesh independent from fonts and external assets.
  const plaqueY = floor + h - 0.86;
  block('blue', 0, plaqueY, frontZ + 0.28, 0.7, 1.25, 0.08);
  block('trim', -0.37, plaqueY, frontZ + 0.33, 0.035, 1.3, 0.035);
  block('trim', 0.37, plaqueY, frontZ + 0.33, 0.035, 1.3, 0.035);
  for (const y of [plaqueY - 0.48, plaqueY + 0.48])
    block('trim', 0, y, frontZ + 0.33, 0.78, 0.035, 0.035);
  for (const y of [plaqueY + 0.2, plaqueY - 0.2])
    beam('trim', [-0.13, y, frontZ + 0.34], [0.13, y, frontZ + 0.34], 0.035, 0.035);

  for (const geometry of [boxTemplate, columnTemplate, sphereTemplate]) geometry.dispose();
}
