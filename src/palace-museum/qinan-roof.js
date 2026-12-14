import * as THREE from 'three';

// The lower roof stops at the upper timber ring. The upper roof continues
// in four curved pitches to the enclosed flat top (盝顶).
export function addQinanRoofs({ width, depth, eaveY, append, detail, beam }) {
  const tiers = [
    { width, depth, innerWidth: 17.92, innerDepth: 7.47, y: eaveY, rise: 1.64 },
    {
      width: 21.12,
      depth: 10.68,
      innerWidth: 11.14,
      innerDepth: 2.22,
      y: eaveY + 3.22,
      rise: 3.08,
    },
  ];

  function point(tier, face, u, v, lift = 0) {
    const halfWidth = THREE.MathUtils.lerp(tier.width, tier.innerWidth, v) / 2;
    const halfDepth = THREE.MathUtils.lerp(tier.depth, tier.innerDepth, v) / 2;
    const across = 2 * u - 1;
    const cornerLift = 0.45 * Math.abs(across) ** 6 * (1 - v) ** 2;
    const y = tier.y + tier.rise * v ** 1.38 + cornerLift + lift;
    if (face === 0) return new THREE.Vector3(-halfWidth, y, across * halfDepth);
    if (face === 1) return new THREE.Vector3(across * halfWidth, y, halfDepth);
    if (face === 2) return new THREE.Vector3(halfWidth, y, -across * halfDepth);
    return new THREE.Vector3(-across * halfWidth, y, -halfDepth);
  }

  function tube(kind, points, radius, segments = 12) {
    const curve = new THREE.CatmullRomCurve3(points);
    append(kind, new THREE.TubeGeometry(curve, segments, radius, 5, false));
  }

  const acrossSteps = 28;
  const riseSteps = 12;
  for (const tier of tiers) {
    for (let face = 0; face < 4; face++) {
      const positions = [];
      const uv = [];
      const indices = [];
      for (let j = 0; j <= riseSteps; j++) {
        for (let i = 0; i <= acrossSteps; i++) {
          const u = i / acrossSteps;
          const v = j / riseSteps;
          positions.push(...point(tier, face, u, v));
          uv.push(u, v);
          if (i === acrossSteps || j === riseSteps) continue;
          const a = j * (acrossSteps + 1) + i;
          const b = a + acrossSteps + 1;
          indices.push(a, a + 1, b, a + 1, b + 1, b);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      append('roof', geometry);
      const soffit = geometry.clone().translate(0, -0.075, 0);
      const underside = [];
      for (let i = 0; i < indices.length; i += 3)
        underside.push(indices[i], indices[i + 2], indices[i + 1]);
      soffit.setIndex(underside);
      soffit.computeVertexNormals();
      append('qinan-soffit', soffit);
      const rim = Array.from({ length: 13 }, (_, i) => point(tier, face, i / 12, 0));
      tube('trim', rim, 0.095, 28);
      const hip = Array.from({ length: 9 }, (_, i) => point(tier, face, 0, i / 8, 0.12));
      tube('trim', hip, 0.14);
      const cornerBeast = point(tier, face, 0, 0.035, 0.16);
      append(
        'trim',
        new THREE.SphereGeometry(0.21, 8, 5).scale(0.8, 1.7, 0.8).translate(...cornerBeast),
      );
    }
  }

  const upper = tiers[1];
  const crownY = upper.y + upper.rise;
  beam('roof', 0, crownY - 0.06, 0, upper.innerWidth, 0.14, upper.innerDepth);
  for (const side of [-1, 1]) {
    beam(
      'trim',
      0,
      crownY + 0.1,
      (side * upper.innerDepth) / 2,
      upper.innerWidth + 0.16,
      0.22,
      0.22,
    );
    beam('trim', (side * upper.innerWidth) / 2, crownY + 0.1, 0, 0.22, 0.22, upper.innerDepth);
  }
  const finial = [
    [0, 0],
    [0.39, 0],
    [0.39, 0.1],
    [0.26, 0.18],
    [0.19, 0.34],
    [0.28, 0.49],
    [0.29, 0.7],
    [0.18, 0.87],
    [0.07, 1.05],
    [0, 1.08],
  ];
  append(
    'gold',
    new THREE.LatheGeometry(
      finial.map(([x, y]) => new THREE.Vector2(x, y)),
      22,
    ).translate(0, crownY + 0.06, 0),
  );

  detail(() => {
    for (const tier of tiers) {
      for (let face = 0; face < 4; face++) {
        const length = face % 2 ? tier.width : tier.depth;
        const count = Math.floor(length / 0.31);
        for (let i = 1; i < count; i++) {
          const u = i / count;
          const rolls = Array.from({ length: 7 }, (_, j) => point(tier, face, u, j / 6, 0.056));
          tube('tile', rolls, 0.057, 9);
          append('trim', new THREE.SphereGeometry(0.086, 6, 4).translate(...rolls[0]));
          const rafter = [0, 0.1, 0.24].map((v) => point(tier, face, u, v, -0.14));
          tube('qinan-soffit', rafter, 0.053, 4);
        }
        for (let i = 0; i < (tier === upper ? 5 : 3); i++) {
          const beast = point(tier, face, 0.012, 0.12 + i * 0.082, 0.17);
          append(
            'trim',
            new THREE.SphereGeometry(0.11, 6, 5).scale(0.66, 1.22, 0.9).translate(...beast),
          );
        }
      }
    }
  });
}
