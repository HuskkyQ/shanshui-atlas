import { planPoint } from './layout.js';

// 导览图中两阁为太和殿前广场东西边的长楼，南端方形屋顶为角楼。
const tirenRect = [756, 1256, 778, 1328];
const hongyiRect = [416, 1256, 438, 1328];

const pavilion = (id, name, rect, yaw, height, description) => ({
  id,
  viewId: id,
  name,
  rect,
  center: planPoint((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2),
  yaw,
  roofWidth: 42.3,
  roofDepth: 15.7,
  baseHeight: 3.15,
  lowerHeight: 7.48,
  waistHeight: 0.92,
  upperHeight: height - 15.5,
  lowerRoofRise: 1.35,
  roofRise: 3.95,
  lowerBays: 9,
  upperBays: 7,
  variant: 'twin-pavilion',
  inscription: id === 'tiren-pavilion' ? '體仁閣' : '弘義閣',
  description,
});

export const twinPavilionBuildings = [
  pavilion(
    'tiren-pavilion',
    '体仁阁',
    tirenRect,
    -Math.PI / 2,
    25,
    '太和殿前广场东侧，坐东朝西。上下两层，黄色琉璃瓦庑殿顶，下层九间三进深，上层七间，腰檐出平座并设寻杖栏杆。',
  ),
  pavilion(
    'hongyi-pavilion',
    '弘义阁',
    hongyiRect,
    Math.PI / 2,
    23.8,
    '太和殿前广场西侧，坐西朝东，与体仁阁相对。形制与体仁阁相同，官方记载通高约23.8米。',
  ),
];
