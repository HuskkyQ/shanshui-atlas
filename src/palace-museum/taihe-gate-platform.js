import * as THREE from 'three';

// Photo-proportioned single-storey Sumeru platform, local +Z facing the square.
// Geometry ownership passes to the architecture builder's material batches.
export function addTaiheGatePlatform(spec, append) {
  const { width: w, depth: d, baseHeight: h } = spec;
  const width = w * 1.1,
    front = d * 0.58,
    back = -d * 0.48;
  const depth = front - back,
    centerZ = (front + back) / 2;
  const run = 6.6,
    count = 18;
  const royalHalf = w * 0.045,
    innerWidth = w * 0.036,
    outerWidth = w * 0.105;
  const railRoyal = royalHalf + 0.25;
  const innerMin = royalHalf + 0.5,
    innerMax = innerMin + innerWidth;
  const railInner = innerMax + 0.25;
  const outerMin = railInner + 1.25,
    outerMax = outerMin + outerWidth;
  const railOuterIn = outerMin - 0.25,
    railOuter = outerMax + 0.25;
  const rearHalf = innerMax + 0.5;
  const template = new THREE.BoxGeometry();
  const cap = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.17, 0.015),
      new THREE.Vector2(0.17, 0.07),
      new THREE.Vector2(0.12, 0.1),
      new THREE.Vector2(0.14, 0.17),
      new THREE.Vector2(0.09, 0.24),
      new THREE.Vector2(0, 0.29),
    ],
    10,
  );
  const bottle = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.09, 0),
      new THREE.Vector2(0.13, 0.04),
      new THREE.Vector2(0.12, 0.1),
      new THREE.Vector2(0.05, 0.19),
      new THREE.Vector2(0.06, 0.23),
      new THREE.Vector2(0.12, 0.29),
    ],
    10,
  );
  const roll = new THREE.CylinderGeometry(0.48, 0.48, 0.33, 18);
  const curl = new THREE.TorusGeometry(0.29, 0.045, 6, 18, Math.PI * 1.65);
  const cloud = new THREE.TorusGeometry(0.28, 0.035, 5, 14, Math.PI * 1.65);
  const matrix = new THREE.Matrix4();
  const axisZ = new THREE.Vector3(0, 0, 1);
  const posts = new Set();

  function place(
    kind,
    geometry,
    x,
    y,
    z,
    sx = 1,
    sy = 1,
    sz = 1,
    rotation = new THREE.Quaternion(),
  ) {
    matrix.compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(sx, sy, sz));
    append(kind, geometry.clone().applyMatrix4(matrix));
  }
  const block = (kind, x, y, z, sx, sy, sz) => place(kind, template, x, y, z, sx, sy, sz);
  function beam(kind, a, b, across, height = across) {
    const direction = b.clone().sub(a),
      middle = a.clone().add(b).multiplyScalar(0.5);
    const rotation = new THREE.Quaternion().setFromUnitVectors(
      axisZ,
      direction.clone().normalize(),
    );
    place(
      kind,
      template,
      middle.x,
      middle.y,
      middle.z,
      across,
      height,
      direction.length(),
      rotation,
    );
  }
  function band(bottom, height, lowerW, upperW, lowerD, upperD) {
    const geometry = template.clone(),
      p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const top = p.getY(i) > 0;
      p.setXYZ(
        i,
        p.getX(i) * (top ? upperW : lowerW),
        bottom + (top ? height : 0),
        centerZ + p.getZ(i) * (top ? upperD : lowerD),
      );
    }
    geometry.computeVertexNormals();
    append('platform-trim', geometry);
  }
  function slopeBlock(kind, x, z0, z1, y0, y1, sx) {
    const geometry = template.clone(),
      p = geometry.attributes.position;
    const forward = z1 > z0;
    for (let i = 0; i < p.count; i++) {
      const t = p.getZ(i) + 0.5;
      p.setXYZ(
        i,
        x + p.getX(i) * sx,
        p.getY(i) > 0 ? THREE.MathUtils.lerp(forward ? y0 : y1, forward ? y1 : y0, t) : 0,
        THREE.MathUtils.lerp(Math.min(z0, z1), Math.max(z0, z1), t),
      );
    }
    geometry.computeVertexNormals();
    append(kind, geometry);
  }

  // Closely spaced mouldings describe one Sumeru pedestal, not three terraces.
  block('platform-body', 0, (h - 0.55) / 2, centerZ, width - 0.25, h - 0.55, depth - 0.25);
  block('platform-trim', 0, 0.09, centerZ, width + 0.9, 0.18, depth + 0.9);
  block('platform-trim', 0, 0.27, centerZ, width + 0.5, 0.18, depth + 0.5);
  band(0.36, 0.24, width + 0.5, width - 0.25, depth + 0.5, depth - 0.25);
  band(h - 0.55, 0.25, width - 0.25, width + 0.4, depth - 0.25, depth + 0.4);
  block('platform-trim', 0, h - 0.165, centerZ, width, 0.27, depth);
  block('platform-paving', 0, h - 0.015, centerZ, width, 0.03, depth);
  for (const level of [0.64, h - 0.6])
    block('platform-trim', 0, level, centerZ, width - 0.05, 0.07, depth - 0.05);

  function flight(x, sx, edge, direction) {
    const tread = run / count;
    for (let i = 0; i < count; i++) {
      const top = (h * (i + 1)) / count;
      const z = edge + direction * (run - (i + 0.5) * tread);
      block('platform-steps', x, top / 2, z, sx, top, tread + 0.004);
      block(
        'platform-trim',
        x,
        top - 0.04,
        z + direction * (tread / 2 + 0.006),
        sx + 0.02,
        0.065,
        0.02,
      );
    }
  }
  for (const side of [-1, 1]) {
    flight((side * (innerMin + innerMax)) / 2, innerWidth, front, 1);
    flight((side * (outerMin + outerMax)) / 2, outerWidth, front, 1);
  }
  flight(0, rearHalf * 2, back, -1);
  slopeBlock('platform-ramp', 0, front, front + run, h, 0.04, royalHalf * 2);
  const rampHeight = (z) => h + ((0.04 - h) * (z - front)) / run;
  for (const t of [1 / 3, 2 / 3]) {
    const z = front + run * t;
    beam(
      'platform-relief',
      new THREE.Vector3(-royalHalf + 0.12, rampHeight(z) + 0.008, z),
      new THREE.Vector3(royalHalf - 0.12, rampHeight(z) + 0.008, z),
      0.025,
    );
  }
  const normal = new THREE.Vector3(0, 1, h / run).normalize();
  const rampRotation = new THREE.Quaternion().setFromUnitVectors(axisZ, normal);
  for (const t of [0.22, 0.5, 0.78])
    for (const side of [-1, 1]) {
      const z = front + run * t;
      place(
        'platform-relief',
        cloud,
        side * royalHalf * 0.3,
        rampHeight(z) + 0.012,
        z,
        1.35,
        1,
        0.5,
        rampRotation,
      );
    }

  function pillar(x, y, z) {
    const key = [x, y, z].map((n) => n.toFixed(4)).join(',');
    if (posts.has(key)) return;
    posts.add(key);
    block('platform-rails', x, y + 0.22, z, 0.38, 0.14, 0.38);
    block('platform-rails', x, y + 0.66, z, 0.24, 0.86, 0.24);
    place('platform-rails', cap, x, y + 1.08, z);
  }
  function volute(x, y, z, side) {
    const rotation = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1),
      Math.PI / 2,
    );
    place('platform-rails', roll, x, y + 0.56, z, 1, 1, 1, rotation);
    place('platform-rails', roll, x, y + 0.91, z - side * 0.25, 0.65, 1, 0.65, rotation);
    const face = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    for (const sign of [-1, 1])
      place('platform-relief', curl, x + sign * 0.175, y + 0.56, z, 1, 1, 1, face);
  }
  function rail(a, b, sloping = false, rollEnd = false) {
    const delta = b.clone().sub(a),
      horizontal = Math.hypot(delta.x, delta.z);
    const normalX = delta.z / horizontal,
      normalZ = -delta.x / horizontal;
    const at = (t, y, normal = 0) =>
      new THREE.Vector3(
        a.x + delta.x * t + normalX * normal,
        a.y + delta.y * t + y,
        a.z + delta.z * t + normalZ * normal,
      );
    if (sloping) slopeBlock('platform-rails', a.x, a.z, b.z, a.y + 0.16, b.y + 0.16, 0.4);
    else beam('platform-rails', at(0, 0.08), at(1, 0.08), 0.4, 0.16);
    const intervals = Math.max(1, Math.ceil(horizontal / 1.55));
    for (let i = 0; i <= intervals; i++) {
      const p = at(i / intervals, 0);
      if (i === intervals && rollEnd) volute(p.x, p.y, p.z, Math.sign(delta.z));
      else pillar(p.x, p.y, p.z);
    }
    for (let i = 0; i < intervals; i++) {
      const from = i / intervals,
        to = (i + 1) / intervals;
      beam('platform-rails', at(from, 1.08), at(to, 1.08), 0.22, 0.13);
      const panel = template.clone(),
        p = panel.attributes.position;
      const inset = 0.13 / horizontal;
      for (let j = 0; j < p.count; j++) {
        const point = at(
          THREE.MathUtils.lerp(from + inset, to - inset, p.getZ(j) + 0.5),
          0.37 + (p.getY(j) + 0.5) * 0.38,
          p.getX(j) * 0.16,
        );
        p.setXYZ(j, point.x, point.y, point.z);
      }
      panel.computeVertexNormals();
      append('platform-rails', panel);
      for (const t of [from + (to - from) / 3, from + ((to - from) * 2) / 3]) {
        const p = at(t, 0.75);
        place('platform-rails', bottle, p.x, p.y, p.z);
      }
      for (const side of [-1, 1]) {
        const t0 = from + (to - from) * 0.18,
          t1 = from + (to - from) * 0.82;
        const corners = [
          at(t0, 0.43, side * 0.09),
          at(t1, 0.43, side * 0.09),
          at(t1, 0.67, side * 0.09),
          at(t0, 0.67, side * 0.09),
        ];
        corners.forEach((p, index) => beam('platform-relief', p, corners[(index + 1) % 4], 0.022));
      }
    }
  }
  const flat = (x0, z0, x1, z1) => rail(new THREE.Vector3(x0, h, z0), new THREE.Vector3(x1, h, z1));
  for (const side of [-1, 1]) {
    flat(side * railOuter, front, (side * width) / 2, front);
    flat(side * railInner, front, side * railOuterIn, front);
    flat((side * width) / 2, front, (side * width) / 2, back);
    flat(side * rearHalf, back, (side * width) / 2, back);
    for (const x of [railRoyal, railInner, railOuterIn, railOuter])
      rail(
        new THREE.Vector3(side * x, h, front),
        new THREE.Vector3(side * x, 0.03, front + run),
        true,
        true,
      );
    rail(
      new THREE.Vector3(side * rearHalf, h, back),
      new THREE.Vector3(side * rearHalf, 0.03, back - run),
      true,
      true,
    );
  }
  for (const geometry of [template, cap, bottle, roll, curl, cloud]) geometry.dispose();
}
