// 西二长街两侧的院落，以馆方导览图和《故宫东六宫区意译满文匾额初探》图六定位。
export const westSixHalls = [
  {
    id: 'yongshou-palace', viewId: 'yongshou-palace', name: '永寿宫', inscription: '永壽宮',
    rect: [425, 610, 466, 638], roofWidth: 26.5, roofDepth: 13.2,
    columnWidth: 22.7, columnDepth: 9.6, wallHeight: 4.32, roofRise: 3.47,
    bays: 5, roofType: 'gableHip', baseHeight: 0.85, frontDeck: 4.6, stairWidth: 3.15,
    frontSteps: [-3.65, 3.65], courtDepth: 15.3, rail: true, westCourt: 'yongshou',
    rear: { rect: [424, 592, 466, 609], width: 26.4, depth: 9.95, height: 3.68, rise: 2.96, bays: 5, roofType: 'gable' },
    description: '西六宫东列南端，正殿五间黄瓦歇山。前院有独立白石影壁、双道踏跺和古树。',
  },
  {
    id: 'taiji-hall', viewId: 'taiji-hall', name: '太极殿', inscription: '太極殿',
    rect: [331, 606, 378, 632], roofWidth: 26.7, roofDepth: 14.8,
    columnWidth: 23.2, columnDepth: 10.5, wallHeight: 4.34, roofRise: 3.92,
    bays: 5, roofType: 'gableHip', baseHeight: 0.8, frontDeck: 4.3, stairWidth: 3.1,
    frontSteps: [-3.52, 3.52], courtDepth: 14.5, rail: true, westCourt: 'taiji',
    description: '又称启祥宫，正殿南向五间，院内有祥凤万寿纹琉璃屏。后殿体元殿接长春宫戏台与回廊。',
  },
  {
    id: 'xianfu-palace', viewId: 'xianfu-palace', name: '咸福宫', inscription: '咸福宮',
    rect: [335, 443, 373, 466], roofWidth: 24.4, roofDepth: 14.2,
    columnWidth: 20.5, columnDepth: 9.5, wallHeight: 4.53, roofRise: 3.82,
    bays: 3, roofType: 'hip', baseHeight: 0.83, frontDeck: 4.1, stairWidth: 3,
    frontSteps: [-3.48, 3.48], courtDepth: 9.3, westCourt: 'xianfu',
    description: '西六宫西列北端，三间单檐黄瓦庑殿。咸福门内设置四扇木屏门，后殿为同道堂。',
  },
  {
    id: 'tongdao-hall', viewId: 'tongdao-hall', name: '同道堂', inscription: '同道堂',
    rect: [331, 411, 377, 435], roofWidth: 26.3, roofDepth: 11.7,
    wallHeight: 3.85, roofRise: 3.16, bays: 5, roofType: 'gableHip', baseHeight: 0.61,
    frontDeck: 2.85, frontSteps: [0], courtDepth: 7.5, frontStoneSeats: 2,
    description: '咸福宫后院正殿。单檐黄瓦歇山，明间槅扇门、次间槛窗，阶前两侧各有两座石台。',
  },
  {
    id: 'lijing-xuan', viewId: 'lijing-xuan', name: '丽景轩', inscription: '麗景軒',
    rect: [424, 409, 469, 435], roofWidth: 24.7, roofDepth: 11.1,
    wallHeight: 3.73, roofRise: 2.92, bays: 5, roofType: 'gable', baseHeight: 0.63,
    frontDeck: 2.45, frontSteps: [0], courtDepth: 5.9, frontStoneSeats: 4,
    description: '储秀宫的五间硬山后殿，明间风门，余间楠木槛窗，台阶两侧各列四个白石台座。',
  },
].map((hall) => ({ depthBays: 3, eaves: 1, doorBays: 1, ...hall }));

export const westSixGates = [
  {
    id: 'yongshou-gate', viewId: 'yongshou-gate', name: '永寿门', inscription: '永壽門',
    rect: [439, 660, 455, 670], roofWidth: 8.65, roofDepth: 4.3,
    camera: [2.8, 2.85, 5.85],
    gate: { open: true, studs: 9, treads: 0.8, plaque: 'vertical' },
    description: '永寿宫前院南门，单间琉璃门。门内沿轴线对着一座浅色插屏式影壁。',
  },
  {
    id: 'taiji-gate', viewId: 'taiji-gate', name: '太极门',
    rect: [361.1, 660.1, 376.9, 670.2], roofWidth: 8.6, roofDepth: 4.2,
    gate: { open: false, studs: 9, treads: 0.74 },
    description: '太极殿前院南门。门址依据导览图和馆刊考证，匾额及门扇细部留作后续核实。',
  },
  {
    id: 'xianfu-gate', viewId: 'xianfu-gate', name: '咸福门',
    rect: [347, 478.3, 361, 490.3], roofWidth: 8.55, roofDepth: 4.2,
    gate: { open: false, studs: 9, treads: 0.75 },
    description: '咸福宫南侧琉璃门，门内设置四扇木屏门。外观依据馆方文字和现状平面近似。',
  },
].map(({ gate, ...spec }) => ({
  ...spec, gate: { type: 'glazed', ...gate }, bays: 1, depthBays: 1,
  roofType: 'gableHip', roofRise: 1.38, wallHeight: 3.75, baseHeight: 0.32,
  opening: 3.16, camera: spec.camera ?? [0.48, 2.85, 5.95], cameraTargetY: 2.35,
}));
