import * as THREE from 'three';

// 灵沼轩（延禧宫水殿遗构）只表现今日可见的石构、铸铁框架和干涸水池。
// 建筑组负责世界坐标，局部 +z 朝南。
export function addLingzhaoPavilion(spec, append, detail) {
  const { width, depth, poolMargin } = spec;
  const floor = 0.055;
  const bed = -1.38;
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.04, 1, 6);
  const railPost = new THREE.CylinderGeometry(1, 1.06, 1, 8);

  function place(geometry, x = 0, y = 0, z = 0, turn = 0) {
    return geometry.rotateY(turn).translate(x, y, z);
  }

  function box(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, place(block.clone().scale(w, h, d), x, y, z, turn));
  }

  function beam(kind, ax, ay, az, bx, by, bz, thickness) {
    const dx = bx - ax;
    const dz = bz - az;
    const length = Math.hypot(dx, dz);
    const turn = -Math.atan2(dz, dx);
    box(kind, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, length, thickness, thickness, turn);
  }

  // 干涸方池：池底低于院面，保留可见的石质池沿，不加入水材质。
  const poolWidth = width - poolMargin;
  const poolDepth = depth - poolMargin;
  box('lingzhao-pool-bed', 0, bed, 0, poolWidth, 0.16, poolDepth);
  for (const side of [-1, 1]) {
    box('lingzhao-stone', 0, -0.64, (side * poolDepth) / 2, poolWidth, 1.29, 0.5);
    box('lingzhao-stone', (side * poolWidth) / 2, -0.64, 0, 0.5, 1.29, poolDepth);
    box('lingzhao-bridge', 0, -0.035, side * 6.86, 3.45, 0.26, 6.1);
    for (const x of [-1.68, 1.68])
      box('lingzhao-bridge-trim', x, 0.17, side * 6.86, 0.15, 0.15, 6.1);
  }

  // 主体为现状中部石楼：厚重矩形楼身，中央南立面作连续拱券。
  const bodyW = 10.8;
  const bodyD = 7.4;
  const bodyH = 4.9;
  box('lingzhao-stone', 0, floor - 0.3, 0, bodyW + 0.8, 0.69, bodyD + 0.8);
  for (const side of [-1, 1]) {
    const face = new THREE.Shape();
    face.moveTo(-bodyW / 2, 0);
    face.lineTo(bodyW / 2, 0);
    face.lineTo(bodyW / 2, bodyH);
    face.lineTo(-bodyW / 2, bodyH);
    face.closePath();
    const z = (side * bodyD) / 2;
    for (const [x, halfWidth, sill, spring, cap] of [
      [-3.49, 0.82, 1.35, 2.89, 0.71],
      [0, 1.66, 0.11, 3.45, 0.82],
      [3.49, 0.82, 1.35, 2.89, 0.71],
    ]) {
      const opening = new THREE.Path();
      opening.moveTo(x - halfWidth, sill);
      opening.lineTo(x - halfWidth, spring);
      opening.absellipse(x, spring, halfWidth, cap, Math.PI, 0, true);
      opening.lineTo(x + halfWidth, sill);
      opening.closePath();
      face.holes.push(opening);
      detail(() => {
        const points = opening
          .getPoints(10)
          .slice(1, -1)
          .map(({ x: px, y }) => new THREE.Vector3(px, y + floor, z + side * 0.028));
        append(
          'lingzhao-arch-ring',
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 28, 0.09, 6),
        );
      });
      if (sill > 1) {
        box('lingzhao-stone-trim', x, floor + sill, z, halfWidth * 2.35, 0.15, 0.29);
      }
    }
    append(
      'lingzhao-stone',
      new THREE.ExtrudeGeometry(face, {
        depth: 0.42,
        bevelEnabled: false,
        curveSegments: 12,
      }).translate(0, floor, z - (side > 0 ? 0.42 : 0)),
    );
    box('lingzhao-stone-trim', 0, floor + bodyH - 0.1, z, bodyW + 0.48, 0.26, 0.64);
    box('lingzhao-stone', side * (bodyW / 2 - 0.12), floor + bodyH / 2, 0, 0.48, bodyH, bodyD);
    for (const x of [-1.95, 1.95])
      append(
        'lingzhao-iron',
        place(post.clone().scale(0.13, 4.3, 0.13), x, floor + 2.32, z + side * 0.67),
      );
  }

  // 四个六角铸铁塔架：仅保留框架和断续楼层线，明确表现“未完成”的现状。
  const towerX = (width - 5.2) / 2;
  const towerZ = (depth - 5.2) / 2;
  for (const x of [-towerX, towerX]) {
    for (const z of [-towerZ, towerZ]) {
      const radius = 1.85;
      const vertices = Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI / 6 + (i * Math.PI) / 3;
        return [x + Math.cos(a) * radius, z + Math.sin(a) * radius];
      });
      for (const [y, r, h, kind] of [
        [floor + 0.25, 2.15, 0.67, 'lingzhao-stone-trim'],
        [floor + 2.48, 1.92, 0.66, 'lingzhao-stone'],
        [floor + 6.26, 1.92, 0.22, 'lingzhao-iron-floor'],
      ]) {
        append(kind, place(post.clone().scale(r, h, r), x, y, z));
      }
      for (const [vx, vz] of vertices)
        append(
          'lingzhao-iron',
          place(
            post
              .clone()
              .scale(0.14, 6.2, 0.14)
              .translate(vx, floor + 3.1, vz),
          ),
        );
      for (const y of [floor + 0.18, floor + 2.34, floor + 4.55]) {
        // 只做断续的承重线，避免误画成完整楼板或玻璃层。
        for (let i = 0; i < 6; i += 2) {
          const a = vertices[i];
          const b = vertices[(i + 1) % 6];
          beam('lingzhao-iron-floor', a[0], y, a[1], b[0], y, b[1], 0.12);
        }
      }
      detail(() => {
        for (const [a, b] of vertices.map((v, i) => [v, vertices[(i + 1) % 6]]))
          beam('lingzhao-iron-detail', a[0], floor + 0.38, a[1], b[0], floor + 0.38, b[1], 0.055);
        for (const y of [floor + 1.1, floor + 3.35, floor + 5.55])
          for (const [a, b] of vertices.map((v, i) => [v, vertices[(i + 1) % 6]]))
            beam('lingzhao-iron-detail', a[0], y, a[1], b[0], y, b[1], 0.045);
      });
    }
  }

  // 正面照片中央高出的两层亭架和铁栏，檐口以下保留敞空。
  for (const x of [-1.53, 1.53]) {
    box('lingzhao-iron-floor', x, floor + bodyH - 0.15, 0, 0.28, 0.27, bodyD);
  }
  append(
    'lingzhao-iron-floor',
    new THREE.CylinderGeometry(1.81, 1.81, 0.13, 8)
      .rotateY(Math.PI / 8)
      .translate(0, floor + bodyH - 0.06, 0),
  );
  const lanternCorners = Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    return [Math.cos(a), Math.sin(a)];
  });
  for (const [bottom, high, radius] of [
    [floor + bodyH - 0.04, 2.27, 1.73],
    [floor + 7.22, 1.68, 1.19],
  ]) {
    lanternCorners.forEach(([x, z], i) => {
      const [nx, nz] = lanternCorners[(i + 1) % lanternCorners.length];
      box('lingzhao-iron', x * radius, bottom + high / 2, z * radius, 0.146, high, 0.146);
      for (const y of [bottom + 0.16, bottom + high - 0.1])
        beam('lingzhao-iron-floor', x * radius, y, z * radius, nx * radius, y, nz * radius, 0.13);
    });
    const coping = new THREE.CylinderGeometry(radius * 0.95, radius * 1.16, 0.22, 8);
    append('lingzhao-iron-detail', place(coping, 0, bottom + high + 0.08, 0, Math.PI / 8));
  }
  append(
    'lingzhao-stone-trim',
    new THREE.CylinderGeometry(0.44, 1.3, 0.4, 8)
      .rotateY(Math.PI / 8)
      .translate(0, floor + 9.15, 0),
  );

  // 池沿上的低矮石栏，栏脚固定在约定的 y=.05 标高。
  const railX = width / 2 - 1.05;
  const railZ = depth / 2 - 1.05;
  for (const [axis, span, fixed] of [
    ['x', width - 3.1, -railZ],
    ['x', width - 3.1, railZ],
    ['z', depth - 3.1, -railX],
    ['z', depth - 3.1, railX],
  ]) {
    const count = Math.floor(span / 2.35);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const p = -span / 2 + span * t;
      const x = axis === 'x' ? p : fixed;
      const z = axis === 'x' ? fixed : p;
      if (axis === 'x' && Math.abs(x) < 1.65) continue;
      append(
        'lingzhao-rail',
        place(railPost.clone().scale(0.16, 1.15, 0.16).translate(x, 0.625, z)),
      );
    }
    if (axis === 'x') {
      const run = span / 2 - 1.72;
      for (const side of [-1, 1])
        box('lingzhao-rail', side * (1.72 + run / 2), 1.15, fixed, run, 0.14, 0.14);
    } else box('lingzhao-rail', fixed, 1.15, 0, 0.14, 0.14, span);
  }
  block.dispose();
  post.dispose();
  railPost.dispose();
}
