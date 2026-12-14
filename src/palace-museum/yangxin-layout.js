import { planPoint, planRect } from './layout.js';

const courtyardFloor = 0.055;
// Gate positions follow the visitor plan; the Zunyi opening uses the published survey.
const gates = {
  zunyi: {
    ...planPoint(478, 771),
    rect: [476, 766.1, 480, 775.9],
    width: 6.25, depth: 2.3, opening: 2.97, openingHeight: 3.37,
    roofRise: 0.94, floor: courtyardFloor, yaw: Math.PI / 2, inscription: '遵義門',
  },
  yangxin: {
    ...planPoint(424, 762),
    rect: [417.55, 759.9, 430.45, 764.1],
    width: 8.6, depth: 2.65, opening: 3.25, openingHeight: 3.28,
    roofRise: 1.13, floor: courtyardFloor + 0.14, yaw: 0, inscription: '養心門',
  },
};

const screen = (rect, height, yaw) => ({
  ...planPoint((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2),
  ...planRect(...rect),
  height,
  yaw,
});
const screens = {
  zunyi: screen([452.1, 767.2, 453.9, 774.8], 2.8, Math.PI / 2),
  south: screen([417.5, 786, 430.5, 787.9], 2.95, Math.PI),
  north: { ...screen([420.1, 751.2, 427.9, 752.7], 3.52, 0), opening: 2.08 },
};

const walls = [
  [361, 724, 364, 793], [476.6, 723, 479.5, 766.1], [476.6, 775.9, 479.5, 793],
  [363, 791.2, 478.6, 794.3],
  [363, 760.7, 401.5, 763.3], [405.3, 760.7, 417.55, 763.3],
  [430.45, 760.7, 442.7, 763.3], [446.5, 760.7, 478, 763.3],
].map((rect) => planRect(...rect));

const wings = [
  [364, 763.3, 396, 768.4], [364, 768.4, 369.5, 785], [364, 785, 401, 791],
  [446.5, 763.3, 471, 768.2], [473.5, 776, 478.3, 785.3], [450, 785.3, 478.3, 791],
  [373, 727, 384, 754], [455, 727, 466, 754],
].map((rect) => planRect(...rect));

const gateCollision = ({ x, z, width, depth, opening, yaw }) => {
  const half = opening / 2 - 0.17;
  return [-1, 1].map((side) => {
    const a = side < 0 ? -width / 2 : half;
    const b = side < 0 ? -half : width / 2;
    return yaw
      ? { min: { x: x - depth / 2, z: z - b }, max: { x: x + depth / 2, z: z - a } }
      : { min: { x: x + a, z: z - depth / 2 }, max: { x: x + b, z: z + depth / 2 } };
  });
};
const lions = [planPoint(415.8, 772), planPoint(432.2, 772)];
const lionBases = lions.map(({ x, z }) => ({
  min: { x: x - 0.79, z: z - 0.9 }, max: { x: x + 0.79, z: z + 0.9 },
}));
const trees = [planPoint(408, 786), planPoint(441, 785)];
const treeBases = trees.map(({ x, z }) => ({
  min: { x: x - 0.36, z: z - 0.36 }, max: { x: x + 0.36, z: z + 0.36 },
}));
const walkPath = [
  [488, 771], [474, 771], [459, 771], [459, 778.4], [424, 778.4],
  [424, 762], [424, 755.5], [430.3, 755.5], [430.3, 747.5], [424, 739.3],
].map(([x, z]) => planPoint(x, z));
const walkable = [
  [476, 764.5, 490, 783], [363, 761.5, 478, 791.8], [361.5, 735, 478, 763.8],
].map((rect) => planRect(...rect));
const threshold = {
  min: { x: gates.yangxin.x - 1.62, z: gates.yangxin.z - 1.32 },
  max: { x: gates.yangxin.x + 1.62, z: gates.yangxin.z + 1.32 },
  y: gates.yangxin.floor,
};
const { x: screenX, z: screenZ, opening: screenOpening, min: screenMin, max: screenMax } = screens.north;
const screenPassage = {
  min: { x: screenX - screenOpening / 2, z: screenZ - 0.76 },
  max: { x: screenX + screenOpening / 2, z: screenZ + 0.76 },
  y: courtyardFloor + 0.09,
};

export const yangxinApproachLayout = {
  floor: courtyardFloor,
  gates,
  screens,
  walls,
  wings,
  paving: [planRect(361.5, 732.5, 478, 792), planRect(478, 764.5, 490, 783)],
  lions,
  trees,
  threshold,
  screenPassage,
  walkPath,
  walkable,
  blockers: [
    ...walls, ...wings, screens.south, screens.zunyi, ...lionBases, ...treeBases,
    {
      min: { x: screenMin.x - 0.20, z: screenMin.z - 0.16 },
      max: { x: screenPassage.min.x, z: screenMax.z + 0.16 },
    },
    {
      min: { x: screenPassage.max.x, z: screenMin.z - 0.16 },
      max: { x: screenMax.x + 0.20, z: screenMax.z + 0.16 },
    },
    ...Object.values(gates).flatMap(gateCollision),
  ],
  spawn: { ...walkPath[0], y: courtyardFloor, yaw: Math.PI / 2, roadId: 'zunyi-lane' },
};

export const yangxinGateBuildings = [
  ['zunyi', 'zunyimen', '遵义门', '养心殿区的东侧入口。由红墙中的琉璃门洞进入狭长的值房院。'],
  ['yangxin', 'yangxinmen', '养心门', '正殿前的琉璃门，门上悬蓝底金字匾，门内设木照壁。'],
].map(([id, viewId, name, description]) => {
  const gate = gates[id];
  return {
    id: `${id}-gate`, viewId, name, description,
    rect: gate.rect, roofWidth: gate.width, roofDepth: gate.depth,
    baseHeight: gate.floor, wallHeight: gate.openingHeight + 0.55, roofRise: gate.roofRise,
    yaw: gate.yaw, inscription: gate.inscription,
    variant: 'yangxin-gate', yangxinGate: gate,
  };
});
