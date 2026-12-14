import { planPoint } from './layout.js';
import { donghuaGate, donghuaPlatformDepth, donghuaPlatformHeight, donghuaPlatformLength } from './donghua-gate-layout.js';
import { northeastCornerTower } from './northeast-corner-tower-layout.js';

export const northeastWallWalkLabel = '从东华门沿东城墙步行到东北角楼';

const eastWallX = planPoint(1152.5, 0).x;
const { center: northeastTowerCenter, plinth } = northeastCornerTower;
const eastLaneX = eastWallX - 1.45;
const gateZ = donghuaGate.center.z;
const gateNorthEdge = gateZ - donghuaPlatformLength / 2;
const towerSouthEdge = northeastTowerCenter.z + plinth.east;
const terminalZ = northeastTowerCenter.z + 12.0;
const gateFinishX = donghuaGate.center.x - 10.13;

export const northeastWallWalkPath = [
  { x: gateFinishX, z: gateZ + 1.6 },
  { x: gateFinishX, z: gateZ - 23.0 },
  { x: eastLaneX, z: gateZ - 23.0 },
  { x: eastLaneX, z: terminalZ },
  { x: northeastTowerCenter.x, z: terminalZ },
];

export function locateNortheastWall(px, pz, radius = 0.25) {
  const gateDx = px - donghuaGate.center.x;
  if (pz >= gateNorthEdge + radius && pz <= gateZ + 22.4) {
    if (Math.abs(gateDx) > donghuaPlatformDepth / 2 - 0.70 - radius) return null;
    if (Math.abs(pz - gateZ) < 21.15 + radius && Math.abs(gateDx) < 8.20 + radius) return null;
    return { x: px, z: pz, y: donghuaPlatformHeight, roadId: 'donghua-wall-platform' };
  }

  if (pz < gateNorthEdge + radius && pz > towerSouthEdge - radius) {
    if (Math.abs(px - eastLaneX) > 1.05 - radius) return null;
    return { x: px, z: pz, y: 9.918, roadId: 'east-wall-rampart' };
  }

  if (pz <= towerSouthEdge - radius && pz >= northeastTowerCenter.z + 8) {
    if (px > eastWallX + 0.5 || px < northeastTowerCenter.x - 1.4 - radius) return null;
    const towerDx = Math.abs(px - northeastTowerCenter.x);
    const blockedUntil = towerDx < 1.87 + radius ? 11.65 : 9.73;
    if (towerDx < 9.73 + radius && pz < northeastTowerCenter.z + blockedUntil + radius) return null;
    return { x: px, z: pz, y: 9.9, roadId: 'northeast-corner-plinth' };
  }

  return null;
}

export function createNortheastWallNavigation() {
  function move(state, dx, dz, radius = 0.25) {
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
    const sx = dx / count;
    const sz = dz / count;
    for (let i = 0; i < count; i += 1) {
      state = locateNortheastWall(state.x + sx, state.z + sz, radius) ??
        locateNortheastWall(state.x + sx, state.z, radius) ??
        locateNortheastWall(state.x, state.z + sz, radius) ?? state;
    }
    return state;
  }

  const spawn = locateNortheastWall(gateFinishX, gateZ + 1.6);
  return {
    locate: locateNortheastWall,
    move,
    spawn: { ...spawn, yaw: 0 },
    checkpoints: northeastWallWalkPath.slice(1),
  };
}
