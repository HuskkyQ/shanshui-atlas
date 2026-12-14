import { wenyuanPlan } from './wenyuan-pavilion.js';
import { wenyuanBridgeHeight, wenyuanCourtPlan } from './wenyuan-court.js';

export function createWenyuanNavigation({ center, baseHeight }, rear) {
  const { podiumFront, stairRun, stairs, stairWidth, stairCenterX, screenZ } = wenyuanPlan;
  const { poolBounds, bridgeStart, bridgeEnd, bridgeHalfWidth, pavingY } = wenyuanCourtPlan;
  const stairEnd = podiumFront + stairRun;
  // 主敬殿的北阶下场地和桥南端之间留出同高的起步平台。
  const south = rear.center.z - (rear.depth - 0.44) / 2 - 3.7;
  const tread = stairRun / stairs;

  function sample(x, z, radius = 0.25) {
    const offset = x - center.x;
    const forward = z - center.z;
    if (z > south || Math.abs(offset) > 23 - radius || forward < screenZ + 0.17 + radius)
      return null;
    const onBridge = Math.abs(offset) < bridgeHalfWidth - radius;
    const onStairs = Math.abs(offset - stairCenterX) < stairWidth / 2 - radius;
    let y = pavingY;
    let roadId = 'wenyuan-court';
    if (
      !onBridge &&
      Math.abs(offset) < poolBounds.maxX + radius &&
      forward > poolBounds.minZ - radius &&
      forward < poolBounds.maxZ + radius
    )
      return null;

    if (forward <= podiumFront) {
      if (!onStairs) return null;
      y = baseHeight;
      roadId = 'wenyuan-porch';
    } else if (onStairs && forward < stairEnd) {
      const step = Math.floor((forward - podiumFront) / tread);
      y = (baseHeight * (stairs - step)) / stairs;
      roadId = 'wenyuan-stairs';
    } else if (onBridge && forward >= bridgeStart && forward <= bridgeEnd) {
      y = wenyuanBridgeHeight(forward);
      roadId = 'wenyuan-bridge';
    }
    return { x, z, y: center.y + y, roadId };
  }

  function move(current, dx, dz, radius = 0.25) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12));
    const strideX = dx / steps;
    const strideZ = dz / steps;
    let position = current;
    for (let i = 0; i < steps; i++) {
      const { x, z, y } = position;
      const full = sample(x + strideX, z + strideZ, radius);
      if (full && Math.abs(full.y - y) <= 0.22) {
        position = full;
        continue;
      }
      const slideX = sample(x + strideX, z, radius);
      const slideZ = sample(x, z + strideZ, radius);
      if (slideX && Math.abs(slideX.y - y) <= 0.22) position = slideX;
      else if (slideZ && Math.abs(slideZ.y - y) <= 0.22) position = slideZ;
    }
    return position;
  }

  const spawn = { ...sample(center.x + stairCenterX, south - 0.2), yaw: 0 };
  return { locate: (x, z) => sample(x, z), move, spawn };
}
