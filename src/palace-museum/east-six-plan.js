import { planPoint, planRect } from './layout.js';

// 屋面与院墙中心来自馆方导览图，构造按《故宫东六宫区意译满文匾额初探》图五及全景细化。
const compounds = [
  {
    key: 'jingren', palace: '景仁宫', gate: '景仁门', plaque: '景仁宮', gatePlaque: '景仁門',
    axis: 745, hallZ: 636, gateZ: 675, rearZ: 610.5, west: 715, east: 780, north: 593,
    hall: { width: 26.8, depth: 11.4, base: 0.86, height: 4.38, rise: 3.45, deck: 4.25, stairs: [-3.75, 3.75], stairWidth: 3.6, doorBays: 1, rail: true },
    entrance: { width: 8.7, depth: 4.25, base: 0.34, opening: 3.1 },
    screen: { width: 6.2, depth: 0.56, distance: 5.15, type: 'stone' },
    description: '东六宫西列南端。正殿五间，黄瓦歇山，院内白石影壁与双道石阶迎向景仁门。',
    gateDescription: '景仁宫南向琉璃门。进门可见白石影壁，从两侧可绕行至正殿。',
  },
  {
    key: 'chengqian', palace: '承乾宫', gate: '承乾门', plaque: '承乾宮', gatePlaque: '承乾門',
    axis: 746.5, hallZ: 542, gateZ: 580, rearZ: 518, west: 715, east: 780, north: 503,
    hall: { width: 25.2, depth: 12.7, base: 0.64, height: 4.28, rise: 3.45, deck: 2.65, doorBays: 1 },
    entrance: { width: 8.55, depth: 4.42, base: 0.36, opening: 3.18 },
    screen: { width: 7.9, depth: 1.03, distance: 5.65, type: 'red' },
    description: '景仁宫以北的二进院。正殿五间，歇山黄瓦，明间设门，槛窗下有朱漆裙板。',
    gateDescription: '承乾宫南门，黄绿琉璃镶边和石台基。门内朱色屏风前可见院中树木。',
  },
  {
    key: 'zhongcui', palace: '钟粹宫', gate: '钟粹门', plaque: '鍾粹宮', gatePlaque: '鍾粹門',
    axis: 746.5, hallZ: 464, gateZ: 496, rearZ: 436, west: 715, east: 780, north: 416,
    hall: { width: 25.4, depth: 12.5, base: 0.67, height: 4.4, rise: 3.5, deck: 3.05, doorBays: 1 },
    entrance: { width: 8.5, depth: 4.4, base: 0.36, opening: 3.18 },
    screen: { width: 5.3, depth: 1.24, distance: 5.1, type: 'green' },
    description: '东六宫西列北端。正殿五间、前出廊，黄瓦歇山下绘苏式彩画。',
    gateDescription: '钟粹宫南门。琉璃镶边的正门以内设带顶的青绿木屏门。',
  },
  {
    key: 'yonghe', palace: '永和宫', gate: '永和门', plaque: '永和宮', gatePlaque: '永和門',
    axis: 830.5, hallZ: 541, gateZ: 580, rearZ: 517, west: 802, east: 869, north: 503,
    hall: { width: 25.9, depth: 13.3, base: 0.82, height: 4.4, rise: 3.52, deck: 5.9, stairs: [-3.8, 3.8], stairWidth: 3.65, doorBays: 1, porch: true },
    entrance: { width: 8.5, depth: 4.25, base: 0.34, opening: 3.1 },
    screen: { width: 5.3, depth: 1.3, distance: 5.45, type: 'passage' },
    description: '东六宫东列中段，五间南向歇山正殿前出三间抱厦，后殿为同顺斋。',
    gateDescription: '永和宫南向琉璃门。内外两道门在同一轴线，过门可见三间抱厦。',
  },
  {
    key: 'jingyang', palace: '景阳宫', gate: '景阳门', plaque: '景陽宮', gatePlaque: '景陽門',
    axis: 830.5, hallZ: 464, gateZ: 496, rearZ: 436, west: 802, east: 869, north: 416,
    hall: { width: 23.8, depth: 13.4, base: 0.7, height: 4.18, rise: 3.75, deck: 3.5, doorBays: 1, roof: 'hip', bays: 3 },
    entrance: { width: 8.55, depth: 4.26, base: 0.32, opening: 3.12 },
    screen: { width: 4.65, depth: 1.1, distance: 5.25, type: 'passage' },
    description: '东六宫东列北端。正殿三间单檐庑殿，明间开门，次间设玻璃窗。后殿为御书房。',
    gateDescription: '景阳宫南向琉璃门。实景可见门扇、石台基和院内第二道门。',
  },
];

export const eastSixPlans = compounds.map(({ key, palace, gate, plaque, gatePlaque, axis, hallZ, gateZ, rearZ, west, east, north, hall, entrance, screen, description, gateDescription }) => {
  const center = planPoint(axis, hallZ);
  const gatePoint = planPoint(axis, gateZ);
  const gateRect = [axis - 6.05, gateZ - 3.2, axis + 6.05, gateZ + 3.2];
  const court = planRect(west, north, east, gateZ);
  const gateSpans = [[west, gateZ - 2.15, axis - 6.05, gateZ + 2.15], [axis + 6.05, gateZ - 2.15, east, gateZ + 2.15]];
  return {
    key, center, gatePoint, court, gateSpans, screen: { ...screen, z: gatePoint.z - screen.distance },
    hall: {
      id: `${key}-palace`, viewId: `${key}-palace`, name: palace, inscription: plaque,
      rect: [axis - 18, hallZ - 9, axis + 18, hallZ + 9], roofWidth: hall.width, roofDepth: hall.depth,
      columnWidth: hall.width * 0.86, columnDepth: hall.depth * 0.73,
      wallHeight: hall.height, roofRise: hall.rise, roofType: hall.roof ?? 'gableHip', baseHeight: hall.base,
      eaves: 1, bays: hall.bays ?? 5, depthBays: 3, doorBays: hall.doorBays, frontDeck: hall.deck,
      frontSteps: hall.stairs ?? [0], stairWidth: hall.stairWidth, rail: hall.rail, frontPorch: hall.porch,
      courtDepth: gatePoint.z - center.z - hall.depth * 0.4 - hall.deck - 1.1,
      rear: { rect: [axis - 21, rearZ - 6.5, axis + 21, rearZ + 6.5], width: 27.4, depth: 9.7, height: 3.7, rise: 2.96, bays: 5, roofType: 'gable' },
      eastSix: key, description,
    },
    gate: {
      id: `${key}-gate`, viewId: `${key}-gate`, name: gate, inscription: gatePlaque,
      rect: gateRect, roofWidth: entrance.width, roofDepth: entrance.depth, baseHeight: entrance.base,
      roofType: 'gableHip', roofRise: 1.42, wallHeight: 3.78, opening: entrance.opening,
      bays: 1, depthBays: 1, camera: [0.52, 2.78, 6.45], cameraTargetY: 2.45,
      gate: { type: 'glazed', open: true, studs: 9, treads: 0.83, plaque: 'vertical' }, description: gateDescription,
    },
  };
});

export const eastSixByKey = Object.fromEntries(eastSixPlans.map((plan) => [plan.key, plan]));
