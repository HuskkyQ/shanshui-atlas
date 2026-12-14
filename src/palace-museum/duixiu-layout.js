import { planPoint } from './layout.js';
import { shunzhenLayout } from './shunzhen-layout.js';

// 以御花园现状平面图的顺贞门和钦安殿为定位基准，并在现有园路
// 东缘留出通行空间。山脚至峰顶约 10 米，石磴转折按图面比例布置。
export const duixiuRect = [646.15, 286.5, 657.15, 295];
const [left, north, right, south] = duixiuRect;
const center = planPoint((left + right) / 2, (north + south) / 2);
const floor = shunzhenLayout.floor;
const summit = 9.9;
const west = [
  [-8.45, 10.02, floor],
  [-8.45, 7.82, 0.66],
  [-8.22, 4.29, 3.15],
  [-6.32, 3.26, 4.83],
  [-6.35, 0.12, 6.82],
  [-5.43, -2.55, 8.84],
  [-3.83, -2.55, summit],
];
const east = [
  [9.2, 8.88, floor],
  [9.05, 6.2, 1.75],
  [8.87, 2.46, 4.25],
  [7.92, 0.15, 6.0],
  [6.68, -1.78, 7.6],
  [5.02, -2.31, 8.98],
  [3.85, -2.31, summit],
];

const { approach } = shunzhenLayout;
const origin = [approach.x - center.x, approach.spawnZ - center.z];
const fork = [origin[0], 12.6];
const caveView = [-0.45, 12.6];

const gardenPaths = [
  { id: 'qinan-east-approach', width: 3.3, points: [origin, fork] },
  {
    id: 'duixiu-foot',
    width: 2.66,
    points: [fork, [west[0][0], fork[1]], caveView, [east[0][0], fork[1]]],
  },
  { id: 'duixiu-west-foot', width: 1.7, points: [[west[0][0], fork[1]], west[0].slice(0, 2)] },
  { id: 'duixiu-east-foot', width: 1.7, points: [[east[0][0], fork[1]], east[0].slice(0, 2)] },
];

export const duixiuLayout = {
  center,
  floor,
  summit,
  footprint: { minX: -9.9, maxX: 10.8, minZ: -4.3, maxZ: 10.4 },
  terrace: { minX: -4.33, maxX: 4.3, minZ: -3.25, maxZ: 4.75 },
  stairWidth: 1.27,
  west,
  east,
  // 与钦安殿东侧园路共用起点。山脚栏杆保留两侧登道的入口。
  origin,
  gardenPaths,
  caveView,
  outlook: [0.2, 3.9],
};

export const duixiuStairSegments = [west, east].flatMap((points, side) =>
  points.slice(1).map((to, index) => {
    const from = points[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return {
      from,
      to,
      length,
      side: side === 0 ? 'west' : 'east',
      count: Math.ceil((to[2] - from[2]) / 0.183),
    };
  }),
);

export const duixiuTreadOverlap = 0.012;
export const duixiuLandingDepth = 0.32;
