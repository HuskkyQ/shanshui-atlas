import { planPoint, planRect } from './layout.js';

const axis = 1044;
const floor = 0.055;
const frontGate = {
  ...planPoint(axis, 941.5),
  width: 18, depth: 3.6, opening: 3.7, sideOpening: 3.0, sideOffset: 5.65,
  floor: 0.48, stairRun: 1.65, wallHeight: 7.6,
};
const dragonWall = {
  ...planPoint(axis, 996.5),
  width: 29.4, depth: 0.45, height: 3.5, railDistance: 1.38,
};
const terraceY = 1.38;
const northGate = {
  ...planPoint(axis, 825.5),
  width: 37.5, depth: 17, opening: 6.2, frontage: 25,
};
const huangjiHall = { ...planPoint(axis, 715), width: 53, depth: 25 };
const ningshouHall = { ...planPoint(axis, 644), width: 43, depth: 19 };
const frontCourt = planRect(958, 941, 1132, 995.3);
const secondCourt = planRect(979, 829.5, 1109, 942.5);
const trees = [
  [971, 958], [978, 983], [1118, 955], [1114, 984],
  [994, 853], [994, 879], [998, 908], [988, 928],
  [1092, 851], [1098, 877], [1090, 902], [1101, 926],
].map(([x, z]) => planPoint(x, z));
const vats = [-4.15, 4.15].map((dx) => ({ x: frontGate.x + dx, z: frontGate.z + 4.8 }));

export const ningshouPlan = {
  floor,
  frontGate,
  dragonWall,
  northGate,
  huangjiHall,
  ningshouHall,
  terraceY,
  frontCourt,
  secondCourt,
  trees,
  vats,
};

const frontGateRect = [1030.5, 938.5, 1057.5, 944.5];
const dragonWallRect = [1022, 995.25, 1066, 997.75];
export const ningshouEntranceBuildings = [
  {
    id: 'huangji-gate', viewId: 'huangjimen', name: '皇极门', inscription: '皇極門',
    rect: frontGateRect, roofWidth: frontGate.width, roofDepth: frontGate.depth,
    baseHeight: frontGate.floor, wallHeight: frontGate.wallHeight, roofRise: 0.8,
    variant: 'huangji-gate', entrance: frontGate,
    description: '宁寿宫区正门。三座琉璃券门嵌入宫墙，上覆七座大小门楼，南与九龙壁相对。',
  },
  {
    id: 'nine-dragon-wall', viewId: 'jiulongbi', name: '九龙壁',
    rect: dragonWallRect, roofWidth: dragonWall.width, roofDepth: dragonWall.depth,
    baseHeight: 0, wallHeight: dragonWall.height, roofRise: 0.65,
    variant: 'nine-dragon-wall', yaw: Math.PI, screen: dragonWall,
    description: '皇极门南面的单面琉璃影壁。九条彩龙浮雕立于海水江崖之上，下承汉白玉须弥座。',
  },
];

export const ningshouMainBuildings = [
  {
    id: 'ningshou-gate', viewId: 'ningshoumen', name: '宁寿门', inscription: '寧壽門',
    rect: [1014, 810, 1074, 841], roofWidth: northGate.width, roofDepth: northGate.depth,
    baseHeight: terraceY, wallHeight: 5.6, roofRise: 3.4, bays: 5, depthBays: 3,
    variant: 'ningshou-gate', entrance: northGate,
    description: '宁寿宫区第二道宫门。单檐歇山门楼立于白石台基，两侧接八字琉璃影壁，门后高甬道通向皇极殿。',
  },
  {
    id: 'huangji-hall', viewId: 'huangjidian', name: '皇极殿', inscription: '皇極殿',
    rect: [1003, 694, 1085, 736], roofWidth: huangjiHall.width, roofDepth: huangjiHall.depth,
    columnWidth: 46, columnDepth: 19.8, baseHeight: terraceY, wallHeight: 6.4, roofRise: 5.8,
    roofType: 'hip', eaves: 2, bays: 9, depthBays: 5, variant: 'ningshou-hall',
    frontDeck: 0, frontSteps: [], doorBays: 3,
    description: '宁寿宫区前朝正殿。九间重檐庑殿，南檐出廊，前设白石月台，与宁寿门、宁寿宫共用高台。',
  },
  {
    id: 'ningshou-palace', viewId: 'ningshougong', name: '宁寿宫', inscription: '寧壽宮',
    rect: [1009, 629, 1079, 659], roofWidth: ningshouHall.width, roofDepth: ningshouHall.depth,
    columnWidth: 37.5, columnDepth: 13.5, baseHeight: terraceY, wallHeight: 5, roofRise: 4.2,
    roofType: 'gableHip', eaves: 1, bays: 7, depthBays: 3, variant: 'ningshou-hall',
    frontDeck: 0, frontSteps: [], doorBays: 3, frontDoorIndex: 5,
    description: '皇极殿以北的后殿。七间单檐歇山顶，东次间开门，殿前铺有石板和砖地。',
  },
];

const x = frontGate.x;
const rect = (west, north, east, south) => ({ min: { x: west, z: north }, max: { x: east, z: south } });
const gateDeck = rect(x - 21.2, northGate.z - 9.3, x + 21.2, northGate.z + 10);
const hallDeck = rect(x - 31.3, huangjiHall.z - 14, x + 31.3, huangjiHall.z + 21.3);
const palaceDeck = rect(x - 25.7, ningshouHall.z - 11, x + 25.7, ningshouHall.z + 13.6);
const eastWalk = rect(x - 5.2, hallDeck.max.z, x + 5.2, gateDeck.min.z);
const innerWalk = rect(x - 10.4, palaceDeck.max.z, x + 10.4, hallDeck.min.z);
const gateSteps = [-9.15, 9.15].map((offset) =>
  rect(x + offset - 2.65, gateDeck.max.z, x + offset + 2.65, gateDeck.max.z + 5.4),
);
const wingSteps = [-1, 1].map((side) => ({
  side,
  ...rect(
    x + (side > 0 ? hallDeck.max.x - x : hallDeck.min.x - x - 4.9), hallDeck.max.z - 8.6,
    x + (side > 0 ? hallDeck.max.x - x + 4.9 : hallDeck.min.x - x), hallDeck.max.z - 4,
  ),
}));
export const ningshouTerrace = { gateDeck, hallDeck, palaceDeck, eastWalk, innerWalk, gateSteps, wingSteps, y: terraceY };
