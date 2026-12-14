import {
  duixiuLandingDepth,
  duixiuLayout,
  duixiuStairSegments,
  duixiuTreadOverlap,
} from './duixiu-layout.js';
import { locateFubiWalk } from './fubi-walk.js';

const { center, floor, summit, terrace, stairWidth, gardenPaths, origin } = duixiuLayout;
const paths = gardenPaths.flatMap(({ id, width, points }) =>
  points.slice(1).map((to, i) => ({ id, width, from: points[i], to })),
);

function project(x, z, { from, to }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const t = Math.max(
    0,
    Math.min(1, ((x - from[0]) * dx + (z - from[1]) * dz) / (dx * dx + dz * dz)),
  );
  return Math.hypot(x - from[0] - dx * t, z - from[1] - dz * t);
}

export function createDuixiuNavigation() {
  function locate(worldX, worldZ, radius = 0) {
    const x = worldX - center.x;
    const z = worldZ - center.z;
    const at = (y, roadId) => ({ x: worldX, z: worldZ, y, roadId });
    const edge = 0.18 + radius;
    if (
      x >= terrace.minX + edge &&
      x <= terrace.maxX - edge &&
      z >= terrace.minZ + edge &&
      z <= terrace.maxZ - edge &&
      (Math.abs(x) > 2.6 + radius || Math.abs(z) > 2.6 + radius)
    )
      return at(summit, 'duixiu-summit');

    let step = null;
    const overlap = duixiuTreadOverlap / 2;
    for (const { from, to, count, length, side } of duixiuStairSegments) {
      const dx = to[0] - from[0];
      const dz = to[1] - from[1];
      const along = ((x - from[0]) * dx + (z - from[1]) * dz) / length;
      const across = Math.abs(((x - from[0]) * dz - (z - from[1]) * dx) / length);
      if (across > stairWidth / 2 - radius) continue;
      let height;
      if (Math.abs(along - length) <= duixiuLandingDepth / 2) height = to[2];
      else if (along >= -overlap && along <= length + overlap) {
        const tread = Math.min(count, Math.max(1, Math.ceil(((along + overlap) / length) * count)));
        height = from[2] + ((to[2] - from[2]) * tread) / count;
      }
      if (height !== undefined && (!step || height > step.y)) {
        step = at(height, `duixiu-${side}-stairs`);
      }
    }
    if (step) return step;

    const path = paths.find((segment) => project(x, z, segment) <= segment.width / 2 - radius);
    return path ? at(floor, path.id) : locateFubiWalk(worldX, worldZ, radius);
  }

  function move(state, dx, dz, radius = 0.25) {
    const count = Math.ceil(Math.hypot(dx, dz) / 0.09);
    const sx = dx / count;
    const sz = dz / count;
    for (let i = 0; i < count; i++) {
      const canStep = (point) => point && Math.abs(point.y - state.y) <= 0.22;
      const target = locate(state.x + sx, state.z + sz, radius);
      if (canStep(target)) state = target;
      else {
        const alongX = locate(state.x + sx, state.z, radius);
        const alongZ = locate(state.x, state.z + sz, radius);
        if (canStep(alongX) && (!canStep(alongZ) || Math.abs(sx) >= Math.abs(sz))) state = alongX;
        else if (canStep(alongZ)) state = alongZ;
      }
    }
    return state;
  }

  const spawn = { x: center.x + origin[0], z: center.z + origin[1], y: floor, yaw: 0 };
  return { locate, move, spawn };
}
