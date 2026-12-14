import { shunzhenLayout } from './shunzhen-layout.js';

const { z, floor, court, forecourt, approach, walls, wallThickness } = shunzhenLayout;
const [jifu, yanhe] = shunzhenLayout.sideGates;
const center = shunzhenLayout.northGates[1];
const approachNorth = approach.turnZ - approach.halfWidth;
const approachSouth = approach.turnZ + approach.halfWidth;

function distanceSquaredToWall(x, z, [a, b]) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
  return (x - a.x - t * dx) ** 2 + (z - a.z - t * dz) ** 2;
}

export function createShunzhenNavigation() {
  function locate(x, pz, radius = 0) {
    const result = (y, roadId) => ({ x, z: pz, y, roadId });
    const distance = Math.abs(pz - z);
    const rampRun = pz < z ? center.ramp.north : center.ramp.south;
    if (distance <= center.depth / 2 + rampRun + radius) {
      if (Math.abs(x - center.x) > center.opening / 2 - radius) return null;
      const run = Math.max(0, distance - center.depth / 2);
      const height = floor + (center.threshold - floor) * Math.max(0, 1 - run / rampRun);
      return result(
        height,
        distance <= center.depth / 2 ? 'shunzhen-gate-passage' : 'shunzhen-ramp',
      );
    }
    if (pz < z) {
      if (
        x < forecourt.minX + radius ||
        x > forecourt.maxX - radius ||
        pz < forecourt.minZ + radius
      )
        return null;
      return result(floor, 'shenwu-south-forecourt');
    }
    if (
      Math.abs(x - approach.x) <= approach.halfWidth - radius &&
      pz >= approachNorth + radius &&
      pz <= approach.spawnZ + 8 - radius
    )
      return result(floor, 'qinan-east-approach');

    const pastSideJamb = Math.abs(pz - yanhe.z) > yanhe.opening / 2 - radius;
    const inSidePassage = Math.abs(x - yanhe.x) <= yanhe.depth / 2 + radius;
    if (
      x >= yanhe.x - yanhe.depth / 2 - radius &&
      x <= approach.x &&
      pz >= approachNorth + radius &&
      pz <= approachSouth - radius &&
      (!inSidePassage || !pastSideJamb)
    )
      return result(floor, inSidePassage ? 'yanhe-gate-passage' : 'yanhe-gate-approach');

    if (
      Math.abs(pz - jifu.z) <= jifu.opening / 2 - radius &&
      x >= jifu.x - jifu.depth / 2 - 1.15 + radius &&
      x <= jifu.x + jifu.depth / 2 + radius
    )
      return result(floor, 'jifu-gate-passage');

    if (
      x < court.minX + jifu.depth / 2 + radius ||
      x > court.maxX - yanhe.depth / 2 - radius ||
      pz > court.maxZ - shunzhenLayout.chengguang.depth / 2 - radius
    )
      return null;
    if (
      walls.some((wall) => distanceSquaredToWall(x, pz, wall) < (wallThickness / 2 + radius) ** 2)
    )
      return null;
    return result(floor, 'shunzhen-pocket-court');
  }

  function move(state, dx, dz, radius = 0.25) {
    const steps = Math.ceil(Math.hypot(dx, dz) / 0.18);
    const deltaX = dx / steps;
    const deltaZ = dz / steps;
    for (let index = 0; index < steps; index++) {
      const canStep = (candidate) => candidate && Math.abs(candidate.y - state.y) <= 0.21;
      const next = locate(state.x + deltaX, state.z + deltaZ, radius);
      if (canStep(next)) {
        state = next;
      } else {
        const alongX = locate(state.x + deltaX, state.z, radius);
        const alongZ = locate(state.x, state.z + deltaZ, radius);
        if (canStep(alongX) && (!canStep(alongZ) || Math.abs(deltaX) >= Math.abs(deltaZ)))
          state = alongX;
        else if (canStep(alongZ)) state = alongZ;
      }
    }
    return state;
  }

  return { locate, move, spawn: { x: approach.x, y: floor, z: approach.spawnZ, yaw: 0 } };
}
