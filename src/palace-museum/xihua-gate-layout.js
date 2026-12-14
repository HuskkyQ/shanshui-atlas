import { planPoint } from './layout.js';
import { donghuaGround, donghuaPlatformDepth, donghuaPlatformHeight, donghuaPlatformLength } from './donghua-gate-layout.js';

export const xihuaPlatformHeight = donghuaPlatformHeight;
export const xihuaGround = donghuaGround;
export const xihuaPlatformLength = donghuaPlatformLength;
export const xihuaPlatformDepth = donghuaPlatformDepth;
const halfSpan = xihuaPlatformLength / 2;
const halfDepth = xihuaPlatformDepth / 2;
const metresX = planPoint(1, 0).x - planPoint(0, 0).x;
const metresZ = planPoint(0, 1).z - planPoint(0, 0).z;
const halfMapX = halfDepth / metresX;
const halfMapY = halfSpan / metresZ;
const overlap = 0.32 / metresZ;

// 西华门与东华门形制相同，门楼朝西，内侧接宫内屏风楼遗址范围。
export const xihuaMassingRect = [45, 1496, 70, 1562];
export const xihuaWallJoins = {
  north: 1526 - halfMapY + overlap,
  south: 1526 + halfMapY - overlap,
};
export const xihuaGate = {
  id: 'xihua-gate',
  viewId: 'xihuamen',
  name: '西华门',
  inscription: '西華門',
  rect: [41.5 - halfMapX, 1526 - halfMapY, 41.5 + halfMapX, 1526 + halfMapY],
  center: planPoint(41.5, 1526),
  yaw: -Math.PI / 2,
  roofWidth: 46.8,
  roofDepth: 21.3,
  roofType: 'hip',
  roofRise: 5.5,
  wallHeight: 5.4,
  gateBaseHeight: xihuaPlatformHeight,
  baseHeight: 0.48,
  bays: 5,
  depthBays: 3,
  gatePassages: 3,
  eaves: 2,
  roofColor: '#bd8c44',
  variant: 'xihua-gate',
  description: '紫禁城西向城门。重檐城楼下有三座外方内圆的券门，城台围白石栏杆，西檐挂铜字竖额，内侧可见北值房。',
};
