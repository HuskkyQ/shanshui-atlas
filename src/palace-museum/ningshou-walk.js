import { ningshouPlan as plan, ningshouTerrace as terrace } from './ningshou-layout.js';
import { ningshouRearPath, ningshouRearPlan as rear } from './ningshou-rear-layout.js';
import { ningshouTheatrePath, ningshouTheatrePlan as theatre } from './ningshou-theatre-layout.js';

const { floor, frontGate, dragonWall, northGate, huangjiHall, ningshouHall } = plan;
const { gateDeck, hallDeck, palaceDeck, eastWalk, innerWalk, gateSteps } = terrace;
const axis = frontGate.x;
const contains = (rect, x, z, inset = 0) =>
  x >= rect.min.x + inset && x <= rect.max.x - inset && z >= rect.min.z + inset && z <= rect.max.z - inset;
const floors = [gateDeck, hallDeck, palaceDeck, eastWalk, innerWalk];
const nearGate = frontGate.depth / 2;

const stairX = (gateSteps[1].min.x + gateSteps[1].max.x) / 2;
export const ningshouEntrancePath = [
  { x: axis, z: dragonWall.z - 4.2 },
  { x: axis, z: frontGate.z + nearGate + frontGate.stairRun + 0.25 },
  { x: axis, z: frontGate.z },
  { x: axis, z: frontGate.z - nearGate - frontGate.stairRun - 1 },
  { x: axis, z: northGate.z + 18.4 },
];
export const ningshouMainPath = [
  ningshouEntrancePath.at(-1),
  { x: stairX, z: gateSteps[1].max.z + 0.18 },
  { x: stairX, z: gateDeck.max.z - 2.25 },
  { x: axis, z: gateDeck.max.z - 2.25 },
  { x: axis, z: northGate.z },
  { x: axis, z: huangjiHall.z + 18.8 },
  { x: axis + 26.9, z: huangjiHall.z + 18.8 },
  { x: axis + 26.9, z: huangjiHall.z - 12.9 },
  { x: axis + 4.5, z: huangjiHall.z - 12.9 },
  { x: axis + 4.5, z: ningshouHall.z + 9.2 },
];

export function createNingshouNavigation(start = 'entrance') {
  function locateRear(x, z, radius = 0.25) {
    const front = Math.abs(z - rear.gate.z);
    const offset = Math.abs(x - rear.gate.x);
    const halfDepth = rear.gate.depth / 2;
    if (!contains(rear.outerCourt, x, z, radius) && !contains(rear.innerCourt, x, z, radius)) return null;
    if (front < halfDepth + radius && offset > rear.gate.opening / 2 - radius) return null;
    if (front <= halfDepth) return { x, z, y: rear.gate.floor, roadId: 'yangxing-gate-passage' };
    if (front < halfDepth + 2.4 && offset < rear.gate.width * 0.335 - radius) {
      const y = rear.gate.floor * (4 - Math.floor((front - halfDepth) / 0.6)) / 4;
      return { x, z, y, roadId: 'yangxing-gate-steps' };
    }
    if (offset > 21.8 ||
      (offset < 17.85 + radius && Math.abs(z - rear.yangxing.z) < 13.7 + radius) ||
      (offset < 18.8 + radius && Math.abs(z - rear.leshou.z) < 15.05 + radius)) return null;
    if (Math.abs(z - rear.yihe.z - 15.9) < 1.24 + radius &&
      Math.abs(offset - 9.15) < 2.92 + radius) return null;
    return { x, z, y: rear.floor, roadId: 'ningshou-rear-court' };
  }

  function locateForecourt(x, z, radius = 0.25) {
    const offset = Math.abs(x - axis);
    const front = Math.abs(z - frontGate.z);
    const at = (roadId, y = floor) => ({ x, z, y, roadId });
    if (plan.trees.some((tree) => Math.hypot(x - tree.x, z - tree.z) < 0.44 + radius)) return null;
    if (plan.vats.some((vat) => Math.hypot(x - vat.x, z - vat.z) < 0.88 + radius)) return null;
    if (front <= nearGate + radius && offset > frontGate.opening / 2 - radius) return null;
    if (z >= dragonWall.z - dragonWall.railDistance - 0.23 - radius && offset < dragonWall.width / 2 + radius + 0.85) return null;
    if (front <= nearGate) return at('huangji-gate-passage', frontGate.floor);
    if (front <= nearGate + frontGate.stairRun && offset < frontGate.width / 2 - radius) {
      const level = 3 - Math.floor((front - nearGate) / (frontGate.stairRun / 3));
      return at('huangji-gate-steps', floor + (frontGate.floor - floor) * level / 3);
    }
    for (const stairs of gateSteps) {
      if (!contains(stairs, x, z)) continue;
      if (x < stairs.min.x + radius || x > stairs.max.x - radius) return null;
      const fraction = (stairs.max.z - z) / (stairs.max.z - stairs.min.z);
      return at('ningshou-gate-steps', floor + (terrace.y - floor) * Math.ceil(9 * fraction) / 9);
    }
    if (floors.some((deck) => contains(deck, x, z))) {
      const points = [[x - radius, z], [x + radius, z], [x, z - radius], [x, z + radius]];
      if (points.some(([x, z]) => !floors.some((deck) => contains(deck, x, z)) &&
        !gateSteps.some((steps) => contains(steps, x, z)))) return null;
      if (Math.abs(z - northGate.z) < northGate.depth * 0.36 + radius &&
        offset >= northGate.opening / 2 - radius) return null;
      if (Math.abs(z - northGate.z - 9.15) < 0.75 + radius &&
        Math.abs(offset - 5.73) < 0.63 + radius) return null;
      if (Math.abs(z - huangjiHall.z) < 11.2 + radius && offset < 24 + radius) return null;
      if (Math.abs(z - ningshouHall.z) < 7.9 + radius && offset < 20 + radius) return null;
      return at(z > northGate.z - northGate.depth / 2 ? 'ningshou-gate-passage' : 'ningshou-terrace', terrace.y);
    }
    if (contains(plan.frontCourt, x, z, radius)) return at('nine-dragon-court');
    if (contains(plan.secondCourt, x, z, radius)) return at('ningshou-forecourt');
    return null;
  }
  function locateTheatre(x, z, radius = 0.25) {
    if (!contains(theatre.court, x, z, 1.5 + radius)) return null;
    return { x, z, y: theatre.floor, roadId: 'ningshou-theatre-court' };
  }
  const locate = start === 'rear' ? locateRear : start === 'theatre' ? locateTheatre : locateForecourt;

  function move(state, dx, dz, radius = 0.25) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
    const sx = dx / steps;
    const sz = dz / steps;
    for (let i = 0; i < steps; i++) {
      const reachable = (sample) => sample && Math.abs(sample.y - state.y) <= 0.20;
      const next = locate(state.x + sx, state.z + sz, radius);
      if (reachable(next)) state = next;
      else {
        const alongX = locate(state.x + sx, state.z, radius);
        const alongZ = locate(state.x, state.z + sz, radius);
        if (reachable(alongX) && (!reachable(alongZ) || Math.abs(sx) >= Math.abs(sz))) state = alongX;
        else if (reachable(alongZ)) state = alongZ;
      }
    }
    return state;
  }
  const entry = { entrance: ningshouEntrancePath, main: ningshouMainPath, rear: ningshouRearPath, theatre: ningshouTheatrePath };
  const { x, z } = entry[start][0];
  return {
    locate, move,
    spawn: { ...locate(x, z), yaw: start === 'entrance' ? Math.PI : 0 },
  };
}
