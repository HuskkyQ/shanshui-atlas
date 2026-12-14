import { planPoint } from './layout.js';

// 同源 visitor.jpg / plan-inner.js：御花园南侧东西对亭。
// 东亭为万春亭，西亭为千秋亭；二亭均坐北朝南，正面局部 +Z。
const wanchunRect = [672, 336, 691, 363];
const qianqiuRect = [505, 337, 526, 363];

const definition = (id, name, rect, description) => ({
  id,
  viewId: id,
  name,
  rect,
  center: planPoint((rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2),
  roofWidth: 13.4,
  roofDepth: 13.4,
  baseHeight: 1.08,
  wallHeight: 4.35,
  roofRise: 2.65,
  variant: 'imperial-garden-twin-pavilion',
  yaw: 0,
  description,
});

export const imperialGardenTwinPavilions = [
  definition(
    'wanchun-pavilion',
    '万春亭',
    wanchunRect,
    '御花园东侧对亭，位于浮碧亭以南；上圆下方、四面出抱厦，重檐攒尖顶，黄琉璃竹节瓦。',
  ),
  definition(
    'qianqiu-pavilion',
    '千秋亭',
    qianqiuRect,
    '御花园西侧对亭，位于澄瑞亭以南；与万春亭形制相同，四面台阶、白玉石栏板和绿色琉璃槛墙。',
  ),
];

export const imperialGardenTwinPavilionPlan = {
  wanchun: imperialGardenTwinPavilions[0],
  qianqiu: imperialGardenTwinPavilions[1],
  rects: { wanchun: wanchunRect, qianqiu: qianqiuRect },
};

export default imperialGardenTwinPavilions;
