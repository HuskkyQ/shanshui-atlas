import { planPoint, planRect } from './layout.js';

// The west garden sits west of the rear central axis in the supplied visitor
// plan. Coordinates are plan-derived placement anchors; the building sizes
// below follow the Palace Museum entries and remain intentionally separate from
// the uncertain garden wall geometry.
const guhua = { ...planPoint(984.5, 537), width: 18.4, depth: 12.6, floor: 0.62 };
const xishang = { ...planPoint(969, 560), width: 11.8, depth: 11.8, floor: 0.78 };

export const ningshouGardenPlan = {
  guhua,
  xishang,
  firstCourt: planRect(958, 495, 1006, 610),
  // An open, source-supported route from the first-court entry toward the
  // pavilion; no enclosing garden wall is invented here.
  openRoute: [
    planPoint(984.5, 590),
    planPoint(984.5, 560),
    planPoint(975, 560),
    planPoint(969, 560),
  ],
};

export const ningshouGardenBuildings = [
  {
    id: 'guhua-xuan',
    viewId: 'guhuaxuan',
    name: '古华轩',
    inscription: '古華軒',
    center: { x: guhua.x, z: guhua.z },
    rect: [976, 529, 993, 545],
    width: guhua.width,
    depth: guhua.depth,
    baseHeight: guhua.floor,
    wallHeight: 3.9,
    roofRise: 2.15,
    roofType: 'gableHip',
    roofWidth: guhua.width + 1.1,
    roofDepth: guhua.depth + 0.95,
    variant: 'ningshou-garden',
    roundedRidge: true,
    bays: 3,
    depthBays: 2,
    description:
      '乾隆花园第一进主体，三间带回廊的敞轩；卷棚歇山顶，黄琉璃瓦绿剪边，前场保留古楸树与假山关系。',
  },
  {
    id: 'xishang-ting',
    viewId: 'xishangting',
    name: '禊赏亭',
    center: { x: xishang.x, z: xishang.z },
    rect: [963, 554, 975, 566],
    width: xishang.width,
    depth: xishang.depth,
    baseHeight: xishang.floor,
    wallHeight: 3.15,
    roofRise: 2.05,
    roofType: 'gableHip',
    roofWidth: xishang.width + 1.1,
    roofDepth: xishang.depth + 0.95,
    variant: 'ningshou-garden',
    yaw: Math.PI / 2,
    bays: 3,
    depthBays: 3,
    description:
      '第一进院西侧的凸字形流杯亭，坐西面东，三面歇山屋面，中部攒尖琉璃宝顶，北侧开放连接旭辉庭。',
  },
];

export const ningshouGardenGround = {
  streamLength: 27,
  streamPoints: [
    [-3.6, 0.03, 2.2],
    [-1.9, 0.03, 1.45],
    [-2.5, 0.03, 0.45],
    [-0.8, 0.03, -0.2],
    [0.8, 0.03, 0.2],
    [2.2, 0.03, -0.45],
    [1.65, 0.03, -1.45],
    [3.7, 0.03, -2.1],
  ],
};
