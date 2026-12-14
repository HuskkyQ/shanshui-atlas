import * as THREE from 'three';
import layout, { planPoint, planRect, shenwuNorthApron, terraceTierOutline } from './layout.js';
import { addPalacePrecincts } from './precincts.js';
import { addPalaceLandmarks, majorBuildings } from './landmarks.js';
import { addPalaceForecourt } from './forecourt.js';
import { addBridgeDetails, bridgeDeckHeight } from './bridge-details.js';
import { addTaiheHallTerraceDetails } from './taihe-hall-terrace.js';
import { addBaoheNorthTerrace, baoheNorthRailOpenings } from './baohe-north-terrace.js';
import { addJiaotaiCourtDetails, jiaotaiCourtOutline } from './jiaotai-court.js';
import { addKunningCourt, kunningNorthCourtFloor } from './kunning-court.js';
import { addImperialGardenSouth } from './garden-south.js';
import { imperialGardenSouthLayout } from './garden-south-layout.js';
import { fubiPoolRect } from './fubi-layout.js';
import { chengruiPoolRect } from './imperial-garden-north-plan.js';
import { yanxiPoolRect } from './side-palace-plan.js';
import { kunningSouthStepFoot } from './kunning-palace.js';
import { addNorthwestCornerMoat } from './northwest-corner-moat.js';
import { addNortheastCornerMoat } from './northeast-corner-moat.js';
import { addSouthwestCornerMoat } from './southwest-corner-moat.js';
import { addMoatReaches } from './moat-reaches.js';
import { ciningGardenPlan } from './cining-garden-layout.js';
import { addCiningGardenGrounds } from './cining-garden-grounds.js';
import { qianqingGatePlatform } from './qianqing-gate-platform.js';
import {
  innerPalaceTerraceHeight,
  qianqingPalaceApproach,
  qianqingPalaceTerraceBack,
  qianqingPalaceTerraceFront,
} from './qianqing-palace-platform.js';
const waterY = -0.95;

function polygon(points) {
  const shape = new THREE.Shape();
  points.forEach(({ x, z }, index) => {
    if (index === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();
  return shape;
}

function mesh(parent, name, geometry, material) {
  const object = new THREE.Mesh(geometry, material);
  object.name = name;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function surface(parent, name, material, points, y) {
  const object = mesh(parent, name, new THREE.ShapeGeometry(polygon(points)), material);
  object.rotation.x = -Math.PI / 2;
  object.position.y = y;
  return object;
}

function solid(parent, name, material, points, bottom, height, cutouts = []) {
  const shape = polygon(points);
  for (const cutout of cutouts) shape.holes.push(polygon(cutout));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  });
  const object = mesh(parent, name, geometry, material);
  object.rotation.x = -Math.PI / 2;
  object.position.y = bottom;
  object.castShadow = true;
  return object;
}

function addTerraceSideStair(
  parent,
  { side, x, z, height, width, curbWidth, run },
  { paving, stone, joint },
) {
  const count = 42;
  const tread = run / count;
  const stair = new THREE.Shape();
  const joints = [];
  stair.moveTo(0, 0);
  stair.lineTo(0, height);
  for (let step = 1; step <= count; step++) {
    const distance = step * tread;
    const y = height * (1 - (step - 1) / count);
    stair.lineTo(distance, y);
    stair.lineTo(distance, height * (1 - step / count));
    const from = distance - 0.052;
    const to = distance - 0.008;
    const surface = y + 0.006;
    const half = width / 2 - 0.035;
    joints.push(from, surface, -half, from, surface, half, to, surface, -half);
    joints.push(to, surface, -half, from, surface, half, to, surface, half);
  }
  stair.closePath();
  const curb = new THREE.Shape();
  curb.moveTo(0, 0);
  curb.lineTo(0, height + 0.18);
  curb.lineTo(run, 0.18);
  curb.lineTo(run, 0);
  curb.closePath();
  const name = `palace-terrace-${side}-stair`;
  const angle = side === 'east' ? 0 : Math.PI;
  for (const [profile, depth, offset, material, suffix] of [
    [stair, width, 0, paving, ''],
    [curb, curbWidth, -(width + curbWidth) / 2, stone, '-curb-north'],
    [curb, curbWidth, (width + curbWidth) / 2, stone, '-curb-south'],
  ]) {
    const geometry = new THREE.ExtrudeGeometry(profile, { depth, bevelEnabled: false });
    geometry.translate(0, 0, -depth / 2);
    const object = mesh(parent, name + suffix, geometry, material);
    object.position.set(x, 0, z + offset);
    object.rotation.y = angle;
    object.castShadow = true;
  }
  const jointGeometry = new THREE.BufferGeometry();
  jointGeometry.setAttribute('position', new THREE.Float32BufferAttribute(joints, 3));
  jointGeometry.computeVertexNormals();
  const nosings = mesh(parent, name + '-tread-joints', jointGeometry, joint);
  nosings.position.set(x, 0, z);
  nosings.rotation.y = angle;
}

function rectangle(minX, maxX, minZ, maxZ) {
  return [
    { x: minX, z: minZ },
    { x: maxX, z: minZ },
    { x: maxX, z: maxZ },
    { x: minX, z: maxZ },
  ];
}

function sliceLine(points, left, right) {
  function pointAt(x) {
    const index = points.findIndex((point) => point.x >= x);
    if (index <= 0) return { x, z: points[index === 0 ? 0 : points.length - 1].z };
    const a = points[index - 1],
      b = points[index];
    return { x, z: THREE.MathUtils.lerp(a.z, b.z, (x - a.x) / (b.x - a.x)) };
  }
  return [
    pointAt(left),
    ...points.filter((point) => left < point.x && point.x < right),
    pointAt(right),
  ];
}

function addBridge(parent, bridge, stone, rail, detailMaterials) {
  const { id, width, depth, archSpan, archRise, center, angle = 0 } = bridge;
  const half = depth / 2;
  const span = archSpan / 2;
  const bed = -2.1;
  const spring = -1.2;
  const samples = Array.from({ length: 25 }, (_, index) =>
    THREE.MathUtils.lerp(-half, half, index / 24),
  );
  const crown = (z) => bridgeDeckHeight(bridge, z);

  const profile = new THREE.Shape();
  profile.moveTo(-half, bed);
  samples.forEach((z) => profile.lineTo(z, crown(z)));
  profile.lineTo(half, bed);
  profile.lineTo(span, bed);
  profile.lineTo(span, spring);
  for (let index = 1; index <= 16; index++) {
    const angle = (Math.PI * index) / 16;
    profile.lineTo(Math.cos(angle) * span, spring + Math.sin(angle) * archRise);
  }
  profile.lineTo(-span, bed);
  profile.closePath();

  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = id;
  bridgeGroup.position.set(center.x, 0, center.z);
  bridgeGroup.rotation.y = angle;
  parent.add(bridgeGroup);
  const placeProfile = (shape, name, thickness, x, material) => {
    const object = mesh(
      bridgeGroup,
      name,
      new THREE.ExtrudeGeometry(shape, {
        depth: thickness,
        bevelEnabled: false,
        curveSegments: 1,
      }),
      material,
    );
    object.position.x = x;
    object.rotation.y = -Math.PI / 2;
    object.castShadow = true;
    return object;
  };
  placeProfile(profile, `${id}-deck`, width, width / 2, stone);
  if (detailMaterials) {
    addBridgeDetails(bridgeGroup, bridge, crown, detailMaterials);
    return;
  }

  const parapet = new THREE.Shape();
  samples.forEach((z, index) => {
    if (index === 0) parapet.moveTo(z, crown(z));
    else parapet.lineTo(z, crown(z));
  });
  [...samples].reverse().forEach((z) => parapet.lineTo(z, crown(z) + 0.72));
  parapet.closePath();
  const coarseRails = [
    placeProfile(parapet, `${id}-rail-west`, 0.28, -width / 2 + 0.28, rail),
    placeProfile(parapet, `${id}-rail-east`, 0.28, width / 2, rail),
  ];
  return {
    object: bridgeGroup,
    center,
    coarse: coarseRails,
    build: addBridgeDetails.bind(null, bridgeGroup, bridge, crown),
  };
}

function pavingTexture() {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4;
      const seam = y === 0 || y === 16 || (x + (y < 16 ? 0 : 16)) % size === 0;
      const tone = seam ? 186 : 242 + (x * 7 + y * 13) % 11;
      pixels.set([tone, tone, tone, 255], index);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.38, 0.38);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createPalaceMuseumModel({ detail = 'full' } = {}) {
  const fullDetail = detail === 'full';
  const group = new THREE.Group();
  group.name = 'palace-museum-base';
  const { minX, maxX, minZ, maxZ } = layout.siteBounds;
  const forecourt = planRect(464, 1710, 732, 2055);
  const site = [
    { x: minX, z: shenwuNorthApron.maxZ },
    { x: shenwuNorthApron.minX, z: shenwuNorthApron.maxZ },
    { x: shenwuNorthApron.minX, z: minZ },
    { x: shenwuNorthApron.maxX, z: minZ },
    { x: shenwuNorthApron.maxX, z: shenwuNorthApron.maxZ },
    { x: maxX, z: shenwuNorthApron.maxZ },
    { x: maxX, z: forecourt.min.z },
    { x: forecourt.max.x, z: forecourt.min.z },
    { x: forecourt.max.x, z: maxZ },
    { x: forecourt.min.x, z: maxZ },
    { x: forecourt.min.x, z: forecourt.min.z },
    { x: minX, z: forecourt.min.z },
  ];
  const banks = [-1, 1].map((sign) =>
    layout.river.map(({ x, z }, index, line) => {
      const before = line[Math.max(0, index - 1)];
      const after = line[Math.min(index + 1, line.length - 1)];
      const dx = after.x - before.x;
      const dz = after.z - before.z;
      const mainCourt = x >= planPoint(406, 0).x && x <= planPoint(795, 0).x && z > 20;
      const width = mainCourt ? layout.riverWidth : 4.6;
      const shift = (sign * width) / (2 * Math.hypot(dx, dz));
      return { x: x - dz * shift, z: z + dx * shift };
    }),
  );
  const [north, south] = banks;
  const riverOutline = [...north, ...[...south].reverse()];
  const stone = new THREE.MeshStandardMaterial({ color: '#e0d8c3', roughness: 0.86 });
  const rail = new THREE.MeshStandardMaterial({ color: '#eae2d0', roughness: 0.9 });
  const bridgePaving = new THREE.MeshStandardMaterial({ color: '#d4cfc2', roughness: 0.94 });
  const bridgeJoint = new THREE.MeshStandardMaterial({ color: '#a8a79b', roughness: 1 });
  const baoheCarvedStone = new THREE.MeshStandardMaterial({ color: '#c2bfb0', roughness: 0.97 });
  const baoheReliefStone = baoheCarvedStone.clone();
  baoheReliefStone.vertexColors = true;
  const baoheTreadStone = new THREE.MeshStandardMaterial({ color: '#a7a69c', roughness: 0.98 });
  const edge = new THREE.MeshStandardMaterial({ color: '#766353', roughness: 0.93 });
  const tile = pavingTexture();
  const ground = new THREE.MeshStandardMaterial({ color: '#bdad90', map: tile, roughness: 1 });
  const courtStone = new THREE.MeshStandardMaterial({
    color: '#a49e93',
    map: tile,
    roughness: 1,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const qianqingCourtStone = courtStone.clone();
  qianqingCourtStone.color.set('#aaa79d');
  const axisStone = new THREE.MeshStandardMaterial({
    color: '#c4beb0',
    map: tile,
    roughness: 0.95,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const terracePaving = new THREE.MeshStandardMaterial({ color: '#b8b4a9', map: tile, roughness: 0.96 });
  const water = new THREE.MeshStandardMaterial({ color: '#4a8985', roughness: 0.39 });
  const fubiPool = planRect(...fubiPoolRect);
  const chengruiPool = planRect(...chengruiPoolRect);
  const yanxiPool = planRect(...yanxiPoolRect);
  const ciningPool = ciningGardenPlan.pond;

  solid(group, 'palace-presentation-base', edge, site, -4.1, 2);
  solid(group, 'palace-ground', [ground, edge], site, -2.1, 2.1, [
    riverOutline,
    rectangle(fubiPool.min.x, fubiPool.max.x, fubiPool.min.z, fubiPool.max.z),
    rectangle(chengruiPool.min.x, chengruiPool.max.x, chengruiPool.min.z, chengruiPool.max.z),
    rectangle(yanxiPool.min.x, yanxiPool.max.x, yanxiPool.min.z, yanxiPool.max.z),
    rectangle(ciningPool.min.x, ciningPool.max.x, ciningPool.min.z, ciningPool.max.z),
  ]);
  surface(group, 'palace-river-water-surface', water, riverOutline, waterY);

  const bridgeCourt = planRect(425, 1454, 770, 1659);
  const courtLeft = bridgeCourt.min.x;
  const courtRight = bridgeCourt.max.x;
  const centerBank = (bank) =>
    sliceLine(
      bank.filter(({ x, z }) => x > planPoint(404, 0).x && x < planPoint(808, 0).x && z > 20),
      courtLeft,
      courtRight,
    );
  surface(
    group,
    'palace-jinshui-court-north',
    courtStone,
    [
      { x: courtLeft, z: bridgeCourt.min.z },
      { x: courtRight, z: bridgeCourt.min.z },
      ...centerBank(north).reverse(),
    ],
    0.022,
  );
  surface(
    group,
    'palace-jinshui-court-south',
    courtStone,
    [
      ...centerBank(south),
      { x: courtRight, z: bridgeCourt.max.z },
      { x: courtLeft, z: bridgeCourt.max.z },
    ],
    0.022,
  );
  const hallCourt = planRect(436, 863, 759, 1439);
  surface(
    group,
    'palace-taihe-court',
    courtStone,
    rectangle(hallCourt.min.x, hallCourt.max.x, hallCourt.min.z, hallCourt.max.z),
    0.022,
  );
  const centralBridge = layout.bridges[2];
  const halfAxis = centralBridge.width / 2 - 0.38;
  surface(group, 'palace-wumen-paving', courtStone, rectangle(-46, 46, bridgeCourt.max.z, planPoint(598, 1998).z), 0.032);
  surface(
    group,
    'palace-axis-north',
    axisStone,
    rectangle(
      -halfAxis,
      halfAxis,
      planPoint(598, 1280).z,
      centralBridge.center.z - centralBridge.depth / 2,
    ),
    0.036,
  );
  surface(
    group,
    'palace-axis-south',
    axisStone,
    rectangle(
      -halfAxis,
      halfAxis,
      centralBridge.center.z + centralBridge.depth / 2,
      planPoint(598, 1998).z,
    ),
    0.036,
  );
  const bridgeMaterials = { stone, rail, paving: bridgePaving, joint: bridgeJoint };
  const detailBridges = [];
  for (const bridge of [...layout.bridges, ...layout.wuyingBridges]) {
    const refine = addBridge(group, bridge, stone, rail, fullDetail ? bridgeMaterials : undefined);
    if (refine) detailBridges.push({ ...refine, build: refine.build.bind(null, bridgeMaterials) });
  }
  layout.sideCrossings.forEach(([px, py, width, depth, angle], index) => {
    addBridge(
      group,
      {
        id: `palace-side-crossing-${index + 1}`,
        center: planPoint(px, py),
        width,
        depth,
        angle,
        archSpan: 6,
        archRise: 1.9,
      },
      stone,
      rail,
    );
  });

  const { height, sideStairEdges, sideStairRun } = layout.terrace;
  const tierHeight = height / 3;
  const stairWidth = 5.8;
  const curbWidth = 0.32;
  const openingHalf = stairWidth / 2 + curbWidth;
  const terraceLevels = [0, 1, 2].map((tier) => {
    const points = terraceTierOutline(tier);
    const edgeZ = Math.max(...points.map(({ z }) => z));
    const northZ = Math.min(...points.map(({ z }) => z));
    const front = points.filter(({ z }) => Math.abs(z - edgeZ) < 0.001);
    return {
      tier: tier + 1,
      bottom: tier * tierHeight,
      top: (tier + 1) * tierHeight,
      edgeZ,
      northZ,
      frontLeft: Math.min(...front.map(({ x }) => x)),
      frontRight: Math.max(...front.map(({ x }) => x)),
      outline: points,
    };
  });
  const topOutline = terraceLevels.at(-1).outline;
  const stairs = new Map(
    sideStairEdges.map((index) => {
      const { x, z: startZ } = topOutline[index];
      const z = (startZ + topOutline[index + 1].z) / 2;
      addTerraceSideStair(
        group,
        {
          side: x > 0 ? 'east' : 'west',
          x,
          z,
          height,
          width: stairWidth,
          curbWidth,
          run: sideStairRun,
        },
        { paving: bridgePaving, stone: rail, joint: bridgeJoint },
      );
      return [index, z];
    }),
  );
  const balustrades = [];
  function addRailPost(x, z, y, width = 0.28) {
    balustrades.push([x, y + 0.58, z, width, 1.24, width, 0]);
  }
  function addRailSpan(a, b, y, northFront = false) {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const count = Math.ceil(length / 2.6);
    const angle = -Math.atan2(b.z - a.z, b.x - a.x);
    for (let n = 0; n < count; n++) {
      const x = THREE.MathUtils.lerp(a.x, b.x, (n + 0.5) / count);
      const z = THREE.MathUtils.lerp(a.z, b.z, (n + 0.5) / count);
      balustrades.push([x, y + 1.08, z, length / count, 0.16, 0.2, angle]);
      balustrades.push([x, y + 0.38, z, length / count, 0.13, 0.16, angle]);
      if (northFront) {
        balustrades.push([x, y + 0.22, z, length / count, 0.36, 0.15, angle]);
      }
      if (n > 0)
        addRailPost(
          THREE.MathUtils.lerp(a.x, b.x, n / count),
          THREE.MathUtils.lerp(a.z, b.z, n / count),
          y,
        );
    }
  }
  function addNorthRailSpan(a, b, top, edgeZ) {
    addRailSpan(a, b, top, true);
    const width = b.x - a.x;
    const x = (a.x + b.x) / 2;
    balustrades.push([x, top - 0.22, edgeZ, width, 0.19, 0.22, 0]);
    balustrades.push([x, top - 0.48, edgeZ, width, 0.085, 0.13, 0]);
    balustrades.push([x, top - tierHeight + 0.28, edgeZ, width, 0.17, 0.17, 0]);
  }
  for (const { tier, bottom, top, edgeZ, northZ, outline: points } of terraceLevels) {
    solid(group, `palace-terrace-tier-${tier}`, [terracePaving, stone], points, bottom, tierHeight);
    const railInset = 0.24;
    // Both edges meet at the same inset point on this rectilinear outline.
    const railPoints = points.map((point, index) => {
      const before = points.at(index - 1);
      const after = points[(index + 1) % points.length];
      return {
        x: point.x + railInset * (Math.sign(point.z - before.z) + Math.sign(after.z - point.z)),
        z: point.z - railInset * (Math.sign(point.x - before.x) + Math.sign(after.x - point.x)),
      };
    });
    railPoints.forEach((a, index) => {
      const next = (index + 1) % points.length;
      const b = railPoints[next];
      addRailPost(a.x, a.z, top, 0.36);
      if (points[index].z === edgeZ && points[next].z === edgeZ) return;
      if (points[index].z === northZ && points[next].z === northZ) {
        const [left, right] = a.x < b.x ? [a, b] : [b, a];
        let start = left;
        for (const [min, max] of baoheNorthRailOpenings) {
          const before = { x: min, z: left.z };
          const after = { x: max, z: left.z };
          addNorthRailSpan(start, before, top, northZ);
          addRailPost(before.x, before.z, top);
          addRailPost(after.x, after.z, top);
          start = after;
        }
        addNorthRailSpan(start, right, top, northZ);
        return;
      }
      if (!stairs.has(index)) return addRailSpan(a, b, top);
      const z = stairs.get(index);
      const direction = Math.sign(b.z - a.z);
      const start = { x: a.x, z: z - openingHalf * direction };
      const end = { x: b.x, z: z + openingHalf * direction };
      addRailSpan(a, start, top);
      addRailSpan(end, b, top);
      addRailPost(start.x, start.z, top);
      addRailPost(end.x, end.z, top);
    });
  }
  const terraceRail = new THREE.InstancedMesh(new THREE.BoxGeometry(), rail, balustrades.length);
  terraceRail.name = 'palace-three-terraces-balustrades';
  terraceRail.castShadow = terraceRail.receiveShadow = true;
  const transform = new THREE.Object3D();
  balustrades.forEach(([x, y, z, w, h, d, angle], index) => {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.y = angle;
    transform.updateMatrix();
    terraceRail.setMatrixAt(index, transform.matrix);
  });
  group.add(terraceRail);
  addTaiheHallTerraceDetails(group, terraceLevels, {
    stone,
    rail,
    paving: bridgePaving,
    relief: bridgeJoint,
  });
  const {
    foot: baoheStairFoot,
    addRelief: addBaoheRelief,
    group: baoheStairs,
  } = addBaoheNorthTerrace(
    group,
    terraceLevels.at(-1).northZ,
    height,
    {
      'inner-steps': baoheTreadStone,
      'outer-steps': stone,
      'step-noses': baoheCarvedStone,
      sculpture: baoheCarvedStone,
      'sculpture-support': stone,
      relief: baoheReliefStone,
      joints: bridgeJoint,
      rails: rail,
    },
    { deferRelief: !fullDetail },
  );
  surface(
    group,
    'palace-baohe-north-axis',
    axisStone,
    rectangle(-1.55, 1.55, hallCourt.min.z, baoheStairFoot),
    0.036,
  );
  const gate = majorBuildings.find(({ id }) => id === 'qianqing-gate');
  const palace = majorBuildings.find(({ id }) => id === 'qianqing-palace');
  const palaceCourt = planRect(511, 666, 680, 826);
  const rearJoin = palace.center.z + qianqingPalaceTerraceBack(palace);
  const jiaotai = majorBuildings.find(({ id }) => id === 'jiaotai-hall');
  const kunning = majorBuildings.find(({ id }) => id === 'kunning-palace');
  const rearOutline = jiaotaiCourtOutline(palace, rearJoin);
  const disposeKunningCourt = addKunningCourt(group, kunning, rearOutline, {
    treads: baoheTreadStone,
    'relief-stone': baoheCarvedStone,
  });
  const northCourt = planRect(514, 443, 681, 469);
  surface(
    group,
    'palace-kunning-north-paving',
    qianqingCourtStone,
    rectangle(northCourt.min.x, northCourt.max.x, northCourt.min.z, northCourt.max.z),
    kunningNorthCourtFloor,
  );
  const disposeJiaotaiCourt = addJiaotaiCourtDetails(
    group,
    rearOutline,
    innerPalaceTerraceHeight,
    jiaotai.center.z,
  );
  const lowerCourt = planRect(515, 525, 681, 616);
  surface(
    group,
    'palace-jiaotai-side-court-paving',
    qianqingCourtStone,
    rectangle(lowerCourt.min.x, lowerCourt.max.x, lowerCourt.min.z, lowerCourt.max.z),
    0.035,
  );
  solid(
    group,
    'palace-inner-shared-terrace',
    baoheTreadStone,
    rearOutline,
    0,
    innerPalaceTerraceHeight,
  );
  surface(
    group,
    'palace-inner-shared-court-paving',
    qianqingCourtStone,
    rearOutline,
    innerPalaceTerraceHeight + 0.032,
  );
  const kunningAxisStone = qianqingCourtStone.clone();
  kunningAxisStone.color.set('#c9c2b4');
  const kunningSteps = kunning.center.z + kunningSouthStepFoot(kunning.depth);
  const jiaotaiRearSteps = jiaotai.center.z - jiaotai.depth * 0.39 - 1.9;
  surface(
    group,
    'palace-kunning-south-axis',
    kunningAxisStone,
    [
      { x: kunning.center.x - 1.05, z: kunningSteps },
      { x: kunning.center.x + 1.05, z: kunningSteps },
      { x: jiaotai.center.x + 1.05, z: jiaotaiRearSteps },
      { x: jiaotai.center.x - 1.05, z: jiaotaiRearSteps },
    ],
    innerPalaceTerraceHeight + 0.037,
  );
  surface(
    group,
    'palace-qianqing-rear-apron-paving',
    qianqingCourtStone,
    rectangle(
      palace.center.x - palace.width * 0.505,
      palace.center.x + palace.width * 0.505,
      rearJoin + 0.16,
      palace.center.z - palace.depth * 0.23,
    ),
    innerPalaceTerraceHeight + 0.032,
  );
  surface(
    group,
    'palace-qianqing-court-paving',
    qianqingCourtStone,
    rectangle(palaceCourt.min.x, palaceCourt.max.x, palaceCourt.min.z, palaceCourt.max.z),
    0.034,
  );
  const terraceFront = palace.center.z + qianqingPalaceTerraceFront(palace);
  const terraceBack = palace.center.z + palace.depth * 0.31;
  const terraceHalf = palace.width * 0.49;
  surface(
    group,
    'palace-qianqing-terrace-paving',
    qianqingCourtStone,
    rectangle(
      palace.center.x - terraceHalf,
      palace.center.x + terraceHalf,
      terraceBack,
      terraceFront - 0.07,
    ),
    palace.baseHeight + 0.038,
  );
  surface(
    group,
    'palace-qianqing-terrace-axis',
    courtStone,
    rectangle(palace.center.x - 1.48, palace.center.x + 1.48, terraceBack, terraceFront - 0.07),
    palace.baseHeight + 0.049,
  );
  for (const side of [-1, 1]) {
    const inner = side * palace.width * 0.42;
    const outer = side * terraceHalf;
    surface(
      group,
      `palace-qianqing-side-paving-${side < 0 ? 'west' : 'east'}`,
      qianqingCourtStone,
      rectangle(
        Math.min(inner, outer),
        Math.max(inner, outer),
        palace.center.z - palace.depth * 0.47,
        terraceBack,
      ),
      palace.baseHeight + 0.038,
    );
  }
  const gateStairFoot =
    gate.center.z + gate.depth * qianqingGatePlatform.front + qianqingGatePlatform.stairRun;
  surface(
    group,
    'palace-qianqing-gate-south-axis',
    axisStone,
    rectangle(gate.center.x - 1.55, gate.center.x + 1.55, gateStairFoot, hallCourt.min.z),
    0.036,
  );
  const gateRear = gate.center.z + gate.depth * qianqingGatePlatform.back;
  const palaceLanding = palace.center.z + qianqingPalaceApproach(palace);
  const pathHalf = qianqingGatePlatform.innerPathWidth / 2;
  const path = [
    { x: palace.center.x - pathHalf, z: palaceLanding },
    { x: palace.center.x + pathHalf, z: palaceLanding },
    { x: gate.center.x + pathHalf, z: gateRear },
    { x: gate.center.x - pathHalf, z: gateRear },
  ];
  solid(group, 'palace-qianqing-inner-raised-path', stone, path, 0, gate.baseHeight - 0.04);
  solid(
    group,
    'palace-qianqing-inner-path-paving',
    bridgeJoint,
    path,
    gate.baseHeight - 0.04,
    0.04,
  );

  const routeLength = Math.hypot(palace.center.x - gate.center.x, palaceLanding - gateRear);
  const routeAngle = Math.atan2(palace.center.x - gate.center.x, palaceLanding - gateRear);
  const routeDetails = new THREE.Group();
  routeDetails.name = 'palace-qianqing-rear-path-details';
  group.add(routeDetails);
  const routePoint = (t, y, offset = 0) => [
    THREE.MathUtils.lerp(gate.center.x, palace.center.x, t) + offset,
    gate.baseHeight + y,
    THREE.MathUtils.lerp(gateRear, palaceLanding, t),
  ];
  const batches = new THREE.Matrix4();
  function routeBatch(name, width, height, depth, material, positions) {
    const mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(width, height, depth),
      material,
      positions.length,
    );
    mesh.name = `palace-qianqing-inner-${name}`;
    mesh.castShadow = name.startsWith('rail');
    mesh.receiveShadow = true;
    positions.forEach(([x, y, z], index) => {
      batches.makeRotationY(routeAngle).setPosition(x, y, z);
      mesh.setMatrixAt(index, batches);
    });
    routeDetails.add(mesh);
  }
  const slabCount = Math.ceil(routeLength / 2.7);
  const stripWidth = pathHalf * 0.67;
  routeBatch(
    'path-center',
    stripWidth - 0.045,
    0.024,
    routeLength / slabCount - 0.055,
    stone,
    Array.from({ length: slabCount }, (_, i) => routePoint((i + 0.5) / slabCount, 0.012)),
  );
  const paverCount = Math.ceil(routeLength / 1.15);
  const paverWidth = (pathHalf - stripWidth / 2) / 2;
  const paverOffsets = [-1, 1].flatMap((side) =>
    [0.5, 1.5].map((row) => side * (stripWidth / 2 + row * paverWidth)),
  );
  routeBatch(
    'path-paving',
    paverWidth - 0.04,
    0.024,
    routeLength / paverCount - 0.04,
    bridgePaving,
    paverOffsets.flatMap((offset) =>
      Array.from({ length: paverCount }, (_, i) =>
        routePoint((i + 0.5) / paverCount, 0.012, offset),
      ),
    ),
  );

  const bayCount = Math.ceil(routeLength / 2.55);
  const railEdges = [0.23 - pathHalf, pathHalf - 0.23];
  const atBothEdges = (count, phase, y) =>
    railEdges.flatMap((offset) =>
      Array.from({ length: count }, (_, i) => routePoint((i + phase) / bayCount, y, offset)),
    );
  const midway = (y) => railEdges.map((offset) => routePoint(0.5, y, offset));
  routeBatch('rail-curb', 0.37, 0.19, routeLength, rail, midway(0.095));
  routeBatch('rail-post', 0.28, 1.1, 0.29, rail, atBothEdges(bayCount + 1, 0, 0.55));
  routeBatch('rail-cap', 0.37, 0.14, 0.36, rail, atBothEdges(bayCount + 1, 0, 1.12));
  routeBatch(
    'rail-lower-panel',
    0.19,
    0.38,
    routeLength / bayCount - 0.23,
    rail,
    atBothEdges(bayCount, 0.5, 0.37),
  );
  routeBatch('rail-handrail', 0.22, 0.13, routeLength, rail, midway(0.96));
  routeBatch(
    'rail-spindles',
    0.13,
    0.34,
    0.17,
    rail,
    [0.27, 0.5, 0.73].flatMap((phase) => atBothEdges(bayCount, phase, 0.73)),
  );
  const disposePrecincts = addPalacePrecincts(group);
  const disposeNorthwestCornerMoat = addNorthwestCornerMoat(group, { surface, solid });
  const disposeNortheastCornerMoat = addNortheastCornerMoat(group, { surface, solid });
  const southwestMoat = addSouthwestCornerMoat(group, { surface, solid });
  addMoatReaches(group, { surface, solid, rectangle }, forecourt, southwestMoat);
  const disposeCiningGardenGrounds = addCiningGardenGrounds(group, { surface, solid });
  const kunningGate = majorBuildings.find(({ id }) => id === 'kunning-gate');
  const disposeGardenSouth = addImperialGardenSouth(group, imperialGardenSouthLayout(kunningGate));
  const disposeLandmarks = addPalaceLandmarks(group, { detail });
  const disposeForecourt = addPalaceForecourt(group, { detail });
  const detailJobs = new Map();
  if (!fullDetail) {
    for (const job of detailBridges) detailJobs.set(job.object.name, job);
    detailJobs.set(baoheStairs.name, {
      object: baoheStairs,
      center: { x: 0, z: (baoheStairFoot + terraceLevels.at(-1).northZ) / 2 },
      build: addBaoheRelief,
    });
    group.traverse((object) => {
      if (object.userData.loadDetails)
        detailJobs.set(object.name, {
          object,
          center: object.position,
          build: object.userData.loadDetails,
        });
    });
  }
  let detailsLoaded = fullDetail;
  const loadDetails = () => {
    if (detailsLoaded) return false;
    detailsLoaded = true;
    for (const { build, coarse } of detailJobs.values()) {
      build();
      coarse?.forEach((item) => {
        item.removeFromParent();
        item.geometry.dispose();
      });
    }
    return true;
  };

  let disposed = false;
  return {
    group,
    detailJobs,
    loadDetails,
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeForecourt();
      disposeJiaotaiCourt();
      disposeKunningCourt();
      disposeGardenSouth();
      disposeLandmarks();
      disposePrecincts();
      disposeNorthwestCornerMoat();
      disposeNortheastCornerMoat();
      southwestMoat.dispose();
      disposeCiningGardenGrounds();
      terraceRail.dispose();
      routeDetails.children.forEach((mesh) => mesh.dispose());
      group.traverse((object) => object.geometry?.dispose());
      [
        stone,
        rail,
        bridgePaving,
        bridgeJoint,
        baoheCarvedStone,
        baoheReliefStone,
        baoheTreadStone,
        edge,
        ground,
        courtStone,
        terracePaving,
        qianqingCourtStone,
        kunningAxisStone,
        axisStone,
        water,
      ].forEach((material) => material.dispose());
      tile.dispose();
      group.clear();
    },
  };
}
