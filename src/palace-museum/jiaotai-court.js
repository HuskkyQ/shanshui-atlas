import * as THREE from 'three';
import { planPoint } from './layout.js';
import { kunningNorthCourtEdge } from './kunning-court.js';

export function jiaotaiCourtOutline({ center, width }, rearJoin) {
  const outer = width * 0.525;
  const x = center.x;
  const inner = planPoint(623, 0).x;
  const north = kunningNorthCourtEdge;
  const northShoulder = planPoint(598, 526).z;
  const southShoulder = rearJoin - 8;
  return [
    [x - outer, north],
    [x + outer, north],
    [x + outer, northShoulder],
    [x + inner, northShoulder],
    [x + inner, southShoulder],
    [x + outer, southShoulder],
    [x + outer, rearJoin + 0.16],
    [x - outer, rearJoin + 0.16],
    [x - outer, southShoulder],
    [x - inner, southShoulder],
    [x - inner, northShoulder],
    [x - outer, northShoulder],
  ].map(([x, z]) => ({ x, z }));
}

export function addJiaotaiCourtDetails(parent, outline, y, stairCenter) {
  const group = new THREE.Group();
  group.name = 'palace-jiaotai-court-details';
  parent.add(group);
  const instances = new Map();
  const block = new THREE.BoxGeometry();
  const tile = new THREE.CylinderGeometry(0.13, 0.13, 1, 8);
  const neutral = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.91 });
  const glazed = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.43 });
  const mortar = ['#8a7e6d', '#a79b88', '#aaa299', '#948c80', '#9d8e7d'];
  const yellow = ['#ab7231', '#ba8138', '#ca9145', '#b77a36'];
  const green = ['#497856', '#2f6349', '#5b8862', '#34784f'];
  function put(kind, color, x, y, z, width, height, depth, turn = 0, pitch = 0) {
    if (!instances.has(kind)) instances.set(kind, []);
    instances.get(kind).push([color, x, y, z, width, height, depth, turn, pitch]);
  }
  function parapet(a, b, endA = true, endB = true) {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const dx = (b.x - a.x) / length;
    const dz = (b.z - a.z) / length;
    const turn = Math.atan2(-dz, dx);
    function along(kind, color, u, height, w, h, depth, pitch = 0) {
      put(kind, color, a.x + dx * u, height, a.z + dz * u, w, h, depth, turn, pitch);
    }
    along('coping', '#c7b6a0', length / 2, y + 0.073, length, 0.146, 0.51);
    const bays = Math.ceil(length / 1.04);
    const bay = length / bays;
    for (let i = 0; i < bays; i++) {
      const center = (i + 0.5) * bay;
      along('glaze', yellow[i % 4], center, y + 0.72, bay - 0.016, 0.105, 0.43);
      along('glaze', green[(i + 2) % 4], center, y + 0.81, bay - 0.018, 0.075, 0.51);
      for (let j = 0; j < 3; j++)
        along(
          'tiles',
          yellow[(i + 2 * j) % 4],
          center + ((j - 1) * bay) / 3,
          y + 0.865,
          1,
          bay / 3 - 0.012,
          1,
          Math.PI / 2,
        );
      along('glaze', yellow[(i + 1) % 4], center, y + 0.276, bay * 0.98, 0.26, 0.34);
      along('glaze', green[(i + 3) % 4], center, y + 0.361, bay * 0.98, 0.09, 0.37);
      along('glaze', green[i % 4], (i + 0.5) * bay, y + 0.51, bay * 0.39, 0.22, 0.35);
      along('glaze', yellow[i % 4], i * bay, y + 0.51, bay * 0.22, 0.22, 0.36);
    }
    for (const [at, needed] of [
      [0, endA],
      [length, endB],
    ]) {
      if (!needed) continue;
      along('coping', '#c3b9a7', at, y + 0.42, 0.55, 0.84, 0.6);
      along('coping', '#d6cbb7', at, y + 0.864, 0.64, 0.14, 0.67);
    }

    const rows = Math.ceil(y / 0.23);
    const course = y / rows;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i <= bays * 2; i++) {
        const start = Math.max(0, (i - (j % 2) * 0.5) * (bay / 2));
        const end = Math.min(length, (i + 1 - (j % 2) * 0.5) * (bay / 2));
        if (end - start < 0.04) continue;
        along(
          'brick-facing',
          mortar[(i * 3 + j * 2) % mortar.length],
          (start + end) / 2,
          (j + 0.5) * course,
          end - start - 0.011,
          course - 0.012,
          0.034,
        );
      }
    }
  }

  const span = 3.5;
  const northMouth = stairCenter - span / 2;
  const southMouth = stairCenter + span / 2;
  for (const [outerNorth, innerNorth, innerSouth, outerSouth] of [
    outline.slice(2, 6),
    outline.slice(8, 12).reverse(),
  ]) {
    parapet(outerNorth, innerNorth);
    parapet(innerNorth, { x: innerNorth.x, z: northMouth }, false);
    parapet({ x: innerSouth.x, z: southMouth }, innerSouth, true, false);
    parapet(innerSouth, outerSouth);
    const dx = Math.sign(innerNorth.x);
    for (const [edge, dz] of [
      [outerNorth, -1],
      [outerSouth, 1],
    ]) {
      const z = edge.z + dz * 0.34;
      const length = 13.8;
      const x = edge.x + (dx * length) / 2;
      put('wing-walls', '#887e70', x, y / 2, z, length, y, 0.72);
      put('wing-walls', '#b47055', x, y + 1.03, z, length, 2.06, 0.68);
      put('glaze', '#49664b', x, y + 2.06, z, length + 0.14, 0.13, 0.76);
      put('glaze', '#ba873c', x, y + 2.19, z, length + 0.22, 0.15, 0.9);
    }

    // The low tiled wings sit below the upper parapet, against the
    // retaining face on each side of the central stair.
    for (const [start, end] of [
      [innerNorth.z, northMouth - 0.08],
      [southMouth + 0.08, innerSouth.z],
    ]) {
      const length = end - start;
      const center = (start + end) / 2;
      const back = innerNorth.x + dx * 0.025;
      const eave = back + dx * 1.34;
      const slope = 0.25;
      const roofHeight = y - 0.12;
      const eaveHeight = roofHeight - Math.tan(slope) * 1.34;
      const roofDepth = 1.34 / Math.cos(slope);
      put(
        'gallery-roof',
        '#b38040',
        (back + eave) / 2,
        (roofHeight + eaveHeight) / 2 - 0.04,
        center,
        roofDepth,
        0.085,
        length,
        0,
        -dx * slope,
      );
      const courses = Math.ceil(length / 0.2);
      for (let i = 0; i < courses; i++) {
        const z = start + ((i + 0.5) * length) / courses;
        put(
          'gallery-tiles',
          yellow[i % 4],
          (back + eave) / 2,
          (roofHeight + eaveHeight) / 2 + 0.025,
          z,
          0.68,
          roofDepth + 0.05,
          0.68,
          0,
          -dx * (Math.PI / 2 + slope),
        );
      }
      put('gallery-masonry', '#93887b', eave, 0.29, center, 0.22, 0.58, length);
      put('gallery-timber', '#92503e', eave, eaveHeight - 0.15, center, 0.16, 0.24, length);
      const bays = Math.ceil(length / 1.45);
      const bay = length / bays;
      for (let i = 0; i <= bays; i++) {
        const z = start + i * bay;
        put(
          'gallery-timber',
          '#92503e',
          eave,
          (eaveHeight + 0.55) / 2,
          z,
          0.2,
          eaveHeight - 0.55,
          0.17,
        );
        if (i === bays) continue;
        const windowCenter = z + bay / 2;
        const windowHeight = eaveHeight - 0.87;
        put(
          'gallery-recess',
          '#544a40',
          eave - dx * 0.024,
          0.64 + windowHeight / 2,
          windowCenter,
          0.08,
          windowHeight,
          bay - 0.16,
        );
        for (let bar = 1; bar < 9; bar++) {
          put(
            'gallery-timber',
            '#916b57',
            eave + dx * 0.024,
            0.64 + windowHeight / 2,
            z + (bay * bar) / 9,
            0.05,
            windowHeight,
            0.035,
          );
        }
        put(
          'gallery-timber',
          '#92503e',
          eave + dx * 0.025,
          0.64 + windowHeight / 2,
          windowCenter,
          0.06,
          0.046,
          bay - 0.11,
        );
      }
    }
    const count = Math.ceil(y / 0.19);
    const tread = 0.33;
    for (let i = 0; i < count; i++) {
      const rise = (y * (count - i)) / count;
      const x = innerNorth.x + dx * (i + 0.5) * tread;
      put(
        'side-steps',
        mortar[(i + 2) % mortar.length],
        x,
        rise / 2,
        stairCenter,
        tread + 0.002,
        rise,
        span,
      );
      put(
        'coping',
        '#bdb19f',
        x + dx * (tread / 2 - 0.018),
        rise - 0.022,
        stairCenter,
        0.04,
        0.044,
        span,
      );
      for (const z of [northMouth + 0.16, southMouth - 0.16]) {
        put('coping', '#b6a895', x, (rise + 0.22) / 2, z, tread, rise + 0.22, 0.25);
        put('glaze', green[i % 4], x, rise + 0.27, z, tread + 0.007, 0.12, 0.29);
        put('glaze', yellow[i % 4], x, rise + 0.35, z, tread + 0.007, 0.09, 0.32);
      }
    }
  }

  const center = (outline[3].x + outline[10].x) / 2;
  const south = outline[6].z;
  const north = outline[0].z;
  for (let z = north + 0.65; z < south - 0.68; z += 1.33) {
    put(
      'axis-slabs',
      mortar[Math.floor((z - north) / 1.33) % mortar.length],
      center,
      y + 0.035,
      z,
      1.42,
      0.012,
      1.305,
    );
    for (const x of [center - 0.85, center + 0.85])
      put('axis-slabs', '#bfb5a6', x, y + 0.035, z, 0.23, 0.012, 1.315);
  }

  const transform = new THREE.Object3D();
  const color = new THREE.Color();
  for (const [kind, parts] of instances) {
    const tiled = kind === 'tiles' || kind === 'gallery-tiles';
    const shape = tiled ? tile : block;
    const material = tiled || kind === 'glaze' ? glazed : neutral;
    const mesh = new THREE.InstancedMesh(shape, material, parts.length);
    mesh.name = `palace-jiaotai-${kind}`;
    mesh.castShadow = kind !== 'axis-slabs' && kind !== 'brick-facing';
    mesh.receiveShadow = true;
    parts.forEach(([tint, x, y, z, w, h, d, turn, pitch], index) => {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.rotation.set(0, turn, pitch, 'YXZ');
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
      mesh.setColorAt(index, color.set(tint));
    });
    group.add(mesh);
  }
  return () => {
    group.children.forEach((part) => part.dispose());
    block.dispose();
    tile.dispose();
    neutral.dispose();
    glazed.dispose();
    group.clear();
  };
}
