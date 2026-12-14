import { planPoint, southwestRampartCorner } from './layout.js';
import { cornerTowerForm } from './corner-tower-form.js';

// The southwest tower sits where the west and south ramparts turn. The old
// visitor-plan roof envelope is retained as a reference, while the tower is
// seated on the two wall axes used by the model.
export const southwestCornerMassingRect = [38, 1605, 87, 1645];
const rect = [38, 1654, 86, 1686];
const center = planPoint(62, 1670);
export const southwestCornerWallJoins = {
  west: 1651.15,
  south: 80.05,
};

// The quarter turn sends the tower's deep porches towards east and north.
const plinth = {
  west: center.z - southwestRampartCorner.z,
  north: southwestRampartCorner.x - center.x,
  east: center.z - planPoint(0, southwestCornerWallJoins.west).z + 0.20,
  south: planPoint(southwestCornerWallJoins.south, 0).x - center.x + 0.20,
  height: 9.9,
};

export const southwestCornerTower = {
  ...cornerTowerForm,
  id: 'southwest-corner-tower',
  viewId: 'southwest-corner-tower',
  name: '西南角楼',
  rect,
  center,
  yaw: Math.PI / 2,
  plinth,
  parapet: true,
  eaveRafters: true,
  middlePorches: { baseLength: 4.45, lengthPerDepth: 0.41, reachPerDepth: 0.44 },
  description: '立在西城墙与南城墙相交处。东、北侧抱厦较深，西、南侧抱厦较浅，三层黄琉璃檐交叠于鎏金宝顶下。',
};
