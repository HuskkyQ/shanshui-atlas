import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { createAutoRoam } from '../shared/auto-roam.js';
import { createCompass } from '../shared/compass.js';
import { createExhibitControls } from '../shared/exhibit-controls.js';
import { createSceneShell, resizeSceneViewport } from '../shared/scene-shell.js';
import { enableShiftPan } from '../shared/scene-controls.js';
import { SCENE_COLORS } from '../shared/scene-palette.js';
import { createWalkControls } from '../zhouzhuang/walk-controls.js';
import { createPalaceMuseumModel } from './model.js';
import palaceLayout, { planPoint, terraceTierOutline } from './layout.js';
import { majorBuildings, palaceBuildingViews } from './landmarks.js';
import { sidePalaceViews } from './side-palace-plan.js';
import { tishunHall } from './yangxin-support-layout.js';
import { sidePalaceGateViews } from './side-palace-gates-plan.js';
import { createPalaceRefinement } from './refinement.js';
import { createKunningNavigation } from './kunning-walk.js';
import { duixiuLayout } from './duixiu-layout.js';
import { createDuixiuNavigation } from './duixiu-walk.js';
import { fubiLayout } from './fubi-layout.js';
import { fubiSpawn } from './fubi-walk.js';
import { createShunzhenNavigation } from './shunzhen-walk.js';
import { createWenyuanNavigation } from './wenyuan-walk.js';
import { createXieheNavigation, createXiheNavigation } from './xiehe-walk.js';
import { yangxinApproachLayout } from './yangxin-layout.js';
import { createYangxinNavigation } from './yangxin-walk.js';
import { ningshouPlan } from './ningshou-layout.js';
import { ningshouRearPlan } from './ningshou-rear-layout.js';
import { ningshouTheatrePlan } from './ningshou-theatre-layout.js';
import { ningshouGardenPlan } from './ningshou-garden-layout.js';
import { ningshouSideGatePlan } from './ningshou-side-gates-layout.js';
import { ningshouZhenshun } from './ningshou-zhenshun-layout.js';
import { zhenfeiWell } from './ningshou-well.js';
import { createNingshouNavigation } from './ningshou-walk.js';
import { eastSixPlans } from './east-six-plan.js';
import { createEastSixNavigation } from './east-six-walk.js';
import { createJingyunNavigation, qianqingPlazaGates } from './qianqing-plaza-gates.js';
import { twinPavilionBuildings } from './twin-pavilions-layout.js';
import { imperialGardenNorthBuildings } from './imperial-garden-north-plan.js';
import { imperialGardenTwinPavilions } from './imperial-garden-twin-pavilions-plan.js';
import { gardenZhaiXuanBuildings } from './garden-zhaixuan-layout.js';
import { northwestCornerTower } from './northwest-corner-tower-layout.js';
import { northwestMoatOutlook } from './northwest-corner-moat.js';
import { southeastCornerTower } from './southeast-corner-tower-layout.js';
import { donghuaGate } from './donghua-gate-layout.js';
import { createDonghuaNavigation } from './donghua-walk.js';
import { northeastCornerTower } from './northeast-corner-tower-layout.js';
import { northeastMoatOutlook } from './northeast-corner-moat.js';
import { createNortheastWallNavigation } from './northeast-wall-walk.js';
import { southwestCornerTower } from './southwest-corner-tower-layout.js';
import { southwestMoatOutlook } from './southwest-corner-moat.js';
import { xihuaGate } from './xihua-gate-layout.js';
import { createXihuaNavigation } from './xihua-walk.js';
import { ciningGardenPlan, lanshengGate, linxiPavilion, xianruoHall } from './cining-garden-layout.js';
import { createCiningGardenNavigation } from './cining-garden-walk.js';
import { createWumenNavigation } from './wumen-walk.js';

const PRECINCT_VIEWS = {
  inner: [598, 525],
  west: [291, 775],
  east: [994, 717],
  duanmen: [598, 1855],
};
const DETAIL_DISTANCE = 260;
const WUYING_VIEWS = new Set(['wuyingdian', 'wuyingmen', 'wuying-jingsi']);
const FORECOURT_SIDE_VIEWS = {
  xiehemen: { marker: 'xiehemen', side: -1, plaza: true },
  'xiehemen-east': { marker: 'xiehemen', side: 1, plaza: false },
  xihemen: { marker: 'xihemen', side: 1, plaza: true },
  'xihemen-west': { marker: 'xihemen', side: -1, plaza: false },
};
const WALK_PRECINCTS = {
  wumen: 'wumen',
  'wumen-north': 'wumen',
  jinshui: 'wumen',
  'southeast-corner-tower': 'donghua-wall',
  'southeast-wall-outlook': 'donghua-wall',
  donghuamen: 'donghua-wall',
  'donghua-inner': 'donghua-wall',
  'donghua-ramp': 'donghua-wall',
  'donghua-north-wall': 'northeast-wall',
  'northeast-corner-tower': 'northeast-wall',
  'northeast-corner-inner': 'northeast-wall',
  'northeast-moat-outlook': 'northeast-wall',
  xihuamen: 'xihua',
  'xihua-inner': 'xihua',
  'xihua-guard-room': 'xihua',
  'cining-garden': 'cining-garden',
  lanshengmen: 'cining-garden',
  linxiting: 'cining-garden',
  'linxi-bridge': 'cining-garden',
  xianruoguan: 'cining-garden',
  taihemen: 'xiehe',
  xiehemen: 'xiehe',
  xihemen: 'xihe',
  'imperial-garden-south': 'qinan',
  qinandian: 'qinan',
  duixiushan: 'duixiu',
  fubiting: 'fubi',
  'qinan-rear': 'shunzhen',
  shunzhenmen: 'shunzhen',
  'shunzhen-court': 'shunzhen',
  wenyuange: 'wenyuan',
  zhujingdian: 'wenyuan',
  zunyimen: 'yangxin',
  'yangxin-court': 'yangxin',
  yangxinmen: 'yangxin',
  'yangxin-screen': 'yangxin',
  yangxindian: 'yangxin',
  jiulongbi: 'ningshou-entrance',
  huangjimen: 'ningshou-entrance',
  ningshoumen: 'ningshou-main',
  huangjidian: 'ningshou-main',
  ningshougong: 'ningshou-main',
  yangxingmen: 'ningshou-rear',
  yangxingdian: 'ningshou-rear',
  leshoutang: 'ningshou-rear',
  yihexuan: 'ningshou-rear',
  changyinge: 'ningshou-theatre',
  yueshilou: 'ningshou-theatre',
  jingyunmen: 'jingyun-plaza',
  ...Object.fromEntries(eastSixPlans.flatMap(({ key, hall, gate }) => [
    [gate.viewId, `east-six-${key}`], [hall.viewId, `east-six-${key}`],
  ])),
};
const WALK_NAMES = {
  wumen: '午门与内金水桥',
  'donghua-wall': '东南角楼至东华门',
  'northeast-wall': '东华门至东北角楼',
  xihua: '西华门外至门内',
  'cining-garden': '揽胜门经临溪亭至咸若馆',
  xiehe: '协和门至文华门',
  xihe: '熙和门至武英门',
  wenyuan: '文渊阁前院',
  kunning: '坤宁宫',
  qinan: '天一门至钦安殿',
  duixiu: '御花园东侧至御景亭',
  fubi: '堆秀山脚至浮碧亭',
  shunzhen: '御花园经顺贞门至神武门前',
  yangxin: '遵义门至养心殿前',
  'ningshou-entrance': '九龙壁至宁寿门前',
  'ningshou-main': '宁寿门至宁寿宫',
  'ningshou-rear': '养性门至颐和轩',
  'ningshou-theatre': '阅是楼至畅音阁戏台前',
  'jingyun-plaza': '景运门至乾清门广场',
  ...Object.fromEntries(eastSixPlans.map(({ key, gate, hall }) => [`east-six-${key}`, `${gate.name}至${hall.name}前`])),
};
const QINAN_VIEWS = {
  qinandian: { targetY: 6.4, offset: [0, 1.1, 17.7], portrait: [0, 7.2, 29] },
  'qinan-east': { targetY: 6, offset: [24, 9, 20], portrait: [30, 11, 25] },
  'qinan-rear': { targetY: 6.5, offset: [-13, 12, -29], portrait: [-16, 14, -32] },
  'qinan-eaves': { targetY: 7.25, offset: [0, -3.4, 15.4], portrait: [0, -2.9, 15.4] },
};
const SHUNZHEN_VIEWS = {
  shunzhenmen: { targetY: 2.9, offset: [0, -1.05, -20], portrait: [0, -0.75, -32] },
  'shunzhen-oblique': { targetY: 3.37, offset: [-23, 5.9, -21], portrait: [-22, 6, -23] },
  'shunzhen-court': { targetY: 2.65, offset: [3.1, -0.1, 9.7], portrait: [2.8, 3.5, 12.25] },
  'shunzhen-eaves': { targetY: 3.7, offset: [1.1, -2, -6.2], portrait: [0.8, -1.85, -6.5] },
};
const { gates: yangxinGates, screens: yangxinScreens } = yangxinApproachLayout;
const YANGXIN_VIEWS = {
  zunyimen: {
    point: yangxinGates.zunyi, targetY: 2.3, offset: [6.1, -0.25, 0.55], portrait: [7.3, 0.1, 0.12],
  },
  'yangxin-court': {
    point: planPoint(423, 773), targetY: 1.40, offset: [22.3, 3.05, 3.15],
    portrait: [22.3, 3.05, 3.15], marker: 'yangxinmen',
  },
  yangxinmen: {
    point: yangxinGates.yangxin, targetY: 2.33, offset: [-0.94, 0.48, 13.7], portrait: [0.05, 0.51, 14.5],
  },
  'yangxin-screen': {
    point: yangxinScreens.north, targetY: 1.72, offset: [6.2, 0.36, -5.3],
    portrait: [6.4, 0.56, -5.6], marker: 'yangxinmen',
  },
  tishuntang: {
    point: planPoint((tishunHall.rect[0] + tishunHall.rect[2]) / 2,
      (tishunHall.rect[1] + tishunHall.rect[3]) / 2),
    targetY: 2.87, offset: [1.75, 0.45, 12.9], portrait: [1.7, 1.36, 17.3],
  },
};
const NINGSHOU_VIEWS = {
  jiulongbi: { point: ningshouPlan.dragonWall, targetY: 1.97, offset: [1.1, 0.1, -20.4], portrait: [0, 0.8, -26] },
  huangjimen: { point: ningshouPlan.frontGate, targetY: 3.45, offset: [-3.5, 0.65, 18.4], portrait: [0, 1.13, 23] },
  ningshoumen: { point: ningshouPlan.northGate, targetY: 4.1, offset: [3.4, 0.11, 32.5], portrait: [0, 1.9, 38.5] },
  huangjidian: { point: ningshouPlan.huangjiHall, targetY: 6.5, offset: [5.4, -0.62, 36.0], portrait: [1.0, 2.8, 45.0] },
  ningshougong: { point: ningshouPlan.ningshouHall, targetY: 4.9, offset: [-4.4, 0.0, 24.9], portrait: [0.0, 1.65, 28.1] },
  yangxingmen: { point: ningshouRearPlan.gate, targetY: 3.8, offset: [0, 0.2, 22], portrait: [0, 2.2, 24] },
  yangxingdian: { point: ningshouRearPlan.yangxing, targetY: 4.15, offset: [-3.5, 0.8, 24], portrait: [0, 2.7, 27] },
  leshoutang: { point: ningshouRearPlan.leshou, targetY: 7.4, offset: [6.3, 0.8, 25.6], portrait: [0, 3.25, 26.8] },
  yihexuan: { point: ningshouRearPlan.yihe, targetY: 4.3, offset: [0, 2.1, 17.5], portrait: [0, 4.1, 18.7] },
  changyinge: { point: ningshouTheatrePlan.stage, targetY: 9.5, offset: [0, -5.4, -22.1], portrait: [0, -3.55, -22.5] },
  yueshilou: { point: ningshouTheatrePlan.viewing, targetY: 5, offset: [0, -0.7, 16.7], portrait: [0, 0.3, 18.7] },
  xiqingmen: { point: ningshouSideGatePlan.xiqing, targetY: 3.9, offset: [-24, -0.15, -3], portrait: [-26, 2.95, 0] },
  guhuaxuan: { point: ningshouGardenPlan.guhua, targetY: 3, offset: [4, 0.55, 15.8], portrait: [2, 1.8, 17] },
  xishangting: { point: ningshouGardenPlan.xishang, targetY: 2.6, offset: [11, 1.75, 3.05], portrait: [12.2, 3.3, 3.3] },
  zhenfeijing: { point: zhenfeiWell, targetY: 0.65, offset: [3.25, 2.75, 3.38], portrait: [3.95, 4.2, 3.55] },
  zhenshunmen: { point: ningshouZhenshun, targetY: 1.9, offset: [0.1, 0.6, 7.6], portrait: [0.1, 1.35, 7.85] },
};
const wumenCenter = majorBuildings.find(({ id }) => id === 'wumen').center;
const taiheGate = majorBuildings.find(({ id }) => id === 'taihe-gate');
const terraceFront = terraceTierOutline(2)[0].z;
const LOCAL_COURT_VIEWS = {
  wumen: {
    point: wumenCenter, targetY: 12.5, offset: [9, -6, 113], portrait: [3, 4, 153],
  },
  'wumen-north': {
    point: wumenCenter, targetY: 10, offset: [-5, 4, -107], portrait: [-4, 18, -109],
  },
  taihemen: {
    point: taiheGate.center, targetY: 8, offset: [8, -1, 65], portrait: [2, 4, 98],
  },
  'taihe-lion': {
    point: { x: -18.8, z: taiheGate.center.z + taiheGate.depth * 0.58 + 6.7 },
    targetY: 2.0, offset: [4.7, 0.6, 7.8], portrait: [4.8, 1.3, 8.9],
  },
  taihedian: {
    point: majorBuildings.find(({ id }) => id === 'taihe-hall').center,
    targetY: 15, offset: [24, 7, 134], portrait: [12, 14, 148],
  },
  'taihe-crane': {
    point: { x: 43, z: terraceFront - 4 }, targetY: 9.6,
    offset: [-14.8, 3.4, -5.8], portrait: [-18, 5.5, -4],
  },
  'taihe-measure': {
    point: { x: -39, z: terraceFront - 10 }, targetY: 10.1,
    offset: [6.5, 0.7, 5.4], portrait: [7.5, 0.5, 6.1],
  },
  ...YANGXIN_VIEWS,
  ...NINGSHOU_VIEWS,
  ...Object.fromEntries(qianqingPlazaGates.map(({ viewId, point, yaw }) => {
    const side = Math.sign(yaw);
    return [viewId, { point, targetY: 3.65, offset: [side * 21.8, 0.25, 3.55], portrait: [side * 24, 2.9, 1.45] }];
  })),
  ...Object.fromEntries(twinPavilionBuildings.map(({ viewId, center, yaw }) => {
    const side = Math.sign(yaw);
    return [viewId, { point: center, targetY: 10.2, offset: [side * 40.1, -2.65, 4.6], portrait: [side * 45, 1.5, 4.2] }];
  })),
  ...Object.fromEntries([...imperialGardenNorthBuildings, ...gardenZhaiXuanBuildings]
    .map(({ viewId, point, targetY, view: offset, portrait }) => [viewId, { point, targetY, offset, portrait }])),
  ...Object.fromEntries(imperialGardenTwinPavilions.map(({ viewId, center }) => {
    const side = viewId === 'wanchun-pavilion' ? -1 : 1;
    return [viewId, { point: center, targetY: 4.05, offset: [side * 13.2, 0.76, 3.9], portrait: [side * 14.5, 2.25, 4.25] }];
  })),
  'northwest-corner-tower': {
    point: northwestCornerTower.center, targetY: 15.8,
    offset: [-34, 5.2, -37], portrait: [-35, 6.0, -40],
  },
  'northwest-moat-outlook': {
    point: northwestCornerTower.center, targetY: 10.1,
    offset: [northwestMoatOutlook.x - northwestCornerTower.center.x, -7.15,
      northwestMoatOutlook.z - northwestCornerTower.center.z],
    portrait: [northwestMoatOutlook.x - northwestCornerTower.center.x, -6.7,
      northwestMoatOutlook.z - northwestCornerTower.center.z],
    marker: 'northwest-corner-tower',
  },
  'southeast-corner-tower': {
    point: southeastCornerTower.center, targetY: 15.6,
    offset: [32, 5.0, 37], portrait: [35, 6.0, 40],
  },
  'southeast-wall-outlook': {
    point: southeastCornerTower.center, targetY: 16.6,
    offset: [-41, -4.05, 9.5], portrait: [-43, -3.75, 9.5],
    marker: 'southeast-corner-tower',
  },
  donghuamen: {
    point: donghuaGate.center, targetY: 11.9,
    offset: [66.5, -3.5, 5], portrait: [80, -2.1, 3],
  },
  'donghua-inner': {
    point: donghuaGate.center, targetY: 10.8,
    offset: [-62.5, 4.25, 28.2], portrait: [-69, 4.5, 25.1],
    marker: 'donghuamen',
  },
  'donghua-ramp': {
    point: { x: donghuaGate.center.x - 11.9, z: donghuaGate.center.z + 38.8 }, targetY: 5.4,
    offset: [-30.1, 18.6, 29.6], portrait: [-34.7, 25.1, 32.4],
    marker: 'donghuamen',
  },
  'donghua-north-wall': {
    point: { x: donghuaGate.center.x, z: donghuaGate.center.z - 82 }, targetY: 11,
    offset: [-9, 8, 50], portrait: [-7, 10, 47],
    marker: 'donghuamen',
  },
  'northeast-corner-tower': {
    point: northeastCornerTower.center, targetY: 15.8,
    offset: [34, 5.2, -37], portrait: [35, 6, -40],
  },
  'northeast-corner-inner': {
    point: northeastCornerTower.center, targetY: 15.5,
    offset: [-31, 5.4, 34], portrait: [-35, 6.2, 38],
    marker: 'northeast-corner-tower',
  },
  'northeast-moat-outlook': {
    point: northeastCornerTower.center, targetY: 10.2,
    offset: [northeastMoatOutlook.x - northeastCornerTower.center.x, -7.1,
      northeastMoatOutlook.z - northeastCornerTower.center.z],
    portrait: [northeastMoatOutlook.x - northeastCornerTower.center.x, -6.7,
      northeastMoatOutlook.z - northeastCornerTower.center.z],
    marker: 'northeast-corner-tower',
  },
  xihuamen: {
    point: xihuaGate.center, targetY: 11.8,
    offset: [-61, -3.65, 4], portrait: [-80, -2.1, 4],
  },
  'xihua-inner': {
    point: xihuaGate.center, targetY: 10.4,
    offset: [57, 4.45, -11.7], portrait: [69, 4.5, -7.5],
    marker: 'xihuamen',
  },
  'xihua-guard-room': {
    point: { x: xihuaGate.center.x + 24.7, z: xihuaGate.center.z - 18.6 }, targetY: 2.8,
    offset: [4.5, 1.3, 17.5], portrait: [4.1, 2.2, 26],
    marker: 'xihuamen',
  },
  'southwest-corner-tower': {
    point: southwestCornerTower.center, targetY: 15.8,
    offset: [-36, 5.2, 37], portrait: [-40, 6, 40],
  },
  'southwest-corner-inner': {
    point: southwestCornerTower.center, targetY: 15.5,
    offset: [34, 5.4, -33], portrait: [38, 6.2, -37],
    marker: 'southwest-corner-tower',
  },
  'southwest-moat-outlook': {
    point: southwestCornerTower.center, targetY: 10.0,
    offset: [southwestMoatOutlook.x - southwestCornerTower.center.x, -6.9,
      southwestMoatOutlook.z - southwestCornerTower.center.z],
    portrait: [southwestMoatOutlook.x - southwestCornerTower.center.x, -6.5,
      southwestMoatOutlook.z - southwestCornerTower.center.z],
    marker: 'southwest-corner-tower',
  },
  'cining-garden': {
    point: { x: linxiPavilion.center.x, z: (ciningGardenPlan.bounds.min.z + ciningGardenPlan.bounds.max.z) / 2 },
    targetY: 1.2, offset: [48, 77, 72], portrait: [38, 113, 60],
    marker: 'linxiting',
  },
  lanshengmen: {
    point: lanshengGate.center, targetY: 2.0,
    offset: [13.5, 1.1, 1.6], portrait: [17, 2, 1.6],
  },
  linxiting: {
    point: linxiPavilion.center, targetY: 3.0,
    offset: [3.3, 2.75, 15.9], portrait: [2.9, 3.35, 20.4],
  },
  'linxi-bridge': {
    point: linxiPavilion.center, targetY: 1.85,
    offset: [17.5, 1.45, 4.5], portrait: [20.5, 2.9, 4.7],
    marker: 'linxiting',
  },
  xianruoguan: {
    point: xianruoHall.center, targetY: 3.75,
    offset: [0.8, 0.2, 23.9], portrait: [1.9, 1.0, 28.7],
  },
};
const DUIXIU_VIEWS = new Set(['duixiushan', 'duixiu-summit']);
const FUBI_VIEWS = new Set(['fubiting', 'fubi-bridge', 'fubi-outlook']);
const WENHUA_VIEWS = {
  wenhuamen: [0, 2.4, 36],
  wenhuadian: [0, 2.9, 30],
  zhujingdian: [0, 1.2, -17.8],
  benrendian: [-18, 2.3, 4.2],
  jiyidian: [18, 2.3, 4.2],
  wenyuange: [2.4, 6.5, 25.4],
};
const LABEL_OFFSETS = [
  [0, 0],
  [0, -24],
  [0, 24],
  [56, 0],
  [-56, 0],
  [56, -24],
  [-56, -24],
  [56, 24],
  [-56, 24],
  [0, -48],
  [0, 48],
];
// 名称按镜头远近分级：总览只保留中轴主建筑，拉近后逐级展开，避免全景被标签铺满。
const LABEL_TIER_PRIMARY = new Set([
  'wumen',
  'taihemen',
  'taihedian',
  'zhonghedian',
  'baohedian',
  'qianqingmen',
  'qianqinggong',
  'jiaotaidian',
  'kunninggong',
  'shenwumen',
]);
const LABEL_TIER_SECONDARY = new Set([
  'duanmen-building',
  'jinshui',
  'imperial-garden-south',
  'kunningmen',
  'shunzhenmen',
  'qinandian',
  'duixiushan',
  'fubiting',
  'wenhuamen',
  'wenhuadian',
  'wenyuange',
  'wuyingmen',
  'wuyingdian',
  'xiehemen',
  'xihemen',
  'cininggong',
  'yangxindian',
  'fengxiandian',
  'ningshoumen',
]);
const LABEL_ZOOM_SECONDARY = 1.25;
const LABEL_ZOOM_TERTIARY = 2.1;
const labelTier = (viewId) =>
  LABEL_TIER_PRIMARY.has(viewId) ? 1 : LABEL_TIER_SECONDARY.has(viewId) ? 2 : 3;
const byLabelTier = (a, b) => a.tier - b.tier;

export function createScene({ container, onHotspot, onWalk = () => {} } = {}) {
  if (!container?.append) throw new TypeError('Palace Museum scene requires a container');
  const shell = createSceneShell();
  let renderer, labels, camera, controls, scene, model, compass, roam, exhibitUI, removePan, walk;
  let refinement;
  let detailLoaded = false;
  let lastFrameTime = 0;
  let overviewDistance = 0;
  let savedWalkView = null;
  let walkPrecinct;
  let mounted = false,
    disposed = false,
    immersive = false,
    walking = false,
    currentView = 'overview',
    tween = null;
  const markers = new Map();
  const bounds = new THREE.Box3();
  const projected = new THREE.Vector3();

  const layoutPoint = (id, box) => {
    const localView = LOCAL_COURT_VIEWS[id];
    if (localView) {
      const { point, targetY } = localView;
      return { x: point.x, y: targetY, z: point.z };
    }
    const buildingView =
      FORECOURT_SIDE_VIEWS[id]?.marker ??
      (id in QINAN_VIEWS
        ? 'qinandian'
        : id in SHUNZHEN_VIEWS
          ? 'shunzhenmen'
        : id === 'kunningmen-south' || id === 'shenwumen-south'
          ? id.slice(0, -'-south'.length)
          : id);
    const building = palaceBuildingViews.find(({ viewId }) => viewId === buildingView);
    if (building)
      return {
        ...building.center,
        y:
          building.center.y +
          building.baseHeight +
          (building.gateBaseHeight ?? 0) +
          building.wallHeight * 0.65,
      };
    if (id === 'imperial-garden-south') return { ...planPoint(598, 393), y: 2.3 };
    if (id in PRECINCT_VIEWS) return { ...planPoint(...PRECINCT_VIEWS[id]), y: 6 };
    if (id === 'jinshui') {
      return { ...palaceLayout.bridges[2].center, y: 2.5 };
    }
    if (id === 'kunning-rear') {
      const palace = majorBuildings.find(({ id: buildingId }) => buildingId === 'kunning-palace');
      return { x: palace.center.x, y: 7, z: palace.center.z - 4 };
    }
    return box.getCenter(new THREE.Vector3());
  };

  const viewTarget = (id, box) => {
    const point = layoutPoint(id, box);
    return new THREE.Vector3(point.x, point.y, point.z);
  };

  function fit(target, direction, fraction = 1) {
    const size = bounds.getSize(new THREE.Vector3());
    const unit = direction.clone().normalize();
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), unit).normalize();
    const up = new THREE.Vector3().crossVectors(unit, right);
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const tanH = tanV * Math.max(camera.aspect, 0.5);
    let distance = 0;
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1]) {
          const corner = new THREE.Vector3((x * size.x) / 2, (y * size.y) / 2, (z * size.z) / 2);
          distance = Math.max(
            distance,
            corner.dot(unit) + Math.abs(corner.dot(right)) / tanH,
            corner.dot(unit) + Math.abs(corner.dot(up)) / tanV,
          );
        }
    return { target, position: target.clone().addScaledVector(unit, distance * fraction) };
  }

  function view(id) {
    const target = viewTarget(id, bounds);
    if (id === 'top') return fit(target, new THREE.Vector3(0, 1, 0.001), 1.45);
    if (id === 'overview') return fit(target, new THREE.Vector3(0.72, 0.52, 1), 1.14);
    const localView = LOCAL_COURT_VIEWS[id];
    if (localView) {
      const { offset, portrait } = localView;
      return {
        target,
        position: target.clone().add(new THREE.Vector3(...(camera.aspect < 0.8 ? portrait : offset))),
      };
    }
    if (sidePalaceGateViews.has(id)) {
      const { camera: [x, y, z], cameraTargetY } = sidePalaceGateViews.get(id);
      const portrait = camera.aspect < 0.8;
      target.y = cameraTargetY;
      return {
        target,
        position: new THREE.Vector3(target.x + x, y + (portrait ? 1.3 : 0), target.z + z),
      };
    }
    if (id in sidePalaceViews) {
      const { roofWidth, roofDepth, frontDeck = 0, courtDepth, baseHeight } = sidePalaceViews[id];
      const portrait = camera.aspect < 0.8;
      const yanxi = id === 'yanxigong';
      const reach = roofDepth * 0.4 + frontDeck + courtDepth * (portrait ? 0.89 : 0.67) + (yanxi ? 5.1 : 0);
      const angle = id === 'yanxigong' ? 0.27 : id === 'yangxindian' ? 0.14 : 0.055;
      target.y += id === 'fengxiandian' ? 1.7 : 0.7;
      if (yanxi) target.z += 1.1;
      return {
        target,
        position: new THREE.Vector3(
          target.x + roofWidth * angle,
          baseHeight + (portrait ? 7.4 : 4.8) + (id === 'yanxigong' ? 3.8 : 0),
          target.z + reach,
        ),
      };
    }
    if (id === 'qianqing-rear') {
      const gate = viewTarget('qianqingmen', bounds);
      const distance = Math.max(51, 52 / camera.aspect);
      return {
        target: gate,
        position: gate.clone().add(new THREE.Vector3(-distance * 0.22, -2.7, -distance)),
      };
    }
    if (id === 'qianqingmen') {
      const distance = Math.max(71, 66 / camera.aspect);
      return {
        target,
        position: target.clone().add(new THREE.Vector3(0, distance * 0.11, distance)),
      };
    }
    if (id === 'qianqinggong') {
      const distance = Math.max(96, 83 / camera.aspect);
      return { target, position: target.clone().add(new THREE.Vector3(0, -3.5, distance)) };
    }
    if (id === 'kunninggong') {
      const scale = Math.max(1, 1.05 / camera.aspect);
      return {
        target: target.add(new THREE.Vector3(0, 1.2, 0)),
        position: new THREE.Vector3(29 * scale, 18 + 35 * (scale - 1), target.z + 61 * scale),
      };
    }
    if (id === 'kunning-rear') {
      const offset =
        camera.aspect < 0.8
          ? new THREE.Vector3(0, 35, -62).multiplyScalar(Math.max(1, 0.53 / camera.aspect))
          : new THREE.Vector3(0, 10, -34);
      return { target, position: target.clone().add(offset) };
    }
    if (id === 'kunningmen' || id === 'kunningmen-south') {
      const south = id === 'kunningmen-south';
      const offset =
        camera.aspect < 0.8
          ? new THREE.Vector3(south ? 12 : -15, south ? 17 : 12, south ? 25 : -32).multiplyScalar(
              Math.max(1, 0.74 / camera.aspect),
            )
          : new THREE.Vector3(south ? 0.6 : -1.3, south ? 1.8 : 2.6, south ? 23 : -27);
      return { target, position: target.clone().add(offset) };
    }
    if (id === 'imperial-garden-south') {
      return { target, position: target.clone().add(new THREE.Vector3(2.25, 0.75, 21.05)) };
    }
    if (DUIXIU_VIEWS.has(id)) {
      const { center, summit, outlook } = duixiuLayout;
      if (id === 'duixiu-summit') {
        return {
          target: new THREE.Vector3(center.x - 37, 5.6, center.z + 48),
          position: new THREE.Vector3(center.x + outlook[0], summit + 1.66, center.z + outlook[1]),
        };
      }
      const portrait = camera.aspect < 0.8;
      return {
        target: new THREE.Vector3(center.x, 7.17, center.z + 2.7),
        position: new THREE.Vector3(center.x + (portrait ? 6.2 : 7.7), portrait ? 7.35 : 3.5,
          center.z + (portrait ? 36.8 : 25.6)),
      };
    }
    if (FUBI_VIEWS.has(id)) {
      const { center, bankWest, outlook } = fubiLayout;
      const at = (x, y, z) => new THREE.Vector3(center.x + x, y, center.z + z);
      const portrait = camera.aspect < 0.8;
      if (id === 'fubi-bridge') {
        return { position: at(bankWest, 2.22, 0.1), target: at(-2.8, 0.22, 0) };
      }
      if (id === 'fubi-outlook') {
        return {
          position: at(outlook[0] - 1.1, 7.5, outlook[1] + 4.9),
          target: new THREE.Vector3(duixiuLayout.center.x + 1.4, 4.65, duixiuLayout.center.z + 2),
        };
      }
      return {
        position: portrait ? at(8.5, 6.7, 22.8) : at(9.4, 5.35, 19.15),
        target: at(0, 2.15, 2.8),
      };
    }
    const fixedView = QINAN_VIEWS[id] ?? SHUNZHEN_VIEWS[id];
    if (fixedView) {
      const { targetY, offset, portrait } = fixedView;
      target.y = targetY;
      return {
        target,
        position: target.clone().add(new THREE.Vector3(...(camera.aspect < 0.8 ? portrait : offset))),
      };
    }
    if (id === 'shenwumen' || id === 'shenwumen-south') {
      const south = id === 'shenwumen-south';
      const portrait = camera.aspect < 0.8;
      target.y = 15.5;
      return {
        target,
        position: new THREE.Vector3(
          south ? target.x : target.x + 3,
          south && portrait ? 28 : south ? 5.4 : 8,
          target.z +
            (south
              ? portrait
                ? Math.max(55, 33 / camera.aspect)
                : 50
              : -Math.max(89, 55 / camera.aspect)),
        ),
      };
    }
    if (id in FORECOURT_SIDE_VIEWS) {
      const { side, plaza } = FORECOURT_SIDE_VIEWS[id];
      const portrait = camera.aspect < 0.8;
      const standOff = portrait ? 53 : plaza ? 46 : 39;
      target.y = portrait ? 6.5 : 6.3;
      return {
        target,
        position: new THREE.Vector3(
          target.x + side * standOff,
          portrait ? 14.5 : plaza ? 5.5 : 6.4,
          target.z + (plaza ? 3.5 : -2.8),
        ),
      };
    }
    if (WUYING_VIEWS.has(id)) {
      const portrait = camera.aspect < 0.8;
      const offset =
        id === 'wuyingmen'
          ? new THREE.Vector3(0, portrait ? 18 : 5.4, Math.max(39, 31 / camera.aspect))
          : id === 'wuying-jingsi'
            ? new THREE.Vector3(43, 30, -36).multiplyScalar(Math.max(1, 0.7 / camera.aspect))
            : new THREE.Vector3(
                0,
                portrait ? 16 : 1.6,
                portrait ? Math.max(44, 25 / camera.aspect) : 32.5,
              );
      return { target, position: target.clone().add(offset) };
    }
    if (id in WENHUA_VIEWS) {
      const [x, y, z] = WENHUA_VIEWS[id];
      const portrait = camera.aspect < 0.8;
      if (id === 'wenyuange') {
        target.y = portrait ? 6.5 : 5.95;
        target.z += 3;
        return {
          target,
          position: new THREE.Vector3(target.x + (portrait ? 4.8 : x), portrait ? 18 : y, target.z + (portrait ? 31 : z - 3)),
        };
      }
      const scale = portrait && id !== 'zhujingdian' ? Math.min(1.3, 0.72 / camera.aspect) : 1;
      const lift = portrait ? (id === 'zhujingdian' ? 2.8 : 6.5) : 0;
      return {
        target,
        position: target.clone().add(new THREE.Vector3(x * scale, y + lift, z * scale)),
      };
    }
    if (id === 'jiaotaidian') {
      const offset =
        camera.aspect < 0.8
          ? new THREE.Vector3(44, 25, 28).multiplyScalar(Math.max(1, 0.63 / camera.aspect))
          : new THREE.Vector3(9, -1.5, 27);
      return { target, position: target.clone().add(offset) };
    }
    const direction = new THREE.Vector3(0.45, id === 'jinshui' ? 0.95 : 0.55, 1).normalize();
    const building = palaceBuildingViews.find(({ viewId }) => viewId === id);
    const distance =
      (building
        ? Math.max(building.width, building.depth) * 2.1
        : id in PRECINCT_VIEWS
          ? 460
          : 185) * Math.max(1, 0.85 / camera.aspect);
    return { target, position: target.clone().addScaledVector(direction, distance) };
  }

  function moveTo(next, animate = true) {
    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(next.position);
      controls.target.copy(next.target);
      controls.update();
      tween = null;
      return;
    }
    tween = {
      start: performance.now(),
      from: camera.position.clone(),
      to: next.position,
      fromTarget: controls.target.clone(),
      toTarget: next.target,
    };
  }

  const viewFieldOfView = (id) =>
    ({
      'kunning-rear': 86,
      kunningmen: 62,
      'kunningmen-south': 62,
      'imperial-garden-south': 66,
      qinandian: camera.aspect < 0.8 ? 84 : 62,
      'qinan-east': camera.aspect < 0.8 ? 74 : 55,
      'qinan-rear': camera.aspect < 0.8 ? 74 : 55,
      'qinan-eaves': camera.aspect < 0.8 ? 70 : 59,
      duixiushan: camera.aspect < 0.8 ? 82 : 61,
      'duixiu-summit': camera.aspect < 0.8 ? 83 : 69,
      fubiting: camera.aspect < 0.8 ? 75 : 57,
      'fubi-bridge': camera.aspect < 0.8 ? 89 : 63,
      'fubi-outlook': camera.aspect < 0.8 ? 82 : 64,
      shunzhenmen: camera.aspect < 0.8 ? 88 : 53,
      'shunzhen-oblique': camera.aspect < 0.8 ? 76 : 53,
      'shunzhen-court': camera.aspect < 0.8 ? 92 : 73,
      'shunzhen-eaves': camera.aspect < 0.8 ? 74 : 58,
      zunyimen: camera.aspect < 0.8 ? 83 : 61,
      'yangxin-court': camera.aspect < 0.8 ? 78 : 62,
      yangxinmen: camera.aspect < 0.8 ? 86 : 63,
      'yangxin-screen': camera.aspect < 0.8 ? 86 : 60,
      jiulongbi: camera.aspect < 0.8 ? 91 : 66,
      huangjimen: camera.aspect < 0.8 ? 77 : 52,
      ningshoumen: camera.aspect < 0.8 ? 93 : 64,
      huangjidian: camera.aspect < 0.8 ? 99 : 68,
      ningshougong: camera.aspect < 0.8 ? 108 : 68,
      yangxingmen: camera.aspect < 0.8 ? 86 : 61,
      yangxingdian: camera.aspect < 0.8 ? 94 : 65,
      leshoutang: camera.aspect < 0.8 ? 107 : 70,
      yihexuan: camera.aspect < 0.8 ? 111 : 74,
      changyinge: camera.aspect < 0.8 ? 91 : 69,
      yueshilou: camera.aspect < 0.8 ? 101 : 65,
      xiqingmen: camera.aspect < 0.8 ? 98 : 66,
      guhuaxuan: camera.aspect < 0.8 ? 99 : 69,
      xishangting: camera.aspect < 0.8 ? 108 : 74,
      jingyunmen: camera.aspect < 0.8 ? 102 : 65,
      longzongmen: camera.aspect < 0.8 ? 102 : 65,
      'tiren-pavilion': camera.aspect < 0.8 ? 101 : 64,
      'hongyi-pavilion': camera.aspect < 0.8 ? 101 : 64,
      zhenfeijing: camera.aspect < 0.8 ? 100 : 69,
      zhenshunmen: camera.aspect < 0.8 ? 91 : 66,
      shenwumen: 39,
      'shenwumen-south': camera.aspect < 0.8 ? 76 : 58,
      wuyingdian: camera.aspect < 0.8 ? 69 : 58,
      wuyingmen: 57,
      'wuying-jingsi': 54,
      wenhuamen: camera.aspect < 0.8 ? 71 : 58,
      wenhuadian: camera.aspect < 0.8 ? 73 : 62,
      zhujingdian: camera.aspect < 0.8 ? 89 : 72,
      benrendian: camera.aspect < 0.8 ? 82 : 67,
      jiyidian: camera.aspect < 0.8 ? 82 : 67,
      wenyuange: camera.aspect < 0.8 ? 101 : 87,
      xiehemen: camera.aspect < 0.8 ? 77 : 52,
      'xiehemen-east': camera.aspect < 0.8 ? 78 : 56,
      xihemen: camera.aspect < 0.8 ? 77 : 52,
      'xihemen-west': camera.aspect < 0.8 ? 78 : 56,
      jiaotaidian: 55,
      yanxigong: camera.aspect < 0.8 ? 104 : 66,
      ciningmen: camera.aspect < 0.8 ? 97 : 72,
      'northwest-corner-tower': camera.aspect < 0.8 ? 57 : 44,
      'northwest-moat-outlook': camera.aspect < 0.8 ? 38 : 29,
      'southeast-corner-tower': camera.aspect < 0.8 ? 57 : 44,
      wumen: camera.aspect < 0.8 ? 86 : 49,
      'wumen-north': camera.aspect < 0.8 ? 117 : 56,
      taihemen: camera.aspect < 0.8 ? 87 : 53,
      'taihe-lion': camera.aspect < 0.8 ? 62 : 39,
      taihedian: camera.aspect < 0.8 ? 79 : 43,
      'taihe-crane': camera.aspect < 0.8 ? 82 : 48,
      'taihe-measure': camera.aspect < 0.8 ? 66 : 40,
      'southeast-wall-outlook': camera.aspect < 0.8 ? 53 : 40,
      donghuamen: camera.aspect < 0.8 ? 70 : 34,
      'donghua-inner': camera.aspect < 0.8 ? 77 : 43,
      'donghua-ramp': camera.aspect < 0.8 ? 70 : 54,
      'donghua-north-wall': camera.aspect < 0.8 ? 58 : 45,
      'northeast-corner-tower': camera.aspect < 0.8 ? 57 : 44,
      'northeast-corner-inner': camera.aspect < 0.8 ? 57 : 44,
      'northeast-moat-outlook': camera.aspect < 0.8 ? 38 : 29,
      xihuamen: camera.aspect < 0.8 ? 70 : 37,
      'xihua-inner': camera.aspect < 0.8 ? 77 : 48,
      'xihua-guard-room': camera.aspect < 0.8 ? 84 : 52,
      'southwest-corner-tower': camera.aspect < 0.8 ? 57 : 44,
      'southwest-corner-inner': camera.aspect < 0.8 ? 57 : 44,
      'southwest-moat-outlook': camera.aspect < 0.8 ? 38 : 29,
      'cining-garden': camera.aspect < 0.8 ? 67 : 51,
      lanshengmen: camera.aspect < 0.8 ? 65 : 44,
      linxiting: camera.aspect < 0.8 ? 68 : 47,
      'linxi-bridge': camera.aspect < 0.8 ? 65 : 44,
      xianruoguan: camera.aspect < 0.8 ? 81 : 62,
    })[id] ?? (sidePalaceGateViews.has(id) || id in sidePalaceViews || id in LOCAL_COURT_VIEWS ? (camera.aspect < 0.8 ? 94 : 66) : 38);

  const viewNear = (id) => FUBI_VIEWS.has(id) ? 0.22 :
    id in SHUNZHEN_VIEWS || id in LOCAL_COURT_VIEWS ||
    id in sidePalaceViews || sidePalaceGateViews.has(id) || DUIXIU_VIEWS.has(id) ? 0.45 :
    WUYING_VIEWS.has(id) ||
    id in FORECOURT_SIDE_VIEWS ||
    id in WENHUA_VIEWS ||
    id in QINAN_VIEWS ||
    ['kunning-rear', 'kunningmen', 'kunningmen-south', 'imperial-garden-south'].includes(id)
      ? 2
      : 12;

  function selectView(id, { animate = true } = {}) {
    if (!mounted) return false;
    const upwardView =
      id === 'shenwumen' || id === 'shenwumen-south' || id === 'qinan-eaves' || id === 'duixiushan' || id === 'fubi-outlook' ||
      id in SHUNZHEN_VIEWS || id in LOCAL_COURT_VIEWS || id in sidePalaceViews;
    controls.maxPolarAngle = Math.PI * (upwardView ? 0.61 : 0.49);
    camera.fov = viewFieldOfView(id);
    camera.near = viewNear(id);
    camera.updateProjectionMatrix();
    currentView = id;
    markers.forEach(({ element }, key) => {
      element.classList.toggle('is-active', key === id);
      element.setAttribute('aria-pressed', String(key === id));
    });
    moveTo(view(id), animate);
    onHotspot?.(id === 'overview' ? null : id);
    return true;
  }

  function resetView() {
    return selectView('overview');
  }

  function enterWalk() {
    if (!mounted || disposed || walking) return false;
    const precinct = WALK_PRECINCTS[currentView] ?? 'kunning';
    if (precinct !== walkPrecinct) {
      walk?.dispose();
      const building = (id) => palaceBuildingViews.find((spec) => spec.id === id);
      const navigation =
        precinct === 'wumen'
          ? createWumenNavigation(building('wumen'), taiheGate)
          : precinct === 'xiehe'
          ? createXieheNavigation(building('xiehe-gate'))
          : precinct === 'xihe'
            ? createXiheNavigation(building('xihe-gate'))
            : precinct === 'wenyuan'
              ? createWenyuanNavigation(building('wenyuan-pavilion'), building('wenhua-zhujing-hall'))
              : precinct === 'shunzhen'
                ? createShunzhenNavigation()
                : precinct === 'yangxin'
                  ? createYangxinNavigation()
                  : precinct.startsWith('ningshou-')
                    ? createNingshouNavigation(precinct.slice('ningshou-'.length))
                    : precinct.startsWith('east-six-')
                      ? createEastSixNavigation(precinct.slice('east-six-'.length))
                      : precinct === 'jingyun-plaza'
                        ? createJingyunNavigation()
                        : precinct === 'donghua-wall'
                          ? createDonghuaNavigation()
                          : precinct === 'northeast-wall'
                            ? createNortheastWallNavigation()
                            : precinct === 'xihua'
                              ? createXihuaNavigation()
                              : precinct === 'cining-garden'
                                ? createCiningGardenNavigation()
                                : precinct === 'duixiu' || precinct === 'fubi'
                                  ? createDuixiuNavigation()
                                  : createKunningNavigation(building('kunning-palace'), building('kunning-gate'));
      walk = createWalkControls({
        camera,
        element: renderer.domElement,
        document,
        window,
        navigation,
        spawn: { qinan: navigation.qinanSpawn, fubi: fubiSpawn }[precinct] ?? navigation.spawn,
        onChange: handleWalkState,
      });
      walkPrecinct = precinct;
    }
    tween = null;
    savedWalkView = { position: camera.position.clone(), target: controls.target.clone() };
    controls.enabled = false;
    walk.enter({ touch: window.matchMedia('(pointer: coarse)').matches });
    return true;
  }

  function exitWalk() {
    walk?.exit();
    if (savedWalkView && !walking) {
      camera.position.copy(savedWalkView.position);
      controls.target.copy(savedWalkView.target);
      controls.update();
      savedWalkView = null;
    }
    return true;
  }
  function setImmersive(value) {
    immersive = value;
    exhibitUI?.setImmersive(value);
  }

  function handleWalkState(state) {
    walking = state.mode === 'walking';
    controls.enabled = !walking;
    camera.fov = walking ? 65 : viewFieldOfView(currentView);
    camera.near = walking ? 0.08 : viewNear(currentView);
    camera.far = walking ? 360 : 6000;
    camera.updateProjectionMatrix();
    if (!walking && savedWalkView) {
      camera.position.copy(savedWalkView.position);
      controls.target.copy(savedWalkView.target);
      controls.update();
      savedWalkView = null;
    }
    renderer?.domElement.setAttribute(
      'aria-label',
      walking
        ? `${WALK_NAMES[walkPrecinct]}第一人称行走。${window.matchMedia('(pointer: coarse)').matches ? '拖动画面转向，按住屏幕方向键移动' : 'WASD或方向键移动，鼠标环视，Esc返回'}`
        : '拖动旋转，滚轮缩放，Shift 加左键平移',
    );
    onWalk({ ...state, walking });
  }

  function placeLabels() {
    const { clientWidth: width, clientHeight: height } = container;
    const rearView = currentView === 'qianqing-rear';
    const kunningRearView = currentView === 'kunning-rear';
    const innerPalaceView = currentView === 'qianqinggong';
    const kunningGateView = currentView === 'kunningmen' || currentView === 'kunningmen-south';
    const shenwuGateView = currentView === 'shenwumen' || currentView === 'shenwumen-south';
    const focusLabel =
      kunningRearView ||
      kunningGateView ||
      shenwuGateView ||
      currentView in FORECOURT_SIDE_VIEWS ||
      WUYING_VIEWS.has(currentView) ||
      currentView in WENHUA_VIEWS ||
      currentView in QINAN_VIEWS ||
      currentView in SHUNZHEN_VIEWS ||
      currentView in LOCAL_COURT_VIEWS ||
      sidePalaceGateViews.has(currentView) ||
      currentView === 'duixiushan' ||
      currentView === 'imperial-garden-south';
    const selected = markers.get(
      rearView
        ? 'qianqingmen'
        : kunningRearView
          ? 'kunninggong'
          : kunningGateView
            ? 'kunningmen'
            : shenwuGateView
              ? 'shenwumen'
              : currentView in QINAN_VIEWS
                ? 'qinandian'
                : currentView in SHUNZHEN_VIEWS
                  ? 'shunzhenmen'
                  : (FORECOURT_SIDE_VIEWS[currentView]?.marker ?? YANGXIN_VIEWS[currentView]?.marker ?? currentView),
    );
    const zoom =
      overviewDistance > 0
        ? overviewDistance / Math.max(camera.position.distanceTo(controls.target), 1)
        : 1;
    const maxTier =
      zoom >= LABEL_ZOOM_TERTIARY ? 3 : zoom >= LABEL_ZOOM_SECONDARY ? 2 : 1;
    const placed = [];
    const inOrder = selected
      ? [selected, ...Array.from(markers.values()).filter((label) => label !== selected).sort(byLabelTier)]
      : Array.from(markers.values()).sort(byLabelTier);
    for (const { element, marker, tier } of inOrder) {
      projected.copy(marker.position).project(camera);
      const x = ((1 + projected.x) * width) / 2;
      const y = ((1 - projected.y) * height) / 2;
      marker.visible =
        !walking &&
        (focusLabel ? marker === selected?.marker : tier <= maxTier) &&
        (!rearView || marker.position.z <= selected.marker.position.z) &&
        (!innerPalaceView || marker.position.z >= selected.marker.position.z) &&
        projected.z >= -1 &&
        projected.z <= 1 &&
        x >= 0 &&
        x <= width &&
        y >= 0 &&
        y <= height;
      if (!marker.visible) continue;
      const w = element.offsetWidth;
      const h = element.offsetHeight;
      if (!w || !h) continue;
      const offset = LABEL_OFFSETS.find(([dx, dy]) => {
        const left = x - w / 2 + dx;
        const top = y - h + dy;
        const right = left + w;
        const bottom = top + h;
        if (left < 0 || top < 0 || right > width || bottom > height) return false;
        if (
          placed.some(
            (box) =>
              left < box.right + 3 &&
              right > box.left - 3 &&
              top < box.bottom + 3 &&
              bottom > box.top - 3,
          )
        )
          return false;
        placed.push({ left, top, right, bottom });
        return true;
      });
      // 没有空位时宁可暂时隐藏，也不把名称叠在一起。
      if (!offset) {
        marker.visible = false;
        continue;
      }
      const [dx, dy] = offset;
      marker.center.set(0.5 - dx / w, 1 - dy / h);
      element.style.setProperty('--palace-label-leader', `${Math.hypot(dx, dy)}px`);
      element.style.setProperty('--palace-label-angle', `${Math.atan2(-dy, -dx)}rad`);
    }
  }

  function animate(time) {
    if (!mounted || disposed) return;
    shell.request(animate);
    const dt = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.05) : 0;
    lastFrameTime = time;
    if (tween) {
      const p = THREE.MathUtils.clamp((time - tween.start) / 900, 0, 1);
      const e = p * p * (3 - 2 * p);
      camera.position.lerpVectors(tween.from, tween.to, e);
      controls.target.lerpVectors(tween.fromTarget, tween.toTarget, e);
      if (p === 1) tween = null;
    }
    if (walking) walk?.update(dt);
    else if (!savedWalkView) controls.update(roam.update(time));
    const ready = refinement.update(
      controls.target,
      camera.position.distanceToSquared(controls.target) < DETAIL_DISTANCE ** 2,
      Boolean(tween),
    );
    if (ready !== detailLoaded) {
      detailLoaded = ready;
      container.dataset.detailReady = String(ready);
    }
    exhibitUI?.update({ walking });
    compass?.update(camera);
    renderer.render(scene, camera);
    placeLabels();
    labels.render(scene, camera);
  }

  function measureOverviewDistance() {
    const overview = view('overview');
    overviewDistance = overview.position.distanceTo(overview.target);
  }

  function updateViewport() {
    if (!resizeSceneViewport({ container, camera, renderer, labels })) return;
    const { clientWidth: width, clientHeight: height } = container;
    if (width <= 650) {
      camera.setViewOffset(width, height, 0, -height * 0.06, width, height);
    }
    measureOverviewDistance();
  }

  function resize() {
    if (!mounted) return;
    updateViewport();
    if (
      !walking &&
      (currentView === 'shenwumen-south' ||
        currentView === 'wuyingdian' ||
        currentView in FORECOURT_SIDE_VIEWS ||
        currentView in WENHUA_VIEWS ||
        currentView in QINAN_VIEWS ||
        currentView in SHUNZHEN_VIEWS ||
        currentView in LOCAL_COURT_VIEWS ||
        currentView in sidePalaceViews ||
        sidePalaceGateViews.has(currentView) ||
        DUIXIU_VIEWS.has(currentView) ||
        FUBI_VIEWS.has(currentView))
    ) {
      camera.fov = viewFieldOfView(currentView);
      camera.updateProjectionMatrix();
    }
    if (!tween && !savedWalkView) moveTo(view(currentView), false);
  }

  function mount() {
    if (mounted || disposed) return;
    container.dataset.detailReady = 'false';
    scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_COLORS.paper);
    camera = new THREE.PerspectiveCamera(38, 1, 12, 6000);
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.domElement.className = 'palace-canvas';
    renderer.domElement.setAttribute('aria-label', '拖动旋转，滚轮缩放，Shift 加左键平移');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.97;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    container.append(renderer.domElement);
    labels = new CSS2DRenderer();
    labels.domElement.className = 'palace-label-overlay';
    container.append(labels.domElement);
    compass = createCompass(container, { reference: 'model' });
    model = createPalaceMuseumModel({ detail: 'coarse' });
    refinement = createPalaceRefinement(model.detailJobs);
    scene.add(model.group);
    bounds.setFromObject(model.group);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const extent = Math.max(size.x, size.z);
    const hemi = new THREE.HemisphereLight('#e8f0fa', '#44453c', 1.58);
    const key = new THREE.DirectionalLight('#fff7e9', 2.25);
    key.position.copy(center).add(new THREE.Vector3(-extent, extent * 1.8, extent));
    key.target.position.copy(center);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = key.shadow.camera.bottom = -extent;
    key.shadow.camera.right = key.shadow.camera.top = extent;
    key.shadow.camera.far = extent * 4;
    key.shadow.normalBias = 0.6;
    key.shadow.bias = -0.00025;
    scene.add(hemi, key, key.target);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 8;
    controls.maxDistance = extent * 4;
    controls.maxPolarAngle = Math.PI * 0.49;
    const cancelTween = () => {
      tween = null;
    };
    controls.addEventListener('start', cancelTween);
    removePan = enableShiftPan(controls);
    exhibitUI = createExhibitControls({
      container,
      scene,
      renderer,
      controls,
      onImmersive: setImmersive,
      themeOptions: {
        sunsetFog: new THREE.Fog(SCENE_COLORS.dayFog, extent * 0.7, extent * 3.5),
        sunsetWater: model.group.getObjectByName('palace-river-water-surface').material,
      },
    });
    roam = createAutoRoam({
      controls,
      container,
      canRoam: () => !tween && currentView === 'overview' && !immersive,
    });
    function addLabel(id, name, point, tier = labelTier(id)) {
      const tag = document.createElement('button');
      tag.type = 'button';
      tag.className = 'palace-label';
      tag.textContent = name;
      tag.setAttribute('aria-label', `查看${name}`);
      tag.addEventListener('click', () => selectView(id));
      const marker = new CSS2DObject(tag);
      marker.position.copy(point);
      marker.center.set(0.5, 1);
      scene.add(marker);
      markers.set(id, { element: tag, marker, tier });
    }
    palaceBuildingViews.forEach(({ id, viewId, name, center }) => {
      const building = model.group.getObjectByName(`palace-architecture-${id}`);
      const roofY = new THREE.Box3().setFromObject(building).max.y;
      addLabel(viewId, name, new THREE.Vector3(center.x, roofY + 2, center.z));
    });
    addLabel('jinshui', '内金水桥', viewTarget('jinshui', bounds));
    const gardenPoint = viewTarget('imperial-garden-south', bounds);
    gardenPoint.y = 11.2;
    addLabel('imperial-garden-south', '御花园', gardenPoint);
    mounted = true;
    resize();
    shell.observeResize(container, resize);
    shell.request(animate);
    selectView('overview', { animate: false });
  }

  async function reveal() {
    if (!renderer || disposed) return false;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      renderer.domElement.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 480,
        easing: 'ease-out',
      });
    }
    return true;
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    mounted = false;
    shell.dispose();
    removePan?.();
    roam?.dispose();
    walk?.dispose();
    exhibitUI?.dispose();
    controls?.dispose();
    compass?.dispose();
    refinement?.dispose();
    model?.dispose?.();
    renderer?.dispose();
    renderer?.forceContextLoss?.();
    renderer?.domElement?.remove();
    labels?.domElement?.remove();
    scene?.clear();
    delete container.dataset.detailReady;
    markers.clear();
  }
  return {
    mount,
    reveal,
    dispose,
    selectView,
    resetView,
    setImmersive,
    enterWalk,
    exitWalk,
    setWalkDirection: (direction, active) => walk?.setDirection(direction, active),
  };
}
