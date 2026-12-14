import { planPoint } from './layout.js';

// 学刊平面图校准：贞顺门位于宁寿宫区西路北头，导览图约 x=1013,
// y=283；正面观察方向为从南侧望向门内。
const gate = {
  ...planPoint(1013, 283),
  width: 5.8,
  depth: 3.0,
  opening: 1.75,
  baseHeight: 0.05,
  wallHeight: 2.55,
  variant: 'ningshou-zhenshun',
};

export const ningshouZhenshunBuildings = [
  {
    id: 'ningshou-zhenshun',
    viewId: 'zhenshunmen',
    name: '贞顺门',
    rect: [1010.1, 281.1, 1015.9, 284.9],
    roofWidth: gate.width,
    roofDepth: gate.depth,
    opening: gate.opening,
    baseHeight: gate.baseHeight,
    wallHeight: gate.wallHeight,
    variant: gate.variant,
    description: '宁寿宫北墙的小门，门内邻近珍妃井。门址依据馆刊总平，外观以近似体量表现。',
  },
];

export { gate as ningshouZhenshun };
