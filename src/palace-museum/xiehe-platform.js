import * as THREE from 'three';

// 协和门台基。局部 +Z 向东，+X 向北；场景放置时由调用方旋转 +PI/2。
// 数值按故宫官方页面：台明高 2.62m，前后礓磋各 17.75m。
export const xiehePlatform = Object.freeze({
  width: 31,
  deckFront: 8,
  deckBack: -8,
  westDeck: -8,
  eastDeck: 8,
  westDirection: -1,
  height: 2.62,
  rampRun: 17.75,
  galleryWallX: 13,
  westMouthWidth: 29.9,
  eastMouthWidth: 22.4,
  westMouthCenter: -1.4,
  eastMouthCenter: 0,
});

// 熙和门局部轴：+Z 向西、+X 向南，-Z 向太和门广场。西侧坡道较收，东侧
// 广场坡道向南（+X）展宽；两侧仍共用 2.62m 台基和 17.75m 礓磋。
export const xihePlatform = Object.freeze({
  ...xiehePlatform,
  westDeck: 8,
  eastDeck: -8,
  westDirection: 1,
  westMouthWidth: 22.4,
  eastMouthWidth: 29.9,
  westMouthCenter: 0,
  eastMouthCenter: 1.4,
});

function rampEnds(platform) {
  return {
    westFoot: platform.westDeck + platform.westDirection * platform.rampRun,
    eastFoot: platform.eastDeck - platform.westDirection * platform.rampRun,
  };
}

export function xieheRampBounds(localZ, platform = xiehePlatform) {
  const { westFoot, eastFoot } = rampEnds(platform);
  const westRamp =
    platform.westDirection < 0 ? localZ <= platform.westDeck : localZ >= platform.westDeck;
  const eastRamp =
    platform.westDirection < 0 ? localZ >= platform.eastDeck : localZ <= platform.eastDeck;
  if (westRamp) {
    const t = THREE.MathUtils.clamp((localZ - westFoot) / (platform.westDeck - westFoot), 0, 1);
    const half = THREE.MathUtils.lerp(platform.westMouthWidth / 2, 8.7, t);
    const center = THREE.MathUtils.lerp(platform.westMouthCenter, 0, t);
    return { left: center - half, right: center + half };
  }
  if (eastRamp) {
    const t = THREE.MathUtils.clamp(
      (localZ - platform.eastDeck) / (eastFoot - platform.eastDeck),
      0,
      1,
    );
    const half = THREE.MathUtils.lerp(8.7, platform.eastMouthWidth / 2, t);
    const center = THREE.MathUtils.lerp(0, platform.eastMouthCenter, t);
    return { left: center - half, right: center + half };
  }
  return { left: -platform.width / 2, right: platform.width / 2 };
}

export function xieheRampHeight(localZ, platform = xiehePlatform) {
  const { westFoot, eastFoot } = rampEnds(platform);
  const westRamp =
    platform.westDirection < 0 ? localZ <= platform.westDeck : localZ >= platform.westDeck;
  const eastRamp =
    platform.westDirection < 0 ? localZ >= platform.eastDeck : localZ <= platform.eastDeck;
  if (westRamp)
    return THREE.MathUtils.clamp(
      (platform.height * (localZ - westFoot)) / (platform.westDeck - westFoot),
      0,
      platform.height,
    );
  if (eastRamp)
    return THREE.MathUtils.clamp(
      (platform.height * (eastFoot - localZ)) / (eastFoot - platform.eastDeck),
      0,
      platform.height,
    );
  return platform.height;
}

export function addXiehePlatform(append, detail = (task) => task(), platform = xiehePlatform) {
  const { westFoot, eastFoot } = rampEnds(platform);
  const deckSpan = Math.abs(platform.eastDeck - platform.westDeck);
  const deckCenter = (platform.eastDeck + platform.westDeck) / 2;
  const boxTemplate = new THREE.BoxGeometry();
  const postTemplate = new THREE.CylinderGeometry(1, 1.08, 1, 10);
  const bottleTemplate = new THREE.LatheGeometry(
    [
      [0.08, 0],
      [0.14, 0.04],
      [0.1, 0.11],
      [0.055, 0.19],
      [0.09, 0.25],
      [0, 0.3],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    10,
  );
  const unit = (kind, x, y, z, sx, sy, sz) =>
    append(kind, boxTemplate.clone().scale(sx, sy, sz).translate(x, y, z));
  const beam = (kind, a, b, thickness, height = thickness) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const g = boxTemplate.clone().scale(thickness, height, d.length());
    g.applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()),
    );
    g.translate(...a.clone().add(b).multiplyScalar(0.5).toArray());
    append(kind, g);
  };

  // Dark brick ledge: courses and projecting cap make the retaining mass readable.
  for (const [bottom, height, inset] of [
    [0, 0.28, 0],
    [0.28, 0.3, 0.25],
    [0.58, 0.38, 0.12],
  ]) {
    unit(
      'xiehe-brick',
      0,
      bottom + height / 2,
      0,
      platform.width - inset,
      height,
      deckSpan - inset,
    );
  }
  unit('xiehe-stone', 0, 1.08, deckCenter, platform.width - 0.35, 0.18, 15.7);
  unit('xiehe-stone', 0, 2.52, deckCenter, platform.width + 0.35, 0.2, 16.35);
  // Fill the retaining body up to the cap; the paving top is exactly y=2.62.
  unit('xiehe-brick', 0, 1.795, deckCenter, platform.width - 0.35, 1.25, 15.7);
  unit('xiehe-stone', 0, 2.585, deckCenter, platform.width, 0.07, 16);

  const rampPrism = (z0, z1) => {
    const b0 = xieheRampBounds(z0, platform),
      b1 = xieheRampBounds(z1, platform);
    const y0 = xieheRampHeight(z0, platform),
      y1 = xieheRampHeight(z1, platform);
    const p = new Float32Array([
      b0.left,
      0,
      z0,
      b0.right,
      0,
      z0,
      b1.right,
      0,
      z1,
      b1.left,
      0,
      z1,
      b0.left,
      y0,
      z0,
      b0.right,
      y0,
      z0,
      b1.right,
      y1,
      z1,
      b1.left,
      y1,
      z1,
    ]);
    const index = [
      0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3,
      7, 4, 3, 4, 0,
    ];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    append('xiehe-ramp', g);
  };
  rampPrism(Math.min(westFoot, platform.westDeck), Math.max(westFoot, platform.westDeck));
  rampPrism(Math.min(platform.eastDeck, eastFoot), Math.max(platform.eastDeck, eastFoot));

  // Dressed brick seams on the sloping faces. They are short chamfered bars, not stairs.
  detail(() => {
    for (const [from, to] of [
      [Math.min(westFoot, platform.westDeck), Math.max(westFoot, platform.westDeck)],
      [Math.min(platform.eastDeck, eastFoot), Math.max(platform.eastDeck, eastFoot)],
    ]) {
      const courses = 50;
      for (let i = 1; i < courses; i++) {
        const z = THREE.MathUtils.lerp(from, to, i / courses);
        const bounds = xieheRampBounds(z, platform);
        const y = xieheRampHeight(z, platform) + 0.008;
        beam(
          'xiehe-brick-seam',
          new THREE.Vector3(bounds.left + 0.16, y, z),
          new THREE.Vector3(bounds.right - 0.16, y, z),
          0.027,
          0.013,
        );
      }
    }
    for (const face of [-1, 1]) {
      for (let row = 0; row < 7; row++) {
        const y = 1.25 + row * 0.17;
        for (const side of [-1, 1]) {
          unit('xiehe-brick-seam', side * 12.01, y, face * 7.86, 6.62, 0.014, 0.018);
          for (let x = 8.82 + (row % 2) * 0.25; x < 15.31; x += 0.5)
            unit('xiehe-brick-seam', side * x, y + 0.085, face * 7.86, 0.013, 0.157, 0.018);
        }
      }
    }
  });

  function railing(from, to) {
    const d = new THREE.Vector3().subVectors(to, from);
    const span = d.length();
    const count = Math.max(2, Math.ceil(span / 1.65));
    beam(
      'xiehe-rail',
      from.clone().add(new THREE.Vector3(0, 0.16, 0)),
      to.clone().add(new THREE.Vector3(0, 0.16, 0)),
      0.24,
      0.16,
    );
    beam(
      'xiehe-rail',
      from.clone().add(new THREE.Vector3(0, 0.92, 0)),
      to.clone().add(new THREE.Vector3(0, 0.92, 0)),
      0.14,
      0.14,
    );
    for (let i = 0; i <= count; i++) {
      const p = from.clone().lerp(to, i / count);
      append(
        'xiehe-rail',
        postTemplate
          .clone()
          .scale(0.18, 1.05, 0.18)
          .translate(p.x, p.y + 0.53, p.z),
      );
    }
    // Openwork panels: horizontal dressed plates leave the narrow openings seen in
    // the archive views; short bottle supports sit between the square posts.
    for (let i = 0; i < count; i++) {
      const a = from.clone().lerp(to, i / count);
      const b = from.clone().lerp(to, (i + 1) / count);
      const inset = 0.12;
      beam(
        'xiehe-rail',
        a.clone().lerp(b, inset),
        b
          .clone()
          .lerp(a, inset)
          .add(new THREE.Vector3(0, 0.02, 0)),
        0.07,
        0.12,
      );
      beam(
        'xiehe-rail',
        a
          .clone()
          .lerp(b, inset)
          .add(new THREE.Vector3(0, 0.53, 0)),
        b
          .clone()
          .lerp(a, inset)
          .add(new THREE.Vector3(0, 0.55, 0)),
        0.06,
        0.11,
      );
      const ornament = a.clone().lerp(b, 0.5);
      append(
        'xiehe-rail',
        bottleTemplate
          .clone()
          .scale(0.8, 0.8, 0.8)
          .translate(ornament.x, ornament.y + 0.24, ornament.z),
      );
    }
  }

  // Edge rails only: the center remains an uninterrupted ceremonial passage.
  for (const [foot, deck] of [
    [westFoot, platform.westDeck],
    [eastFoot, platform.eastDeck],
  ]) {
    const footBounds = xieheRampBounds(foot, platform);
    const deckBounds = xieheRampBounds(deck, platform);
    for (const side of ['left', 'right']) {
      railing(
        new THREE.Vector3(footBounds[side], 0, foot),
        new THREE.Vector3(deckBounds[side], platform.height, deck),
      );
    }
  }

  // Short deck returns meet the exposed front/back corners without closing the
  // 17.4m central ceremonial passage between x=-8.7 and x=8.7.
  for (const z of [platform.westDeck, platform.eastDeck]) {
    const deckBounds = xieheRampBounds(z, platform);
    railing(
      new THREE.Vector3(deckBounds.left, platform.height, z),
      new THREE.Vector3(-platform.width / 2, platform.height, z),
    );
    railing(
      new THREE.Vector3(deckBounds.right, platform.height, z),
      new THREE.Vector3(platform.width / 2, platform.height, z),
    );
  }
}
