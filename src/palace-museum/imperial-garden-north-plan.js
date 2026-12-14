import { planPoint } from './layout.js';
import { fubiLayout } from './fubi-layout.js';

export const chengruiPoolRect = [492.3, 302.58, 525.7, 318.02];
export const chengruiLayout = { ...fubiLayout, center: planPoint(509, 310.3), paths: [] };

const gardens = [
  {
    id: 'chengrui-pavilion', name: '澄瑞亭', inscription: '澄瑞亭', rect: [503.02, 303.98, 514.98, 316.62],
    roofWidth: 9.1, roofDepth: 9.1, style: 'bridge',
    view: [0.8, 0.11, 13.9], portrait: [0, 1.55, 15.3], targetY: 2.6,
    description: '御花园西北的三开间方亭，南出抱厦，绿瓦黄剪边。亭跨东西向水池和单券石桥。',
  },
  {
    id: 'weiyu-study', name: '位育斋', inscription: '位育齋', rect: [494, 283.6, 522, 298.4],
    roofWidth: 18.25, roofDepth: 7.8, style: 'hall', wallHeight: 3.64, roofRise: 2.38,
    view: [1.1, 0.25, 8.15], portrait: [0, 1.28, 9.2], targetY: 2.7,
    description: '御花园西北的五间硬山小殿，明间辟门，次间为支摘窗。正南为澄瑞亭前的长池。',
  },
  {
    id: 'yanhui-pavilion', name: '延晖阁', inscription: '延暉閣', rect: [529, 280, 562, 297],
    roofWidth: 18.5, roofDepth: 10.5, style: 'tower', wallHeight: 3.65, roofRise: 2.61,
    view: [2.05, -0.9, 14.65], portrait: [0, 1.1, 17.9], targetY: 5.05,
    description: '园西北倚北墙的三间两层阁，外露两层，黄瓦歇山顶，二层有回廊。',
  },
  {
    id: 'chizao-hall', name: '摛藻堂', inscription: '摛藻堂', rect: [670, 282, 698, 298],
    roofWidth: 17.5, roofDepth: 7.65, style: 'hall', wallHeight: 3.66, roofRise: 2.32,
    view: [0.5, 0.12, 8.2], portrait: [0, 1.14, 9.1], targetY: 2.62,
    description: '在堆秀山东侧，南向五间黄瓦硬山。南面出廊，明间开门，次、梢间为槛窗。',
  },
  {
    id: 'sishen-shrine', name: '四神祠', inscription: '四神祠', rect: [542, 350, 555, 363], yaw: Math.PI,
    roofWidth: 6.35, roofDepth: 6.35, style: 'shrine', wallHeight: 3.32, roofRise: 2.06,
    view: [0.8, 0.73, -10.1], portrait: [0, 1.7, -11.5], targetY: 2.71,
    description: '坐南朝北的八角祠亭，黄瓦八方攒尖，北向接抱厦，两侧檐廊设坐凳栏杆。',
  },
  {
    id: 'ningxiang-pavilion', name: '凝香亭', inscription: '凝香亭', rect: [486.5, 291.5, 494.5, 300.5],
    roofWidth: 5.15, roofDepth: 5.15, style: 'colored-pavilion', wallHeight: 2.58, roofRise: 1.55,
    view: [-0.4, 0.64, 7.45], portrait: [0, 1.4, 8.1], targetY: 1.92,
    description: '御花园西北隅的方亭，四柱设坐凳栏杆，黄、蓝、绿三色琉璃瓦组成棋盘格。',
  },
  {
    id: 'yucui-pavilion', name: '玉翠亭', inscription: '玉翠亭', rect: [697.5, 290, 705.5, 300.5],
    roofWidth: 5.15, roofDepth: 5.15, style: 'colored-pavilion', wallHeight: 2.62, roofRise: 1.58,
    view: [-1.25, 0.77, 7.35], portrait: [-0.75, 1.4, 8.45], targetY: 1.92,
    description: '御花园东北隅的方亭，与凝香亭对应。四柱攒尖顶上有黄、蓝、绿三色琉璃瓦。',
  },
];

export const imperialGardenNorthBuildings = gardens.map((spec) => ({
  ...spec, viewId: spec.id, variant: 'imperial-garden-north', baseHeight: 0.38,
  point: planPoint((spec.rect[0] + spec.rect[2]) / 2, (spec.rect[1] + spec.rect[3]) / 2),
}));
