import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// Three-bay single-eave side gate used beside 太和殿.  Local +Z is the south
// (court) side; the caller owns placement and keeps the official plan centers.
// This is intentionally a light architectural approximation: the three bays
// remain visibly passable instead of being represented by a filled red block.
export function addTaiheHallSideGate(spec, append) {
  const { width: w, depth: d, wallHeight: h, roofRise, baseHeight: floor } = spec;
  const bodyW = w * 0.78;
  const bodyD = d * 0.66;
  const frontZ = bodyD / 2;
  const rearZ = -frontZ;
  const bay = bodyW / 3;
  const xs = [-bodyW / 2, -bay / 2, bay / 2, bodyW / 2];
  const boxTemplate = new THREE.BoxGeometry(1, 1, 1);
  const columnTemplate = new THREE.CylinderGeometry(1, 1.06, 1, 12);
  const finialTemplate = new THREE.SphereGeometry(1, 8, 6);
  const matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);

  function place(kind, template, x, y, z, sx, sy, sz, rotation) {
    matrix.compose(
      new THREE.Vector3(x, y, z),
      rotation ?? new THREE.Quaternion(),
      new THREE.Vector3(sx, sy, sz),
    );
    append(kind, template.clone().applyMatrix4(matrix));
  }
  const block = (kind, x, y, z, sx, sy, sz) => place(kind, boxTemplate, x, y, z, sx, sy, sz);
  function beam(kind, a, b, thickness, depth = thickness) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const direction = to.sub(from);
    const length = direction.length();
    const midpoint = from.clone().addScaledVector(direction, 0.5);
    const rotation = new THREE.Quaternion().setFromUnitVectors(up, direction.clone().normalize());
    matrix.compose(midpoint, rotation, new THREE.Vector3(thickness, length, depth));
    append(kind, boxTemplate.clone().applyMatrix4(matrix));
  }
  function tube(kind, points, radius) {
    append(
      kind,
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))),
        12,
        radius,
        5,
        false,
      ),
    );
  }

  // White stone plinth. The slab is a platform, not a facade wall: all three
  // south-facing bays below stay open for the central walking approach.
  block('stone', 0, floor * 0.5, 0, w * 0.9, floor, d * 0.84);
  block('stone', 0, floor - 0.08, 0, w * 0.94, 0.16, d * 0.9);

  // Thirteen-step approaches on both sides. The route width is about 56% of the
  // requested width, spanning the three-bay hall without touching the rails.
  const routeW = w * 0.56;
  const steps = 13;
  const tread = 0.4;
  const edge = d * 0.45;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const level = floor * ((i + 1) / steps);
      const z = sign * (edge + (steps - i - 0.5) * tread);
      block('stone', 0, level / 2, z, routeW, level, tread);
    }
    // Low rails frame each approach, with the middle 56% left unobstructed.
    // Each post starts on its own tread top rather than a linear suspended foot.
    const railX = routeW / 2 + 0.13;
    for (const x of [-railX, railX]) {
      beam('stone', [x, 0.32, sign * edge], [x, floor + 0.86, sign * edge], 0.09, 0.09);
      const tops = [];
      for (let i = 0; i < steps; i++) {
        const level = floor * ((i + 1) / steps);
        const z = sign * (edge + (steps - i - 0.5) * tread);
        const postTop = level + 0.8;
        tops.push([x, postTop, z]);
        place('stone', columnTemplate, x, level + 0.4, z, 0.12, 0.8, 0.12);
        place('stone', finialTemplate, x, postTop + 0.1, z, 0.15, 0.18, 0.15);
      }
      for (let i = 1; i < tops.length; i++) beam('stone', tops[i - 1], tops[i], 0.09, 0.09);
      beam('stone', [x, floor + 0.86, sign * edge], tops.at(-1), 0.09, 0.09);
    }
  }

  // Four front and four rear columns make the three-bay rhythm explicit.
  for (const z of [frontZ, rearZ]) {
    for (const x of xs) {
      block('stone', x, floor + 0.14, z, 0.64, 0.28, 0.64);
      place('wood', columnTemplate, x, floor + h / 2, z, 0.32, h, 0.32);
    }
  }
  // Intermediate side columns and continuous side wall returns close the ends
  // while preserving an open front/back passage through every bay.
  for (const side of [-1, 1]) {
    const x = (side * bodyW) / 2;
    for (let i = 1; i < 3; i++) {
      const z = THREE.MathUtils.lerp(frontZ, rearZ, i / 3);
      block('stone', x, floor + 0.14, z, 0.64, 0.28, 0.64);
      place('wood', columnTemplate, x, floor + h / 2, z, 0.32, h, 0.32);
    }
    block('wall', x, floor + h * 0.47, 0, 0.18, h * 0.76, bodyD - 0.5);
  }
  for (const z of [frontZ, rearZ]) {
    block('wood', 0, floor + h - 0.3, z, bodyW, 0.42, 0.32);
    block('paint', 0, floor + h - 0.77, z, bodyW * 0.96, 0.34, 0.36);
  }
  for (const side of [-1, 1])
    block('wood', (side * bodyW) / 2, floor + h - 0.3, 0, 0.34, 0.42, bodyD);

  // Recessed thin door frames give the side bays a readable threshold without
  // turning any doorway into a solid panel. The central bay is completely open.
  for (const z of [frontZ - 0.12, rearZ + 0.12]) {
    for (const x of [xs[0] + bay / 2, xs[2] + bay / 2]) {
      const frameW = bay * 0.72;
      const frameH = h * 0.68;
      block('wood', x - frameW / 2, floor + frameH / 2, z, 0.11, frameH, 0.13);
      block('wood', x + frameW / 2, floor + frameH / 2, z, 0.11, frameH, 0.13);
      block('trim', x, floor + frameH, z, frameW + 0.2, 0.12, 0.16);
    }
  }

  // Painted bracket bands and compact dougong blocks under the single eave.
  for (const z of [frontZ, rearZ]) {
    for (const x of xs) {
      for (let level = 0; level < 2; level++) {
        block('paint', x, floor + h - 0.5 + level * 0.2, z, 0.64 + level * 0.14, 0.12, 0.46);
        block('blue', x, floor + h - 0.43 + level * 0.2, z + Math.sign(z) * 0.24, 0.42, 0.08, 0.08);
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = (side * bodyW) / 2;
    for (let i = 0; i < 3; i++) {
      const z = THREE.MathUtils.lerp(rearZ, frontZ, (i + 0.5) / 3);
      block('paint', x, floor + h - 0.5, z, 0.46, 0.14, bodyD / 3 - 0.06);
    }
  }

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
      line.map(([x, y, z]) => [x, floor + h + y + 0.08, z]),
      0.07,
    );
  roof.translate(0, floor + h, 0);
  append('roof', roof);
  block('gold', 0, floor + h + roofRise + 0.12, 0, w * 0.58, 0.13, 0.2);
  for (const side of [-1, 1])
    place('gold', finialTemplate, side * w * 0.38, floor + h + roofRise + 0.2, 0, 0.18, 0.24, 0.18);

  boxTemplate.dispose();
  columnTemplate.dispose();
  finialTemplate.dispose();
}
