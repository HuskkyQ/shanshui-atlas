import * as THREE from 'three';
import { ningshouPlan as plan, ningshouTerrace } from './ningshou-layout.js';
import { ningshouRearPlan } from './ningshou-rear-layout.js';
import { ningshouTheatrePlan } from './ningshou-theatre-layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

function makeBatches(spec, append) {
  const block = new THREE.BoxGeometry();
  const leaf = new THREE.IcosahedronGeometry(1, 1);
  const trunk = new THREE.CylinderGeometry(1, 1.18, 1, 9);
  function put(geometry, kind, x, y, z) {
    append(kind, geometry.translate(x - spec.center.x, y - spec.center.y, z - spec.center.z));
  }
  function box(kind, x, y, z, w, h, d, yaw = 0) {
    put(block.clone().scale(w, h, d).rotateY(yaw), kind, x, y, z);
  }
  function slab(kind, { min, max }, top, thickness) {
    box(kind, (min.x + max.x) / 2, top - thickness / 2, (min.z + max.z) / 2, max.x - min.x, thickness, max.z - min.z);
  }
  function roof(x, z, y, width, depth, rise, yaw = 0) {
    put(createPalaceRoofGeometry({ width, depth, rise, type: 'gable', steps: 5 }).rotateY(yaw), 'roof', x, y, z);
  }
  function tree(x, z, scale = 1) {
    put(trunk.clone().scale(0.22 * scale, 3.95 * scale, 0.21 * scale), 'shunzhen-trunk', x, 2.1 * scale, z);
    for (const [dx, dy, dz, r] of [
      [0, 4.35, 0, 1.5], [-1.1, 4.23, -0.35, 1.2], [0.95, 4.05, 0.55, 1.35],
      [-0.70, 4.98, 0.82, 1.15], [0.55, 5.26, -0.4, 1.09], [0.21, 5.78, 0.14, 0.75],
    ]) put(leaf.clone().scale(r * scale, 0.59 * r * scale, 0.86 * r * scale),
      'shunzhen-leaves', x + dx * scale, dy * scale, z + dz * scale);
  }
  function balustrade(x1, z1, x2, z2, y, divisions = 2.6) {
    const distance = Math.hypot(x2 - x1, z2 - z1);
    const yaw = -Math.atan2(z2 - z1, x2 - x1);
    const count = Math.max(1, Math.ceil(distance / divisions));
    const x = (x1 + x2) / 2;
    const z = (z1 + z2) / 2;
    box('platform-body', x, y + 0.095, z, distance, 0.18, 0.29, yaw);
    box('platform-rails', x, y + 0.62, z, distance, 0.13, 0.22, yaw);
    for (let i = 0; i <= count; i++) {
      const x = THREE.MathUtils.lerp(x1, x2, i / count);
      const z = THREE.MathUtils.lerp(z1, z2, i / count);
      box('platform-rails', x, y + 0.38, z, 0.23, 0.76, 0.23);
      box('platform-trim', x, y + 0.80, z, 0.28, 0.11, 0.28);
    }
    for (let i = 0; i < count; i++) {
      const x = THREE.MathUtils.lerp(x1, x2, (i + 0.5) / count);
      const z = THREE.MathUtils.lerp(z1, z2, (i + 0.5) / count);
      box('platform-body', x, y + 0.275, z, distance / count - 0.19, 0.24, 0.13, yaw);
      for (const side of [-1, 1]) {
        const position = (i + 0.5 + side * 0.28) / count;
        box('platform-rails', THREE.MathUtils.lerp(x1, x2, position), y + 0.485,
          THREE.MathUtils.lerp(z1, z2, position), 0.115, 0.25, 0.14, yaw);
      }
    }
  }
  return { box, slab, roof, tree, balustrade, dispose() { block.dispose(); leaf.dispose(); trunk.dispose(); } };
}

const floor = plan.floor;
const gate = plan.frontGate;
const screen = plan.dragonWall;

export function addNingshouEntrance(spec, append, detail) {
  const { box, slab, roof, tree, balustrade, dispose } = makeBatches(spec, append);
  const { frontCourt, secondCourt } = plan;
  slab('shunzhen-paving-light', frontCourt, floor, 0.065);
  slab('shunzhen-paving', secondCourt, floor - 0.003, 0.065);

  function horizontalWall(start, end, z, h, depth = 1.48) {
    const x = (start + end) / 2;
    const length = end - start;
    box('shunzhen-plaster', x, h / 2, z, length, h, depth);
    box('shunzhen-wall-skirt', x, 0.32, z, length, 0.51, depth + 0.09);
    roof(x, z, h - 0.035, length + 0.035, depth + 0.56, 0.47);
  }
  horizontalWall(frontCourt.min.x, gate.x - gate.width / 2, gate.z, gate.wallHeight, gate.depth);
  horizontalWall(gate.x + gate.width / 2, frontCourt.max.x, gate.z, gate.wallHeight, gate.depth);
  // Continue the roof coping over the masonry of the three arched entrances.
  roof(gate.x, gate.z, gate.wallHeight - 0.035, gate.width, gate.depth + 0.56, 0.47);
  horizontalWall(frontCourt.min.x, screen.x - screen.width / 2, screen.z, 3.25);
  horizontalWall(screen.x + screen.width / 2, frontCourt.max.x, screen.z, 3.25);

  const pathNorth = secondCourt.min.z;
  const pathSouth = screen.z - 2.1;
  const pathWidth = 5.65;
  box('platform-body', gate.x, floor + 0.009, (pathNorth + pathSouth) / 2,
    pathWidth, 0.022, pathSouth - pathNorth);
  for (const side of [-1, 1]) box('platform-trim', gate.x + side * (pathWidth / 2 - 0.29), floor + 0.025,
    (pathNorth + pathSouth) / 2, 0.48, 0.034, pathSouth - pathNorth);

  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const h = floor + (gate.floor - floor) * (3 - i) / 3;
      box('platform-steps', gate.x, h / 2, gate.z + side * (gate.depth / 2 + (i + 0.5) * gate.stairRun / 3),
        gate.width, h, gate.stairRun / 3 + 0.018);
    }
  }
  const railZ = screen.z - screen.railDistance;
  balustrade(screen.x - screen.width / 2 - 0.72, railZ, screen.x + screen.width / 2 + 0.72, railZ, floor);
  balustrade(screen.x - screen.width / 2 - 0.72, railZ, screen.x - screen.width / 2 - 0.72, screen.z + 0.3, floor);
  balustrade(screen.x + screen.width / 2 + 0.72, railZ, screen.x + screen.width / 2 + 0.72, screen.z + 0.3, floor);

  plan.trees.forEach(({ x, z }, i) => tree(x, z, 0.87 + (i % 5) * 0.11));
  for (const { x, z } of plan.vats) {
    const profile = [[0.53, 0.16], [0.62, 0.20], [0.83, 0.64], [0.85, 0.95],
      [0.82, 1.01], [0.74, 1.01], [0.72, 0.87], [0.49, 0.27], [0, 0.26]];
    append('qianqing-bronze-dark', new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 20)
      .translate(x - spec.center.x, 0, z - spec.center.z));
    box('shunzhen-stone', x, 0.10, z, 1.38, 0.20, 1.36);
  }
  detail(() => {
    for (const court of [frontCourt, secondCourt]) {
      const w = court.max.x - court.min.x;
      const d = court.max.z - court.min.z;
      const rows = Math.ceil(d / 1.3);
      const cols = Math.ceil(w / 1.6);
      const rowWidth = d / rows;
      const colWidth = w / cols;
      for (let row = 0; row < rows; row++) {
        const z = court.min.z + row * rowWidth;
        box('shunzhen-paving-dark', court.min.x + w / 2, floor + 0.002, z, w, 0.004, 0.020);
        for (let col = 1; col < cols; col++) {
          const x = court.min.x + (col - (row % 2) / 2) * colWidth;
          box('shunzhen-paving-dark', x, floor + 0.002, z + rowWidth / 2, 0.017, 0.004, rowWidth);
        }
      }
    }
  });
  dispose();
}

export function addNingshouPlatform(spec, append) {
  const { box, slab, balustrade, dispose } = makeBatches(spec, append);
  const { terraceY, huangjiHall, ningshouHall } = plan;
  const { gateDeck, hallDeck, palaceDeck, eastWalk, innerWalk, gateSteps, wingSteps } = ningshouTerrace;
  for (const deck of [gateDeck, hallDeck, palaceDeck, eastWalk, innerWalk]) {
    slab('platform-body', deck, terraceY, terraceY);
    slab('platform-paving', deck, terraceY, 0.12);
  }
  for (const rect of [eastWalk, innerWalk]) {
    for (const x of [rect.min.x, rect.max.x])
      balustrade(x, rect.min.z, x, rect.max.z, terraceY);
  }
  for (const [deck, next] of [[gateDeck, eastWalk], [hallDeck, innerWalk], [palaceDeck, innerWalk]]) {
    for (const x of [deck.min.x, deck.max.x]) {
      balustrade(x, deck.min.z + 0.12, x, deck.max.z - 0.12, terraceY);
    }
    if (deck !== gateDeck) {
      const z = deck === hallDeck ? deck.min.z : deck.max.z;
      balustrade(deck.min.x, z, next.min.x, z, terraceY);
      balustrade(next.max.x, z, deck.max.x, z, terraceY);
    }
  }
  const x = plan.northGate.x;
  const z = gateDeck.max.z;
  const [left, right] = gateSteps;
  balustrade(gateDeck.min.x, z, left.min.x, z, terraceY);
  balustrade(left.max.x, z, x - 2.25, z, terraceY);
  balustrade(x + 2.25, z, right.min.x, z, terraceY);
  balustrade(right.max.x, z, gateDeck.max.x, z, terraceY);
  for (const stairs of gateSteps) {
    const tread = (stairs.max.z - stairs.min.z) / 9;
    for (let i = 0; i < 9; i++) {
      const h = floor + (terraceY - floor) * (9 - i) / 9;
      box('platform-steps', (stairs.min.x + stairs.max.x) / 2, h / 2,
        stairs.min.z + (i + 0.5) * tread, stairs.max.x - stairs.min.x, h, tread + 0.008);
    }
  }
  const incline = (terraceY - floor) / 5.4;
  const length = Math.hypot(5.4, terraceY - floor);
  const slope = new THREE.BoxGeometry(4.46, 0.11, length).rotateX(Math.atan(incline))
    .translate(x - spec.center.x, (terraceY + floor) / 2, z + 2.7 - spec.center.z);
  append('platform-relief', slope);
  for (const stairs of wingSteps) {
    const side = stairs.side;
    const edge = side > 0 ? stairs.min.x : stairs.max.x;
    const tread = (stairs.max.x - stairs.min.x) / 9;
    for (let i = 0; i < 9; i++) {
      const h = floor + (terraceY - floor) * (9 - i) / 9;
      box('platform-steps', edge + side * (i + 0.5) * tread, h / 2,
        (stairs.min.z + stairs.max.z) / 2, tread + 0.008, h, stairs.max.z - stairs.min.z);
    }
  }
  const top = terraceY + 0.012;
  box('platform-trim', huangjiHall.x, top, huangjiHall.z + 15.4, 6.6, 0.023, 8.1);
  box('platform-trim', ningshouHall.x, top, ningshouHall.z + 11.3, 5, 0.023, 4);
  dispose();
}

export function addNingshouRearGround(spec, append, detail) {
  const { gate, yihe, innerCourt, outerCourt, floor } = ningshouRearPlan;
  const { box, slab, roof, tree, dispose } = makeBatches(spec, append);
  slab('shunzhen-paving-light', outerCourt, floor, 0.065);
  slab('shunzhen-paving-light', innerCourt, floor - 0.003, 0.065);
  for (const [left, right] of [
    [outerCourt.min.x, gate.x - gate.width / 2],
    [gate.x + gate.width / 2, outerCourt.max.x],
  ]) {
    const x = (left + right) / 2;
    const width = right - left;
    box('shunzhen-plaster', x, 1.81, gate.z, width, 3.58, 1.38);
    box('shunzhen-wall-skirt', x, 0.22, gate.z, width, 0.40, 1.42);
    roof(x, gate.z, 3.57, width + 0.12, 1.84, 0.45);
  }
  for (const [x, z, scale] of [[-17, 16, 1.1], [18.5, 16.6, 1.05], [-19.4, -23, 0.97], [-19, -52, 1.15]]) {
    tree(gate.x + x, gate.z + z, scale);
  }
  const atYihe = yihe.z + 15.9;
  for (const side of [-1, 1]) {
    const x = yihe.x + side * 9.15;
    box('platform-body', x, 0.23, atYihe, 5.8, 0.39, 2.45);
    box('shunzhen-glaze-green', x, 0.44, atYihe, 5.54, 0.19, 2.23);
    box('shunzhen-leaves', x, 0.56, atYihe, 5.12, 0.15, 1.78);
  }
  detail(() => {
    const { min, max } = innerCourt;
    const cols = Math.ceil((max.x - min.x) / 1.47);
    const rows = Math.ceil((max.z - min.z) / 0.94);
    const colWidth = (max.x - min.x) / cols;
    const rowDepth = (max.z - min.z) / rows;
    for (let row = 0; row < rows; row += 2) {
      const z = min.z + (row + 0.5) * rowDepth;
      box('shunzhen-paving', (min.x + max.x) / 2, floor + 0.002, z, max.x - min.x, 0.005, 0.024);
      for (let col = 1; col < cols; col++) {
        const x = min.x + (col - (row % 4) / 4) * colWidth;
        box('shunzhen-paving', x, floor + 0.002, z + rowDepth, 0.021, 0.005, rowDepth * 2);
      }
    }
  });
  dispose();
}

export function addNingshouTheatreCourt(spec, append, detail) {
  const { stage, court, floor } = ningshouTheatrePlan;
  const { box, slab, roof, dispose } = makeBatches(spec, append);
  const { min, max } = court;
  slab('shunzhen-paving-light', court, floor, 0.064);
  const length = max.z - min.z;
  const z = (min.z + max.z) / 2;
  const bays = 9;
  for (const side of [-1, 1]) {
    const x = side === 1 ? max.x - 0.45 : min.x + 0.45;
    box('shunzhen-plaster', x + side * 1.3, 1.69, z, 0.31, 3.29, length);
    box('platform-body', x, 0.12, z, 2.1, 0.24, length);
    box('paint', x - side * 0.82, 3.19, z, 0.37, 0.32, length);
    for (let i = 0; i <= bays; i++) {
      const along = min.z + length * i / bays;
      box('wood', x - side * 0.85, 1.68, along, 0.23, 3.12, 0.23);
      box('stone', x - side * 0.85, 0.25, along, 0.42, 0.19, 0.42);
    }
    roof(x, z, 3.48, length + 0.35, 3.18, 0.73, Math.PI / 2);
  }
  detail(() => {
    for (let i = 1; i < 15; i++) {
      box('shunzhen-paving-dark', (min.x + max.x) / 2, floor + 0.001, min.z + i / 15 * length,
        max.x - min.x, 0.0025, 0.018);
    }
    for (let i = 1; i < 15; i++) {
      const x = min.x + i / 15 * (max.x - min.x);
      box('shunzhen-paving-dark', x, floor + 0.001, z, 0.018, 0.0025, length);
    }
  });
  box('platform-body', stage.x, 0.061, z, 2.1, 0.022, length);
  dispose();
}
