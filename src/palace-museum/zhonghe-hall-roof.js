import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addZhongheHallRoof({ width, eaveY, rise, columnSpan, jiaotai = false }, append) {
  const half = width / 2;
  const geometry = createPalaceRoofGeometry({
    width,
    depth: width,
    rise,
    type: 'pyramid',
    steps: 32,
  });
  geometry.translate(0, eaveY, 0);
  const profile = geometry.userData.profile;
  const top = [];
  const underside = [];
  const vertices = geometry.attributes.position;
  const indices = geometry.index.array;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2];
    const bx = vertices.getX(b) - vertices.getX(a),
      bz = vertices.getZ(b) - vertices.getZ(a);
    const cx = vertices.getX(c) - vertices.getX(a),
      cz = vertices.getZ(c) - vertices.getZ(a);
    (bz * cx - bx * cz > 0 ? top : underside).push(a, b, c);
  }
  const ceiling = geometry.clone();
  ceiling.setIndex(underside);
  append('bracket-dark', ceiling);
  geometry.setIndex(top);
  append('roof', geometry);

  const box = new THREE.BoxGeometry();
  const sphere = new THREE.SphereGeometry(1, 12, 8);
  const tileEnd = new THREE.SphereGeometry(1, 8, 5);
  const cylinder = new THREE.CylinderGeometry(1, 1.04, 1, 12);
  const matrix = new THREE.Matrix4();
  const curve = (t) => 0.18 * t + 0.82 * t * t;

  function place(kind, template, x, y, z, sx, sy, sz, rotation = new THREE.Quaternion()) {
    matrix.compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(sx, sy, sz));
    append(kind, template.clone().applyMatrix4(matrix));
  }
  function tube(kind, points, radius) {
    append(kind, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, radius, 5, false));
  }

  // Dark timber is visible below the broad golden eaves, with a compact
  // square beam ring at the column line.
  place('bracket-dark', box, 0, eaveY - 0.22, 0, columnSpan * 1.02, 0.44, columnSpan * 1.02);
  for (const sign of [-1, 1]) {
    place('wood', box, 0, eaveY - 0.45, (sign * columnSpan) / 2, columnSpan, 0.28, 0.22);
    place('wood', box, (sign * columnSpan) / 2, eaveY - 0.45, 0, 0.22, 0.28, columnSpan);
  }

  // Eave and hip trims follow the curved roof profile instead of floating as
  // straight bars above the shell.
  const position = ([x, y, z], lift = 0.08) => new THREE.Vector3(x, eaveY + y + lift, z);
  for (const line of profile.eaves) {
    const points = line.map((point) => position(point));
    const turn = (p) => new THREE.Vector3(p.z, p.y, -p.x);
    tube('trim', points, 0.11);
    tube('trim', points.map(turn), 0.11);
    if (jiaotai) {
      const fascia = line.map((point) => position(point, -0.19));
      tube('jiaotai-bracket', fascia, 0.095);
      tube('jiaotai-bracket', fascia.map(turn), 0.095);
    }
  }
  profile.hips.forEach((line) =>
    tube(
      'gold',
      line.map((point) => position(point, 0.12)),
      0.075,
    ),
  );

  // Parallel tile rolls terminate at each hip, matching the roof surface.
  const tilePositions = [];
  const tileIndices = [];
  const pitch = 0.31;
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const sine = Math.sin(turn),
      cosine = Math.cos(turn);
    const sample = (u, t, lift) => {
      const span = half * (1 - t);
      const cornerLift = rise * 0.13 * Math.abs(u / span) ** 8 * (1 - t) ** 5;
      return [
        u * cosine + span * sine,
        eaveY + rise * curve(t) + cornerLift + lift,
        span * cosine - u * sine,
      ];
    };
    for (let u = -half + pitch / 2; u < half - 0.1; u += pitch) {
      const end = 1 - (Math.abs(u) + 0.065) / half;
      const start = tilePositions.length / 3;
      for (let i = 0; i <= 18; i++) {
        const t = (end * i) / 18;
        tilePositions.push(
          ...sample(u - 0.055, t, 0.024),
          ...sample(u, t, 0.079),
          ...sample(u + 0.055, t, 0.024),
        );
      }
      for (let i = 0; i < 18; i++) {
        const a = start + i * 3;
        tileIndices.push(
          a,
          a + 1,
          a + 3,
          a + 1,
          a + 4,
          a + 3,
          a + 1,
          a + 2,
          a + 4,
          a + 2,
          a + 5,
          a + 4,
        );
      }
      const [x, y, z] = sample(u, 0, 0.015);
      place('tile', tileEnd, x, y, z, 0.09, 0.09, 0.09);
    }
    const projection = half - columnSpan / 2;
    for (let u = -half + 0.3; u < half; u += 0.49) {
      const depth = Math.min(projection, half - Math.abs(u) - 0.09);
      if (depth <= 0) continue;
      const from = new THREE.Vector3(...sample(u, 0, -0.23));
      const to = new THREE.Vector3(...sample(u, depth / half, -0.23));
      const direction = to.clone().sub(from);
      const orientation = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        direction.clone().normalize(),
      );
      const center = from.addScaledVector(direction, 0.5);
      place(
        'bracket-dark',
        box,
        center.x,
        center.y,
        center.z,
        0.12,
        0.15,
        direction.length(),
        orientation,
      );
    }
  }
  const tiles = new THREE.BufferGeometry();
  tiles.setAttribute('position', new THREE.Float32BufferAttribute(tilePositions, 3));
  tiles.setIndex(tileIndices);
  tiles.computeVertexNormals();
  append('tile', tiles);

  // The short figure rows follow the hip line up from each eave corner.
  for (const line of profile.hips) {
    for (let i = 0; i < (jiaotai ? 8 : 9); i++) {
      const index = (i * 0.025 + 0.013) * (line.length - 1);
      const start = Math.floor(index);
      const p = new THREE.Vector3(...line[start]).lerp(
        new THREE.Vector3(...line[start + 1]),
        index - start,
      );
      const size = i === 8 ? 0.22 : 0.13;
      place('trim', tileEnd, p.x, eaveY + p.y + size * 1.4, p.z, size, size * 1.6, size);
      place(
        'trim',
        tileEnd,
        p.x + Math.sign(p.x) * size * 0.64,
        eaveY + p.y + size * 2.95,
        p.z + Math.sign(p.z) * size * 0.64,
        size * 0.64,
        size * 0.68,
        size * 0.64,
      );
    }
    if (jiaotai) {
      const [x, y, z] = line[7];
      const shape = new THREE.Shape();
      shape.moveTo(-0.42, 0);
      shape.quadraticCurveTo(-0.42, 0.32, -0.15, 0.4);
      shape.lineTo(-0.28, 0.68);
      shape.quadraticCurveTo(-0.02, 0.68, 0.07, 0.48);
      shape.lineTo(0.24, 0.58);
      shape.lineTo(0.53, 0.53);
      shape.lineTo(0.48, 0.36);
      shape.lineTo(0.24, 0.29);
      shape.quadraticCurveTo(0.49, 0.14, 0.52, 0);
      shape.closePath();
      const crest = new THREE.ExtrudeGeometry(shape, {
        depth: 0.2,
        bevelSize: 0.04,
        bevelThickness: 0.045,
        bevelSegments: 2,
        curveSegments: 5,
      });
      append(
        'trim',
        crest
          .translate(0, 0, -0.1)
          .rotateY(Math.atan2(-z, x))
          .translate(x, y + eaveY + 0.13, z),
      );
    }
  }

  // Copper-gilt finial. Jiaotai's cap narrows toward the collar and has
  // shallow vertical ribs along its oval silhouette.
  if (jiaotai) {
    const profile = [
      [0.02, 0],
      [0.36, 0],
      [0.43, 0.16],
      [0.32, 0.27],
      [0.32, 0.38],
      [0.24, 0.48],
      [0.31, 0.58],
      [0.25, 0.69],
      [0.21, 0.76],
      [0.25, 0.84],
      [0.38, 1.02],
      [0.46, 1.22],
      [0.46, 1.43],
      [0.38, 1.63],
      [0.25, 1.77],
      [0, 1.84],
    ].map(([radius, height]) => new THREE.Vector2(radius, height));
    const cap = new THREE.LatheGeometry(profile, 48);
    const vertices = cap.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      if (vertices.getY(i) < 0.84) continue;
      const x = vertices.getX(i);
      const z = vertices.getZ(i);
      const rib = 1 + 0.05 * Math.cos(12 * Math.atan2(z, x));
      vertices.setX(i, x * rib);
      vertices.setZ(i, z * rib);
    }
    cap.computeVertexNormals();
    append('gold', cap.translate(0, eaveY + rise, 0));
  } else {
    place('gold', cylinder, 0, eaveY + rise + 0.24, 0, 0.34, 0.48, 0.34);
    place('gold', sphere, 0, eaveY + rise + 0.62, 0, 0.42, 0.42, 0.42);
    place('gold', cylinder, 0, eaveY + rise + 1.03, 0, 0.16, 0.32, 0.16);
    place('gold', sphere, 0, eaveY + rise + 1.36, 0, 0.72, 0.72, 0.72);
  }

  box.dispose();
  sphere.dispose();
  tileEnd.dispose();
  cylinder.dispose();
}
