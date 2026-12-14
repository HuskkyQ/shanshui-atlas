import { northeastRampartCorner, planPoint } from './layout.js';
import { cornerTowerForm } from './corner-tower-form.js';

export const northeastCornerMassingRect = [1104, 198, 1154, 233];
const rect = [1107, 198, 1156, 233];
const center = planPoint(1131.5, 215.5);
export const northeastCornerWallJoins = { north: 1113.8, east: 235 };
const plinth = {
  west: northeastRampartCorner.z - center.z,
  north: center.x - northeastRampartCorner.x,
  east: planPoint(0, northeastCornerWallJoins.east).z - center.z + 0.20,
  south: center.x - planPoint(northeastCornerWallJoins.north, 0).x + 0.20,
  height: 9.9,
};

export const northeastCornerTower = {
  ...cornerTowerForm,
  id: 'northeast-corner-tower',
  viewId: 'northeast-corner-tower',
  name: '东北角楼',
  rect,
  center,
  yaw: -Math.PI / 2,
  plinth,
  parapet: true,
  eaveRafters: true,
  middlePorches: { baseLength: 4.45, lengthPerDepth: 0.41, reachPerDepth: 0.44 },
  description: '立在东城墙与北城墙相交处。南、西侧抱厦较深，北、东侧抱厦较浅。三层黄琉璃檐在中央交叠，十字正脊上立宝顶。',
};
