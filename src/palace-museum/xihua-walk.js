import { xihuaGate, xihuaGround, xihuaPlatformDepth } from './xihua-gate-layout.js';
import { xihuaApproach } from './xihua-approach.js';

export const xihuaWalkLabel = '步行穿过西华门';

export function createXihuaNavigation() {
  const { x, z } = xihuaGate.center;
  const half = xihuaPlatformDepth / 2;
  const { outer, inner } = xihuaApproach;

  function locate(px, pz, radius = 0.25) {
    const along = px - x;
    if (along < -outer + radius || along > inner - radius || Math.abs(pz - z) > 2.9 - radius) return null;
    const roadId = along < -half ? 'xihua-outer-apron' : along > half ? 'xihua-inner-apron' : 'xihua-central-passage';
    return { x: px, z: pz, y: xihuaGround, roadId };
  }

  function move(state, dx, dz, radius = 0.25) {
    const next = locate(state.x + dx, state.z + dz, radius);
    return next ?? locate(state.x + dx, state.z, radius) ?? locate(state.x, state.z + dz, radius) ?? state;
  }

  return {
    locate: (px, pz) => locate(px, pz),
    move,
    spawn: { ...locate(x - 40, z), yaw: -Math.PI / 2 },
    checkpoints: [{ x, z }, { x: x + 39, z }],
  };
}
