import { planPoint, planRect } from './layout.js';

// The 2023 Palace Museum current-state plan sets relationships within the
// garden. Pin its walls to the corresponding enclosure on the visitor plan.
const east = 209;
const north = 963;
const gardenEdge = [
  east - 50 / (planPoint(1, 0).x - planPoint(0, 0).x),
  north,
  east,
  north + 130 / (planPoint(0, 1).z - planPoint(0, 0).z),
];
function surveyPixel(x, z) {
  const [left, north, right, south] = gardenEdge;
  return [left + ((x - 220) / (805 - 220)) * (right - left), north + ((z - 183) / (1666 - 183)) * (south - north)];
}
function surveyPoint(x, z) {
  return planPoint(...surveyPixel(x, z));
}
const axisX = 515;
const linxiCenter = surveyPoint(axisX, 1140);
const hallCenter = surveyPoint(axisX, 431.5);
const gateCenter = surveyPoint(805, 1004);
const gatePlanZ = surveyPixel(805, 1004)[1];
const gateCutHalf = 2.55 / (planPoint(0, 1).z - planPoint(0, 0).z);
const rectAround = (x, z, w, d) => [...surveyPixel(x - w / 2, z - d / 2), ...surveyPixel(x + w / 2, z + d / 2)];

export const xianruoHall = {
  id: 'xianruo-hall', viewId: 'xianruoguan', name: '咸若馆', inscription: '咸若館',
  center: hallCenter, rect: rectAround(axisX, 431.5, 277, 153),
  roofWidth: 26.4, roofDepth: 13.1, wallHeight: 4.35, roofRise: 3.45,
  roofType: 'gableHip', eaves: 1, bays: 5, depthBays: 3, baseHeight: 0.62,
  variant: 'xianruo-hall', roofColor: '#bf8e42',
  description: '花园北部的五间正殿，前出三间卷棚抱厦，四周围廊。黄琉璃屋檐下设彩画和铜铃。',
};
export const linxiPavilion = {
  id: 'linxi-pavilion', viewId: 'linxiting', name: '临溪亭', inscription: '臨溪亭',
  center: linxiCenter, rect: rectAround(axisX, 1140, 104, 114),
  roofWidth: 10.45, roofDepth: 10.45, wallHeight: 3.45, roofRise: 2.45,
  roofType: 'pyramid', eaves: 1, bays: 3, depthBays: 3, baseHeight: 1.02,
  variant: 'linxi-pavilion', roofColor: '#c69d43',
  description: '三间方亭跨在矩形莲池的单孔券桥上，南北出阶，黄琉璃攒尖顶以绿瓦剪边。',
};
export const lanshengGate = {
  id: 'lansheng-gate', viewId: 'lanshengmen', name: '揽胜门', inscription: '攬勝門',
  center: gateCenter, rect: rectAround(805, 1004, 32, 59),
  roofWidth: 5.15, roofDepth: 2.66, wallHeight: 3.18, roofRise: 1.05,
  roofType: 'gable', eaves: 1, bays: 1, depthBays: 1, baseHeight: 0.045,
  yaw: Math.PI / 2, variant: 'lansheng-gate', roofColor: '#c09446',
  description: '慈宁宫花园东墙的随墙门，从宫巷向西进园，接池东园路。',
};

export const ciningGardenPlan = {
  edge: gardenEdge, bounds: planRect(...gardenEdge), ground: 0.06,
  pond: planRect(...surveyPixel(377, 1098), ...surveyPixel(656, 1182)),
  pavilionPlatform: { halfWidth: 4.64, halfDepth: 4.22, deck: linxiPavilion.baseHeight, stairWidth: 4.05, stairRun: 2.12, stairs: 5 },
  gateOpening: 2.68,
  gateWallCuts: [gatePlanZ - gateCutHalf, gatePlanZ + gateCutHalf],
  hallApron: surveyPoint(axisX, 665),
  northBed: { ...surveyPoint(axisX, 846), size: 6.5 },
  southBed: { ...surveyPoint(axisX, 1396), size: 6.5 },
  replacedRoofs: [
    [151, 984, 186, 1007],
    [161, 1078, 175, 1091],
  ],
  pairedWingPoints: [[274, 555], [751, 555]].map(([x, z]) => surveyPoint(x, z)),
  poolWingRoofs: [266, 760].map((center) => rectAround(center, 1140, 78, 152)),
  middleWingRoofs: [
    [...surveyPixel(223, 778), ...surveyPixel(343, 906)],
    [...surveyPixel(681, 778), ...surveyPixel(800, 906)],
  ],
  trees: [
    [423, 620, 7.1, 'cypress'], [602, 642, 8.3, 'cypress'], [361, 775, 9.5, 'cypress'],
    [646, 752, 5.8, 'broadleaf'], [376, 933, 9.8, 'broadleaf'], [642, 930, 8.1, 'cypress'],
    [281, 1003, 8.7, 'broadleaf'], [413, 1004, 6.6, 'cypress'], [606, 1007, 6.5, 'cypress'],
    [337, 1151, 9.6, 'broadleaf'], [705, 1040, 8.8, 'broadleaf'], [760, 1250, 6.3, 'cypress'],
    [397, 1302, 7.8, 'cypress'], [636, 1290, 9.2, 'cypress'], [280, 1545, 6.7, 'cypress'],
    [445, 1514, 9.2, 'broadleaf'], [600, 1510, 8.7, 'broadleaf'], [755, 1507, 5.8, 'cypress'],
  ].map(([x, z, height, type]) => ({ ...surveyPoint(x, z), height, type })),
};

const sidePathX = surveyPoint(691, 1004).x;
const southTurnZ = linxiCenter.z + 8.35;
const northTurnZ = surveyPoint(axisX, 935).z;
const bypassX = hallCenter.x + 5.4;
const courtZ = surveyPoint(axisX, 743).z;
// Enter from the east, circle to the pavilion's south stair, then pass it
// from south to north. Turn around the east side of the central flower bed.
export const ciningGardenWalkPath = [
  { x: gateCenter.x + 8.8, z: gateCenter.z },
  { x: sidePathX, z: gateCenter.z },
  { x: sidePathX, z: southTurnZ },
  { x: linxiCenter.x, z: southTurnZ },
  linxiCenter,
  { x: linxiCenter.x, z: northTurnZ },
  { x: bypassX, z: northTurnZ },
  { x: bypassX, z: courtZ },
  { x: hallCenter.x, z: courtZ },
  ciningGardenPlan.hallApron,
];

export const ciningGardenWalkWidth = 3.0;
