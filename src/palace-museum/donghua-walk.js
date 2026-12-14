import { donghuaGate, donghuaPlatformDepth, donghuaPlatformHeight, donghuaPlatformLength } from './donghua-gate-layout.js';
import { southeastCornerTower, southeastEastWallBoardwalk } from './southeast-corner-tower-layout.js';
import { locateNortheastWall } from './northeast-wall-walk.js';

export const donghuaWalkLabel = '从东南角楼沿城墙步行到东华门';
const { x, z } = donghuaGate.center;
const wallZ = z + donghuaPlatformLength / 2;
const boardwalkEnd = southeastCornerTower.center.z - southeastEastWallBoardwalk.end;
const start = southeastCornerTower.center.z - southeastCornerTower.plinth.south - 1.7;
const finishX = x - 10.13;
const corner = z + 23.72;

export const donghuaWalkPath = [
  { x, z: start },
  { x, z: boardwalkEnd + 1.2 },
  { x, z: wallZ + 0.7 },
  { x, z: corner },
  { x: finishX, z: corner },
  { x: finishX, z: z + 1.6 },
];

export function createDonghuaNavigation() {
  function locate(px, pz, radius = 0.25) {
    if (pz < z - 22.4) return locateNortheastWall(px, pz, radius);
    const dx = px - x;
    if (pz >= wallZ + 0.02) {
      if (pz > start + 0.72) return null;
      const board = pz >= boardwalkEnd;
      if (Math.abs(dx) > (board ? 0.86 : 2.86) - radius) return null;
      return { x: px, z: pz, y: board ? 10.08 : 9.918,
        roadId: board ? 'east-corner-boardwalk' : 'east-rampart' };
    }
    if (Math.abs(dx) > donghuaPlatformDepth / 2 - 0.70 - radius) return null;
    if (Math.abs(pz - z) < 21.15 + radius && Math.abs(dx) < 8.20 + radius) return null;
    return { x: px, z: pz, y: donghuaPlatformHeight, roadId: 'donghua-wall-platform' };
  }

  function move(state, dx, dz, radius = 0.25) {
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
    const sx = dx / count;
    const sz = dz / count;
    for (let i = 0; i < count; i++) {
      state = locate(state.x + sx, state.z + sz, radius) ??
        locate(state.x + sx, state.z, radius) ?? locate(state.x, state.z + sz, radius) ?? state;
    }
    return state;
  }

  return { locate, move, spawn: { ...locate(x, start), yaw: 0 }, checkpoints: donghuaWalkPath.slice(1) };
}
