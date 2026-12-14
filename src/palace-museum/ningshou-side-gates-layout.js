import { planPoint, planRect } from './layout.js';

// Visitor-map calibration: 锡庆门 sits immediately west of 皇极门 and forms
// the west connection toward 箭亭.  Root owns the adjoining court and wall.
const frontCourt = planRect(958, 941, 1132, 995.3);
const center = planPoint(958, 968.5);
const xiqing = {
  ...center,
  width: 16.8,
  depth: 4.8,
  yaw: -Math.PI / 2,
  wallNorth: center.z - frontCourt.min.z,
  wallSouth: frontCourt.max.z - center.z,
};

export const ningshouSideGateBuildings = [
  {
    id: 'xiqing-gate',
    viewId: 'xiqingmen',
    name: '锡庆门',
    inscription: '錫慶門',
    yaw: xiqing.yaw,
    rect: [954, 957, 962, 980],
    roofWidth: xiqing.width,
    roofDepth: xiqing.depth,
    wallNorth: xiqing.wallNorth,
    wallSouth: xiqing.wallSouth,
    baseHeight: 0.48,
    wallHeight: 4.6,
    roofRise: 1.55,
    opening: 4.6,
    variant: 'xiqing-gate',
    description: '皇极门西侧的锡庆门，门额与绿色琉璃、金色彩画构件保存清晰，向西连接箭亭一带。',
  },
];

export const ningshouSideGatePlan = { xiqing };
