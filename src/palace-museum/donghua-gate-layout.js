import { donghuaGateCenter, planPoint } from './layout.js';

export const donghuaPlatformHeight = 9.90;
// The western and eastern rampart approaches use the existing wall-deck datum.
// The surveyed 9.635 m from paving to deck is kept by raising the gate apron.
export const donghuaGround = donghuaPlatformHeight - 9.635;
export const donghuaPlatformLength = 50.18;
export const donghuaPlatformDepth = 26.46;
const halfSpan = donghuaPlatformLength / 2;
const halfDepth = donghuaPlatformDepth / 2;
const halfMapX = halfDepth / (planPoint(1, 0).x - planPoint(0, 0).x);
const halfMapY = halfSpan / (planPoint(0, 1).z - planPoint(0, 0).z);
const overlap = 0.32 / (planPoint(0, 1).z - planPoint(0, 0).z);

export const donghuaMassingRect = [1118, 1496, 1143, 1562];
export const donghuaWallJoins = { north: 1526 - halfMapY + overlap, south: 1526 + halfMapY - overlap };
export const donghuaGate = {
  id: 'donghua-gate',
  viewId: 'donghuamen',
  name: '东华门',
  inscription: '東華門',
  rect: [1152.5 - halfMapX, 1526 - halfMapY, 1152.5 + halfMapX, 1526 + halfMapY],
  center: donghuaGateCenter,
  yaw: Math.PI / 2,
  roofWidth: 46.8,
  roofDepth: 21.3,
  roofType: 'hip',
  roofRise: 5.5,
  wallHeight: 5.4,
  gateBaseHeight: donghuaPlatformHeight,
  baseHeight: 0.48,
  bays: 5,
  depthBays: 3,
  gatePassages: 3,
  eaves: 2,
  roofColor: '#bd8c44',
  variant: 'donghua-gate',
  description: '紫禁城东向城门。红色城台开三座外方内圆的券门，门扇八路九颗门钉。重檐城楼两侧接东城墙，城内保留两跑礓磋马道。',
};

const landingHeight = 4.75;
const fall = halfSpan + (donghuaPlatformHeight - landingHeight) / Math.tan(Math.PI / 15);
const foot = fall - (landingHeight - donghuaGround) / Math.tan(13 * Math.PI / 180);
const innerEdge = -4.45;

// Each ramp folds back at its intermediate landing; the lower run is further
// inside the palace than the upper run. Widths follow the two survey drawings.
export const donghuaRamps = [
  { sign: -1, upperHigh: 8.082, upperLow: 7.782, lowerHigh: 6.158, lowerLow: 6.070, lowerParapet: 1.17 },
  { sign: 1, upperHigh: 8.033, upperLow: 7.827, lowerHigh: 6.187, lowerLow: 6.056, lowerParapet: 1.665 },
].map(({ sign, upperHigh, upperLow, lowerHigh, lowerLow, lowerParapet }) => {
  const upperOutside = innerEdge;
  const lowerOutside = upperOutside - upperLow - 0.48;
  return {
    sign,
    upper: [
      { x: halfSpan - 0.07, y: donghuaPlatformHeight, z: upperOutside, width: upperHigh },
      { x: fall, y: landingHeight, z: upperOutside, width: upperLow },
    ],
    lower: [
      { x: foot, y: donghuaGround, z: lowerOutside, width: lowerLow },
      { x: fall, y: landingHeight, z: lowerOutside, width: lowerHigh },
    ],
    landing: { x: fall, endX: fall + 5.1, y: landingHeight, z: upperOutside, width: upperLow + 0.48 + lowerHigh },
    lowerParapet,
  };
});
