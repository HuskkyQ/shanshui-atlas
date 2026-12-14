export const zhaigongHall = {
  id: 'zhaigong-hall',
  viewId: 'zhaigong',
  name: '斋宫',
  inscription: '齋宮',
  rect: [728, 754, 768, 792],
  roofWidth: 25.6,
  roofDepth: 14.8,
  columnWidth: 21.8,
  columnDepth: 10.4,
  wallHeight: 4.55,
  roofRise: 3.75,
  roofType: 'gableHip',
  eaves: 1,
  bays: 5,
  depthBays: 3,
  baseHeight: 0.82,
  frontDeck: 5.15,
  frontSteps: [-3.75, 3.75],
  stairWidth: 3.45,
  frontPorch: true,
  frontDeckWidth: 23.2,
  doorBays: 3,
  courtDepth: 10.7,
  description: '雍正九年营建的斋戒宫院。前殿五间、前出三间抱厦，后寝诚肃殿七间；东西配殿与转角廊形成两进院落。',
};

export const chengsuHall = {
  id: 'chengsu-hall', viewId: 'chengsudian', name: '诚肃殿', inscription: '誠肅殿',
  rect: [725, 710, 771, 736], roofWidth: 31.5, roofDepth: 15.2, wallHeight: 4.1, roofRise: 3.15,
  roofType: 'gableHip', eaves: 1, bays: 7, depthBays: 3, baseHeight: 0.72,
  frontDeck: 2.55, frontSteps: [0], doorBays: 1, courtDepth: 11.4,
  description: '斋宫后寝殿，面阔七间，黄色琉璃瓦歇山顶，庭院中轴设石铺御路。',
};

export const zhaigongGate = {
  id: 'zhaigong-gate', viewId: 'zhaigongmen', name: '斋宫门',
  rect: [741, 808, 755, 820], roofWidth: 8.9, roofDepth: 4.35,
  roofType: 'gableHip', roofRise: 1.4, wallHeight: 3.7, baseHeight: 0.25, opening: 3.12,
  bays: 1, depthBays: 1, camera: [0.47, 2.55, -7.1], cameraTargetY: 1.97,
  gate: { type: 'glazed', open: false, studs: 9, treads: 0.72, innerScreen: true },
  description: '斋宫前院的南门。院内回望可见低檐木屏门、石礅和东西两侧随墙门。',
};
