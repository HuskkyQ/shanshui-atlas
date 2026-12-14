import { planPoint, planRect } from './layout.js';

const axis = 1044;
const floor = 0.055;
const gate = { ...planPoint(axis, 568), width: 29.7, depth: 13.7, opening: 4.95, floor: 0.67 };
const yangxing = { ...planPoint(axis, 496.5), width: 34.8, depth: 18, floor: 0.74 };
const leshou = { ...planPoint(axis, 427), width: 43.8, depth: 28.5, floor: 1.05 };
const yihe = { ...planPoint(axis, 376), width: 36.8, depth: 14.6, floor: 0.84 };
const outerCourt = planRect(1002, 562, 1085, 610);
const innerCourt = planRect(1006, 365, 1085, 570);

export const ningshouRearPlan = { floor, gate, yangxing, leshou, yihe, outerCourt, innerCourt };

export const ningshouRearBuildings = [
  {
    id: 'yangxing-gate', viewId: 'yangxingmen', name: '养性门', inscription: '養性門',
    rect: [1016, 556, 1072, 580], roofWidth: gate.width, roofDepth: gate.depth,
    baseHeight: gate.floor, wallHeight: 5.4, roofRise: 3.55,
    variant: 'ningshou-rear-gate', entrance: gate,
    description: '宁寿宫后区中路的入口。五开间黄瓦门屋，中部为三道带门钉的朱门，廊内有彩画梁枋。',
  },
  {
    id: 'yangxing-hall', viewId: 'yangxingdian', name: '养性殿', inscription: '養性殿',
    rect: [1015, 477, 1073, 516], roofWidth: yangxing.width, roofDepth: yangxing.depth,
    columnWidth: 30.4, columnDepth: 13.2, baseHeight: yangxing.floor, wallHeight: 5.5, roofRise: 3.55,
    roofType: 'gableHip', bays: 9, depthBays: 3, eaves: 1, variant: 'ningshou-rear-hall',
    frontDeck: 4.0, frontSteps: [0], doorBays: 3,
    description: '仿养心殿建造。三大间细分九间，南面设卷棚抱厦，檐廊内见彩画和红色门窗。',
  },
  {
    id: 'leshou-hall', viewId: 'leshoutang', name: '乐寿堂', inscription: '樂壽堂',
    rect: [1009, 412, 1079, 442], roofWidth: leshou.width, roofDepth: leshou.depth,
    columnWidth: 36.15, columnDepth: 23.2, baseHeight: leshou.floor, wallHeight: 9.0, roofRise: 8.65,
    roofType: 'gableHip', bays: 7, depthBays: 3, eaves: 1, variant: 'ningshou-rear-hall',
    frontDeck: 4.25, frontSteps: [-11.3, 0, 11.3], doorBays: 3,
    description: '乾隆为退位后起居读书营建。七开间单檐歇山，四周出廊，殿前设月台与石阶。',
  },
  {
    id: 'yihe-xuan', viewId: 'yihexuan', name: '颐和轩', inscription: '頤和軒',
    rect: [1014, 361, 1074, 391], roofWidth: yihe.width, roofDepth: yihe.depth,
    columnWidth: 31.2, columnDepth: 9.4, baseHeight: yihe.floor, wallHeight: 5.0, roofRise: 3.6,
    roofType: 'gableHip', bays: 7, depthBays: 1, eaves: 1, variant: 'ningshou-rear-hall',
    frontDeck: 4.35, frontSteps: [0], doorBays: 1,
    description: '七开间单檐歇山轩，南北出抱厦。前月台与乐寿堂相连，两侧设琉璃花池。',
  },
];

export const ningshouRearPath = [
  { x: gate.x, z: gate.z + 20 },
  { x: gate.x, z: gate.z },
  { x: gate.x, z: gate.z - 12 },
  { x: yangxing.x, z: yangxing.z + 16.6 },
  { x: yangxing.x + 19.9, z: yangxing.z + 16.6 },
  { x: yangxing.x + 19.9, z: leshou.z + 19.7 },
  { x: leshou.x + 20.6, z: leshou.z + 19.7 },
  { x: leshou.x + 20.6, z: leshou.z - 15.3 },
  { x: leshou.x + 20.6, z: yihe.z + 13.9 },
  { x: yihe.x + 5.15, z: yihe.z + 13.9 },
];
