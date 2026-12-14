import { ciningGardenPlan, ciningGardenWalkPath, ciningGardenWalkWidth, lanshengGate, linxiPavilion } from './cining-garden-layout.js';

export const ciningGardenWalkLabel = '从揽胜门经临溪亭步行到咸若馆';

export function createCiningGardenNavigation() {
  const { ground, pavilionPlatform, gateOpening } = ciningGardenPlan;
  const { deck, halfDepth, stairWidth, stairRun, stairs } = pavilionPlatform;
  const gate = lanshengGate.center;
  const center = linxiPavilion.center;
  const tread = stairRun / stairs;
  const rise = (deck - ground) / (stairs + 1);
  const corridors = ciningGardenWalkPath.slice(1).map(({ x, z }, i) => {
    const a = ciningGardenWalkPath[i];
    return [Math.min(a.x, x), Math.max(a.x, x), Math.min(a.z, z), Math.max(a.z, z)];
  });

  function locate(x, z, radius = 0.25) {
    const width = ciningGardenWalkWidth / 2 - radius;
    if (!corridors.some(([x0, x1, z0, z1]) => x >= x0 - width && x <= x1 + width && z >= z0 - width && z <= z1 + width)) return null;
    if (Math.abs(x - gate.x) <= 1.1 + radius) {
      if (Math.abs(z - gate.z) > gateOpening / 2 - radius) return null;
      return { x, z, y: ground, roadId: 'lansheng-gate' };
    }
    const distanceZ = Math.abs(z - center.z);
    if (distanceZ < halfDepth + stairRun && Math.abs(x - center.x) < width) {
      if (distanceZ <= halfDepth) {
        if (Math.abs(x - center.x) > 1.04 - radius) return null;
        return { x, z, y: deck, roadId: 'linxi-pavilion' };
      }
      if (Math.abs(x - center.x) > stairWidth / 2 - radius) return null;
      const step = Math.floor((distanceZ - halfDepth) / tread);
      return { x, z, y: deck - (step + 1) * rise, roadId: 'linxi-stairs' };
    }
    return { x, z, y: ground, roadId: x > gate.x ? 'cining-east-lane' : 'cining-garden-path' };
  }

  function move(state, dx, dz, radius = 0.25) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.13));
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i += 1) {
      const { x, z } = state;
      const next = locate(x + sx, z + sz, radius);
      state = next ?? locate(x + sx, z, radius) ?? locate(x, z + sz, radius) ?? state;
    }
    return state;
  }

  const start = ciningGardenWalkPath[0];
  return { locate: (x, z) => locate(x, z), move, spawn: { ...locate(start.x, start.z), yaw: Math.PI / 2 }, checkpoints: ciningGardenWalkPath.slice(1) };
}
