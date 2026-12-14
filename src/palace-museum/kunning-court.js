import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { planPoint } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export const kunningNorthCourtEdge = planPoint(598, 469).z;
export const kunningNorthCourtFloor = 0.035;

export function kunningNorthStairLayout(x, topZ, height) {
  const count = 15;
  const tread = 0.54;
  return { x, topZ, footZ: topZ - count * tread, height, count, tread, inner: 2.45, outer: 9.25 };
}

export function addKunningCourt(parent, palace, outline, materials) {
  const group = new THREE.Group();
  group.name = 'palace-kunning-north-court';
  parent.add(group);
  const height = palace.center.y;
  const {
    x: centerX,
    topZ,
    footZ,
    count,
    tread,
    inner,
    outer,
  } = kunningNorthStairLayout(palace.center.x, outline[0].z, height);
  const colorMaterials = {
    'step-noses': '#bcb9ad',
    'stone-curbs': '#c8c0ad',
    'relief-carving': '#a9a393',
    'iron-rail': '#3d3b31',
    'rail-finials': '#9b8552',
    'terrace-brick': '#7f7770',
    'brick-courses': '#969087',
    'wing-wall': '#a55646',
    'wing-timber': '#7a4035',
    'wing-roof': '#b5833a',
    'wing-coping': '#bb8b46',
    glaze: '#68804e',
    'glaze-gold': '#bd9146',
    'west-chimney': '#807870',
    'chimney-mouth': '#34332d',
  };
  const batches = new Map();
  const extraMaterials = [];
  function add(kind, geometry) {
    if (!batches.has(kind)) batches.set(kind, []);
    batches.get(kind).push(geometry);
  }
  function box(kind, x, y, z, w, h, d, pitch = 0) {
    add(kind, new THREE.BoxGeometry(w, h, d).rotateX(pitch).translate(x, y, z));
  }

  const run = topZ - footZ;
  const slope = Math.atan2(height, run);
  const slopeLength = Math.hypot(height, run);
  const midZ = (footZ + topZ) / 2;
  const reliefWidth = 2 * inner - 0.25;
  box('relief-stone', centerX, height / 2 - 0.092, midZ, reliefWidth, 0.21, slopeLength, -slope);
  for (const side of [-1, 1]) {
    const stairX = centerX + (side * (inner + outer)) / 2;
    for (let step = 0; step < count; step++) {
      const y = (height * (step + 1)) / count;
      const z = footZ + (step + 0.5) * tread;
      box('treads', stairX, y / 2, z, outer - inner, y, tread);
      box('step-noses', stairX, y - 0.019, z - tread / 2 + 0.018, outer - inner, 0.04, 0.052);
    }
    const x = centerX + side * outer;
    box('stone-curbs', x, height / 2 + 0.025, midZ, 0.44, 0.25, slopeLength, -slope);
    box('stone-curbs', x, 0.32, footZ + 0.11, 0.7, 0.57, 0.48);
    box('stone-curbs', x, height + 0.32, topZ, 0.63, 0.72, 0.55);
    const railX = centerX + side * (inner - 0.13);
    for (const y of [0.18, 0.42, 0.82])
      box('iron-rail', railX, height / 2 + y, midZ, 0.071, 0.063, slopeLength, -slope);
    for (let index = 0; index <= 23; index++) {
      const fraction = index / 23;
      const z = footZ + fraction * run;
      const y = height * fraction;
      const post = index % 4 === 0 || index === 23;
      box('iron-rail', railX, y + 0.5, z, post ? 0.13 : 0.042, post ? 1.01 : 0.69, 0.06);
      if (post)
        add(
          'rail-finials',
          new THREE.SphereGeometry(0.074, 8, 5).scale(1, 1.42, 1).translate(railX, y + 1.03, z),
        );
    }
    for (const offset of [-0.085, 0.085])
      box(
        'stone-curbs',
        centerX + side * (reliefWidth / 2 - 0.11) + offset,
        height / 2 + 0.034,
        midZ,
        0.053,
        0.035,
        slopeLength,
        -slope,
      );
  }
  for (const y of [0.16, 0.43, 0.82])
    box('iron-rail', centerX, y, footZ - 0.03, 2 * inner - 0.24, 0.068, 0.078);
  for (let index = -8; index <= 8; index++)
    box('iron-rail', centerX + index * 0.26, 0.49, footZ - 0.03, 0.061, 0.93, 0.066);

  function glazedSpan(length, pointAt, pitch = 0) {
    const bays = Math.ceil(length / 0.9);
    const span = length / bays;
    for (let i = 0; i < bays; i++) {
      const u = (i + 0.5) * span;
      for (const [kind, at, y, w, h, d] of [
        [i % 2 ? 'glaze-gold' : 'glaze', u, 0.115, span - 0.014, 0.215, 0.43],
        [i % 2 ? 'glaze' : 'glaze-gold', u, 0.34, span * 0.41, 0.23, 0.42],
        [i % 2 ? 'glaze' : 'glaze-gold', u, 0.558, span - 0.017, 0.205, 0.46],
        ['glaze-gold', u, 0.73, span - 0.012, 0.135, 0.53],
      ]) {
        const { x, z, base, alongZ } = pointAt(at);
        box(kind, x, base + y, z, alongZ ? d : w, h, alongZ ? w : d, pitch);
      }
    }
  }

  const northShoulder = palace.width * 0.47;
  const wingSouth = palace.center.z + palace.depth * 0.37;
  const stoneFloor = kunningNorthCourtFloor;
  for (const [side, endX] of [
    [-1, planPoint(516, 469).x],
    [1, planPoint(677, 469).x],
  ]) {
    glazedSpan(
      slopeLength - 0.78,
      (u) => {
        const t = (u + 0.39) / slopeLength;
        return { x: centerX + side * outer, z: footZ + run * t, base: height * t, alongZ: true };
      },
      -slope,
    );
    glazedSpan(northShoulder - outer, (u) => ({
      x: centerX + side * (outer + u),
      z: topZ,
      base: height,
    }));

    const warmInner = centerX + side * northShoulder;
    const warmWidth = Math.abs(endX - warmInner);
    const warmCenter = (endX + warmInner) / 2;
    const wingDepth = wingSouth - topZ;
    box(
      'terrace-brick',
      warmCenter,
      height / 2,
      (wingSouth + topZ) / 2,
      warmWidth,
      height,
      wingDepth,
    );
    const wallHeight = 2.25;
    const roofColor = 'wing-roof';
    box('wing-wall', warmCenter, height + wallHeight / 2, topZ + 0.24, warmWidth, wallHeight, 0.5);
    box(
      'wing-wall',
      warmInner + side * 0.17,
      height + wallHeight / 2,
      topZ + wingDepth / 2,
      0.55,
      wallHeight,
      wingDepth,
    );
    for (const [x, z, w, d, turn] of [
      [warmCenter, topZ + 0.24, warmWidth + 0.19, 0.91, 0],
      [warmInner + side * 0.17, topZ + wingDepth / 2, wingDepth + 0.13, 0.91, Math.PI / 2],
    ]) {
      add(
        'wing-coping',
        createPalaceRoofGeometry({ width: w, depth: d, rise: 0.32, type: 'gable' })
          .rotateY(turn)
          .translate(x, height + wallHeight + 0.04, z),
      );
      box('glaze', x, height + wallHeight, z, turn ? d : w, 0.15, turn ? w : d);
    }
    const wingZ = palace.center.z - 1.5;
    const buildingWidth = warmWidth - 1.9;
    const buildingDepth = palace.depth * 0.51;
    const floor = height + 0.24;
    const eave = floor + 3.8;
    box(
      'stone-curbs',
      warmCenter,
      floor - 0.12,
      wingZ,
      buildingWidth + 0.46,
      0.24,
      buildingDepth + 0.75,
    );
    box(
      'wing-wall',
      warmCenter,
      (floor + eave) / 2,
      wingZ,
      buildingWidth,
      eave - floor,
      buildingDepth - 1.0,
    );
    for (const sign of [-1, 1]) {
      for (let bay = -2; bay <= 2; bay++) {
        const x = warmCenter + (bay * buildingWidth) / 5;
        box(
          'wing-timber',
          x,
          (floor + eave) / 2,
          wingZ + sign * (buildingDepth / 2 - 0.25),
          0.26,
          eave - floor,
          0.28,
        );
      }
    }
    add(
      roofColor,
      createPalaceRoofGeometry({
        width: buildingWidth + 1.5,
        depth: buildingDepth + 1.38,
        rise: 2.5,
        type: 'gableHip',
      }).translate(warmCenter, eave, wingZ),
    );
    box('wing-coping', warmCenter, eave + 2.56, wingZ, (buildingWidth + 1.5) * 0.72, 0.22, 0.26);

    const masonryStart = centerX + side * (outer + 0.2);
    const masonryLength = Math.abs(endX - masonryStart);
    box(
      'terrace-brick',
      (endX + masonryStart) / 2,
      height / 2,
      topZ - 0.018,
      masonryLength,
      height,
      0.034,
    );
    box(
      'stone-curbs',
      (endX + masonryStart) / 2,
      height - 0.075,
      topZ - 0.014,
      masonryLength,
      0.16,
      0.095,
    );
    for (let row = 0; row < 13; row++) {
      const y = stoneFloor + ((height - stoneFloor) * (row + 0.5)) / 13;
      const brickWidth = 0.82;
      for (let i = 0; i < Math.ceil(masonryLength / brickWidth); i++) {
        if ((i + row * 3) % 5 >= 2) continue;
        const start = Math.max(0, (i - (row % 2) / 2) * brickWidth);
        const stop = Math.min(masonryLength, (i + 1 - (row % 2) / 2) * brickWidth);
        if (stop - start < 0.05) continue;
        box(
          'brick-courses',
          masonryStart + (side * (start + stop)) / 2,
          y,
          topZ - 0.025,
          stop - start - 0.026,
          0.184,
          0.046,
        );
      }
    }
  }

  const chimneyX = centerX - palace.width * 0.57;
  const chimneyZ = topZ - 0.72;
  const chimneyHeight = height + 4.28;
  box(
    'west-chimney',
    chimneyX,
    (chimneyHeight + stoneFloor) / 2,
    chimneyZ,
    1.14,
    chimneyHeight - stoneFloor,
    1.04,
  );
  box('west-chimney', chimneyX, stoneFloor + 0.49, chimneyZ, 1.25, 0.98, 1.16);
  box('west-chimney', chimneyX, chimneyHeight - 0.17, chimneyZ, 1.3, 0.24, 1.22);
  box('chimney-mouth', chimneyX, chimneyHeight + 0.08, chimneyZ, 0.92, 0.3, 0.83);
  box('west-chimney', chimneyX, chimneyHeight + 0.27, chimneyZ, 1.38, 0.16, 1.23);
  for (let row = 1; row < 31; row++) {
    const y = stoneFloor + row * 0.225;
    box(
      'brick-courses',
      chimneyX + (row % 2 ? 0.26 : -0.22),
      y,
      chimneyZ - 0.527,
      0.5,
      0.027,
      0.023,
    );
  }

  const motifRows = 10;
  for (let row = 0; row < motifRows; row++) {
    for (let band = -2; band <= 2; band++) {
      const shift = (row % 2 ? 0.14 : -0.14) + band * 0.8;
      const along = (row + 0.58) / motifRows;
      const points = Array.from({ length: 13 }, (_, index) => {
        const t = index / 12;
        const angle = t * 5.2;
        const radius = 0.28 * (1 - t * 0.8);
        const fraction = along + (Math.sin(angle) * radius) / run;
        return new THREE.Vector3(
          centerX + shift + Math.cos(angle) * radius,
          height * fraction + 0.035,
          footZ + run * fraction,
        );
      });
      add(
        'relief-carving',
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 13, 0.025, 5, false),
      );
    }
  }

  for (const [kind, geometries] of batches) {
    const parts = geometries.map((geometry) =>
      geometry.index ? geometry.toNonIndexed() : geometry,
    );
    const geometry = mergeGeometries(parts);
    geometries.forEach((part, index) => {
      part.dispose();
      if (part !== parts[index]) parts[index].dispose();
    });
    let material = materials[kind];
    if (!material) {
      const glaze = kind === 'glaze' || kind === 'glaze-gold';
      material = new THREE.MeshStandardMaterial({
        color: colorMaterials[kind],
        roughness: glaze ? 0.55 : 0.91,
      });
      extraMaterials.push(material);
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `palace-kunning-north-${kind}`;
    if (kind === 'west-chimney') mesh.name = 'palace-kunning-west-chimney';
    mesh.castShadow = kind !== 'brick-courses' && kind !== 'relief-carving';
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return () => extraMaterials.forEach((material) => material.dispose());
}
