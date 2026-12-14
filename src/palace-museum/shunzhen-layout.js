import { planPoint } from './layout.js';

// Relative positions follow the museum's present-day garden plan (故宫学刊 25,
// p. 64). Levels, construction thicknesses and tread sizes follow the photos.
export const shunzhenGateRect = [579.5, 280.4, 616.5, 284.6];
const { x, z } = planPoint(598, 282.5);
const floor = 0.055;
const sideX = 15.1;
const sideZ = z + 5.68;
const south = z + 11.7;
const sideGateWidth = 5.0;
const chengguangWidth = 8.55;

const northGates = [-1, 0, 1].map((side) => ({
  id: side === 0 ? 'shunzhen-center' : side > 0 ? 'shunzhen-east' : 'shunzhen-west',
  x: x + side * 8.6,
  z,
  yaw: 0,
  width: side === 0 ? 7.45 : 6.85,
  depth: 2.7,
  opening: side === 0 ? 4.05 : 3.45,
  threshold: side === 0 ? 0.47 : 0.41,
  ramp: side === 0 ? { north: 1.68, south: 2.25 } : { north: 1.58, south: 2.05 },
  open: side === 0,
}));

const sideGates = [-1, 1].map((side) => ({
  id: side > 0 ? 'yanhe-gate' : 'jifu-gate',
  x: x + side * sideX,
  z: sideZ,
  yaw: Math.PI / 2,
  width: sideGateWidth,
  depth: 2.05,
  opening: 2.55,
  threshold: floor,
  ramp: null,
  open: true,
}));

const chengguang = {
  id: 'chengguang-gate',
  x,
  z: south,
  yaw: 0,
  width: chengguangWidth,
  depth: 2.05,
  opening: 4.2,
  threshold: floor,
  ramp: null,
  open: false,
};

const walls = [-1, 1].flatMap((side) =>
  [
    [
      [sideX, z],
      [sideX, sideZ - sideGateWidth / 2 + 0.17],
    ],
    [
      [sideX, sideZ + sideGateWidth / 2 - 0.17],
      [sideX, south - 1.6],
    ],
    [
      [sideX + 0.19, south - 1.6],
      [7.25, south - 1.6],
    ],
    [
      [7.43, south - 1.69],
      [6.03, south],
    ],
    [
      [6.24, south],
      [chengguangWidth / 2 - 0.16, south],
    ],
  ].map((segment) => segment.map(([offset, position]) => ({ x: x + side * offset, z: position }))),
);

export const shunzhenLayout = {
  x,
  z,
  floor,
  northGates,
  sideGates,
  chengguang,
  walls,
  wallThickness: 0.85,
  court: { minX: x - sideX, maxX: x + sideX, minZ: z, maxZ: south },
  forecourt: { minX: x - 8, maxX: x + 8, minZ: z - 33.5, maxZ: z },
  approach: { x: x + 23.45, halfWidth: 1.65, spawnZ: z + 27.3, turnZ: sideZ, endX: x + sideX },
};
