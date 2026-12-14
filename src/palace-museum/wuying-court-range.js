import * as THREE from 'three';
import { planPoint } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addWuyingCourtRange({ center }, append, detail) {
  const local = (planX, planY) => {
    const point = planPoint(planX, planY);
    return { x: point.x - center.x, z: point.z - center.z };
  };
  const unit = new THREE.BoxGeometry();
  const roofRidge = (x, z, width, depth, y, rise, type = 'gableHip') => {
    const roof = createPalaceRoofGeometry({ width, depth, rise, type });
    roof.translate(x, y, z);
    append('roof', roof);
    const ridge = new THREE.BoxGeometry(width * 0.56, 0.16, 0.28).translate(x, y + rise + 0.14, z);
    append('trim', ridge);
  };
  const box = (kind, x, y, z, width, height, depth, turn = 0) => {
    append(kind, unit.clone().scale(width, height, depth).rotateY(turn).translate(x, y, z));
  };

  function railRun(x, z, width, turn) {
    const count = Math.max(2, Math.ceil(width / 1.75));
    box('platform-rails', x, 0.58, z, width, 0.16, 0.2, turn);
    for (let i = 0; i <= count; i++) {
      const u = (i / count - 0.5) * width;
      box('platform-rails', x + (turn ? 0 : u), 0.55, z + (turn ? u : 0), 0.18, 1.05, 0.18, turn);
    }
    box('platform-rails', x, 1.04, z, width, 0.13, 0.22, turn);
    box('platform-relief', x, 0.35, z, width - 0.35, 0.4, 0.05, turn);
  }

  function sideHall(side) {
    const { x, z } = local(side < 0 ? 210 : 314, 1466);
    const length = 25;
    const depth = 9;
    const inward = side < 0 ? 0 : Math.PI;
    const front = x + (side < 0 ? depth / 2 + 0.12 : -depth / 2 - 0.12);
    box('qianqing-brick', x, 0.16, z, depth + 0.5, 0.32, length + 0.5);
    box('qianqing-wall', x, 2.15, z, depth, 3.7, length, inward);
    const bays = 5;
    for (let i = 0; i <= bays; i++) {
      const pz = z + (i / bays - 0.5) * (length - 0.6);
      box('qianqing-palace-column', front, 2.35, pz, 0.32, 4.2, 0.32);
      box('stone', front, 0.2, pz, 0.78, 0.4, 0.78);
    }
    for (let i = 0; i < bays; i++) {
      const pz = z + ((i + 0.5) / bays - 0.5) * (length - 0.6);
      const door = i === 2;
      box(
        door ? 'qianqing-palace-door' : 'qianqing-palace-window',
        front,
        door ? 2.25 : 2.55,
        pz,
        0.12,
        door ? 3.5 : 2.9,
        length / bays - 0.38,
        inward,
      );
      if (!door) {
        for (let grid = 1; grid < 5; grid++)
          box(
            'qianqing-palace-lattice',
            front + (side < 0 ? 0.16 : -0.16),
            2.55,
            pz + (grid / 5 - 0.5) * (length / bays - 0.5),
            0.055,
            2.76,
            0.045,
            inward,
          );
      }
    }
    box('qianqing-paint', front, 4.08, z, 0.38, 0.25, length, inward);
    const roof = createPalaceRoofGeometry({
      width: length + 0.9,
      depth: depth + 0.8,
      rise: 2.15,
      type: 'gableHip',
    });
    roof.rotateY(Math.PI / 2).translate(x, 4.3, z);
    append('roof', roof);
    const face = front - side * 0.36;
    box('platform-steps', face - side * 0.42, 0.08, z, 1, 0.16, 2.98);
    box('platform-steps', face - side * 0.21, 0.18, z, 0.58, 0.36, 2.87);
    for (const end of [-1, 1]) railRun(face, z + end * 6.2, 9.1, Math.PI / 2);
  }

  sideHall(-1);
  sideHall(1);

  for (const [planX, planY, width, depth] of [
    [222, 1488.5, 18.8, 4.5],
    [302, 1488.5, 18.8, 4.5],
    [206, 1418, 5.3, 22.1],
    [318, 1418, 5.3, 22.1],
  ]) {
    const { x, z } = local(planX, planY);
    box('qianqing-wall', x, 1.45, z, width, 2.75, depth);
    const roof = createPalaceRoofGeometry({
      width: Math.max(width, depth) + 0.74,
      depth: Math.min(width, depth) + 0.97,
      rise: 1.25,
      type: 'gable',
    });
    append('wuying-gray-roof', roof.rotateY(depth > width ? Math.PI / 2 : 0).translate(x, 2.95, z));
    for (const side of [-1, 1]) {
      if (depth > width) {
        for (let i = 0; i < 7; i++)
          box(
            'qianqing-palace-window',
            x + side * (width / 2 + 0.05),
            1.64,
            z + (i - 3) * 3.04,
            0.12,
            0.95,
            2.14,
          );
      } else {
        for (let i = 0; i < 6; i++)
          box(
            'qianqing-palace-window',
            x + (i - 2.5) * 2.92,
            1.64,
            z + side * (depth / 2 + 0.05),
            2.09,
            0.95,
            0.12,
          );
      }
    }
  }
  const { x: studyX, z: studyZ } = local(305, 1367);
  box('qianqing-brick', studyX, 0.24, studyZ, 15.2, 0.48, 7.5);
  box('qianqing-wall', studyX, 2.04, studyZ, 14.9, 3.54, 7.2);
  roofRidge(studyX, studyZ, 16.2, 8.5, 3.8, 1.9);
  for (const u of [-4.6, 0, 4.6])
    box('qianqing-palace-window', studyX + u, 2.15, studyZ + 3.66, 3.5, 1.65, 0.16);

  // 浴德堂 occupies the northwest platform. The small attached vaulted room
  // is represented as a low dome behind the three-bay front hall.
  const bathPoint = local(221, 1380);
  const bathX = bathPoint.x;
  const bathZ = bathPoint.z;
  box('qianqing-brick', bathX, 0.18, bathZ, 14.2, 0.36, 9.1);
  box('qianqing-wall', bathX, 2.05, bathZ, 13.5, 3.4, 8.4);
  for (let i = 0; i <= 3; i++) {
    const px = bathX + (i - 1.5) * 3.75;
    box('qianqing-palace-column', px, 2.4, bathZ + 4.2, 0.3, 4.3, 0.3);
    if (i < 3) box('qianqing-palace-window', px + 1.87, 2.45, bathZ + 4.22, 3.3, 2.9, 0.12);
  }
  const scrollRoof = new THREE.Shape([new THREE.Vector2(-4.6, 0)]);
  for (let i = 1; i <= 20; i++) {
    const t = i / 20;
    scrollRoof.lineTo((2 * t - 1) * 4.6, 2.1 * Math.sin(Math.PI * t) ** 1.45);
  }
  scrollRoof.lineTo(4.6, -0.12);
  scrollRoof.lineTo(-4.6, -0.12);
  scrollRoof.closePath();
  append(
    'roof',
    new THREE.ExtrudeGeometry(scrollRoof, { depth: 14.4, bevelEnabled: false })
      .rotateY(Math.PI / 2)
      .translate(bathX - 7.2, 4.1, bathZ),
  );
  const dome = new THREE.SphereGeometry(3.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.scale(1, 0.72, 1).translate(bathX - 0.8, 3.62, bathZ - 5.2);
  append('rear-brick', dome);
  box('platform-relief', bathX - 0.8, 5.83, bathZ - 5.2, 0.67, 0.33, 0.67);
  box('qianqing-wall', bathX - 0.8, 1.5, bathZ - 5.2, 6.7, 2.2, 6.7);
  // 平面图所示的井亭位于浴德堂以西。
  const wellX = bathX - 9.2;
  const wellZ = bathZ - 0.7;
  box('stone', wellX, 0.3, wellZ, 2.6, 0.6, 2.6);
  box('qianqing-column', wellX - 1.1, 2.0, wellZ - 1.1, 0.22, 3.5, 0.22);
  box('qianqing-column', wellX + 1.1, 2.0, wellZ - 1.1, 0.22, 3.5, 0.22);
  box('qianqing-column', wellX - 1.1, 2.0, wellZ + 1.1, 0.22, 3.5, 0.22);
  box('qianqing-column', wellX + 1.1, 2.0, wellZ + 1.1, 0.22, 3.5, 0.22);
  roofRidge(wellX, wellZ, 3.2, 3.2, 3.65, 1.0, 'hip');

  detail(() => {
    for (const [x, z, width, depth] of [[bathX, bathZ, 14.4, 9.2]]) {
      for (let i = 0; i < Math.ceil(width / 0.7); i++)
        box(
          'tile',
          x + (i / Math.ceil(width / 0.7) - 0.5) * width,
          4.42,
          z - depth / 2,
          0.16,
          0.08,
          0.24,
        );
    }
  });
}
