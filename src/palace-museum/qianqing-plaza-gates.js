import * as THREE from 'three';
import { planPoint } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export const qianqingPlazaGates = [
  {
    id: 'jingyun-gate', viewId: 'jingyunmen', name: '景运门', inscription: '景運門',
    rect: [758, 875, 780, 929], yaw: Math.PI / 2, open: true,
    description: '乾清门广场东侧的东向门，五间单檐歇山。中间三间为门道，内外有礓磋慢道。',
  },
  {
    id: 'longzong-gate', viewId: 'longzongmen', name: '隆宗门', inscription: '隆宗門',
    rect: [418, 875, 440, 929], yaw: -Math.PI / 2, open: false,
    description: '乾清门广场西侧的西向门，与景运门相对。门扉置于后排金柱，门内北侧接军机处值房。',
  },
].map((spec) => ({
  ...spec, roofWidth: 33.7, roofDepth: 13.95, bays: 5, depthBays: 2, eaves: 1, roofType: 'gableHip',
  roofRise: 3.65, wallHeight: 5.35, baseHeight: 0.88, variant: 'qianqing-plaza-gate',
  point: planPoint((spec.rect[0] + spec.rect[2]) / 2, 902),
}));

const deckDepth = 5.25;
const edgeRun = 4.35;

export function createJingyunNavigation() {
  const gate = qianqingPlazaGates[0];
  const { x, z } = gate.point;
  const at = (dx) => ({ x: x + dx, z });
  const steps = [10.5, 0, -11.5, -22].map(at);
  const floor = 0.055;
  const slope = { long: deckDepth + edgeRun, high: gate.baseHeight };

  function locate(px, pz, radius = 0.25) {
    const dx = px - x;
    const square = dx < -slope.long;
    const limit = square ? 21.5 : 2.25;
    if (dx < -26 || dx > 13.5 || Math.abs(pz - z) >= limit - radius) return null;
    const rise = THREE.MathUtils.clamp((slope.long - Math.abs(dx)) / edgeRun, 0, 1);
    return { x: px, z: pz, y: floor + (slope.high - floor) * rise,
      roadId: square ? 'qianqing-plaza' : Math.abs(dx) <= deckDepth ? 'jingyun-passage' : 'jingyun-ramp' };
  }

  function move(state, dx, dz, radius = 0.25) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
    const sx = dx / n;
    const sz = dz / n;
    for (let i = 0; i < n; i++) state = locate(state.x + sx, state.z + sz, radius) ??
      locate(state.x + sx, state.z, radius) ?? locate(state.x, state.z + sz, radius) ?? state;
    return state;
  }

  return { locate, move, spawn: { ...locate(steps[0].x, z), yaw: Math.PI / 2 }, checkpoints: steps.slice(1) };
}

export function addQianqingPlazaGate(spec, append, detail) {
  const { width, depth, baseHeight: floor, wallHeight: wall, roofRise, open } = spec;
  const block = new THREE.BoxGeometry();
  const pillar = new THREE.CylinderGeometry(1, 1.08, 1, 12);
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const columnWidth = width * 0.84;
  const bay = columnWidth / 5;
  const eave = floor + wall;
  box('platform-body', 0, floor / 2, 0, width * 0.91, floor, 2 * deckDepth);
  box('platform-paving', 0, floor - 0.055, 0, width * 0.92, 0.11, 2 * deckDepth + 0.06);
  const ramp = new THREE.Shape();
  ramp.moveTo(deckDepth, 0);
  ramp.lineTo(deckDepth, floor);
  ramp.lineTo(deckDepth + edgeRun, 0);
  ramp.closePath();
  const rampWidth = 3 * bay + 0.32;
  for (const face of [-1, 1]) {
    const slope = new THREE.ExtrudeGeometry(ramp, { depth: rampWidth, bevelEnabled: false });
    slope.rotateY(-Math.PI / 2).translate(rampWidth / 2, 0, 0);
    if (face < 0) slope.rotateY(Math.PI);
    append('platform-ramp', slope);
    for (let i = 0; i <= 5; i++) {
      const x = (i - 2.5) * bay;
      append('wood', pillar.clone().scale(0.29, wall, 0.29).translate(x, floor + wall / 2, face * 4.7));
      box('platform-trim', x, floor + 0.12, face * 4.7, 0.66, 0.24, 0.66);
    }
    for (let i = -2; i <= 2; i++) {
      box('paint', i * bay, eave - 0.24, face * 4.7, bay, 0.48, 0.51);
      box('side-palace-painted', i * bay, eave - 0.61, face * 4.7, bay, 0.29, 0.35);
      detail(() => {
        for (let j = -2; j <= 2; j++) {
          const x = i * bay + j * bay / 5;
          box('trim', x, eave - 0.67, face * 4.92, 0.19, 0.13, 0.09);
          for (let k = 0; k < 3; k++) box('bracket-dark', x, eave - 0.29 + k * 0.12,
            face * (4.92 + k * 0.14), 0.32 + k * 0.12, 0.11, 0.48);
        }
      });
    }
  }
  const leavesZ = -2.15;
  for (const side of [-1, 1]) {
    box('shunzhen-plaster', side * bay * 2, floor + wall / 2, 0, bay - 0.12, wall, 9.25);
    box('shunzhen-wall-skirt', side * bay * 2, floor + 0.26, 0, bay + 0.04, 0.52, 9.4);
  }
  const handleHeight = floor + 1.66;
  for (const index of [-1, 0, 1]) {
    const x = index * bay;
    const leafWidth = bay * 0.47;
    const leafHeight = wall * 0.85;
    const through = open && index === 0;
    for (const side of [-1, 1]) {
      const leafX = x + side * (through ? bay / 2 - 0.15 : leafWidth / 2 + 0.018);
      const leafZ = leavesZ + (through ? leafWidth / 2 : 0);
      const yaw = through ? Math.PI / 2 : 0;
      append('kunning-gate-door-leaf', block.clone().scale(leafWidth, leafHeight, 0.22).rotateY(yaw)
        .translate(leafX, floor + leafHeight / 2, leafZ));
      if (through) continue;
      box('qianqing-bronze-dark', x + side * 0.14, handleHeight, leavesZ + 0.135, 0.13, 0.21, 0.09);
      detail(() => {
        const stud = new THREE.SphereGeometry(0.046, 6, 4);
        for (let row = 0; row < 9; row++) for (let col = 0; col < 9; col++) {
          append('kunning-gate-door-stud', stud.clone().translate(leafX + (col - 4) * leafWidth * 0.092,
            floor + leafHeight * (0.12 + row * 0.092), leavesZ + 0.129));
        }
        stud.dispose();
      });
    }
  }
  const roof = createPalaceRoofGeometry({ width, depth, rise: roofRise, type: 'gableHip', steps: 13 });
  append('roof', roof.translate(0, eave, 0));
  for (const series of [...roof.userData.profile.hips, ...roof.userData.profile.eaves]) {
    const points = series.map(([x, y, z]) => new THREE.Vector3(x, eave + y + 0.05, z));
    append('trim', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 14, 0.082, 6));
  }
  box('trim', 0, eave + roofRise + 0.045, 0, width * 0.71, 0.17, 0.15);
  append('side-palace-plaque', new THREE.PlaneGeometry(0.98, 1.31).translate(0, eave - 0.75, 5.12));
  block.dispose();
  pillar.dispose();
}
