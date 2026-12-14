import { yangxinApproachLayout as layout } from './yangxin-layout.js';

const { walkPath, walkable, blockers, threshold, screenPassage, gates } = layout;
const defaultRadius = 0.25;

const contains = (x, z, rect, radius = 0) =>
  x >= rect.min.x - radius && x <= rect.max.x + radius && z >= rect.min.z - radius && z <= rect.max.z + radius;

export function createYangxinNavigation() {
  function locate(x, z, radius = defaultRadius) {
    const at = (roadId, y = layout.floor) => ({ x, z, y, roadId });
    if (!walkable.some((rect) => contains(x, z, rect, -radius))) return null;
    if (blockers.some((rect) => contains(x, z, rect, radius))) return null;
    if (x >= gates.zunyi.x + gates.zunyi.depth / 2) return at('zunyi-lane');
    if (x >= gates.zunyi.x - gates.zunyi.depth / 2) return at('zunyi-gate-passage');
    if (contains(x, z, threshold)) return at('yangxin-gate-passage', threshold.y);
    if (contains(x, z, screenPassage)) return at('yangxin-screen-passage', screenPassage.y);
    return at(z < gates.yangxin.z ? 'yangxin-front-court' : 'yangxin-value-court');
  }

  function move(state, dx, dz, radius = defaultRadius) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
    const sx = dx / steps;
    const sz = dz / steps;
    for (let index = 0; index < steps; index += 1) {
      const canStep = (candidate) => candidate && Math.abs(candidate.y - state.y) <= 0.21;
      const next = locate(state.x + sx, state.z + sz, radius);
      if (canStep(next)) state = next;
      else {
        const alongX = locate(state.x + sx, state.z, radius);
        const alongZ = locate(state.x, state.z + sz, radius);
        if (canStep(alongX) && (!canStep(alongZ) || Math.abs(sx) >= Math.abs(sz))) state = alongX;
        else if (canStep(alongZ)) state = alongZ;
      }
    }
    return state;
  }

  return { locate, move, spawn: layout.spawn, destination: walkPath.at(-1) };
}
