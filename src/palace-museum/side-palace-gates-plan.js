import { planPoint } from './layout.js';
import { eastSixPlans } from './east-six-plan.js';
import { westSixGates } from './west-six-plan.js';
import { zhaigongGate } from './zhaigong-layout.js';
import { jixiangGate } from './yangxin-support-layout.js';

// Coordinates are aligned to the visitor map and checked against the compound plans.
export const sidePalaceGates = [
  {
    id: 'cining-gate',
    viewId: 'ciningmen',
    name: '慈宁门',
    inscription: '慈寧門',
    rect: [207, 909, 269, 930],
    roofWidth: 41.45,
    roofDepth: 13.4,
    wallHeight: 5.35,
    roofRise: 3.6,
    roofType: 'gableHip',
    bays: 5,
    depthBays: 3,
    baseHeight: 1.56,
    camera: [3.0, 4.7, 28],
    cameraTargetY: 4.35,
    gate: { type: 'ceremonial', open: true, studs: 9, causeway: 30.55, screenZ: 7.0 },
    description:
      '慈宁宫正门为五间殿宇式歇山门。南阶有御路石和一对鎏金瑞兽，两侧是琉璃影壁，门内甬道通慈宁宫月台。',
  },
  {
    id: 'shoukang-gate',
    viewId: 'shoukangmen',
    name: '寿康门',
    inscription: '壽康門',
    rect: [125.5, 850.5, 140.5, 859.5],
    roofWidth: 8.4,
    roofDepth: 4.1,
    wallHeight: 3.91,
    roofRise: 1.42,
    roofType: 'gableHip',
    bays: 1,
    depthBays: 1,
    baseHeight: 0.18,
    opening: 3.31,
    camera: [0.64, 2.5, 12.7],
    cameraTargetY: 2.4,
    gate: {
      type: 'glazed',
      open: false,
      studs: 9,
      medallions: true,
      treads: 0.6,
      shortScreens: true,
      plaque: 'vertical',
    },
    description: '寿康宫院落南端的琉璃门。朱漆门扇、黄绿琉璃边框与两侧短影壁面向门前小广场。',
  },
  {
    id: 'yikun-gate',
    viewId: 'yikunmen',
    name: '翊坤门',
    rect: [437, 574, 454, 583],
    roofWidth: 8.65,
    roofDepth: 4.0,
    wallHeight: 3.95,
    roofRise: 1.38,
    roofType: 'gableHip',
    bays: 1,
    depthBays: 1,
    baseHeight: 0.22,
    opening: 3.3,
    camera: [1.25, 3.15, 11.1],
    cameraTargetY: 2.45,
    gate: { type: 'glazed', open: true, studs: 9, medallions: false, treads: 0.74 },
    description: '翊坤宫院落南端的琉璃门。进门后沿院落往北，依次经过翊坤宫和体和殿，通往储秀宫。',
  },
  {
    id: 'tihe-hall',
    viewId: 'tihedian',
    name: '体和殿',
    inscription: '體和殿',
    rect: [427.5, 494, 465.5, 510],
    roofWidth: 25.1,
    roofDepth: 10.1,
    wallHeight: 3.76,
    roofRise: 2.84,
    roofType: 'gable',
    bays: 5,
    depthBays: 2,
    baseHeight: 0.54,
    camera: [1.75, 4.25, 16.8],
    cameraTargetY: 2.65,
    gate: { type: 'through-hall', open: true },
    description:
      '原为翊坤宫后殿，晚清改为五间硬山穿堂殿。原储秀门拆除后，现由体和殿一带连通储秀宫。',
  },
  {
    id: 'tiyuan-hall',
    viewId: 'tiyuandian',
    name: '体元殿',
    inscription: '體元殿',
    rect: [328, 573, 385, 587],
    roofWidth: 27.3,
    roofDepth: 11,
    wallHeight: 3.8,
    roofRise: 2.83,
    roofType: 'gable',
    bays: 5,
    depthBays: 2,
    baseHeight: 0.57,
    camera: [-3.8, 4.35, -19.8],
    cameraTargetY: 2.45,
    gate: { type: 'through-hall', open: true, stage: true },
    description: '原长春门拆除后，太极殿与长春宫由体元殿穿堂相接。北向三间抱厦兼作长春宫戏台。',
  },
  {
    id: 'yanxi-gate',
    viewId: 'yanximen',
    name: '延禧门',
    rect: [825, 671, 838, 680],
    roofWidth: 8.15,
    roofDepth: 3.92,
    wallHeight: 3.86,
    roofRise: 1.33,
    roofType: 'gableHip',
    bays: 1,
    depthBays: 1,
    baseHeight: 0.31,
    opening: 3.42,
    camera: [0.58, 2.74, 7.5],
    cameraTargetY: 2.3,
    gate: { type: 'glazed', open: true, studs: 9, medallions: false, treads: 0.83, lanterns: true },
    description:
      '沿东二长街进入延禧宫的琉璃门。单间歇山顶下为开启的朱漆双扇门，透过门洞可望见灵沼轩遗构。',
  },
  ...eastSixPlans.map(({ gate }) => gate),
  ...westSixGates,
  zhaigongGate,
  jixiangGate,
].map((data) => ({ ...data, variant: 'side-palace-gate', roofColor: '#bd8d42', eaves: 1 }));

export const sidePalaceGateViews = new Map(sidePalaceGates.map((gate) => [gate.viewId, gate]));

// The existing walls span the entire precinct, including openings drawn on the source map.
export function splitSidePalaceGateWall([left, top, right, bottom], gateId, gapWidth) {
  const { rect, roofWidth } = sidePalaceGateViews.get(gateId);
  const center = (rect[0] + rect[2]) / 2;
  const planWidth = (gapWidth ?? roofWidth - 0.56) / (planPoint(1, 0).x - planPoint(0, 0).x);
  return [
    [left, top, center - planWidth / 2, bottom],
    [center + planWidth / 2, top, right, bottom],
  ];
}
