import { xieheApproach } from './xiehe-approach.js';
import { xiheApproach } from './xihe-approach.js';
import { xiehePlan } from './xiehe-gate.js';
import { xiehePlatform, xihePlatform, xieheRampBounds, xieheRampHeight } from './xiehe-platform.js';
import layout from './layout.js';
import { bridgeDeckHeight } from './bridge-details.js';

export function createXieheNavigation(spec) {
  return createSideGateNavigation(spec, {
    id: 'xiehe',
    platform: xiehePlatform,
    approach: xieheApproach,
    direction: 1,
  });
}

export function createXiheNavigation(spec) {
  return createSideGateNavigation(spec, {
    id: 'xihe',
    platform: xihePlatform,
    approach: xiheApproach,
    direction: -1,
    bridge: layout.wuyingBridges[1],
  });
}

function createSideGateNavigation({ center }, { id, platform, approach, direction, bridge }) {
  const { deckBack, deckFront, rampRun, height } = platform;
  const { points, width, height: paving, plazaStart } = approach;
  const entryFoot = deckBack - rampRun;
  const exitFoot = deckFront + rampRun;

  function sample(x, z, radius = 0.25) {
    const along = (x - center.x) * direction;
    const across = (center.z - z) * direction;
    if (bridge && along > exitFoot && z <= bridge.center.z + bridge.depth / 2) {
      const localZ = z - bridge.center.z;
      if (
        localZ < -bridge.depth / 2 ||
        Math.abs(x - bridge.center.x) > bridge.width / 2 - 0.53 - radius
      )
        return null;
      return { x, y: bridgeDeckHeight(bridge, localZ), z, roadId: 'xihe-wuying-bridge' };
    }
    if (along < plazaStart || along > points.at(-1)[1] + 0.2) return null;

    let floor = paving;
    let roadId = `${id}-plaza`;
    if (along >= entryFoot && along <= exitFoot) {
      const { left, right } = xieheRampBounds(along, platform);
      const onDeck = along > deckBack && along < deckFront;
      const edge = onDeck ? 8.34 : Infinity;
      if (
        across < Math.max(left + 0.22, -edge) + radius ||
        across > Math.min(right - 0.22, edge) - radius
      )
        return null;
      if (onDeck) {
        const doorDepth = along * direction;
        if (
          doorDepth > -0.47 &&
          doorDepth < 3.12 &&
          Math.abs(across) > xiehePlan.centerClearance - radius
        )
          return null;
        for (const row of [-6.57, 6.57]) {
          if (
            xiehePlan.portals.some(
              (offset) => Math.hypot(along - row, across - offset) < 0.26 + radius,
            )
          )
            return null;
        }
        floor = height;
        roadId = `${id}-gate`;
      } else {
        floor = xieheRampHeight(along, platform);
        const westRamp = along > deckFront === (direction === -1);
        roadId = `${id}-${westRamp ? 'west' : 'east'}-ramp`;
      }
    } else if (along > exitFoot) {
      const nearPath = points.slice(1).some(([x1, z1], i) => {
        const [x0, z0] = points[i];
        const dx = x1 - x0;
        const dz = z1 - z0;
        const projection = ((across - x0) * dx + (along - z0) * dz) / (dx * dx + dz * dz);
        const t = Math.max(0, Math.min(1, projection));
        return Math.hypot(across - x0 - t * dx, along - z0 - t * dz) <= width / 2 - radius;
      });
      if (!nearPath) return null;
      roadId = bridge ? 'xihe-wuying-approach' : 'xiehe-wenhua-approach';
    } else if (Math.abs(across) > 5.75 - radius) return null;

    return { x, y: center.y + floor, z, roadId };
  }

  function move(current, dx, dz, radius = 0.25) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.14));
    const sx = dx / steps;
    const sz = dz / steps;
    let point = current;
    for (let i = 0; i < steps; i++) {
      const { x, y, z } = point;
      const next = sample(x + sx, z + sz, radius);
      const walkable = (p) => p && Math.abs(p.y - y) < 0.2;
      if (walkable(next)) point = next;
      else {
        const slideX = sample(x + sx, z, radius);
        const slideZ = sample(x, z + sz, radius);
        if (walkable(slideX)) point = slideX;
        else if (walkable(slideZ)) point = slideZ;
      }
    }
    return point;
  }

  const spawn = {
    ...sample(center.x + (plazaStart + 1.2) * direction, center.z),
    yaw: (-direction * Math.PI) / 2,
  };
  return { locate: (x, z) => sample(x, z), move, spawn };
}
