import { northwestRampartCorner, planPoint } from './layout.js';
import { cornerTowerForm } from './corner-tower-form.js';

const rect = [38, 198, 87, 233];
const center = planPoint((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2);

export const northwestCornerPlinth = {
  west: northwestRampartCorner.x - center.x,
  north: northwestRampartCorner.z - center.z,
  east: 11.8,
  south: 12.3,
  height: 9.9,
};

export const northwestCornerTower = {
  ...cornerTowerForm,
  id: 'northwest-corner-tower',
  viewId: 'northwest-corner-tower',
  name: '西北角楼',
  rect,
  center,
  plinth: northwestCornerPlinth,
  description: '城墙西北转角的三间方亭。四面抱厦内深外浅，三层黄瓦檐上是纵横相交的歇山正脊和鎏金宝顶。',
};
