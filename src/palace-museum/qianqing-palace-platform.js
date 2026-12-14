import * as THREE from 'three';
import { planPoint } from './layout.js';
import { qianqingCausewayPlan } from './plan-inner.js';
import { qianqingGatePlatform } from './qianqing-gate-platform.js';

const approachRun = 3.15;
export const qianqingCausewayHeight = 1.5;
export const innerPalaceTerraceHeight = 3;
export const qianqingPalaceCourtStairs = { gap: 3.05, width: 4.85, run: 4.65 };
export const qianqingPalaceSideStairs = { planY: 681, width: 4.05, run: 4.45 };
export const qianqingPalaceTerraceCapRatio = 0.525;

export function qianqingPalaceApproach(spec) {
  return planPoint(0, qianqingCausewayPlan[1]).z - spec.center.z;
}

export function qianqingPalaceTerraceFront(spec) {
  return qianqingPalaceApproach(spec) - approachRun;
}

export function qianqingPalaceTerraceBack(spec) {
  return -spec.depth * 0.48;
}

export function addQianqingPalacePlatform(spec, append, detail) {
  const { width, baseHeight: h } = spec;
  const boxTemplate = new THREE.BoxGeometry();
  const finialTemplate = new THREE.SphereGeometry(0.18, 8, 5);
  const burnerTemplate = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.46, 0],
      [0.56, 0.11],
      [0.68, 0.18],
      [0.72, 0.48],
      [0.64, 0.72],
      [0.55, 0.82],
      [0.52, 0.9],
      [0, 0.9],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    18,
  );
  const lidTemplate = new THREE.CylinderGeometry(0.68, 0.56, 0.09, 18);
  const handleTemplate = new THREE.TorusGeometry(0.19, 0.041, 6, 12);
  const matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);

  const front = qianqingPalaceTerraceFront(spec);
  const back = qianqingPalaceTerraceBack(spec);
  const foot = qianqingPalaceApproach(spec);
  const half = width * 0.505;
  const capHalf = width * qianqingPalaceTerraceCapRatio;
  const stone = 'platform-rails';

  function place(kind, geometry, x, y, z, sx = 1, sy = 1, sz = 1, turn = 0) {
    append(kind, geometry.clone().scale(sx, sy, sz).rotateY(turn).translate(x, y, z));
  }
  function block(kind, x, y, z, w, height, d, turn = 0) {
    place(kind, boxTemplate, x, y, z, w, height, d, turn);
  }
  function beam(kind, a, b, thickness = 0.08, height = thickness) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const middle = start.clone().add(end).multiplyScalar(0.5);
    const direction = end.clone().sub(start);
    matrix.compose(
      middle,
      new THREE.Quaternion().setFromUnitVectors(up, direction.normalize()),
      new THREE.Vector3(thickness, direction.length(), height),
    );
    append(kind, boxTemplate.clone().applyMatrix4(matrix));
  }

  // A single broad pale-stone terrace, rather than a thin strip around the
  // building.  The raised front trim leaves the walking approaches visible.
  block('platform-body', 0, h * 0.46, (front + back) / 2, width * 1.02, h * 0.92, front - back);
  block('platform-trim', 0, 0.1, (front + back) / 2, width * 1.08, 0.2, front - back + 0.48);
  block('platform-trim', 0, h - 0.14, (front + back) / 2, capHalf * 2, 0.28, front - back + 0.25);
  block(
    'platform-paving',
    0,
    h + 0.012,
    (front + back) / 2,
    width * 1.01,
    0.03,
    front - back - 0.12,
  );

  const inner = 1.48;
  const outer = qianqingGatePlatform.innerPathWidth / 2 - 0.23;
  const pathHeight = qianqingCausewayHeight;
  const court = qianqingPalaceCourtStairs;
  const courtInner = outer + court.gap;
  const courtOuter = courtInner + court.width;
  const courtCenter = (courtInner + courtOuter) / 2;
  const sideStairs = qianqingPalaceSideStairs;
  const sideCenterZ = planPoint(0, sideStairs.planY).z - spec.center.z;
  const sideNorth = sideCenterZ - sideStairs.width / 2;
  const sideSouth = sideCenterZ + sideStairs.width / 2;

  function stairFlight(kind, x, z, span, run, bottom, turn = 0) {
    const count = Math.ceil((h - bottom) / 0.19);
    const tread = run / count;
    const dx = Math.sin(turn);
    const dz = Math.cos(turn);
    for (let i = 0; i < count; i++) {
      const top = bottom + ((h - bottom) * (i + 1)) / count;
      const along = run - (i + 0.5) * tread;
      block(kind, x + dx * along, top / 2, z + dz * along, span, top, tread, turn);
      if (kind === 'qianqing-tread') {
        const edge = along + tread / 2 - 0.018;
        block(
          'platform-relief',
          x + dx * edge,
          top - 0.029,
          z + dz * edge,
          span,
          0.035,
          0.043,
          turn,
        );
      }
    }
  }

  for (const side of [-1, 1]) {
    stairFlight(
      'platform-steps',
      (side * (outer + inner)) / 2,
      front,
      outer - inner,
      approachRun,
      pathHeight,
    );
    stairFlight('qianqing-tread', side * courtCenter, front, court.width, court.run, 0);
    stairFlight(
      'qianqing-tread',
      side * capHalf,
      sideCenterZ,
      sideStairs.width,
      sideStairs.run,
      0,
      (side * Math.PI) / 2,
    );
  }
  const ramp = boxTemplate.clone();
  const positions = ramp.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const t = positions.getZ(i) + 0.5;
    positions.setXYZ(
      i,
      positions.getX(i) * inner * 2,
      positions.getY(i) > 0 ? THREE.MathUtils.lerp(h, pathHeight, t) : 0,
      front + approachRun * t,
    );
  }
  ramp.computeVertexNormals();
  append('platform-ramp', ramp);

  const railPosts = new Set();
  function post(x, y, z, width = 0.24, height = 1) {
    const key = `${x.toFixed(3)} ${z.toFixed(3)}`;
    if (railPosts.has(key)) return;
    railPosts.add(key);
    block(stone, x, y + height / 2, z, width, height, width);
    place(stone, finialTemplate, x, y + height + 0.03, z, width * 3.13, 0.69, width * 3.13);
  }
  function railing(x0, z0, y0, x1, z1, y1) {
    const at = (t, lift) => [
      THREE.MathUtils.lerp(x0, x1, t),
      THREE.MathUtils.lerp(y0, y1, t) + lift,
      THREE.MathUtils.lerp(z0, z1, t),
    ];
    const count = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.65);
    const alongX = z0 === z1;
    beam(stone, at(0, 0.14), at(1, 0.14), alongX ? 0.19 : 0.2, alongX ? 0.2 : 0.19);
    beam(stone, at(0, 0.8), at(1, 0.8), 0.16);
    for (let i = 0; i < count; i++) {
      beam(
        stone,
        at((i + 0.1) / count, 0.39),
        at((i + 0.9) / count, 0.39),
        alongX ? 0.29 : 0.14,
        alongX ? 0.14 : 0.29,
      );
      for (const fraction of [0.33, 0.67]) {
        const [x, y, z] = at((i + fraction) / count, 0.65);
        place(stone, finialTemplate, x, y, z, 0.61, 0.65, 0.61);
      }
    }
    for (let i = 0; i <= count; i++) post(...at(i / count, 0));
  }
  function stairHead(x, z) {
    post(x, h, z, 0.36, 1.19);
    for (const lift of [0.83, 0.94, 1.05])
      block('platform-relief', x, h + lift, z, 0.382, 0.035, 0.382);
  }
  function stairCheek(x, z, run, turn = 0) {
    const cheek = boxTemplate.clone();
    const points = cheek.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const t = points.getZ(i) + 0.5;
      points.setXYZ(
        i,
        points.getX(i) * 0.37,
        points.getY(i) > 0 ? THREE.MathUtils.lerp(h + 0.44, 0.2, t) : 0,
        run * t,
      );
    }
    cheek.computeVertexNormals();
    append('platform-body', cheek.rotateY(turn).translate(x, 0, z));
    const endX = x + Math.sin(turn) * run;
    const endZ = z + Math.cos(turn) * run;
    const acrossX = turn === 0;
    beam(stone, [x, h + 0.49, z], [endX, 0.25, endZ], acrossX ? 0.43 : 0.19, acrossX ? 0.19 : 0.43);
    place(stone, finialTemplate, endX, 0.18, endZ, 1.18, 1.04, 1.18);
  }
  for (const side of [-1, 1]) {
    for (const edge of [courtInner, courtOuter]) {
      const x = side * edge;
      stairHead(x, front);
      stairCheek(x, front, court.run);
    }
    for (const z of [sideNorth, sideSouth]) {
      stairHead(side * half, z);
      stairCheek(side * capHalf, z, sideStairs.run, (side * Math.PI) / 2);
      block(stone, (side * (half + capHalf)) / 2, h + 0.23, z, capHalf - half, 0.46, 0.37);
    }
    for (const [start, end] of [
      [outer, courtInner],
      [courtOuter, half],
    ]) {
      const x = (side * (start + end)) / 2;
      block('platform-trim', x, h * 0.78, front + 0.031, end - start, 0.15, 0.095);
      for (let row = 0; row < 3; row++) {
        const low = h * (0.088 + row * 0.225);
        const high = low + h * 0.225 - 0.038;
        const joints = [start];
        for (let at = start + (row % 2 === 0 ? 2.04 : 1.02); at < end - 0.35; at += 2.04)
          joints.push(at);
        joints.push(end);
        for (let i = 0; i < joints.length - 1; i++) {
          const kind = (i + row) % 3 === 0 ? 'platform-body' : 'platform-relief';
          block(
            kind,
            (side * (joints[i] + joints[i + 1])) / 2,
            (low + high) / 2,
            front + 0.017,
            joints[i + 1] - joints[i] - 0.034,
            high - low,
            0.061,
          );
        }
      }
      railing(side * start, front, h, side * end, front, h);
    }
    railing(side * half, front, h, side * half, sideSouth, h);
    railing(side * half, sideNorth, h, side * half, back + 0.3, h);
    railing(side * outer, front, h, side * outer, foot, pathHeight);
  }

  function burner(x, z, scale = 1) {
    block('platform-trim', x, h + 0.14, z, 1.78, 0.24, 1.73);
    const base = h + 0.26;
    place('qianqing-bronze-dark', burnerTemplate, x, base, z, scale, scale, scale);
    place('qianqing-bronze', lidTemplate, x, base + 0.93 * scale, z, scale, scale, scale);
    for (const side of [-1, 1])
      place(
        'qianqing-bronze',
        handleTemplate,
        x + side * 0.71 * scale,
        base + 0.57 * scale,
        z,
        scale,
        scale * 1.15,
        scale,
      );
    place(
      'qianqing-bronze-dark',
      finialTemplate,
      x,
      base + 1.04 * scale,
      z,
      scale * 0.42,
      scale * 0.42,
      scale * 0.42,
    );
  }
  const burnerZ = front - 1.3;
  for (const side of [-1, 1]) {
    burner(side * (courtInner - 1.55), burnerZ, 1.18);
    burner(side * (courtOuter + 1.85), burnerZ, 1.18);
  }

  detail(() => {
    const angle = Math.atan2(h - pathHeight, approachRun);
    const relief = new THREE.TorusGeometry(0.14, 0.024, 5, 12, Math.PI * 1.65);
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      for (const side of [-1, 1])
        append(
          'platform-relief',
          relief
            .clone()
            .scale(2.3, 0.88, 1)
            .rotateZ(side * 0.42)
            .rotateX(Math.PI / 2 + angle)
            .translate(
              side * 0.64,
              THREE.MathUtils.lerp(h, pathHeight, t) + 0.026,
              front + approachRun * t,
            ),
        );
    }
    relief.dispose();
  });

  [boxTemplate, finialTemplate, burnerTemplate, lidTemplate, handleTemplate].forEach((geometry) =>
    geometry.dispose(),
  );
}
