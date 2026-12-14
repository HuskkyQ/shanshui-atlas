import * as THREE from 'three';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';
import {
  cornerTowerCore, cornerTowerDirections, cornerTowerHeight, deepPorchDepth, shortPorchDepth,
} from './corner-tower-form.js';

const halfCore = cornerTowerCore / 2;
const halfPorch = 2.13;
const roofCurve = (t) => t * (0.18 + 0.82 * t);
const lerp = THREE.MathUtils.lerp;

function crossOutline(half, wing, inner, outer) {
  return [
    [-half, -half], [-wing, -half], [-wing, -outer], [wing, -outer], [wing, -half],
    [half, -half], [half, -wing], [inner, -wing], [inner, wing], [half, wing],
    [half, half], [wing, half], [wing, inner], [-wing, inner], [-wing, half],
    [-half, half], [-half, wing], [-outer, wing], [-outer, -wing], [-half, -wing],
  ];
}

export function addCornerTower(spec, append, detail) {
  const cube = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.07, 1, 12);
  function box(kind, x, y, z, w, h, d, yaw = 0) {
    append(kind, cube.clone().scale(w, h, d).translate(x, y, z).rotateY(yaw));
  }
  function column(x, y, z, radius, height, yaw) {
    append('wood', post.clone().scale(radius, height, radius)
      .translate(x, y + height / 2, z).rotateY(yaw));
    box('stone', x, y + 0.10, z, radius * 2.75, 0.20, radius * 2.75, yaw);
  }
  function line(kind, points, radius, yaw = 0) {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    append(kind, new THREE.TubeGeometry(path, Math.max(8, points.length * 2), radius, 6).rotateY(yaw));
  }
  function eaveRafters(sample, span, inset, yaw = 0) {
    if (!spec.eaveRafters) return;
    detail(() => {
      const count = Math.ceil(span / 0.26);
      const axis = new THREE.Vector3(0, 1, 0);
      const rotation = new THREE.Quaternion();
      for (let i = 1; i < count; i++) {
        const u = i / count;
        const start = new THREE.Vector3(...sample(u, 0));
        const end = new THREE.Vector3(...sample(u, inset));
        start.y -= 0.12;
        end.y -= 0.18;
        const direction = end.clone().sub(start);
        rotation.setFromUnitVectors(axis, direction.clone().normalize());
        const middle = start.clone().lerp(end, 0.5);
        append(i % 2 ? 'wood' : 'paint', cube.clone().scale(0.108, direction.length(), 0.115)
          .applyQuaternion(rotation).translate(...middle).rotateY(yaw));
        append('tile', post.clone().scale(0.074, 0.088, 0.074)
          .applyQuaternion(rotation).translate(...start).rotateY(yaw));
      }
    });
  }
  function roofPatch(sample, yaw = 0, across = 14, inward = 9) {
    const positions = [];
    const uv = [];
    const top = [];
    const bottom = [];
    const row = across + 1;
    for (const thickness of [0, 0.14]) {
      for (let v = 0; v <= inward; v++) {
        for (let u = 0; u <= across; u++) {
          const [x, y, z] = sample(u / across, v / inward);
          positions.push(x, y - thickness, z);
          uv.push(x * 1.8, z * 1.8);
        }
      }
    }
    const layer = row * (inward + 1);
    function face(a, b, c) {
      const dx1 = positions[b * 3] - positions[a * 3];
      const dz1 = positions[b * 3 + 2] - positions[a * 3 + 2];
      const dx2 = positions[c * 3] - positions[a * 3];
      const dz2 = positions[c * 3 + 2] - positions[a * 3 + 2];
      if (dz1 * dx2 < dx1 * dz2) [b, c] = [c, b];
      top.push(a, b, c);
      bottom.push(a + layer, c + layer, b + layer);
    }
    for (let v = 0; v < inward; v++) {
      for (let u = 0; u < across; u++) {
        const a = v * row + u;
        face(a, a + 1, a + row);
        face(a + 1, a + row + 1, a + row);
      }
    }
    for (const [kind, indices] of [['roof', top], ['corner-tower-soffit', bottom]]) {
      const roof = new THREE.BufferGeometry();
      roof.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      roof.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      roof.setIndex(indices);
      roof.computeVertexNormals();
      append(kind, roof.rotateY(yaw));
    }
  }
  function gable(yaw, z, halfWidth, baseY, profile) {
    const shape = new THREE.Shape();
    shape.moveTo(-halfWidth, baseY);
    for (let i = 0; i <= 20; i++) {
      const x = halfWidth * (i / 10 - 1);
      shape.lineTo(x, profile(x));
    }
    shape.lineTo(halfWidth, baseY);
    shape.closePath();
    append('wall', new THREE.ShapeGeometry(shape).translate(0, 0, z).rotateY(yaw));
    box('paint', 0, baseY + 0.12, z + 0.03, halfWidth * 2, 0.24, 0.08, yaw);
    box('gold', 0, baseY + 0.265, z + 0.08, halfWidth * 1.94, 0.04, 0.055, yaw);
    for (const side of [-1, 1]) {
      const points = Array.from({ length: 9 }, (_, i) => {
        const x = side * halfWidth * (i / 8);
        return [x, profile(x), z + 0.06];
      });
      line('trim', points, 0.10, yaw);
    }
  }

  const { west, east, north, south, height } = spec.plinth;
  const baseX = (west + east) / 2;
  const baseZ = (north + south) / 2;
  box('corner-tower-masonry', baseX, height / 2, baseZ, east - west, height, south - north);
  box('corner-tower-coping', baseX, height - 0.12, baseZ, east - west + 0.2, 0.30, south - north + 0.2);
  if (spec.parapet) {
    for (const [start, end, fixed, vertical] of [[west, east, north, false], [north, south, west, true]]) {
      const attach = fixed + 1.16;
      const span = end - start;
      const mid = (start + end) / 2;
      const count = Math.ceil(span / 2.35);
      const course = (kind, at, y, length, thickness, high) => {
        if (vertical) box(kind, attach, y, at, thickness, high, length);
        else box(kind, at, y, attach, length, high, thickness);
      };
      course('corner-tower-masonry', mid, height + 0.37, span, 0.48, 0.74);
      course('corner-tower-coping', mid, height + 0.77, span, 0.55, 0.08);
      for (let i = 0; i < count; i++) {
        const at = start + span * (i + 0.5) / count;
        course('corner-tower-masonry', at, height + 1.03, span * 0.6 / count, 0.46, 0.49);
      }
    }
  }
  for (const { start, end, offset, yaw, turnSide } of spec.wallWalkways ?? []) {
    const width = 1.84;
    const run = end - start;
    const deckTop = height + 0.18;
    box('corner-tower-walkway', (start + end) / 2, deckTop - 0.07, offset, run, 0.14, width, yaw);
    for (const side of [-1, 1]) {
      const first = start + (turnSide === side ? width + 0.08 : 0.08);
      const last = end - 0.08;
      const z = offset + side * (width / 2 - 0.04);
      const posts = Math.ceil((last - first) / 1.52);
      for (let i = 0; i <= posts; i++) {
        const x = lerp(first, last, i / posts);
        box('corner-tower-walkway-steel', x, deckTop + 0.46, z, 0.046, 0.92, 0.046, yaw);
      }
      for (const y of [0.47, 0.91]) {
        box('corner-tower-walkway-steel', (first + last) / 2, deckTop + y, z, last - first, 0.036, 0.040, yaw);
      }
    }
    detail(() => {
      const count = Math.ceil(run / 0.24);
      for (let i = 1; i < count; i++) {
        box('corner-tower-walkway-joint', lerp(start, end, i / count), deckTop + 0.002,
          offset, 0.011, 0.006, width - 0.07, yaw);
      }
    });
  }
  detail(() => {
    const faces = [[west, east, north, false, -1], [north, south, west, true, -1]];
    if (spec.parapet) faces.push([west, east, south, false, 1], [north, south, east, true, 1]);
    for (const [start, end, fixed, vertical, side] of faces) {
      const face = fixed + side * 0.013;
      for (let row = 1; row < 24; row++) {
        const y = row * 0.407;
        const middle = (start + end) / 2;
        if (vertical) box('corner-tower-joint', face, y, middle, 0.025, 0.022, end - start);
        else box('corner-tower-joint', middle, y, face, end - start, 0.022, 0.025);
        for (let at = start + (row % 2 ? 0.26 : 0.58); at < end - 0.04; at += 0.67) {
          if (vertical) box('corner-tower-joint', face, y - 0.207, at, 0.026, 0.388, 0.02);
          else box('corner-tower-joint', at, y - 0.207, face, 0.02, 0.388, 0.026);
        }
      }
    }
  });

  const deck = spec.baseHeight;
  for (const [top, thickness, reach] of [[10.15, 0.25, 8.92], [10.43, 0.28, 8.76], [11.10, 0.67, 8.47], [11.40, 0.30, 8.9]]) {
    box('stone', 0.73, top - thickness / 2, 0.73, reach * 2 + 0.2, thickness, reach * 2 + 0.2);
  }
  for (const { yaw, porchDepth } of cornerTowerDirections) {
    const innerFace = porchDepth > 2;
    const axisOffset = innerFace ? 0.73 : -0.73;
    const railing = 8.84 + axisOffset;
    const panels = innerFace
      ? [[-8.84 - axisOffset, -1.93], [1.93, 8.84 - axisOffset]]
      : [[-8.84 - axisOffset, 8.84 - axisOffset]];
    for (const [start, end] of panels) {
      const n = Math.ceil((end - start) / 1.45);
      for (let i = 0; i <= n; i++) {
        const x = lerp(start, end, i / n);
        box('stone', x, deck + 0.47, railing, 0.22, 0.94, 0.22, yaw);
        append('stone', new THREE.SphereGeometry(0.15, 10, 6)
          .scale(1, 0.88, 1).translate(x, deck + 0.97, railing).rotateY(yaw));
        if (i === n) continue;
        const next = lerp(start, end, (i + 1) / n);
        for (const y of [0.18, 0.63]) box('stone', (x + next) / 2, deck + y, railing, next - x, 0.16, 0.17, yaw);
        box('stone', (x + next) / 2, deck + 0.40, railing, 0.18, 0.37, 0.16, yaw);
      }
    }
    if (innerFace) {
      for (let i = 0; i < 7; i++) {
        const treadTop = height + (deck - height) * (7 - i) / 7;
        box('stone', 0, (height + treadTop) / 2, railing + 0.18 + 0.29 * i,
          3.74, treadTop - height, 0.32, yaw);
      }
    }
  }

  function beamBand(y, z, width, yaw, brackets) {
    box('paint', 0, y - 0.26, z, width, 0.52, 0.27, yaw);
    box('gold', 0, y - 0.47, z + 0.15, width - 0.10, 0.055, 0.045, yaw);
    box('blue', 0, y - 0.27, z + 0.15, width - 0.32, 0.15, 0.04, yaw);
    for (let i = 0; i <= brackets; i++) {
      const x = width * (i / brackets - 0.5) * 0.93;
      for (let level = 0; level < 3; level++) {
        box(level === 1 ? 'paint' : 'bracket-dark', x, y + 0.15 * level, z + 0.15 * level,
          0.27 + level * 0.17, 0.17, 0.35 + 0.15 * level, yaw);
      }
    }
  }
  function lattice(x, y, z, width, h, yaw) {
    box('screen', x, y + h / 2, z, width, h, 0.15, yaw);
    box('wood', x, y + 0.25, z + 0.085, width, 0.50, 0.095, yaw);
    for (const offset of [-width / 2, 0, width / 2])
      box('wood', x + offset, y + h / 2, z + 0.085, 0.079, h, 0.075, yaw);
    for (const offset of [0.51, h * 0.89, h - 0.03])
      box('gold', x, y + offset, z + 0.105, width - 0.08, 0.035, 0.025, yaw);
    detail(() => {
      for (let col = 0; col < Math.round(width / 0.23); col++) {
        const dx = x - width / 2 + 0.125 + col * 0.225;
        if (dx >= x + width / 2 - 0.104) break;
        for (let row = 0; 0.73 + row * 0.208 < h * 0.87; row++) {
          const cy = y + 0.65 + row * 0.208;
          append('side-palace-lattice', cube.clone().scale(0.131, 0.131, 0.022).rotateZ(Math.PI / 4)
            .translate(dx, cy, z + 0.087).rotateY(yaw));
        }
      }
    });
  }

  for (const { yaw, porchDepth } of cornerTowerDirections) {
    const porchFront = halfCore + porchDepth;
    for (const x of [-halfCore, -halfPorch, halfPorch, halfCore]) column(x, deck, halfCore, 0.205, 3.78, yaw);
    for (const side of [-1, 1]) {
      column(side * halfPorch, deck, porchFront, 0.225, 3.78, yaw);
      lattice(side * (halfCore + halfPorch) / 2, deck + 0.12, halfCore - 0.16,
        halfCore - halfPorch - 0.24, 3.1, yaw);
      for (let k = 0; k < (porchDepth > 2 ? 2 : 1); k++) {
        const n = porchDepth > 2 ? 2 : 1;
        const sideZ = halfCore + porchDepth * (k + 0.5) / n;
        const position = sideZ * -side;
        lattice(position, deck + 0.12, halfPorch - 0.045, porchDepth / n - 0.17,
          3.1, yaw + side * Math.PI / 2);
      }
    }
    if (spec.openInnerDoors && porchDepth === deepPorchDepth) {
      for (const side of [-1, 1]) {
        lattice(side * 1.52, deck + 0.09, porchFront - 0.17, 0.86, 3.32, yaw);
        box('wood', side * 1.05, deck + 1.71, porchFront - 0.16, 0.13, 3.42, 0.26, yaw);
      }
      box('wood', 0, deck + 3.45, porchFront - 0.16, 2.23, 0.22, 0.3, yaw);
      box('wood', 0, deck + 0.035, porchFront - 0.20, 2.20, 0.07, 0.36, yaw);
    } else {
      for (const x of [-1.33, 0, 1.33]) lattice(x, deck + 0.09, porchFront - 0.17, 1.28, 3.32, yaw);
    }
    beamBand(15.1, porchFront, halfPorch * 2 + 0.52, yaw, 6);
    beamBand(15.1, halfCore, cornerTowerCore + 0.5, yaw, 10);
    box('bracket-dark', 0, 15.37, (porchFront + halfCore) / 2, halfPorch * 2 + 1,
      0.2, porchDepth + 0.8, yaw);
    box('wall', 0, 18.73, 3.49, 7.18, 6.05, 0.22, yaw);
    beamBand(21.25, 3.62, 7.55, yaw, 10);
    for (const x of [-2.6, 0, 2.6]) {
      column(x, 19.43, 3.68, 0.13, 1.8, yaw);
      lattice(x, 19.5, 3.66, 1.8, 1.52, yaw);
    }
  }

  // The continuous lower skirt follows the porch plan and its four returns.
  const outline = crossOutline(6.1, 3.08, halfCore + deepPorchDepth + 1.36, halfCore + shortPorchDepth + 1.50);
  const convex = outline.map(([x, z], i) => {
    const [ax, az] = outline[(i + outline.length - 1) % outline.length];
    const [bx, bz] = outline[(i + 1) % outline.length];
    return Number((x - ax) * (bz - z) - (z - az) * (bx - x) > 0);
  });
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i];
    const next = (i + 1) % outline.length;
    const [bx, bz] = outline[next];
    function rim(u, v) {
      const x = lerp(ax, bx, u);
      const z = lerp(az, bz, u);
      const t = 3.72 / Math.max(Math.abs(x), Math.abs(z));
      const flare = 0.35 * (convex[i] * (1 - u) ** 9 + convex[next] * u ** 9) * (1 - v) ** 4;
      return [lerp(x, x * t, v), 15.39 + 2.4 * roofCurve(v) + flare, lerp(z, z * t, v)];
    }
    roofPatch(rim, 0, 10, 10);
    line('trim', Array.from({ length: 7 }, (_, j) => rim(j / 6, 0)), 0.093);
    eaveRafters(rim, Math.hypot(bx - ax, bz - az), 0.24);
    if (i % 5 === 0) line('trim', Array.from({ length: 7 }, (_, j) => rim(0, j / 6)), 0.13);
  }

  const middle = createPalaceSkirtGeometry({
    width: 13.55, depth: 13.55, innerWidth: 7.08, innerDepth: 7.08, rise: 2.00,
  });
  for (const edge of middle.userData.profile.eaves) {
    line('trim', edge.map(([x, y, z]) => [x, y + 17.92, z]), 0.11);
    eaveRafters((u, v) => {
      const i = Math.min(edge.length - 2, Math.floor(u * (edge.length - 1)));
      const [ax, ay, az] = edge[i];
      const [bx, by, bz] = edge[i + 1];
      const s = u * (edge.length - 1) - i;
      return [lerp(ax, bx, s) * (1 - v), 17.92 + lerp(ay, by, s) + 0.8 * v, lerp(az, bz, s) * (1 - v)];
    }, 13.55, 0.13);
  }
  append('roof', middle.translate(0, 17.92, 0));
  const { baseLength = 5.15, lengthPerDepth = 0.61, reachPerDepth = 0.6 } = spec.middlePorches ?? {};
  for (const { yaw, porchDepth } of cornerTowerDirections) {
    // Each projecting middle roof meets the waist roof and presents a small mountain face.
    const eave = 17.77;
    const width = baseLength + porchDepth * lengthPerDepth;
    const wing = createPalaceRoofGeometry({
      width, depth: 5.27, rise: 3.08, type: 'gableHip', includeGableWalls: false,
    });
    const reach = halfCore + porchDepth * reachPerDepth;
    const rotation = yaw + Math.PI / 2;
    const [first, second] = [Math.sin(yaw) * reach, Math.cos(yaw) * reach];
    append('roof', wing.rotateY(rotation).translate(first, eave, second));
    const z = reach + width * 0.36;
    const rise = 3.08;
    const halfWidth = 5.27 * 0.25;
    gable(yaw, z, halfWidth, eave + rise * 0.34,
      (x) => eave + rise * (0.34 + 0.66 * roofCurve(1 - Math.abs(x) / halfWidth)));
    line('trim', [[0, eave + rise, z - 2.65], [0, eave + rise + 0.045, z - 0.58], [0, eave + rise + 0.32, z + 0.12]], 0.13, yaw);
  }

  // Each upper roof arm ends at a gable. The slopes share valley edges at 45 degrees.
  const upperEave = 21.50;
  const upperRise = 4.22;
  const upperHalf = 5.35;
  const upperGableHalf = 3.02;
  const upperGableFront = 4.20;
  const slope = (x) => upperEave + upperRise * roofCurve(1 - Math.abs(x) / upperHalf);
  const gableFloor = slope(upperGableHalf);
  for (const { yaw } of cornerTowerDirections) {
    function upperWing(u, v) {
      const x = upperHalf * (u * 2 - 1);
      const t = Math.abs(x);
      const end = t <= upperGableHalf ? upperGableFront : lerp(upperGableFront, upperHalf,
        (t - upperGableHalf) / (upperHalf - upperGableHalf));
      const z = lerp(t, end, v);
      return [x, slope(x) + 0.48 * (t / upperHalf) ** 9 * (z / upperHalf) ** 8, z];
    }
    roofPatch(upperWing, yaw, 34, 10);
    gable(yaw, upperGableFront, upperGableHalf, gableFloor, slope);
    function upperHip(u, v) {
      const x = (u * 2 - 1) * lerp(upperHalf, upperGableHalf, v);
      const y = lerp(upperEave, gableFloor, roofCurve(v)) + 0.48 * Math.abs(u * 2 - 1) ** 9 * (1 - v) ** 4;
      return [x, y, lerp(upperHalf, upperGableFront, v)];
    }
    roofPatch(upperHip, yaw);
    line('trim', Array.from({ length: 13 }, (_, i) => upperHip(i / 12, 0)), 0.105, yaw);
    eaveRafters(upperHip, upperHalf * 2, 0.34, yaw);
    line('trim', [[0, slope(0), 0], [0, slope(0) + 0.04, upperGableFront * 0.58],
      [0, slope(0) + 0.24, upperGableFront + 0.12]], 0.145, yaw);
    for (const side of [-1, 1]) {
      line('trim', Array.from({ length: 10 }, (_, i) => upperHip(side > 0 ? 1 : 0, i / 9)), 0.13, yaw);
      detail(() => {
        for (let i = 1; i <= 5; i++) {
          const [x, y, z] = upperHip(side > 0 ? 1 : 0, i / 12);
          append('tile', post.clone().scale(0.109, 0.22 + i * 0.014, 0.123)
            .translate(x + side * 0.024, y + 0.1, z).rotateY(yaw));
        }
      });
    }
  }

  const finial = [[0.42, 25.54], [0.43, 25.76], [0.54, 25.87], [0.39, 26.00],
    [0.29, 26.16], [0.38, 26.33], [0.36, 26.53], [0.20, 26.78],
    [0.20, 26.99], [0.09, 27.17], [0, cornerTowerHeight]];
  append('qianqing-bronze', new THREE.LatheGeometry(finial.map(([r, y]) => new THREE.Vector2(r, y)), 24));
  cube.dispose();
  post.dispose();
}
