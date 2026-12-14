import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addNingshouGate(spec, append, detail) {
  const { width, depth, wallHeight: height, baseHeight: floor, roofRise } = spec;
  const block = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(1, 1.08, 1, 10);
  const sphere = new THREE.SphereGeometry(1, 9, 7);
  const box = (kind, x, y, z, w, h, d, yaw = 0) =>
    append(kind, block.clone().scale(w, h, d).rotateY(yaw).translate(x, y, z));
  const round = (kind, x, y, z, w, h, d) =>
    append(kind, sphere.clone().scale(w, h, d).translate(x, y, z));
  const eave = floor + height;
  const porch = depth * 0.34;
  const rear = -depth * 0.31;
  const bay = width * 0.87 / 5;

  const roof = createPalaceRoofGeometry({ width, depth, rise: roofRise, type: 'gableHip', steps: 12 });
  append('roof', roof.translate(0, eave, 0));
  for (const curve of [...roof.userData.profile.eaves, ...roof.userData.profile.hips]) {
    const points = curve.map(([x, y, z]) => new THREE.Vector3(x, eave + y + 0.045, z));
    append('trim', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.09, 5));
  }
  box('trim', 0, eave + roofRise + 0.05, 0, width * 0.72, 0.19, 0.18);
  for (const z of [porch, rear]) {
    for (let i = 0; i <= 5; i++) {
      const x = (i - 2.5) * bay;
      append('wood', cylinder.clone().scale(0.27, height, 0.27).translate(x, floor + height / 2, z));
      box('stone', x, floor + 0.11, z, 0.58, 0.21, 0.58);
    }
    box('paint', 0, eave - 0.32, z, bay * 5 + 0.60, 0.52, 0.46);
    box('gold', 0, eave - 0.61, z, bay * 5 + 0.40, 0.058, 0.45);
    detail(() => {
      for (let i = -17; i <= 17; i++) {
        const x = i * bay / 7;
        box('bracket-dark', x, eave - 0.087, z, 0.32, 0.36, 0.70);
        box('gold', x, eave - 0.36, z + 0.28, 0.21, 0.062, 0.07);
      }
      for (let i = -2; i <= 2; i++) {
        box('blue', i * bay, eave - 0.36, z + 0.26, bay * 0.69, 0.26, 0.048);
        box('gold', i * bay, eave - 0.34, z + 0.29, bay * 0.32, 0.048, 0.037);
      }
    });
  }
  for (const side of [-1, 1]) {
    const x = side * bay * 2;
    box('shunzhen-plaster', side * bay * 2.49, floor + height / 2, (porch + rear) / 2, 0.33, height, porch - rear);
    box('shunzhen-plaster', x, floor + height / 2, porch, bay - 0.45, height, 0.37);
    box('shunzhen-plaster', x, floor + height / 2, rear, bay - 0.35, height, 0.36);
    box('side-palace-infill', x, floor + height * 0.57, porch + 0.21, bay * 0.84, height * 0.36, 0.11);
    box('side-palace-wood', x, floor + height * 0.26, porch + 0.23, bay * 0.82, height * 0.24, 0.11);
    for (const bar of [-1, 0, 1])
      box('gold', x + bar * bay * 0.225, floor + height * 0.57, porch + 0.29, 0.062, height * 0.36, 0.047);
    detail(() => {
      for (let i = -11; i <= 11; i++)
        box('side-palace-lattice', x + i * bay / 28, floor + height * 0.57, porch + 0.28, 0.035, height * 0.36, 0.046);
      for (let i = -3; i <= 3; i++)
        box('side-palace-lattice', x, floor + height * (0.57 + i * 0.046), porch + 0.287, bay * 0.84, 0.029, 0.042);
    });
    box('kunning-gate-door-leaf', side * bay, floor + height * 0.43, rear, bay - 0.39, height * 0.87, 0.27);
    box('shunzhen-plaster', side * (bay * 0.6 + spec.entrance.opening / 2), floor + height / 2,
      rear, bay * 0.24, height, 0.43);

    const wingX = side * (width / 2 + 3.55);
    const wingZ = porch + 2.25;
    const angle = -side * 0.39;
    box('shunzhen-plaster', wingX, floor + 1.75, wingZ, 8.2, 3.5, 0.94, angle);
    box('platform-body', wingX, floor + 0.18, wingZ, 8.25, 0.37, 1.11, angle);
    box('shunzhen-glaze-gold', wingX, floor + 0.54, wingZ + 0.50, 7.9, 0.13, 0.075, angle);
    box('shunzhen-glaze-green', wingX, floor + 3.0, wingZ + 0.53, 7.9, 0.20, 0.079, angle);
    const cap = createPalaceRoofGeometry({ width: 8.8, depth: 1.9, rise: 0.47, type: 'hip', steps: 8 });
    append('roof', cap.rotateY(angle).translate(wingX, floor + 3.45, wingZ));
    append('shunzhen-glaze-green', sphere.clone().scale(1.26, 0.78, 0.078).rotateY(angle)
      .translate(wingX, floor + 1.77, wingZ + 0.50));
    detail(() => {
      for (let i = 0; i < 9; i++) {
        const t = i * Math.PI * 2 / 9;
        round('gold', wingX + Math.cos(t) * 0.66, floor + 1.77 + Math.sin(t) * 0.44,
          wingZ + 0.63, 0.15, 0.115, 0.043);
      }
    });

    const lionX = side * 5.73;
    const lionZ = 9.15;
    box('stone', lionX, floor + 0.16, lionZ, 1.23, 0.30, 1.50);
    box('platform-trim', lionX, floor + 0.34, lionZ, 1.11, 0.12, 1.36);
    round('qianqing-bronze-dark', lionX, floor + 0.72, lionZ - 0.18, 0.36, 0.35, 0.43);
    round('gold', lionX, floor + 0.90, lionZ + 0.14, 0.28, 0.42, 0.26);
    round('qianqing-bronze-dark', lionX, floor + 1.22, lionZ + 0.31, 0.26, 0.23, 0.24);
    round('gold', lionX, floor + 1.18, lionZ + 0.53, 0.17, 0.12, 0.15);
    for (const claw of [-1, 1]) {
      round('gold', lionX + claw * 0.165, floor + 0.58, lionZ + 0.38, 0.11, 0.21, 0.13);
      round('gold', lionX + claw * 0.19, floor + 1.41, lionZ + 0.28, 0.086, 0.087, 0.079);
    }
  }
  box('side-palace-wood', 0, eave - 0.97, porch + 0.47, 0.88, 1.31, 0.18);
  append('side-palace-plaque', new THREE.PlaneGeometry(0.75, 1.13).translate(0, eave - 0.97, porch + 0.57));
  block.dispose();
  cylinder.dispose();
  sphere.dispose();
}
