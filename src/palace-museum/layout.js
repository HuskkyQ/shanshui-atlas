// All plan data uses the user-supplied visitor illustration at 1192 × 2048.
// Calibrate the two axes independently to the museum's 753 × 961 m enclosure.
// Positive X is east, negative Z is north, and Z=0 is Taihe Gate.
const metresPerPixelX = 753 / (1160 - 34);
const metresPerPixelZ = 961 / (1709 - 190);
// The visitor illustration compresses the projecting Wumen wings. The supplied
// south-court photos refine their end; the adjoining low galleries share it.
export const wumenWingSouth = 1768;
export const planPoint = (x, y) => ({
  x: (x - 598) * metresPerPixelX,
  z: (y - 1455) * metresPerPixelZ,
});
export const planRect = (left, top, right, bottom) => ({
  min: planPoint(left, top),
  max: planPoint(right, bottom),
});
export const taiheSideGatePlans = [
  { id: 'zhendu-gate', name: '贞度门', rect: [476, 1433, 515, 1453] },
  { id: 'zhaode-gate', name: '昭德门', rect: [674, 1433, 713, 1453] },
];
// 太和殿两侧的中右门、中左门，沿用最初导览图中的屋面范围。
export const taiheHallSideGatePlans = [
  { id: 'zhongyou-gate', name: '中右门', rect: [438, 1157, 483, 1181] },
  { id: 'zhongzuo-gate', name: '中左门', rect: [710, 1157, 756, 1181] },
];
// Keep the visitor-plan wall axes. Ends extend beneath the adjoining roofs to
// meet their column lines, rather than leaving gaps between the eave outlines.
export const taiheGalleryPlans = [
  { id: 'taihe-west-outer-gallery', rect: [422, 1438, 482, 1453] },
  { id: 'taihe-west-inner-gallery', rect: [509, 1438, 557, 1453] },
  { id: 'taihe-east-inner-gallery', rect: [639, 1438, 680, 1453] },
  { id: 'taihe-east-outer-gallery', rect: [707, 1438, 769, 1453] },
];
const points = (coordinates) => coordinates.map(([x, y]) => planPoint(x, y));
const [southwest, northeast] = [planPoint(22, 2055), planPoint(1172, 177)];
export const donghuaGateCenter = planPoint(1152.5, 1526);
export const donghuaApproachOuter = donghuaGateCenter.x + 35;
const northwestRampart = planPoint(41.5, 200.5);
export const northwestRampartCorner = { x: northwestRampart.x - 4.31, z: northwestRampart.z - 4.31 };
export const northwestMoatPlan = {
  innerX: northwestRampartCorner.x - 20,
  innerZ: northwestRampartCorner.z - 20,
  outerX: northwestRampartCorner.x - 20 - 52,
  outerZ: northwestRampartCorner.z - 20 - 52,
  bankWidth: 12,
};
const northeastRampart = planPoint(1152.5, 200.5);
export const northeastRampartCorner = { x: northeastRampart.x + 4.31, z: northeastRampart.z - 4.31 };
export const northeastMoatPlan = {
  innerX: northeastRampartCorner.x + 20,
  innerZ: northeastRampartCorner.z - 20,
  outerX: northeastRampartCorner.x + 20 + 52,
  outerZ: northeastRampartCorner.z - 20 - 52,
  bankWidth: 12,
};
const southwestRampart = planPoint(41.5, 1685);
export const southwestRampartCorner = { x: southwestRampart.x - 4.31, z: southwestRampart.z + 4.31 };
const southwestMoatInnerX = southwestRampartCorner.x - 20;
const southwestMoatInnerZ = southwestRampartCorner.z + 20;
export const southwestMoatPlan = {
  innerX: southwestMoatInnerX,
  innerZ: southwestMoatInnerZ,
  outerX: southwestMoatInnerX - 52,
  outerZ: southwestMoatInnerZ + 52,
  bankWidth: 12,
};
const shenwuAxis = planPoint(597.5, 201).x;
// 馆方北面照片所示的门前铺地，接到导览图底座北缘。
export const shenwuNorthApron = {
  minX: shenwuAxis - 52.5,
  maxX: shenwuAxis + 52.5,
  minZ: northeastMoatPlan.outerZ,
  maxZ: northeast.z,
};
const bridge = (id, x, width, depth, archRise) => ({
  id: `jinshui-bridge-${id}`,
  center: planPoint(x, 1578),
  width,
  depth,
  archSpan: 9,
  archRise,
});
const building = (id, left, top, right, bottom, y = 0) => {
  const { min, max } = planRect(left, top, right, bottom);
  return {
    id,
    center: { ...planPoint((left + right) / 2, (top + bottom) / 2), y },
    wallFootprint: { width: max.x - min.x, depth: max.z - min.z },
  };
};
const terraceHeight = 8.13;
export const zhongheHallRect = [566, 1059, 630, 1090];
const sideStairEdges = [5, 11];
const terraceOutline = points([
  [518, 1281],
  [678, 1281],
  [678, 1243],
  [701, 1243],
  [701, 1102],
  [656, 1102],
  [656, 1062],
  [701, 1062],
  [701, 946],
  [491, 946],
  [491, 1062],
  [540, 1062],
  [540, 1102],
  [491, 1102],
  [491, 1243],
  [518, 1243],
]);

export function terraceTierOutline(tier) {
  const inset = 1 - tier * 0.04;
  const centerZ = planPoint(598, 1114).z;
  const ring = terraceOutline.map(({ x, z }) => ({
    x: x * inset,
    z: centerZ + (z - centerZ) * inset,
  }));
  // The satellite plan resolves the waist ledges separately from the larger court wings.
  // Keep both stair mouths on one east–west axis as the recesses widen on higher tiers.
  for (const edge of sideStairEdges) {
    const a = terraceOutline[edge];
    const b = terraceOutline[edge + 1];
    const middle = (a.z + b.z) / 2;
    const half = Math.abs(a.z - b.z) / 2 + tier * 8.2;
    const x = a.x - Math.sign(a.x) * tier * 7.5;
    for (const [inner, outer] of [
      [edge, edge - 1],
      [edge + 1, edge + 2],
    ]) {
      const z = middle + Math.sign(terraceOutline[inner].z - middle) * half;
      ring[inner] = { x, z };
      ring[outer].z = z;
    }
  }
  return ring;
}

const siteBounds = {
  minX: southwest.x,
  maxX: northeast.x,
  minZ: shenwuNorthApron.minZ,
  maxZ: southwest.z,
};

export default {
  siteBounds,
  bounds: {
    ...siteBounds,
    minX: Math.min(
      northwestMoatPlan.outerX - northwestMoatPlan.bankWidth,
      southwestMoatPlan.outerX - southwestMoatPlan.bankWidth,
    ),
    minZ: Math.min(
      northwestMoatPlan.outerZ - northwestMoatPlan.bankWidth,
      northeastMoatPlan.outerZ - northeastMoatPlan.bankWidth,
    ),
    maxX: northeastMoatPlan.outerX + northeastMoatPlan.bankWidth,
  },
  enclosure: planRect(34, 190, 1160, 1709),
  buildings: [
    building('wumen', 509, 1653, 687, 1687),
    building('taihe-gate', 546, 1434, 650, 1475),
    building('taihe-hall', 530, 1148, 666, 1193, terraceHeight),
    building('zhonghe-hall', ...zhongheHallRect, terraceHeight),
    building('baohe-hall', 550, 970, 646, 1005, terraceHeight),
  ],
  // Inner Golden Water River runs from the northwest arm to the southeast wall.
  // The central crossing is aligned with the five bridge footprints in the illustration.
  river: points([
    [144, 232],
    [139, 251],
    [138, 267],
    [124, 277],
    [96, 284],
    [86, 302],
    [86, 1080],
    [88, 1146],
    [99, 1172],
    [114, 1186],
    [124, 1244],
    [127, 1316],
    [146, 1367],
    [154, 1428],
    [169, 1475],
    [197, 1508],
    [239, 1528],
    [273, 1530],
    [303, 1521],
    [329, 1506],
    [339, 1471],
    [349, 1459],
    [385, 1457],
    [398, 1465],
    [399, 1498],
    [406, 1508],
    [427, 1514],
    [452, 1521],
    [475, 1537],
    [496, 1558],
    [521, 1571],
    [545, 1578],
    [654, 1578],
    [677, 1571],
    [704, 1557],
    [721, 1537],
    [744, 1521],
    [770, 1513],
    [795, 1510],
    [811, 1500],
    [819, 1477],
    [819, 1437],
    [828, 1417],
    [851, 1407],
    [892, 1405],
    [923, 1398],
    [950, 1379],
    [976, 1371],
    [995, 1376],
    [1009, 1394],
    [1026, 1402],
    [1063, 1402],
    [1081, 1394],
    [1102, 1364],
    [1123, 1356],
    [1120, 1384],
    [1108, 1416],
    [1102, 1459],
    [1088, 1491],
    [1071, 1519],
    [1068, 1547],
    [1081, 1573],
    [1080, 1587],
    [1055, 1602],
    [1039, 1615],
    [1042, 1633],
    [1032, 1658],
  ]),
  riverWidth: 8.2,
  bridges: [
    bridge('west-2', 598 - 50, 7, 17, 2.7),
    bridge('west-1', 598 - 25, 7, 17, 2.7),
    bridge('central', 598, 10, 19, 3),
    bridge('east-1', 598 + 25, 7, 17, 2.7),
    bridge('east-2', 598 + 50, 7, 17, 2.7),
  ],
  wuyingBridges: [
    {
      id: 'wuying-bridge-west',
      center: planPoint(250, 1529),
      width: 4.4,
      depth: 11.7,
      archSpan: 5.6,
      archRise: 1.85,
    },
    {
      id: 'wuying-bridge-central',
      center: planPoint(262, 1530),
      width: 5.3,
      depth: 12.4,
      archSpan: 5.6,
      archRise: 1.94,
    },
    {
      id: 'wuying-bridge-east',
      center: planPoint(274, 1529),
      width: 4.4,
      depth: 11.7,
      archSpan: 5.6,
      archRise: 1.85,
    },
  ],
  // Additional crossings shown in white on the visitor map.
  sideCrossings: [
    [86, 672, 6, 13, Math.PI / 2],
    [101, 1174, 5, 12, -Math.PI / 4],
    [145, 1364, 6, 13, Math.PI / 2],
    [373, 1457, 6, 13, 0],
    [795, 1510, 6, 13, 0],
    [1038, 1402, 6, 13, 0],
    [1071, 1519, 6, 13, Math.PI / 2],
  ],
  terrace: {
    height: terraceHeight,
    sideStairEdges,
    sideStairRun: 27.6,
    outline: terraceOutline,
  },
};
