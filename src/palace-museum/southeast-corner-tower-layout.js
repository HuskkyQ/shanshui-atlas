import { planPoint } from './layout.js';
import { cornerTowerForm } from './corner-tower-form.js';

export const southeastCornerMassingRect = [1104, 1605, 1154, 1645];
// The visitor illustration pitches the top of the south wall backward.
// Place the actual tower on the south and east rampart junction in the model.
const rect = [1118, 1656, 1145, 1684];
const center = planPoint(1131.5, 1670);
const wallAxes = planPoint(1152.5, 1685);
export const southeastCornerWallJoins = { south: 1113.45, east: 1651.15 };
const plinth = {
  west: center.x - wallAxes.x - 4.31,
  north: center.z - wallAxes.z - 4.31,
  east: center.x - planPoint(southeastCornerWallJoins.south, 0).x + 0.20,
  south: center.z - planPoint(0, southeastCornerWallJoins.east).z + 0.20,
  height: 9.9,
};
const southWallLine = center.z - wallAxes.z;
const eastWallLine = center.x - wallAxes.x;
const westLanding = plinth.east - 1.13;
const northLanding = plinth.south - 1.13;
export const southeastEastWallBoardwalk = {
  start: northLanding - 0.92, end: 38, offset: -eastWallLine, yaw: -Math.PI / 2, turnSide: -1,
};

export const southeastCornerTower = {
  ...cornerTowerForm,
  id: 'southeast-corner-tower',
  viewId: 'southeast-corner-tower',
  name: '东南角楼',
  rect,
  center,
  yaw: Math.PI,
  plinth,
  parapet: true,
  eaveRafters: true,
  openInnerDoors: true,
  middlePorches: { baseLength: 4.12, lengthPerDepth: 0.38, reachPerDepth: 0.40 },
  wallWalkways: [
    { start: westLanding - 0.92, end: 46, offset: southWallLine, yaw: 0, turnSide: 1 },
    { start: southWallLine + 0.92, end: 0.02, offset: -westLanding, yaw: -Math.PI / 2 },
    southeastEastWallBoardwalk,
    { start: eastWallLine + 0.92, end: 0.02, offset: northLanding, yaw: 0 },
  ],
  description: '立于午门至东华门城墙的东南转角。北、西抱厦较深，南、东抱厦较浅，三层黄琉璃檐下可见彩画与椽列。',
};
