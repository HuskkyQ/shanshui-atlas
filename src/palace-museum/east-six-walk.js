import { eastSixByKey } from './east-six-plan.js';

export function createEastSixNavigation(key) {
  const { gatePoint, screen, center, hall, gate } = eastSixByKey[key];
  const end = center.z + hall.roofDepth * 0.4 + hall.frontDeck + Math.ceil(hall.baseHeight / 0.15) * 0.3 + 0.46;
  const face = (gate.roofDepth - 1.5) / 2;
  const stepEdge = face + 0.25 + gate.gate.treads;
  const gateId = `${key}-gate-passage`;
  const courtId = `${key}-court`;
  const spawn = { x: gatePoint.x, z: gatePoint.z + 3.95, y: 0.055, yaw: 0, roadId: `${key}-alley` };

  function locate(x, z, radius = 0.25) {
    const delta = Math.abs(x - gatePoint.x);
    const gateZ = Math.abs(z - gatePoint.z);
    if (z < end - 0.12 || z > gatePoint.z + 5.15 || delta > 12.25 - radius) return null;
    if (gateZ <= stepEdge + radius) {
      if (delta > gate.opening * 0.5 - radius - 0.13) return null;
      const slope = Math.min(1, Math.max(0, (stepEdge - gateZ) / gate.gate.treads));
      return { x, z, y: 0.055 + (gate.baseHeight - 0.055) * slope, roadId: gateId };
    }
    if (z >= gatePoint.z + stepEdge) return { x, z, y: 0.055, roadId: `${key}-alley` };
    if (Math.abs(z - screen.z) < screen.depth / 2 + radius + 0.24 && delta < screen.width / 2 + radius + 0.28) {
      if (screen.type !== 'passage' || delta >= 1.16 - radius) return null;
      return { x, z, y: 0.12, roadId: `${key}-screen-passage` };
    }
    return { x, z, y: 0.055, roadId: courtId };
  }

  function move(state, dx, dz, radius = 0.25) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      const next = locate(state.x + sx, state.z + sz, radius) ??
        locate(state.x + sx, state.z, radius) ?? locate(state.x, state.z + sz, radius);
      if (next) state = next;
    }
    return state;
  }

  const x = center.x;
  const detour = screen.type === 'passage' ? 0 : screen.width / 2 + 1.17;
  const corridor = screen.depth / 2 + 0.95;
  const points = [{ x, z: gatePoint.z }];
  if (detour) points.push({ x, z: screen.z + corridor }, { x: x - detour, z: screen.z + corridor }, { x: x - detour, z: screen.z - corridor });
  points.push({ x, z: screen.z - corridor }, { x, z: end });
  return { locate, move, spawn, points };
}
