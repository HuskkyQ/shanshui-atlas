import * as THREE from 'three';

// Small, deliberately self-contained props for the axis between 坤宁门 and 天一门.
// The reference set shows a substantial bronze censer on the axis and a pair of
// gilt 獬豸 on pale plinths.  These are landmarks, so they get readable silhouettes
// rather than being hidden in the general garden batching.
export function addGardenSouthOrnaments(
  parent,
  { x = 0, burnerZ = 0, guardianZ = 0, guardianOffset = 4.15 } = {},
) {
  const group = new THREE.Group();
  group.name = 'palace-garden-south-ornaments';
  parent.add(group);

  const materials = new Map();
  const geometries = [];
  const meshes = [];
  function material(name, color, roughness = 0.68, metalness = 0.72) {
    const value = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    materials.set(name, value);
    return value;
  }
  const bronze = material('oxidized-bronze', '#506457', 0.62, 0.45);
  const bronzeEdge = material('bronze-edge', '#827554', 0.47, 0.86);
  const bronzeDark = material('bronze-shadow', '#202c29', 0.63, 0.78);
  const gold = material('gilt-bronze', '#c99b45', 0.44, 0.58);
  const goldShadow = material('gilt-shadow', '#71552c', 0.48, 0.78);
  const stone = material('carved-light-stone', '#c7c1b3', 0.91, 0.03);
  const stoneEdge = material('stone-edge', '#ded8c9', 0.86, 0.02);

  function add(kind, geometry, mat, position = [0, 0, 0], scale = [1, 1, 1], rotation = [0, 0, 0]) {
    geometry.name = `garden-south-${kind}`;
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = `garden-south-${kind}`;
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    meshes.push(mesh);
    return mesh;
  }
  function lathe(kind, profile, mat, position, scale = [1, 1, 1]) {
    return add(kind, new THREE.LatheGeometry(profile, 24), mat, position, scale);
  }
  function tube(kind, points, radius, mat, position = [0, 0, 0], radialSegments = 8) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([px, py, pz]) => new THREE.Vector3(px, py, pz)),
    );
    return add(
      kind,
      new THREE.TubeGeometry(curve, 14, radius, radialSegments, false),
      mat,
      position,
    );
  }

  // The reference censer is a tall, dark, many-tier vessel with a broad foot,
  // pierced middle band, upward handles and a rounded ventilated lid.
  const burnerY = 0.035;
  add('burner-plinth', new THREE.BoxGeometry(2.5, 0.16, 2.1), stone, [x, burnerY + 0.08, burnerZ]);
  add('burner-plinth-cap', new THREE.BoxGeometry(2.26, 0.1, 1.86), stoneEdge, [
    x,
    burnerY + 0.21,
    burnerZ,
  ]);
  const burnerProfile = [
    new THREE.Vector2(0.25, 0),
    new THREE.Vector2(0.9, 0),
    new THREE.Vector2(1.02, 0.13),
    new THREE.Vector2(0.94, 0.24),
    new THREE.Vector2(0.66, 0.32),
    new THREE.Vector2(0.62, 0.49),
    new THREE.Vector2(0.86, 0.58),
    new THREE.Vector2(0.91, 0.7),
    new THREE.Vector2(0.79, 0.79),
    new THREE.Vector2(0.7, 0.86),
    new THREE.Vector2(0.7, 1.37),
    new THREE.Vector2(0.77, 1.45),
    new THREE.Vector2(0.72, 1.55),
    new THREE.Vector2(0.56, 1.61),
    new THREE.Vector2(0.53, 1.86),
    new THREE.Vector2(0.66, 1.93),
    new THREE.Vector2(0.64, 2.05),
    new THREE.Vector2(0.45, 2.12),
  ];
  lathe('burner-body', burnerProfile, bronze, [x, burnerY + 0.22, burnerZ]);
  for (const [radius, y, tubeRadius, mat] of [
    [0.98, 0.31, 0.055, bronzeEdge],
    [0.68, 0.57, 0.05, bronzeEdge],
    [0.76, 0.81, 0.045, bronzeEdge],
    [0.74, 1.43, 0.05, bronzeEdge],
    [0.57, 1.61, 0.045, bronzeEdge],
    [0.65, 1.94, 0.05, bronzeEdge],
  ])
    add(
      'burner-ring',
      new THREE.TorusGeometry(radius, tubeRadius, 8, 24),
      mat,
      [x, burnerY + 0.22 + y, burnerZ],
      [1, 1, 1],
      [Math.PI / 2, 0, 0],
    );
  for (const side of [-1, 1]) {
    // Feet are squat, claw-like blocks, visible below the bowl from either approach.
    add(
      'burner-foot',
      new THREE.CylinderGeometry(0.18, 0.25, 0.29, 8),
      bronzeDark,
      [x + side * 0.55, burnerY + 0.27, burnerZ - 0.04],
      [1, 1, 1.35],
    );
    add(
      'burner-foot',
      new THREE.CylinderGeometry(0.18, 0.25, 0.29, 8),
      bronzeDark,
      [x + side * 0.22, burnerY + 0.27, burnerZ + 0.48],
      [1, 1, 1.35],
    );
  }
  // Vertical perforation bars make the middle tier read as a vented chamber.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    add(
      'burner-vent',
      new THREE.BoxGeometry(0.043, 0.32, 0.09),
      bronzeDark,
      [x + Math.cos(a) * 0.72, burnerY + 1.05, burnerZ + Math.sin(a) * 0.72],
      [1, 1, 1],
      [0, -a, 0],
    );
  }
  // Handles rise beside the lid and curl inward at their ends.
  for (const side of [-1, 1])
    tube(
      'burner-curled-handle',
      [
        [side * 0.72, 1.13, 0],
        [side * 0.96, 1.38, 0],
        [side * 1.05, 1.72, 0],
        [side * 0.93, 1.98, 0],
        [side * 0.73, 2.1, 0],
        [side * 0.61, 2.02, 0],
      ],
      0.075,
      bronzeEdge,
      [x, burnerY + 0.22, burnerZ],
    );
  const lidProfile = [
    new THREE.Vector2(0.13, 0),
    new THREE.Vector2(0.54, 0),
    new THREE.Vector2(0.68, 0.1),
    new THREE.Vector2(0.63, 0.2),
    new THREE.Vector2(0.5, 0.32),
    new THREE.Vector2(0.35, 0.42),
    new THREE.Vector2(0.2, 0.52),
    new THREE.Vector2(0.09, 0.59),
  ];
  lathe('burner-lid', lidProfile, bronze, [x, burnerY + 2.26, burnerZ]);
  for (const y of [2.29, 2.44, 2.56])
    add(
      'burner-lid-ring',
      new THREE.TorusGeometry(0.31 - (y - 2.29) * 0.7, 0.035, 8, 20),
      bronzeEdge,
      [x, burnerY + y, burnerZ],
      [1, 1, 1],
      [Math.PI / 2, 0, 0],
    );
  add(
    'burner-finial',
    new THREE.SphereGeometry(0.14, 12, 8),
    bronzeEdge,
    [x, burnerY + 2.93, burnerZ],
    [1, 1.2, 1],
  );
  add('burner-finial-stem', new THREE.CylinderGeometry(0.045, 0.07, 0.22, 8), bronzeDark, [
    x,
    burnerY + 2.76,
    burnerZ,
  ]);

  function addGuardian(side) {
    const gx = x + side * guardianOffset;
    const gz = guardianZ;
    const baseY = burnerY;
    add('guardian-plinth', new THREE.BoxGeometry(2.24, 0.2, 1.78), stone, [gx, baseY + 0.1, gz]);
    add('guardian-plinth-cap', new THREE.BoxGeometry(2.05, 0.12, 1.58), stoneEdge, [
      gx,
      baseY + 0.26,
      gz,
    ]);
    add('guardian-relief', new THREE.BoxGeometry(1.55, 0.045, 0.05), stoneEdge, [
      gx,
      baseY + 0.31,
      gz - 0.77,
    ]);
    const headDirection = side * -1;
    const y = baseY + 0.38;
    // Body and raised chest form the crouching, forward-weighted silhouette.
    add(
      'xiezhi-body',
      new THREE.SphereGeometry(1, 16, 10),
      gold,
      [gx, y + 0.55, gz],
      [0.72, 0.54, 0.95],
    );
    add(
      'xiezhi-chest',
      new THREE.SphereGeometry(1, 14, 9),
      gold,
      [gx + headDirection * 0.43, y + 0.78, gz - 0.03],
      [0.46, 0.62, 0.54],
    );
    add(
      'xiezhi-neck',
      new THREE.CylinderGeometry(0.23, 0.38, 0.72, 12),
      goldShadow,
      [gx + headDirection * 0.48, y + 1.0, gz],
      [1, 1, 1],
      [0, 0, headDirection * 0.32],
    );
    add(
      'xiezhi-head',
      new THREE.SphereGeometry(1, 14, 10),
      gold,
      [gx + headDirection * 0.72, y + 1.23, gz - 0.03],
      [0.43, 0.38, 0.42],
    );
    add(
      'xiezhi-muzzle',
      new THREE.SphereGeometry(1, 12, 8),
      gold,
      [gx + headDirection * 1.0, y + 1.13, gz - 0.05],
      [0.32, 0.22, 0.3],
    );
    // One prominent horn is the defining 獬豸 feature; the swept mane adds the
    // carved-metal rhythm visible in the panorama without using generic horns.
    add(
      'xiezhi-single-horn',
      new THREE.ConeGeometry(0.105, 0.55, 10),
      gold,
      [gx + headDirection * 0.76, y + 1.67, gz - 0.03],
      [1, 1, 1],
      [0, 0, headDirection * 0.34],
    );
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      add(
        'xiezhi-mane',
        new THREE.ConeGeometry(0.12 - t * 0.04, 0.36 - t * 0.04, 8),
        goldShadow,
        [gx + headDirection * (0.35 + t * 0.32), y + 1.25 + (1 - t) * 0.22, gz + 0.27],
        [1, 1, 1],
        [Math.PI / 2, 0, 0],
      );
    }
    for (const zSide of [-0.28, 0.28]) {
      const legX = gx + headDirection * (zSide > 0 ? 0.36 : -0.42);
      add(
        'xiezhi-leg',
        new THREE.CylinderGeometry(0.14, 0.19, 0.52, 10),
        goldShadow,
        [legX, y + 0.25, gz + zSide * 1.25],
        [1, 1, 1],
        [0, 0, zSide * 0.12],
      );
      add(
        'xiezhi-paw',
        new THREE.SphereGeometry(1, 10, 6),
        gold,
        [legX + headDirection * 0.08, y + 0.08, gz + zSide * 1.3],
        [0.22, 0.11, 0.3],
      );
    }
    tube(
      'xiezhi-curled-tail',
      [
        [gx - headDirection * 0.57, y + 0.65, gz + 0.48],
        [gx - headDirection * 0.92, y + 0.78, gz + 0.61],
        [gx - headDirection * 1.0, y + 1.05, gz + 0.52],
        [gx - headDirection * 0.82, y + 1.16, gz + 0.38],
      ],
      0.1,
      goldShadow,
    );
    add('xiezhi-eye', new THREE.SphereGeometry(0.045, 8, 6), bronzeDark, [
      gx + headDirection * 0.99,
      y + 1.29,
      gz - 0.34,
    ]);
  }
  addGuardian(-1);
  addGuardian(1);

  return () => {
    group.removeFromParent();
    for (const mesh of meshes) mesh.removeFromParent();
    for (const geometry of geometries) geometry.dispose();
    for (const value of materials.values()) value.dispose();
  };
}
