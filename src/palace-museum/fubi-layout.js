import { duixiuLayout } from './duixiu-layout.js';
import { planPoint, planRect } from './layout.js';

// 御花园现状平面上的池中轴和南北岸。亭、池、桥叠合为一个景点。
export const fubiPoolRect = [670.3, 302.58, 703.7, 318.02];
export const fubiPavilionRect = [681.02, 303.98, 692.98, 316.62];
const center = planPoint(687, 310.3);
const { min, max } = planRect(...fubiPoolRect);
const pool = {
  west: min.x - center.x,
  east: max.x - center.x,
  north: min.z - center.z,
  south: max.z - center.z,
  bottom: -1.42,
  water: -0.74,
};
const floor = duixiuLayout.floor;
const riser = 0.18;
const deck = floor + 2 * riser;
const northDeck = pool.north - 0.25;
const southDeck = 8.55;
const tread = 0.36;
const steps = [
  { side: -1, edge: northDeck },
  { side: 1, edge: southDeck },
];
const start = [
  duixiuLayout.center.x + duixiuLayout.caveView[0] - center.x,
  duixiuLayout.center.z + duixiuLayout.caveView[1] - center.z,
];
const footTurn = [duixiuLayout.center.x + duixiuLayout.east[0][0] - center.x, start[1]];
const bankWest = pool.west - 1.45;
const bankSouth = southDeck + 1.62;
const outlook = [-5.5, bankSouth];
const paths = [
  {
    id: 'fubi-west-bank',
    width: 2.42,
    points: [footTurn, [bankWest, start[1]], [bankWest, bankSouth]],
  },
  {
    id: 'fubi-south-bank',
    width: 2.55,
    points: [
      [bankWest, bankSouth],
      [0, bankSouth],
      [6.9, bankSouth],
    ],
  },
  {
    id: 'fubi-south-entry',
    width: 2.65,
    points: [
      [0, bankSouth],
      [0, southDeck],
    ],
  },
  {
    id: 'fubi-north-entry',
    width: 2.65,
    points: [
      [0, northDeck],
      [0, northDeck - 2.45],
    ],
  },
];

export const fubiLayout = {
  center,
  pool,
  floor,
  deck,
  riser,
  northDeck,
  southDeck,
  steps,
  tread,
  bridgeWidth: 8.25,
  passageWidth: 2.6,
  arch: { centerZ: 0, halfSpan: 2.23, spring: -1.02, rise: 1.19 },
  start,
  paths,
  bankWest,
  bankSouth,
  outlook,
};
