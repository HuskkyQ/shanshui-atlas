import { fubiLayout } from './fubi-layout.js';

const { center, floor, deck, northDeck, southDeck, tread, riser, passageWidth, paths, start } =
  fubiLayout;

export const fubiSpawn = {
  x: center.x + start[0],
  z: center.z + start[1],
  y: floor,
  yaw: -Math.PI / 2,
};

const segments = paths.flatMap(({ id, width, points }) =>
  points.slice(1).map((to, i) => ({ id, width, to, from: points[i] })),
);

export function locateFubiWalk(worldX, worldZ, radius) {
  const x = worldX - center.x;
  const z = worldZ - center.z;
  const at = (y, roadId) => ({ x: worldX, z: worldZ, y, roadId });
  if (Math.abs(x) <= passageWidth / 2 - radius) {
    if (z >= northDeck && z <= southDeck) return at(deck, 'fubi-bridge');
    const distance = Math.max(northDeck - z, z - southDeck);
    if (distance <= tread * 2) {
      return at(distance <= tread ? deck : floor + riser, 'fubi-steps');
    }
  }
  for (const { id, width, from, to } of segments) {
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    const t = Math.max(
      0,
      Math.min(1, ((x - from[0]) * dx + (z - from[1]) * dz) / (dx * dx + dz * dz)),
    );
    if (Math.hypot(x - from[0] - t * dx, z - from[1] - t * dz) <= width / 2 - radius)
      return at(floor, id);
  }
  return null;
}
