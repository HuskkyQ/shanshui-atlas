import { planPoint, planRect } from './layout.js';
import { imperialGardenSouthPlan } from './plan-inner.js';
import { kunningGateStairs } from './kunning-gate-court.js';
import { qinanCourtLayout } from './qinan-court.js';

const gardenFloor = 0.035;
export const tianyiGateFloor = gardenFloor + 0.69;

export function imperialGardenSouthLayout(gate) {
  const { x, z } = gate.center;
  const south = z - kunningGateStairs(gate, -1).foot;
  const gateZ = planPoint(598, 367.5).z;
  const north = gateZ + 3.6;
  const tianyi = {
    stairSouth: north,
    front: gateZ + 1,
    depth: 1.48,
    stairTread: 0.42,
    stairCount: 4,
    stairHalf: 3.5,
    openingHalf: 1.78,
    ground: gardenFloor,
    floor: tianyiGateFloor,
  };
  const along = (fraction) => south + (north - south) * fraction;
  const beds = [
    { side: -1, inner: 5.1, outer: 17.9, front: along(0.24), back: along(0.62) },
    { side: 1, inner: 5.2, outer: 18.4, front: along(0.25), back: along(0.62) },
    { side: -1, inner: 5.5, outer: 17.9, front: along(0.71), back: along(0.98) },
    { side: 1, inner: 5.7, outer: 18.4, front: along(0.71), back: along(0.98) },
  ];
  const trees = [
    { x: -4.24, at: 0.373, height: 9.6, spread: 2.45, lean: -1.24, guard: true },
    { x: 4.28, at: 0.409, height: 10.7, spread: 2.57, lean: 0.9, guard: true },
    { x: -4.52, at: 0.704, height: 8.1, spread: 2.93, lean: 1.38 },
    { x: 4.72, at: 0.724, height: 8.3, spread: 2.8, lean: -1.43 },
    { x: -8.2, at: 0.288, height: 8.3, spread: 2.34, lean: -0.4 },
    { x: -14.4, at: 0.342, height: 7.1, spread: 2.2, lean: 0.84 },
    { x: -9.3, at: 0.59, height: 9.4, spread: 2.55, lean: 0.72 },
    { x: -16.1, at: 0.577, height: 8.1, spread: 2.9, lean: -0.78 },
    { x: 8.1, at: 0.298, height: 7.85, spread: 2.7, lean: 0.47 },
    { x: 15.4, at: 0.326, height: 10.2, spread: 2.83, lean: -0.67 },
    { x: 11.2, at: 0.564, height: 7.1, spread: 3.05, lean: -0.6 },
    { x: 17.6, at: 0.603, height: 7.9, spread: 2.6, lean: 0.38 },
    { x: -13.5, at: 0.759, height: 8.4, spread: 2.45, lean: -0.95 },
    { x: -8.8, at: 0.95, height: 8.2, spread: 2.52, lean: -0.45 },
    { x: 13.7, at: 0.771, height: 9.1, spread: 2.55, lean: 0.4 },
    { x: 8.6, at: 0.971, height: 8.8, spread: 2.65, lean: 0.6 },
  ].map((tree) => ({ ...tree, x: x + tree.x, z: along(tree.at) }));
  const { min, max } = planRect(...imperialGardenSouthPlan);
  return {
    x,
    south,
    north,
    tianyi,
    gateZ,
    crossZ: along(0.665),
    burnerZ: along(0.544),
    guardianZ: gateZ + 7.35,
    guardianOffset: 3.65,
    beds,
    trees,
    min,
    max,
    qinanCourt: qinanCourtLayout(x, gateZ, tianyiGateFloor),
  };
}
