import * as THREE from 'three';
import { qianqingCourtRanges, qinanHallRect } from './plan-inner.js';
import { createPalaceArchitecture, disposePalaceArchitecture } from './architecture.js';
import { qianqingGatePlatform } from './qianqing-gate-platform.js';
import { innerPalaceTerraceHeight, qianqingCausewayHeight } from './qianqing-palace-platform.js';
import { wenhuaPlan } from './wenhua-court.js';
import { wenyuanPlan } from './wenyuan-pavilion.js';
import { xiehePlan, xihePlan } from './xiehe-gate.js';
import { xiehePlatform, xihePlatform } from './xiehe-platform.js';
import { tianyiGateFloor } from './garden-south-layout.js';
import { qinanPlatform } from './qinan-hall.js';
import { shunzhenGateRect } from './shunzhen-layout.js';
import { duixiuLayout, duixiuRect } from './duixiu-layout.js';
import { fubiLayout, fubiPavilionRect } from './fubi-layout.js';
import { sidePalaceBuildings } from './side-palace-plan.js';
import { sidePalaceGates } from './side-palace-gates-plan.js';
import { yangxinGateBuildings } from './yangxin-layout.js';
import { ningshouEntranceBuildings, ningshouMainBuildings } from './ningshou-layout.js';
import { ningshouRearBuildings } from './ningshou-rear-layout.js';
import { ningshouTheatreBuildings } from './ningshou-theatre-layout.js';
import { ningshouGardenBuildings } from './ningshou-garden-layout.js';
import { ningshouSideGateBuildings } from './ningshou-side-gates-layout.js';
import { ningshouZhenshunBuildings } from './ningshou-zhenshun-layout.js';
import { ningshouWellBuilding } from './ningshou-well.js';
import { qianqingPlazaGates } from './qianqing-plaza-gates.js';
import { twinPavilionBuildings } from './twin-pavilions-layout.js';
import { imperialGardenTwinPavilions } from './imperial-garden-twin-pavilions-plan.js';
import { imperialGardenNorthBuildings } from './imperial-garden-north-plan.js';
import { gardenZhaiXuanBuildings } from './garden-zhaixuan-layout.js';
import { northwestCornerTower } from './northwest-corner-tower-layout.js';
import { southeastCornerMassingRect, southeastCornerTower } from './southeast-corner-tower-layout.js';
import { donghuaGate, donghuaMassingRect } from './donghua-gate-layout.js';
import { northeastCornerMassingRect, northeastCornerTower } from './northeast-corner-tower-layout.js';
import { southwestCornerMassingRect, southwestCornerTower } from './southwest-corner-tower-layout.js';
import { xihuaGate, xihuaMassingRect } from './xihua-gate-layout.js';
import { ciningGardenPlan, lanshengGate, linxiPavilion, xianruoHall } from './cining-garden-layout.js';
import layout, {
  planPoint,
  planRect,
  taiheSideGatePlans,
  taiheGalleryPlans,
  taiheHallSideGatePlans,
  terraceTierOutline,
  wumenWingSouth,
  zhongheHallRect,
} from './layout.js';

// Positions and roof envelopes remain tied to the visitor plan. Heights and
// decorative proportions are illustrative; structural types follow museum entries.
const definitions = [
  northwestCornerTower,
  southeastCornerTower,
  donghuaGate,
  northeastCornerTower,
  southwestCornerTower,
  xihuaGate,
  xianruoHall,
  linxiPavilion,
  {
    id: 'wumen',
    viewId: 'wumen',
    name: '午门',
    rect: [546, 1649, 650, 1684],
    wallHeight: 7,
    roofRise: 6.6,
    roofType: 'hip',
    eaves: 2,
    bays: 9,
    depthBays: 5,
    gatePassages: 3,
    gateBaseHeight: 12,
    gateBaseWidth: 2 * planPoint(667, 0).x,
    gateFrontRectangular: true,
    gateSpacingBays: 2,
    gateWidthBays: 0.8,
    gateMiddleScale: 1.25,
    roofWidth: 60.05 / 0.84,
    roofDepth: 25 / 0.76,
    baseHeight: 0,
    description: '南面三道方门，东西掖门从翼台内侧转向北，背面合为五券。正楼两侧设钟鼓亭，马道沿城台外侧登顶。',
  },
  {
    id: 'taihe-gate',
    viewId: 'taihemen',
    name: '太和门',
    rect: [546, 1434, 650, 1475],
    wallHeight: 7.8,
    roofRise: 6.3,
    roofType: 'gableHip',
    eaves: 2,
    bays: 9,
    depthBays: 4,
    gatePassages: 3,
    baseHeight: 2.7,
    roofColor: '#be8a3e',
    trimColor: '#d5b16b',
    description:
      '九开间重檐歇山门殿，明间加宽、前廊开敞，门扇内退；西接贞度门，东接昭德门，两旁连庑相贯。',
  },
  {
    id: 'taihe-hall',
    viewId: 'taihedian',
    name: '太和殿',
    rect: [530, 1148, 666, 1193],
    ground: layout.terrace.height,
    wallHeight: 7.4,
    roofRise: 8.87,
    roofType: 'hip',
    eaves: 2,
    bays: 11,
    depthBays: 5,
    baseHeight: 0.6,
    roofWidth: 63.96 / 0.84,
    roofDepth: 37.17 / 0.76,
    roofColor: '#be8a3e',
    trimColor: '#d5b16b',
    description:
      '十一开间重檐庑殿，南面前廊开敞，三层丹陛以御路和石阶相接。北面中央三间设格扇门，两侧为红墙与灰砖墙脚。',
  },
  {
    id: 'zhonghe-hall',
    viewId: 'zhonghedian',
    name: '中和殿',
    rect: zhongheHallRect,
    ground: layout.terrace.height,
    wallHeight: 4.65,
    roofRise: 5.2,
    roofType: 'pyramid',
    eaves: 1,
    bays: 3,
    depthBays: 3,
    baseHeight: 1.1,
    square: true,
    columnWidth: Math.sqrt(580),
    roofWidth: 32.8,
    description:
      '方形三开间，四面出廊，黄琉璃瓦攒尖顶上设鎏金宝顶。南面三间设格扇门，南北三出石阶，东西各一出。',
  },
  {
    id: 'baohe-hall',
    viewId: 'baohedian',
    name: '保和殿',
    rect: [550, 970, 646, 1005],
    ground: layout.terrace.height,
    wallHeight: 6.3,
    roofRise: 8.5,
    roofType: 'gableHip',
    eaves: 2,
    bays: 9,
    depthBays: 5,
    baseHeight: 0.6,
    depthRatio: 0.57,
    roofColor: '#c48e40',
    trimColor: '#dbaf60',
    description:
      '九开间、进深五间，明间宽、两端梢间窄。前檐红柱后设格扇与槛窗，上覆黄琉璃瓦重檐歇山顶。',
  },
  {
    id: 'qianqing-gate',
    viewId: 'qianqingmen',
    name: '乾清门',
    rect: [562, 813, 633, 842],
    wallHeight: 8.23,
    columnWidth: 39.42,
    columnDepth: 13.76,
    roofRise: 4.7,
    roofTop: 16,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 3,
    gatePassages: 3,
    baseHeight: qianqingCausewayHeight,
    roofColor: '#bf8d42',
    description: '五开间三进深单檐歇山顶，前厅通透，后檐设三间门扇；两端为砖砌槛墙与方格窗。',
  },
  {
    id: 'qianqing-palace',
    viewId: 'qianqinggong',
    name: '乾清宫',
    rect: [545, 620, 651, 661],
    wallHeight: 8.3,
    roofRise: 8.58,
    roofType: 'hip',
    roofColor: '#bf8d42',
    eaves: 2,
    bays: 9,
    depthBays: 5,
    baseHeight: innerPalaceTerraceHeight,
    depthRatio: 0.52,
    description: '九开间重檐庑殿顶，红柱隔扇、白石栏杆与前方丹陛连成中轴。',
  },
  {
    id: 'jiaotai-hall',
    viewId: 'jiaotaidian',
    name: '交泰殿',
    rect: [562, 564, 633, 591],
    wallHeight: 5.7,
    roofRise: 6.8,
    roofType: 'pyramid',
    eaves: 1,
    bays: 3,
    depthBays: 3,
    ground: innerPalaceTerraceHeight,
    baseHeight: 0.47,
    square: true,
    roofWidth: 25,
    description: '单檐四角攒尖顶上置铜镀金宝顶，四面明间装四扇菱花隔扇，南面两侧为槛窗。',
  },
  {
    id: 'kunning-palace',
    viewId: 'kunninggong',
    name: '坤宁宫',
    rect: [544, 479, 653, 516],
    wallHeight: 7.8,
    roofRise: 6.2,
    roofType: 'hip',
    eaves: 2,
    bays: 9,
    depthBays: 5,
    ground: innerPalaceTerraceHeight,
    baseHeight: 0.44,
    entranceBay: 5,
    description:
      '重檐庑殿顶，连廊九间。南面见东一次间板门和吊搭窗，北面保留菱花隔扇与丹陛。东西穿堂连通前后庭。',
  },
  {
    id: 'kunning-gate',
    viewId: 'kunningmen',
    name: '坤宁门',
    rect: [579, 429, 617, 446],
    wallHeight: 4.7,
    roofRise: 3,
    roofType: 'gableHip',
    roofColor: '#bf8d42',
    eaves: 1,
    bays: 3,
    depthBays: 2,
    gatePassages: 1,
    baseHeight: 1.12,
    description: '御花园南口的三间单檐歇山门，北面挂匾、两侧接琉璃影壁，南面正对坤宁宫后院。',
  },
  {
    id: 'qinan-hall',
    viewId: 'qinandian',
    name: '钦安殿',
    rect: qinanHallRect,
    ground: tianyiGateFloor,
    roofWidth: 26.05,
    roofDepth: 15.12,
    wallHeight: 4.6,
    eaves: 2,
    bays: 5,
    depthBays: 3,
    baseHeight: qinanPlatform.height,
    roofColor: '#be8b40',
    description:
      '御花园中轴上的五间三进深殿宇。黄瓦重檐盝顶中央置宝顶，殿前月台以汉白玉龙纹栏杆围合。',
  },
  {
    id: 'duixiu-hill',
    viewId: 'duixiushan',
    name: '堆秀山',
    rect: duixiuRect,
    roofWidth: 5.3,
    roofDepth: 5.3,
    wallHeight: 2.75,
    roofRise: 2.15,
    roofType: 'pyramid',
    eaves: 1,
    bays: 1,
    baseHeight: duixiuLayout.summit,
    description: '御花园东北角的叠石假山。南面有题额洞门与一对石蟠龙，东西石磴通向山顶御景亭。',
  },
  {
    id: 'fubi-pavilion',
    viewId: 'fubiting',
    name: '浮碧亭',
    rect: fubiPavilionRect,
    roofWidth: 9.3,
    roofDepth: 9.3,
    wallHeight: 3.2,
    roofRise: 2.4,
    roofType: 'pyramid',
    eaves: 1,
    bays: 3,
    baseHeight: fubiLayout.deck,
    description: '方形三开间的桥上凉亭，南侧出抱厦。绿琉璃瓦镶黄边，南北各两级石阶，东西石栏下是一孔券洞。',
  },
  {
    id: 'shunzhen-gate',
    viewId: 'shunzhenmen',
    name: '顺贞门',
    rect: shunzhenGateRect,
    wallHeight: 4.35,
    roofWidth: 24.65,
    roofDepth: 4.8,
    eaves: 1,
    bays: 3,
    baseHeight: 0,
    description: '御花园北墙上的三座随墙琉璃门，各有朱漆实榻门扇和石慢道。门外隔北横街与神武门相对。',
  },
  {
    id: 'shenwu-gate',
    viewId: 'shenwumen',
    name: '神武门',
    rect: [545, 180, 650, 222],
    roofWidth: 43.1326,
    roofDepth: 19.3751,
    roofColor: '#bf8d42',
    wallHeight: 6.18,
    roofRise: 4.74,
    roofType: 'hip',
    eaves: 2,
    bays: 5,
    depthBays: 1,
    gatePassages: 3,
    gateBaseWidth: 66.4,
    gateBaseDepth: 26.57,
    gateBaseHeight: 11.6,
    gateOpeningSpacing: 10.75,
    baseHeight: 0,
    description: '紫禁城北门，城台北面三座方口通向券洞。城楼设五间和四面外廊，北檐悬神武门匾。',
  },
  {
    id: 'duanmen',
    viewId: 'duanmen-building',
    name: '端门',
    rect: [545, 1965, 647, 2015],
    wallHeight: 6.8,
    roofRise: 6,
    roofType: 'hip',
    eaves: 2,
    bays: 9,
    depthBays: 5,
    gatePassages: 3,
    gateBaseHeight: 11,
    gateBaseWidth: 150,
    baseHeight: 0,
    description: '南侧端门城楼的重檐屋顶、红色城台和三座门道。',
  },
  {
    id: 'wuying-hall',
    viewId: 'wuyingdian',
    name: '武英殿',
    rect: [235, 1409, 289, 1436],
    roofWidth: 36.8,
    roofDepth: 21.3,
    roofColor: '#be8c41',
    wallHeight: 5.55,
    roofRise: 5.15,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 3,
    baseHeight: 1.49,
    description: '外朝西路正殿，五间三进深，南出白石月台，北接通往敬思殿的工字穿廊。',
  },
  {
    id: 'wuying-gate',
    viewId: 'wuyingmen',
    name: '武英门',
    rect: [236, 1481, 288, 1507],
    roofWidth: 34.3,
    roofDepth: 15.2,
    roofColor: '#be8c41',
    wallHeight: 5.45,
    roofRise: 4.4,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 2,
    baseHeight: 1.37,
    description: '武英殿院落南门，门前有三座汉白玉桥，过门后沿石栏甬路到正殿月台。',
  },
  {
    id: 'wenhua-gate',
    viewId: 'wenhuamen',
    name: '文华门',
    rect: wenhuaPlan.gate,
    roofWidth: 36.8,
    roofDepth: wenhuaPlan.gateDepth,
    roofColor: '#c48e42',
    wallHeight: 5.25,
    roofRise: 4.65,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 2,
    baseHeight: wenhuaPlan.floor,
    description: '外朝东路文华殿院门。门前设丹陛、三组阶道和一对铜缸，过明间沿甬路登正殿月台。',
  },
  {
    id: 'xiehe-gate',
    viewId: 'xiehemen',
    name: '协和门',
    rect: xiehePlan.rect,
    yaw: Math.PI / 2,
    roofWidth: 32.4,
    roofDepth: 17.1,
    roofColor: '#c38e3f',
    wallHeight: 6.2,
    roofRise: 5.23,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 2,
    baseHeight: xiehePlatform.height,
    description:
      '太和门广场东侧的屋宇门。五开间，黄琉璃瓦单檐歇山顶，东西两侧接礓磋慢道，南北连东朝房。',
  },
  {
    id: 'xihe-gate',
    viewId: 'xihemen',
    name: '熙和门',
    rect: xihePlan.rect,
    yaw: -Math.PI / 2,
    roofWidth: 32.4,
    roofDepth: 17.1,
    roofColor: '#bc853b',
    wallHeight: 6.16,
    roofRise: 5.27,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 2,
    baseHeight: xihePlatform.height,
    description:
      '太和门广场西侧的屋宇门。西向五开间，单檐歇山顶，梢间前后设槅扇窗。经西侧礓磋慢道可向武英门前石桥。',
  },
  {
    id: 'wenhua-hall',
    viewId: 'wenhuadian',
    name: '文华殿',
    rect: wenhuaPlan.main,
    roofWidth: 38.6,
    roofDepth: 22.2,
    roofColor: '#c48e42',
    wallHeight: 5.48,
    roofRise: 5.03,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 3,
    baseHeight: wenhuaPlan.floor,
    description:
      '明清经筵讲学之所。五间三进，黄瓦歇山顶，六扇槅扇门居中，前有砖台明和月台，后接主敬殿。',
  },
  {
    id: 'wenyuan-pavilion',
    viewId: 'wenyuange',
    name: '文渊阁',
    rect: wenyuanPlan.rect,
    roofWidth: 36,
    roofDepth: 18.32,
    roofColor: '#303431',
    wallHeight: 9.53,
    roofRise: 3.62,
    roofType: 'gableHip',
    eaves: 2,
    bays: 6,
    depthBays: 3,
    baseHeight: 1.05,
    description:
      '《四库全书》藏书楼。六开间，黑琉璃瓦绿剪边，外观两层。阁前有水池和石桥，东侧是文渊阁记碑亭。',
  },
  ...sidePalaceBuildings,
];

// 院落内的后殿与配殿也是独立观察点。
const companionDefinitions = [
  lanshengGate,
  {
    id: 'wuying-jingsi-hall',
    viewId: 'wuying-jingsi',
    name: '敬思殿',
    rect: [236, 1364, 288, 1387],
    roofWidth: 36.1,
    roofDepth: 16.7,
    roofColor: '#be8c41',
    wallHeight: 5.05,
    roofRise: 4.45,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 3,
    baseHeight: 1.49,
    description: '根据馆方总平面查看武英殿后殿、连接前殿的穿廊和西北侧的浴德堂。',
  },
  {
    id: 'wenhua-zhujing-hall',
    viewId: 'zhujingdian',
    name: '主敬殿',
    rect: wenhuaPlan.rear,
    roofWidth: 37.7,
    roofDepth: wenhuaPlan.rearDepth,
    roofColor: '#b98640',
    wallHeight: 5.04,
    roofRise: 4.45,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 3,
    baseHeight: wenhuaPlan.floor,
    description: '文华殿后殿。北面中央设六扇槅扇门，两侧墙上开槛窗，南侧穿廊与正殿连成工字形。',
  },
  ...[
    ['benrendian', '本仁殿', '东', wenhuaPlan.east, -Math.PI / 2],
    ['jiyidian', '集义殿', '西', wenhuaPlan.west, Math.PI / 2],
  ].map(([viewId, name, side, rect, yaw]) => ({
    id: `wenhua-${viewId}`,
    viewId,
    name,
    rect,
    yaw,
    variant: 'wenhua-side-hall',
    roofWidth: 27.2,
    roofDepth: 10.4,
    roofColor: '#b78641',
    wallHeight: 3.85,
    roofRise: 2.7,
    roofType: 'gableHip',
    eaves: 1,
    bays: 5,
    depthBays: 3,
    baseHeight: 0.91,
    description: `文华殿${side}配殿，面向院落。五间槅扇与槛窗，下有砖砌台明和明间石阶。`,
  })),
  ...sidePalaceGates,
  ...yangxinGateBuildings,
  ...ningshouEntranceBuildings,
  ...ningshouMainBuildings,
  ...ningshouRearBuildings,
  ...ningshouTheatreBuildings,
  ...ningshouGardenBuildings,
  ...ningshouSideGateBuildings,
  ...ningshouZhenshunBuildings,
  ningshouWellBuilding,
  ...qianqingPlazaGates,
  ...twinPavilionBuildings,
  ...imperialGardenTwinPavilions,
  ...imperialGardenNorthBuildings,
  ...gardenZhaiXuanBuildings,
];

function architectureSpec(definition) {
  const { min, max } = planRect(...definition.rect);
  const width = definition.roofWidth ?? max.x - min.x;
  return {
    ...definition,
    width,
    depth:
      definition.roofDepth ??
      (definition.square
        ? width
        : definition.depthRatio
          ? width * definition.depthRatio
          : max.z - min.z),
    center: { x: (min.x + max.x) / 2, y: definition.ground ?? 0, z: (min.z + max.z) / 2 },
  };
}

export const majorBuildings = definitions.map(architectureSpec);
export const palaceBuildingViews = [
  ...majorBuildings,
  ...companionDefinitions.map(architectureSpec),
];

export const taiheSideGates = taiheSideGatePlans.map(({ id, name, rect }) => {
  const { min, max } = planRect(...rect);
  return {
    id,
    name,
    rect,
    width: max.x - min.x,
    depth: max.z - min.z,
    center: { x: (min.x + max.x) / 2, y: 0, z: (min.z + max.z) / 2 },
    wallHeight: 6.5,
    roofRise: 4.6,
    roofType: 'gableHip',
    eaves: 1,
    bays: 3,
    depthBays: 3,
    baseHeight: 2.1,
    roofColor: '#be8a3e',
    trimColor: '#d5b16b',
  };
});

export const taiheHallSideGates = taiheHallSideGatePlans.map(({ id, name, rect }) => {
  const { min, max } = planRect(...rect);
  return {
    id,
    name,
    rect,
    width: max.x - min.x,
    depth: max.z - min.z,
    center: { x: (min.x + max.x) / 2, y: 0, z: (min.z + max.z) / 2 },
    variant: 'taihe-hall-side-gate',
    wallHeight: 5.5,
    roofRise: 3.8,
    roofType: 'gableHip',
    eaves: 1,
    bays: 3,
    depthBays: 2,
    baseHeight: 2.7,
    roofColor: '#be8a3e',
    trimColor: '#d5b16b',
  };
});

// 卡墙在三台的每一级边界处升高，墙根与对应台面齐平。
export const taiheHallPartitionWalls = taiheHallSideGates.flatMap((gate, index) => {
  const side = index === 0 ? -1 : 1;
  const axisZ = gate.center.z;
  const bodyHalf = gate.width * 0.39;
  const inner = gate.center.x - side * bodyHalf;
  const outer = gate.center.x + side * bodyHalf;
  const hall = majorBuildings.find(({ id }) => id === 'taihe-hall');
  const hallEdge = side * (hall.width * 0.42 - 0.2);
  const longWallX = side < 0 ? planRect(417, 867, 437, 1437) : planRect(759, 867, 779, 1437);
  const endX = (longWallX.min.x + longWallX.max.x) / 2;
  const wall = (id, from, to, ground) => ({
    id: `taihe-hall-${side < 0 ? 'west' : 'east'}-${id}`,
    name: '太和殿分院卡墙',
    variant: 'taihe-hall-partition',
    width: Math.abs(to - from) + 0.12,
    depth: 1.2,
    wallHeight: 5.8,
    baseHeight: 0,
    center: { x: (from + to) / 2, y: ground, z: axisZ },
    roofColor: '#be8a3e',
    trimColor: '#d5b16b',
  });
  const walls = [wall('outer-wall', endX, outer, 0)];
  let previous = inner;
  let ground = 0;
  for (let tier = 0; tier < 3; tier++) {
    const outline = terraceTierOutline(tier);
    const intersections = outline.flatMap((a, i) => {
      const b = outline[(i + 1) % outline.length];
      return (a.z <= axisZ && b.z > axisZ) || (b.z <= axisZ && a.z > axisZ)
        ? [a.x + ((b.x - a.x) * (axisZ - a.z)) / (b.z - a.z)]
        : [];
    });
    const edge = side < 0 ? Math.min(...intersections) : Math.max(...intersections);
    walls.push(wall(`inner-wall-${tier + 1}`, previous, edge, ground));
    previous = edge;
    ground = (layout.terrace.height * (tier + 1)) / 3;
  }
  walls.push(wall('inner-wall-4', previous, hallEdge, ground));
  return walls;
});

export const replacedWallRects = new Set([
  '422,1438,547,1453',
  '649,1438,769,1453',
  '491,431,567,445',
  '625,431,701,445',
  '478,278,715,287',
  '192,1366,327,1375',
  '191,1376,202,1502',
  '316,1368,327,1499',
  '200,1493,322,1504',
  '842,1498,938,1507',
  '836,1300,940,1308',
]);

// Only these earlier massing roofs are removed. All surrounding courts and
// ordinary buildings retain their original positions.
export const replacedRoofRects = new Set(
  [
    ...definitions.map(({ rect }) => rect.join(',')),
    southeastCornerMassingRect,
    donghuaMassingRect,
    northeastCornerMassingRect,
    southwestCornerMassingRect,
    xihuaMassingRect,
    ...ciningGardenPlan.replacedRoofs,
    ...companionDefinitions.map(({ rect }) => rect.join(',')),
    ...sidePalaceBuildings.flatMap(({ rear }) => rear ? [rear.rect] : []),
    [411, 488, 471, 501],
    [431, 510, 466, 538],
    [415, 571, 476, 585],
    ...taiheSideGatePlans.map(({ rect }) => rect.join(',')),
    ...taiheHallSideGatePlans.map(({ rect }) => rect.join(',')),
    [562, 813, 633, 842],
    [554, 560, 563, 589],
    [631, 560, 641, 589],
    [551, 209, 646, 243],
    [494, 1628, 529, 1732],
    [667, 1628, 702, 1732],
    [482, 1723, 533, 1750],
    [660, 1723, 711, 1750],
    [485, 1995, 709, 2040],
    [38, 198, 87, 233],
    [207, 1375, 235, 1390],
    [237, 1364, 286, 1387],
    [287, 1374, 321, 1391],
    [202, 1401, 235, 1418],
    [234, 1409, 288, 1436],
    [237, 1481, 290, 1507],
    [850, 1361, 914, 1388],
    [853, 1485, 914, 1508],
    [851, 1292, 917, 1345],
    [760, 1557, 778, 1579],
    [760, 1626, 778, 1647],
    [418, 1557, 436, 1579],
    [418, 1626, 436, 1647],
  ].map((rect) => (typeof rect === 'string' ? rect : rect.join(','))),
);

export function addPalaceLandmarks(parent, { detail = 'full' } = {}) {
  const group = new THREE.Group();
  group.name = 'palace-major-buildings';
  const buildings = [];
  function add(spec, center, angle = 0) {
    const building = createPalaceArchitecture({ ...spec, detail });
    building.position.set(center.x, center.y, center.z);
    building.rotation.y = angle;
    group.add(building);
    buildings.push(building);
  }
  for (const spec of palaceBuildingViews) add(spec, spec.center, spec.yaw);
  for (const spec of taiheSideGates) add(spec, spec.center);
  for (const spec of taiheHallSideGates) add(spec, spec.center);
  for (const spec of taiheHallPartitionWalls) add(spec, spec.center);
  const gate = majorBuildings.find(({ id }) => id === 'qianqing-gate');
  const courtRanges = qianqingCourtRanges.map(({ id, rect, yaw, joinsGate, ...range }) => {
    const { min, max } = planRect(...rect);
    const eastWest = yaw === Math.PI;
    let gateJoin;
    if (joinsGate) {
      const east = (min.x + max.x) / 2 > gate.center.x;
      const side = east ? 1 : -1;
      // The lower roof reaches under the gate eaves. Its masonry and columns
      // stop at the side of the higher terrace, beyond the gate's corner post.
      const roofEnd = gate.center.x + side * (gate.columnWidth / 2 + 0.7);
      const terraceEdge = gate.center.x + side * gate.width * qianqingGatePlatform.halfWidthRatio;
      (east ? min : max).x = roofEnd;
      gateJoin = { side, wallX: (min.x + max.x) / 2 - terraceEdge };
    }
    return {
      ...range,
      id,
      gateJoin,
      yaw,
      width: eastWest ? max.x - min.x : max.z - min.z,
      depth: eastWest ? max.z - min.z : max.x - min.x,
      center: {
        x: (min.x + max.x) / 2,
        y: 0,
        z: (min.z + max.z) / 2,
      },
    };
  });
  for (const {
    id,
    name,
    width,
    depth,
    center,
    yaw,
    cornerWith,
    cornerSide,
    gateJoin,
    innerCourt,
  } of courtRanges) {
    const peer = courtRanges.find((range) => range.id === cornerWith);
    const gableEnd = peer && {
      side: cornerSide,
      ridgeX:
        (peer.center.x - center.x) * Math.cos(yaw) - (peer.center.z - center.z) * Math.sin(yaw),
      halfSpan: peer.depth / 2,
      cornerPost: yaw === Math.PI,
    };
    add(
      {
        id,
        name: name ?? (innerCourt ? '交泰殿侧庑' : '乾清门内廊房'),
        variant: 'qianqing-court-range',
        width,
        depth,
        bays: name ? 3 : Math.round(width / 3.6),
        roofType: name ? 'gableHip' : 'gable',
        roofColor: '#bd8a3d',
        gableEnd,
        gateJoin,
        innerCourt,
      },
      center,
      yaw,
    );
  }
  for (const { id, rect } of taiheGalleryPlans) {
    const { min, max } = planRect(...rect);
    const width = max.x - min.x;
    add(
      {
        id,
        name: '太和门东西连庑',
        variant: 'taihe-gallery',
        width,
        depth: max.z - min.z,
        wallHeight: 3.4,
        roofRise: 2,
        roofType: 'gable',
        eaves: 1,
        bays: Math.max(3, Math.round(width / 3.5)),
        depthBays: 1,
        baseHeight: 2.1,
        baseWidth: width,
        roofColor: '#be8a3e',
        trimColor: '#d5b16b',
        plaque: false,
      },
      { x: (min.x + max.x) / 2, y: 0, z: (min.z + max.z) / 2 },
    );
  }

  // The two perpendicular wings make Wumen a recessed courtyard gateway.
  const wumen = majorBuildings.find(({ id }) => id === 'wumen');
  for (const [side, rect] of [
    ['west', [494, 1628, 529, wumenWingSouth]],
    ['east', [667, 1628, 702, wumenWingSouth]],
  ]) {
    const { min, max } = planRect(...rect);
    const north = wumen.center.z - wumen.depth * 0.475;
    const center = { x: (min.x + max.x) / 2, y: 0, z: (north + max.z) / 2 };
    const length = max.z - north;
    const depth = max.x - min.x;
    const width = length - depth * 1.35;
    const direction = Math.sign(center.x);
    add({
      id: 'wumen-' + side + '-pavilion',
      name: side === 'east' ? '钟亭' : '鼓亭',
      width: 10.4, depth: 8.2, wallHeight: 3.9, roofRise: 2.6, roofType: 'gableHip',
      eaves: 1, bays: 3, depthBays: 1, baseHeight: 0, plaque: false,
    }, { x: direction * 40.6, y: 12.3, z: wumen.center.z });
    add(
      {
        id: `wumen-${side}-wing`,
        name: '午门侧翼',
        width,
        depth,
        wallHeight: 3.3,
        roofRise: 3.4,
        roofType: 'hip',
        eaves: 1,
        bays: 13,
        depthBays: 3,
        gateBaseHeight: 12,
        variant: 'wumen-wing',
        direction,
        gateBaseWidth: length,
        columnWidth: width - 3.4,
        baseHeight: 0,
      },
      center,
      Math.PI / 2,
    );
    for (const [end, z] of [
      ['north', north + depth / 2],
      ['south', max.z - depth / 2],
    ]) {
      add(
        {
          id: `wumen-${side}-${end}-tower`,
          name: '午门翼亭',
          width: depth * 1.05,
          depth: depth * 1.05,
          wallHeight: 4.5,
          roofRise: 5.1,
          roofType: 'pyramid',
          eaves: 2,
          bays: 3,
          depthBays: 3,
          baseHeight: 0.2,
        },
        { x: center.x, y: 12.3, z },
      );
    }
  }
  parent.add(group);
  return () => {
    buildings.forEach(disposePalaceArchitecture);
    group.removeFromParent();
  };
}
