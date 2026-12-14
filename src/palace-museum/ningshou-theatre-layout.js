import { planPoint, planRect } from './layout.js';

const stage = { ...planPoint(1107.5, 548.5), width: 19.4, depth: 18.0 };
const viewing = { ...planPoint(1107.5, 499.5), width: 25.0, depth: 13.6 };
const court = planRect(1090, 506.7, 1126.5, 534.8);
export const ningshouTheatrePlan = { stage, viewing, court, floor: 0.055 };
export const ningshouTheatreBuildings = [
  {
    id: 'changyin-theatre', viewId: 'changyinge', name: '畅音阁', inscription: '暢音閣',
    rect: [1091, 536, 1124, 561], roofWidth: stage.width, roofDepth: stage.depth,
    wallHeight: 17.8, roofRise: 2.3, baseHeight: 0.6, yaw: Math.PI, variant: 'ningshou-theatre',
    description: '朝北的三层大戏台，自下而上为寿台、禄台和福台。上檐为绿琉璃瓦黄剪边，两层下檐覆黄瓦。',
  },
  {
    id: 'yueshi-tower', viewId: 'yueshilou', name: '阅是楼', inscription: '閱是樓',
    rect: [1089, 489, 1126, 510], roofWidth: viewing.width, roofDepth: viewing.depth,
    wallHeight: 8.55, roofRise: 3.4, baseHeight: 0.53, variant: 'ningshou-theatre',
    description: '畅音阁北面的观戏楼，面阔五间，单檐二层，卷棚歇山顶用黄瓦绿剪边。',
  },
];
export const ningshouTheatrePath = [
  { x: viewing.x - 5.1, z: viewing.z + 9.15 },
  { x: stage.x - 5.1, z: stage.z - 12.8 },
  { x: stage.x, z: stage.z - 12.8 },
];
