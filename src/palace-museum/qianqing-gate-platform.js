import * as THREE from 'three';

export const qianqingGatePlatform = {
  front: 0.55,
  back: -0.48,
  halfWidthRatio: 0.49,
  stairRun: 4.8,
  innerPathWidth: 9.6,
  // The two broad side flights must remain open from the south square.  Keep
  // the lions on the landing between the inner and outer flights, rather than
  // placing them in the walking line of the outer flight.
  innerRail: 3.65,
  outerStart: 5.55,
  outerEnd: 10.35,
  lionX: 4.6,
  rearStair: { inner: 5.45, outer: 8.95, run: 3.6, treads: 8 },
  galleryStair: { centerZ: -5.65, width: 2.1, run: 1.8, treads: 5, floor: 0.55 },
};

// Local +Z faces the outer court.
export function addQianqingGatePlatform(spec, append) {
  const { width, depth, baseHeight: h } = spec;
  const front = depth * qianqingGatePlatform.front;
  const back = depth * qianqingGatePlatform.back;
  const run = qianqingGatePlatform.stairRun;
  const foot = front + run;
  const half = width * qianqingGatePlatform.halfWidthRatio;
  const centerZ = (front + back) / 2;
  const deckDepth = front - back;
  const stone = 'platform-rails';
  const bronze = 'qianqing-bronze';
  const darkBronze = 'qianqing-bronze-dark';
  const unitBox = new THREE.BoxGeometry();
  const sphere = new THREE.SphereGeometry(1, 12, 8);
  const ring = new THREE.TorusGeometry(1, 0.18, 6, 12);
  const finial = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.135, 0],
      [0.135, 0.045],
      [0.093, 0.085],
      [0.126, 0.15],
      [0.085, 0.22],
      [0, 0.265],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    10,
  );
  const pot = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.69, 0],
      [0.69, 0.16],
      [0.85, 0.2],
      [1.05, 0.38],
      [1.15, 0.63],
      [1.16, 0.86],
      [1.09, 1.01],
      [1.13, 1.08],
      [1.12, 1.16],
      [0.98, 1.16],
      [0.99, 1.03],
      [1.02, 0.78],
      [0.92, 0.43],
      [0.7, 0.25],
      [0, 0.25],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    24,
  );

  function place(kind, geometry, x, y, z, w = 1, height = 1, d = 1, angle = 0) {
    append(kind, geometry.clone().scale(w, height, d).rotateY(angle).translate(x, y, z));
  }
  const box = (kind, x, y, z, w, height, d) => place(kind, unitBox, x, y, z, w, height, d);
  function slopingBox(kind, a, b, width, thickness) {
    const delta = new THREE.Vector3().subVectors(b, a);
    const length = Math.hypot(delta.x, delta.z);
    const geometry = unitBox.clone();
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const along = positions.getZ(i) + 0.5;
      const across = positions.getX(i) * width;
      positions.setXYZ(
        i,
        a.x + delta.x * along + (delta.z / length) * across,
        a.y + delta.y * along + positions.getY(i) * thickness,
        a.z + delta.z * along - (delta.x / length) * across,
      );
    }
    geometry.computeVertexNormals();
    append(kind, geometry);
  }

  for (const [kind, bottom, top, inset] of [
    ['platform-trim', 0, 0.16, -0.36],
    ['platform-body', 0.16, 0.38, -0.18],
    ['platform-trim', 0.38, 0.49, -0.25],
    ['platform-body', 0.49, h - 0.33, 0.19],
    ['platform-trim', h - 0.33, h - 0.21, -0.1],
    ['platform-body', h - 0.21, h - 0.08, -0.05],
    ['platform-paving', h - 0.08, h, 0],
  ]) {
    box(
      kind,
      0,
      (top + bottom) / 2,
      centerZ,
      half * 2 - inset * 2,
      top - bottom,
      deckDepth - inset * 2,
    );
  }

  const posts = new Set();
  function railing(x0, z0, y0, x1, z1, y1) {
    const span = Math.hypot(x1 - x0, z1 - z0);
    const count = Math.ceil(span / 1.57);
    const at = (t, y) =>
      new THREE.Vector3(
        THREE.MathUtils.lerp(x0, x1, t),
        THREE.MathUtils.lerp(y0, y1, t) + y,
        THREE.MathUtils.lerp(z0, z1, t),
      );
    slopingBox(stone, at(0, 0.13), at(1, 0.13), 0.35, 0.24);
    slopingBox(stone, at(0, 0.81), at(1, 0.81), 0.22, 0.14);
    for (let i = 0; i <= count; i++) {
      const p = at(i / count, 0);
      const key = `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`;
      if (posts.has(key)) continue;
      posts.add(key);
      box(stone, p.x, p.y + 0.5, p.z, 0.24, 1, 0.24);
      place(stone, finial, p.x, p.y + 1, p.z);
    }
    for (let i = 0; i < count; i++) {
      const inset = Math.min(0.14 / span, 0.25 / count);
      slopingBox(stone, at(i / count + inset, 0.42), at((i + 1) / count - inset, 0.42), 0.18, 0.34);
      for (const fraction of [0.32, 0.68]) {
        const p = at((i + fraction) / count, 0.663);
        place(stone, sphere, p.x, p.y, p.z, 0.135, 0.1, 0.135);
      }
    }
  }

  const rearHalf = qianqingGatePlatform.innerPathWidth / 2;
  const railEdge = half - 0.26;
  const rampHalf = 1.9;
  const innerRail = qianqingGatePlatform.innerRail;
  const outerStart = qianqingGatePlatform.outerStart;
  const outerEnd = qianqingGatePlatform.outerEnd;
  const rearStair = qianqingGatePlatform.rearStair;
  const rearRailZ = back + 0.15;
  const rearFoot = back - rearStair.run;
  const gallery = qianqingGatePlatform.galleryStair;
  const galleryNorth = gallery.centerZ - gallery.width / 2;
  const gallerySouth = gallery.centerZ + gallery.width / 2;

  function stairFlight(x, width, topZ, footZ, treads) {
    const step = (footZ - topZ) / treads;
    const direction = Math.sign(step);
    for (let i = 0; i < treads; i++) {
      const y = (h * (i + 1)) / treads;
      const z = footZ - (i + 0.5) * step;
      box('qianqing-tread', x, y / 2, z, width, y, Math.abs(step));
      box('platform-steps', x, y - 0.024, z + step / 2 - direction * 0.043, width, 0.045, 0.086);
    }
  }

  function galleryFlight(side) {
    const tread = gallery.run / gallery.treads;
    const riser = (h - gallery.floor) / (gallery.treads + 1);
    for (let i = 0; i < gallery.treads; i++) {
      const top = h - (i + 1) * riser;
      const x = side * (half + (i + 0.5) * tread);
      box(
        'qianqing-tread',
        x,
        (top + gallery.floor) / 2,
        gallery.centerZ,
        tread,
        top - gallery.floor,
        gallery.width,
      );
    }

    const topX = side * railEdge;
    const footX = side * (half + gallery.run);
    const profile = new THREE.Shape();
    profile.moveTo(topX, gallery.floor);
    profile.lineTo(topX, h + 0.73);
    profile.bezierCurveTo(
      side * (half + 0.4),
      h + 0.7,
      side * (half + 1.12),
      gallery.floor + 0.39,
      footX,
      gallery.floor + 0.27,
    );
    profile.quadraticCurveTo(
      footX + side * 0.1,
      gallery.floor + 0.23,
      footX + side * 0.1,
      gallery.floor,
    );
    profile.closePath();
    for (const z of [galleryNorth, gallerySouth]) {
      append(
        stone,
        new THREE.ExtrudeGeometry(profile, { depth: 0.29, bevelEnabled: false }).translate(
          0,
          0,
          z - 0.145,
        ),
      );
    }
  }

  for (const side of [-1, 1]) {
    for (const [a, b] of [
      [rampHalf + 0.13, innerRail - 0.13],
      [outerStart + 0.13, outerEnd - 0.13],
    ]) {
      stairFlight((side * (a + b)) / 2, b - a, front, foot, 10);
    }
    for (const x of [innerRail, outerStart, outerEnd]) {
      railing(side * x, front, h, side * x, foot, 0.035);
    }
    railing(side * outerEnd, front - 0.025, h, side * railEdge, front - 0.025, h);
    railing(side * innerRail, front, h, side * outerStart, front, h);
    railing(side * railEdge, front - 0.025, h, side * railEdge, gallerySouth, h);
    railing(side * railEdge, galleryNorth, h, side * railEdge, rearRailZ, h);
    railing(side * railEdge, rearRailZ, h, side * rearStair.outer, rearRailZ, h);
    railing(side * rearStair.inner, rearRailZ, h, side * rearHalf, rearRailZ, h);
    galleryFlight(side);

    stairFlight(
      (side * (rearStair.inner + rearStair.outer)) / 2,
      rearStair.outer - rearStair.inner,
      back,
      rearFoot,
      rearStair.treads,
    );
    for (const edge of [rearStair.inner, rearStair.outer]) {
      const x = side * edge;
      const cheek = unitBox.clone();
      const points = cheek.attributes.position;
      for (let i = 0; i < points.count; i++) {
        const t = points.getZ(i) + 0.5;
        points.setXYZ(
          i,
          x + points.getX(i) * 0.35,
          points.getY(i) > 0 ? THREE.MathUtils.lerp(0.16, h, t) : 0,
          THREE.MathUtils.lerp(rearFoot, rearRailZ, t),
        );
      }
      cheek.computeVertexNormals();
      append('platform-body', cheek);
      railing(x, rearRailZ, h, x, rearFoot, 0.12);
    }
  }

  // The central slope is a continuous stone slab with narrow dressed edges.
  const ramp = unitBox.clone();
  const points = ramp.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const t = points.getZ(i) + 0.5;
    points.setXYZ(
      i,
      points.getX(i) * rampHalf * 2,
      points.getY(i) > 0 ? THREE.MathUtils.lerp(h, 0.035, t) : 0,
      front + run * t,
    );
  }
  ramp.computeVertexNormals();
  append('platform-ramp', ramp);
  for (const side of [-1, 1]) {
    const x = side * (rampHalf - 0.09);
    slopingBox(
      'platform-trim',
      new THREE.Vector3(x, h + 0.013, front),
      new THREE.Vector3(x, 0.048, foot),
      0.18,
      0.05,
    );
  }
  const slope = Math.atan2(h - 0.035, run);
  const relief = new THREE.TorusGeometry(0.25, 0.026, 5, 12, Math.PI * 1.65);
  for (let row = 0; row < 5; row++) {
    const t = (row + 0.5) / 5;
    for (const side of [-1, 1]) {
      append(
        'platform-relief',
        relief
          .clone()
          .scale(2.2, 0.85, 1)
          .rotateZ(side * 0.4 + row * 0.55)
          .rotateX(Math.PI / 2 + slope)
          .translate(side * 0.73, THREE.MathUtils.lerp(h, 0.035, t) + 0.028, front + run * t),
      );
    }
  }

  function lion(x, z, side) {
    box('platform-trim', x, 0.14, z, 1.83, 0.28, 1.89);
    box('platform-body', x, 0.34, z, 1.65, 0.14, 1.71);
    const part = (kind, dx, y, dz, sx, sy, sz) =>
      place(kind, sphere, x + side * dx, y, z + dz, sx, sy, sz);
    part(bronze, 0, 0.98, -0.26, 0.54, 0.55, 0.6);
    part(bronze, 0, 1.23, 0.08, 0.41, 0.57, 0.45);
    part(darkBronze, 0, 1.78, 0.14, 0.52, 0.54, 0.38);
    part(bronze, 0, 1.88, 0.36, 0.37, 0.38, 0.31);
    for (const sign of [-1, 1]) {
      part(bronze, sign * 0.4, 0.78, -0.26, 0.25, 0.34, 0.37);
      part(bronze, sign * 0.32, 0.86, 0.34, 0.14, 0.42, 0.16);
      part(bronze, sign * 0.33, 0.51, 0.53, 0.19, 0.12, 0.26);
      part(bronze, sign * 0.34, 2.13, 0.33, 0.125, 0.14, 0.085);
      part(bronze, sign * 0.15, 1.94, 0.58, 0.12, 0.06, 0.09);
      part(darkBronze, sign * 0.14, 1.89, 0.62, 0.047, 0.037, 0.032);
      part(bronze, sign * 0.105, 1.79, 0.64, 0.13, 0.09, 0.09);
    }
    part(darkBronze, 0, 1.72, 0.64, 0.12, 0.04, 0.07);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const dx = Math.cos(angle) * 0.44;
      const dy = Math.sin(angle) * 0.43;
      part(bronze, dx, 1.81 + dy, 0.34, 0.14, 0.145, 0.12);
    }
    place(bronze, ring, x + side * 0.51, 0.94, z - 0.42, 0.21, 0.28, 0.25, Math.PI / 2);
  }

  for (const side of [-1, 1]) {
    // This landing is the stone-lion enclosure.  It is deliberately kept
    // between the two side flights: the old x=6.15 position sat inside the
    // broad outer stair and made the public approach look blocked.
    lion(side * qianqingGatePlatform.lionX, foot + 1.16, side);
    railing(side * outerStart, foot, 0.035, side * outerStart, foot + 2.65, 0.035);
    const x = side * 27;
    const z = front + 3.35;
    box('platform-body', x, 0.15, z, 2.65, 0.3, 2.65);
    place(bronze, pot, x, 0.3, z, 1.27, 1.15, 1.27);
    for (const handleSide of [-1, 1]) {
      place(bronze, sphere, x + handleSide * 1.38, 1.25, z + 0.09, 0.24, 0.17, 0.23);
      place(darkBronze, ring, x + handleSide * 1.49, 1.02, z + 0.17, 0.19, 0.23, 0.21, Math.PI / 2);
    }
    railing(x - 2.55, z + 1.8, 0.035, x + 2.55, z + 1.8, 0.035);
    for (const edge of [-1, 1]) {
      railing(x + edge * 2.55, z + 1.8, 0.035, x + edge * 2.55, z - 1.3, 0.035);
    }
  }
  railing(-outerStart, foot + 2.65, 0.035, outerStart, foot + 2.65, 0.035);

  for (const geometry of [unitBox, sphere, ring, finial, pot, relief]) geometry.dispose();
}
