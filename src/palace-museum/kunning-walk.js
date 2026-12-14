import {
  kunningNorthCourtEdge,
  kunningNorthCourtFloor,
  kunningNorthStairLayout,
} from './kunning-court.js';
import { kunningColumnGrid, kunningSouthStepFoot } from './kunning-palace.js';
import { kunningPassagePlan } from './kunning-east-passage.js';
import { kunningGatePlan } from './kunning-gate.js';
import { kunningGateStairs } from './kunning-gate-court.js';
import { imperialGardenSouthLayout } from './garden-south-layout.js';
import { qinanPlatform } from './qinan-hall.js';

const maxStep = 0.2;

export function createKunningNavigation(spec, gate) {
  const { center, width, depth, baseHeight } = spec;
  const { posts, face, southInfill, northInfill } = kunningColumnGrid(width, depth);
  const upper = center.y + 0.032;
  const porch = center.y + baseHeight;
  const half = width * 0.47;
  const frontFoot = kunningSouthStepFoot(depth);
  const frontLanding = frontFoot - 0.62;
  const rearLanding = -face - 1.325;
  const frontEnd = center.z + depth / 2 + 5.6;
  const gatePlan = kunningGatePlan(gate);
  const gateSouth = kunningGateStairs(gate, 1);
  const gateNorth = kunningGateStairs(gate, -1);
  const garden = imperialGardenSouthLayout(gate);
  const qinan = garden.qinanCourt;
  const tianyi = garden.tianyi;
  const qinanObstacles = [...qinan.trees, ...qinan.burners, ...qinan.pavilions];
  const gateSouthMouth = gate.center.z + gateSouth.foot;
  const stairs = kunningNorthStairLayout(center.x, kunningNorthCourtEdge, center.y);
  const west = kunningPassagePlan(posts[1], posts[0], southInfill, -northInfill);
  const east = kunningPassagePlan(posts[8], posts[9], southInfill, -northInfill);

  function sampleGarden(x, z, radius) {
    const offset = Math.abs(x - garden.x);
    if (offset > 22.35 - radius) return null;
    const side = x < garden.x ? -1 : 1;
    if (
      garden.beds.some(
        (bed) =>
          bed.side === side &&
          offset >= bed.inner - 0.15 - radius &&
          offset <= bed.outer + 0.15 + radius &&
          z >= bed.back - 0.15 - radius &&
          z <= bed.front + 0.15 + radius,
      )
    )
      return null;
    if (offset < 1.25 + radius && Math.abs(z - garden.burnerZ) < 1.05 + radius) return null;
    if (
      Math.abs(offset - garden.guardianOffset) < 1.19 + radius &&
      Math.abs(z - garden.guardianZ) < 1.1 + radius
    )
      return null;
    if (
      garden.trees.some(
        (tree) => Math.hypot(x - tree.x, z - tree.z) < (tree.guard ? 0.73 : 0.4) + radius,
      )
    )
      return null;
    return {
      x,
      z,
      y: kunningNorthCourtFloor,
      roadId: z > garden.south - 5.9 ? 'kunning-garden-entrance' : 'kunning-garden-axis',
    };
  }

  function sampleQinanCourt(x, z, radius) {
    const wallInset = qinan.wallThickness / 2 + radius;
    const offset = Math.abs(x - qinan.x);
    const hallZ = z - qinan.centerZ;
    if (z < qinan.north + wallInset || offset > qinan.wallHalf - wallInset) return null;
    if (z > qinan.south - wallInset && offset > qinan.entryHalf - radius) return null;
    if (offset <= qinanPlatform.halfWidth + 0.26 + radius &&
        hallZ >= qinanPlatform.north - 0.26 - radius && hallZ <= qinanPlatform.south + 0.26 + radius) return null;
    if (offset <= qinanPlatform.stairHalf + 0.14 + radius && hallZ <= qinanPlatform.south + qinanPlatform.stairRun + radius &&
        hallZ > qinanPlatform.south) return null;
    if (offset <= qinanPlatform.halfWidth + qinanPlatform.sideStairRun + radius &&
        Math.abs(hallZ - qinanPlatform.sideStairZ) <= qinanPlatform.sideStairHalf + 0.14 + radius) return null;
    if (qinanObstacles.some(({ x: ox, z: oz, radius: size }) => Math.hypot(x - ox, z - oz) < size + radius)) return null;
    return { x, z, y: qinan.floor, roadId: 'qinan-court-axis' };
  }

  function sampleTianyi(x, z, radius) {
    const span = Math.abs(x - garden.x);
    const threshold = z <= tianyi.front + radius;
    if (span > (threshold ? tianyi.openingHalf : tianyi.stairHalf) - radius)
      return threshold ? null : sampleGarden(x, z, radius);
    const step = Math.min(tianyi.stairCount, 1 + Math.floor((tianyi.stairSouth - z) / tianyi.stairTread));
    return {
      x,
      z,
      y: tianyi.ground + (tianyi.floor - tianyi.ground) * (step / tianyi.stairCount),
      roadId: threshold ? 'tianyi-gate-passage' : 'tianyi-gate-stairs',
    };
  }

  function sampleGate(x, z, radius) {
    const span = Math.abs(x - gate.center.x);
    const localZ = z - gate.center.z;
    const north = localZ < 0;
    const end = north ? gateNorth : gateSouth;
    const distance = Math.abs(localZ);
    if (z < garden.south) {
      if (z > tianyi.stairSouth) return sampleGarden(x, z, radius);
      if (z >= tianyi.front - tianyi.depth - radius) return sampleTianyi(x, z, radius);
      return sampleQinanCourt(x, z, radius);
    }
    if (distance > end.edge) {
      if (span < end.centerHalf + radius || span > end.outer - radius) return null;
      const step = Math.floor((distance - end.edge) / end.tread);
      return {
        x,
        z,
        y: (end.baseHeight * (end.count - step)) / end.count,
        roadId: 'kunning-gate-stairs',
      };
    }
    if (span > gatePlan.passageHalf - 0.31 - radius) return null;
    const portal = Math.abs(localZ - gatePlan.portalZ) <= 0.19 + radius;
    if (portal && span >= gatePlan.openingHalf - radius) return null;
    return {
      x,
      z,
      y: gatePlan.baseHeight + (portal ? 0.13 : 0.026),
      roadId: 'kunning-gate-passage',
    };
  }

  function sample(x, z, radius = 0) {
    const localX = x - center.x;
    const localZ = z - center.z;
    const distance = Math.abs(localX);
    if (z > frontEnd - radius) return null;
    if (z <= gateSouthMouth) return sampleGate(x, z, radius);

    const withinFlight =
      distance >= stairs.inner + radius && distance <= stairs.outer - 0.27 - radius;
    if (z <= stairs.topZ + 0.26 + radius && !withinFlight) {
      if (z > stairs.topZ - radius || distance > half + 14 - radius) return null;
      if (z > stairs.footZ - radius && distance < stairs.outer + 0.42 + radius) return null;
      return { x, z, y: kunningNorthCourtFloor, roadId: 'kunning-lower-court' };
    }
    if (z < stairs.topZ) {
      if (z < stairs.footZ)
        return { x, z, y: kunningNorthCourtFloor, roadId: 'kunning-lower-court' };
      const step = Math.min(stairs.count, Math.floor((z - stairs.footZ) / stairs.tread) + 1);
      return { x, z, y: (stairs.height * step) / stairs.count, roadId: 'kunning-north-stairs' };
    }
    if (distance > half - radius) return null;

    for (const sign of [-1, 1]) {
      const dz = localZ - sign * face;
      if (Math.abs(dz) >= 0.57 + radius) continue;
      if (posts.some((post) => Math.hypot(localX - post, dz) < 0.57 + radius)) return null;
    }

    const passage = localX < 0 ? west : east;
    const sideDistance = Math.abs(localX - passage.center);
    const front = southInfill;
    const rear = -northInfill;
    const inPassageBand = sideDistance <= passage.width / 2 - 0.14 - radius;
    const betweenPortals = localZ <= front + 0.16 + radius && localZ >= rear - 0.16 - radius;
    if (betweenPortals) {
      if (!inPassageBand) return null;
      for (const { z: portalZ, width: opening } of passage.portals) {
        if (Math.abs(localZ - portalZ) < 0.21 + radius && sideDistance > opening / 2 - radius)
          return null;
      }
      return { x, z, y: porch + 0.11, roadId: `kunning-${localX < 0 ? 'west' : 'east'}-passage` };
    }

    if (localZ > front) {
      const rampEnd = face - 0.26;
      if (localZ < rampEnd && sideDistance <= passage.portals[0].width / 2 - radius) {
        const rise = (0.11 * (rampEnd - localZ)) / (rampEnd - front);
        return { x, z, y: porch + rise, roadId: 'kunning-front-court' };
      }
      const y =
        localZ <= frontLanding + 0.08
          ? porch
          : localZ <= frontFoot
            ? center.y + baseHeight * 0.52
            : upper;
      return { x, z, y, roadId: 'kunning-front-court' };
    }

    if (!inPassageBand && localZ > -face - 0.58 - radius) return null;
    const y =
      localZ >= rearLanding - 0.08
        ? porch
        : localZ >= rearLanding - 0.176
          ? center.y + baseHeight * 0.9
          : localZ >= rearLanding - 0.44
            ? center.y + baseHeight * 0.59
            : upper;
    return { x, z, y, roadId: 'kunning-rear-court' };
  }

  function move(state, dx, dz, radius = 0.25) {
    const steps = Math.ceil(Math.hypot(dx, dz) / maxStep);
    const stepX = dx / steps;
    const stepZ = dz / steps;
    for (let index = 0; index < steps; index++) {
      const x = state.x + stepX;
      const z = state.z + stepZ;
      const next = sample(x, z, radius);
      if (next && Math.abs(next.y - state.y) <= 0.27) {
        state = next;
        continue;
      }
      const slideX = sample(x, state.z, radius);
      const slideZ = sample(state.x, z, radius);
      const alongX = slideX && Math.abs(slideX.y - state.y) <= 0.27;
      const alongZ = slideZ && Math.abs(slideZ.y - state.y) <= 0.27;
      if (alongX && (!alongZ || Math.abs(stepX) >= Math.abs(stepZ))) state = slideX;
      else if (alongZ) state = slideZ;
    }
    return state;
  }

  return {
    locate: (x, z) => sample(x, z),
    move,
    spawn: { x: center.x + west.center, y: upper, z: center.z + frontFoot + 3.1, yaw: 0 },
    qinanSpawn: { x: garden.x, y: tianyi.ground, z: garden.gateZ + 11, yaw: 0 },
    passages: { west: center.x + west.center, east: center.x + east.center },
  };
}
