import * as THREE from 'three';

export function addTileRolls(append, width, depth, innerWidth, innerDepth, rise, y) {
  const curvedHip = width !== innerWidth;
  const cap = new THREE.SphereGeometry(1, 8, 5);
  const positions = [],
    indices = [];
  for (const side of curvedHip ? [false, true] : [false])
    for (const sign of [-1, 1]) {
      const half = (side ? depth : width) / 2,
        innerHalf = (side ? innerDepth : innerWidth) / 2,
        crossHalf = (side ? width : depth) / 2,
        crossInner = (side ? innerWidth : innerDepth) / 2,
        count = Math.ceil((half * 2) / 0.32);
      const sample = (u, t, lift = 0) => {
        const span = THREE.MathUtils.lerp(half, innerHalf, t),
          across = THREE.MathUtils.lerp(crossHalf, crossInner, t),
          s = u / span,
          yy = y + rise * (0.18 * t + 0.82 * t * t) + (curvedHip ? rise * 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5 : 0) + lift;
        return side ? [sign * across, yy, u] : [u, yy, sign * across];
      };
      for (let i = 1; i < count; i++) {
        const u = half * ((i * 2) / count - 1),
          end = curvedHip ? Math.min(1, (half - Math.abs(u) - 0.065) / (half - innerHalf)) : 1;
        if (end <= 0) continue;
        const start = positions.length / 3;
        for (let j = 0; j <= 24; j++) {
          const t = (end * j) / 24;
          positions.push(
            ...sample(u - 0.055, t, 0.025),
            ...sample(u, t, 0.075),
            ...sample(u + 0.055, t, 0.025),
          );
        }
        for (let j = 0; j < 24; j++)
          for (let k = 0; k < 2; k++) {
            const a = start + j * 3 + k,
              b = a + 1,
              c = a + 3,
              d = c + 1;
            if (side ? sign > 0 : sign < 0) indices.push(a, c, b, b, c, d);
            else indices.push(a, b, c, b, d, c);
          }
        const edge = sample(u, 0);
        if (curvedHip) append('tile', cap.clone()
          .scale(side ? 0.06 : 0.09, 0.09, side ? 0.09 : 0.06)
          .translate(edge[0], edge[1] - 0.025, edge[2]));
      }
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  append('tile', geometry);
  cap.dispose();
}

// Four separately sampled roof faces preserve the hips. A gable-hip roof has a
// lower hipped skirt, two upper slopes and vertical gable ends, not four hips.
export function createPalaceRoofGeometry({
  width,
  depth,
  rise,
  type,
  steps = 12,
  gableEnd,
  includeGableWalls = true,
  roundedRidge = false,
}) {
  const positions = [],
    indices = [],
    uv = [];
  const hw = width / 2,
    hd = depth / 2,
    thickness = 0.16;
  const curve = roundedRidge
    ? (t) => t * t * (3 - 2 * t)
    : (t) => 0.18 * t + 0.82 * t * t;
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3();
  function triangle(i, j, k, outward) {
    a.fromArray(positions, i * 3);
    b.fromArray(positions, j * 3).sub(a);
    c.fromArray(positions, k * 3).sub(a);
    b.cross(c);
    if (b.lengthSq() < 1e-12) return;
    if (b.dot(outward) < 0) indices.push(i, k, j);
    else indices.push(i, j, k);
  }
  function patch(sample, outward = new THREE.Vector3(0, 1, 0), shell = true) {
    const start = positions.length / 3;
    for (let t = 0; t <= steps; t++)
      for (let s = 0; s <= steps; s++) {
        const [x, y, z] = sample((s / steps) * 2 - 1, t / steps);
        positions.push(x, y, z);
        uv.push(x * 1.8, z * 1.8);
      }
    const topEnd = positions.length / 3;
    if (shell)
      for (let i = start; i < topEnd; i++) {
        positions.push(positions[i * 3], positions[i * 3 + 1] - thickness, positions[i * 3 + 2]);
        uv.push(uv[i * 2], uv[i * 2 + 1]);
      }
    const count = topEnd - start;
    for (let t = 0; t < steps; t++)
      for (let s = 0; s < steps; s++) {
        const i = start + t * (steps + 1) + s;
        triangle(i, i + 1, i + steps + 1, outward);
        triangle(i + 1, i + steps + 2, i + steps + 1, outward);
        if (shell) {
          triangle(i + count, i + 1 + count, i + steps + 1 + count, outward.clone().negate());
          triangle(
            i + 1 + count,
            i + steps + 2 + count,
            i + steps + 1 + count,
            outward.clone().negate(),
          );
        }
      }
    // Close the exposed eave with a narrow fascia.
    if (shell)
      for (let s = 0; s < steps; s++) {
        const i = start + s;
        indices.push(i, i + count, i + 1, i + 1, i + count, i + 1 + count);
      }
  }
  const hips = [],
    eaves = [];
  function roofFace(sample) {
    patch(sample);
    eaves.push(Array.from({ length: steps + 1 }, (_, i) => sample((i / steps) * 2 - 1, 0)));
    for (const side of [-1, 1])
      hips.push(Array.from({ length: steps + 1 }, (_, i) => sample(side, i / steps)));
  }
  const lift = (s, t) => rise * 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5;
  if (type === 'gable') {
    for (const sign of [-1, 1]) {
      roofFace((s, t) => {
        const across = sign * (1 - t);
        const joinedX = gableEnd && gableEnd.ridgeX - gableEnd.side * across * gableEnd.halfSpan;
        const left = gableEnd?.side === -1 ? joinedX : -hw;
        const right = gableEnd?.side === 1 ? joinedX : hw;
        return [THREE.MathUtils.lerp(left, right, (s + 1) / 2), rise * curve(t), hd * across];
      });
      if (gableEnd?.side !== sign) {
        patch(
          (s, t) => [sign * hw, rise * curve(t), s * hd * (1 - t)],
          new THREE.Vector3(sign, 0, 0),
          false,
        );
      }
    }
  } else if (type === 'gableHip') {
    const ix = width * 0.36,
      iz = depth * 0.25,
      skirt = rise * 0.34;
    for (const sign of [-1, 1]) {
      roofFace((s, t) => [
        s * THREE.MathUtils.lerp(hw, ix, t),
        skirt * curve(t) + lift(s, t),
        sign * THREE.MathUtils.lerp(hd, iz, t),
      ]);
      patch((s, t) => [
        sign * THREE.MathUtils.lerp(hw, ix, t),
        skirt * curve(t) + lift(s, t),
        s * THREE.MathUtils.lerp(hd, iz, t),
      ]);
      roofFace((s, t) => [s * ix, skirt + (rise - skirt) * curve(t), sign * iz * (1 - t)]);
      if (includeGableWalls)
        patch(
          (s, t) => [sign * ix, skirt + (rise - skirt) * curve(t), s * iz * (1 - t)],
          new THREE.Vector3(sign, 0, 0),
          false,
        );
    }
  } else {
    const ridgeHalf = type === 'pyramid' ? 0 : width * 0.29;
    for (const sign of [-1, 1]) {
      roofFace((s, t) => [
        s * THREE.MathUtils.lerp(hw, ridgeHalf, t),
        rise * curve(t) + lift(s, t),
        sign * hd * (1 - t),
      ]);
      patch((s, t) => [
        sign * THREE.MathUtils.lerp(hw, ridgeHalf, t),
        rise * curve(t) + lift(s, t),
        s * hd * (1 - t),
      ]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.userData.profile = { hips, eaves };
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

// Four-sided apron around an upper storey: the inner opening avoids a hidden
// full roof and ridge intersecting the painted wall band.
export function createPalaceSkirtGeometry({
  width,
  depth,
  innerWidth,
  innerDepth,
  rise,
  steps = 12,
}) {
  const positions = [],
    uv = [],
    profile = { hips: [], eaves: [] };
  function triangle(a, b, c) {
    positions.push(...a, ...b, ...c);
    for (const p of [a, b, c]) uv.push(p[0] * 1.8, p[2] * 1.8);
  }
  for (const side of [false, true])
    for (const sign of [-1, 1]) {
      const sample = (s, t) => {
        const x = THREE.MathUtils.lerp(width / 2, innerWidth / 2, t),
          z = THREE.MathUtils.lerp(depth / 2, innerDepth / 2, t);
        return [
          side ? sign * x : s * x,
          rise * (0.18 * t + 0.82 * t * t) + rise * 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5,
          side ? s * z : sign * z,
        ];
      };
      const outward = (a, b, c) => {
        const normal = new THREE.Vector3(...b)
          .sub(new THREE.Vector3(...a))
          .cross(new THREE.Vector3(...c).sub(new THREE.Vector3(...a)));
        return normal.y > 0 ? [a, b, c] : [a, c, b];
      };
      for (let t = 0; t < steps; t++)
        for (let s = 0; s < steps; s++) {
          const a = sample((s / steps) * 2 - 1, t / steps),
            b = sample(((s + 1) / steps) * 2 - 1, t / steps),
            c = sample((s / steps) * 2 - 1, (t + 1) / steps),
            dd = sample(((s + 1) / steps) * 2 - 1, (t + 1) / steps);
          for (const points of [outward(a, b, c), outward(b, dd, c)]) {
            triangle(...points);
            triangle(...points.toReversed().map(([x, y, z]) => [x, y - 0.16, z]));
          }
          if (t === 0) {
            const aa = [a[0], a[1] - 0.16, a[2]],
              bb = [b[0], b[1] - 0.16, b[2]];
            for (const points of [
              [a, aa, b],
              [b, aa, bb],
            ])
              triangle(...((side ? sign > 0 : sign < 0) ? points.toReversed() : points));
          }
        }
      profile.eaves.push(
        Array.from({ length: steps + 1 }, (_, i) => sample((i / steps) * 2 - 1, 0)),
      );
      if (!side)
        for (const edge of [-1, 1])
          profile.hips.push(Array.from({ length: steps + 1 }, (_, i) => sample(edge, i / steps)));
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  geometry.userData.profile = profile;
  return geometry;
}
