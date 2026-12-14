import layout, { planPoint, wumenWingSouth } from './layout.js';
import { bridgeDeckHeight } from './bridge-details.js';
import { wumenPassage } from './wumen-wing.js';

export function createWumenNavigation(gate, taihe) {
  const north = gate.center.z - gate.depth * 0.475;
  const south = gate.center.z + gate.depth * 0.475;
  const inner = gate.gateBaseWidth / 2;
  const bend = north + wumenPassage.turn;
  const bay = gate.width * 0.84 / gate.bays;
  const opening = gate.gateWidthBays * bay / 2;
  const bridgeZ = layout.bridges[2].center.z;
  const start = planPoint(598, wumenWingSouth).z - 3;
  const finish = taihe.center.z + taihe.depth * 0.58 + 9;

  function sample(x, z, radius) {
    const across = Math.abs(x);
    if (z < finish || z > start || across > 61) return null;
    if (z >= north - radius - 0.15 && across >= inner - radius - 0.14) {
      const clear = wumenPassage.radius - radius - 0.13;
      const tunnel = Math.abs(across - wumenPassage.axis) <= clear && z <= bend + clear;
      const entrance = Math.abs(z - bend) <= clear && across <= wumenPassage.axis + clear;
      if (!tunnel && !entrance) return null;
      return { x, z, y: 0.03, roadId: x > 0 ? 'east-side-passage' : 'west-side-passage' };
    }
    if (z >= north - radius - 0.15 && z <= south + radius + 0.15) {
      const central = across <= opening * gate.gateMiddleScale - radius - 0.12;
      if (!central && Math.abs(across - gate.gateSpacingBays * bay) > opening - radius - 0.12) return null;
      return { x, z, y: 0.03, roadId: 'wumen' };
    }
    const along = z - bridgeZ;
    if (Math.abs(along) < 12 && across > 40) return null;
    if (Math.abs(along) <= 10.4 + radius) {
      const bridge = layout.bridges.find(({ center, width }) =>
        Math.abs(x - center.x) <= width / 2 - 0.65 - radius);
      if (!bridge) return null;
      const height = bridgeDeckHeight(bridge, Math.min(Math.abs(along), bridge.depth / 2));
      return { x, z, y: height + 0.012, roadId: bridge.id };
    }
    return { x, z, y: 0.03, roadId: z > south ? 'wumen-forecourt' : 'taihe-square' };
  }

  function move(state, dx, dz, radius = 0.25) {
    const steps = Math.ceil(Math.hypot(dx, dz) / 0.14);
    for (let step = 0; step < steps; step++) {
      const nextX = state.x + dx / steps;
      const nextZ = state.z + dz / steps;
      state = sample(nextX, nextZ, radius) ?? sample(nextX, state.z, radius) ?? sample(state.x, nextZ, radius) ?? state;
    }
    return state;
  }
  return { spawn: sample(0, start, 0.25), locate: (x, z) => sample(x, z, 0.25), move };
}
