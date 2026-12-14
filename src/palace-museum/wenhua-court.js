import * as THREE from 'three';
import { planPoint } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 文华殿院刊总平面与宫城导览图在正殿、后殿和院门的中心线上套合。
export const wenhuaPlan = {
  main: [851, 1399, 915, 1435],
  rear: [851, 1361, 915, 1388],
  gate: [852.5, 1485, 913.5, 1508],
  east: [921, 1440, 937, 1482],
  west: [838, 1440, 854, 1482],
  gateDepth: 17.5,
  rearDepth: 16.8,
  floor: 1.45,
};

export function addWenhuaPlatforms({ id, center, width, depth, baseHeight }, append, detail) {
  const unit = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, unit.clone().scale(w, h, d).translate(x, y, z));

  function deck(x, z, w, d) {
    box('wenhua-brick', x, (baseHeight - 0.12) / 2, z, w, baseHeight - 0.12, d);
    box('wenhua-stone', x, baseHeight - 0.06, z, w + 0.1, 0.12, d + 0.1);
    detail(() => {
      for (const side of [-1, 1]) {
        for (let course = 1; course * 0.17 < baseHeight - 0.12; course++) {
          const y = course * 0.17;
          box('wenhua-mortar', x, y, z + (side * d) / 2, w, 0.015, 0.015);
          box('wenhua-mortar', x + (side * w) / 2, y, z, 0.015, 0.015, d);
          for (let u = -w / 2 + 0.42 + (course % 2) * 0.2; u < w / 2 - 0.14; u += 0.42)
            box('wenhua-mortar', x + u, y - 0.085, z + (side * d) / 2, 0.014, 0.16, 0.015);
          for (let v = -d / 2 + 0.43 + (course % 2) * 0.2; v < d / 2 - 0.14; v += 0.43)
            box('wenhua-mortar', x + (side * w) / 2, y - 0.085, z + v, 0.015, 0.16, 0.014);
        }
      }
    });
  }

  function stairs(x, z, span, run, yaw) {
    const count = Math.round(baseHeight / 0.17);
    const pitch = run / count;
    for (let step = 0; step < count; step++) {
      const rise = (baseHeight * (count - step)) / count;
      append(
        'wenhua-stone',
        unit
          .clone()
          .scale(span, rise, pitch + 0.01)
          .translate(0, rise / 2, (step + 0.5) * pitch)
          .rotateY(yaw)
          .translate(x, 0, z),
      );
    }
    const slope = Math.atan2(baseHeight, run);
    for (const side of [-1, 1]) {
      append(
        'wenhua-stone',
        unit
          .clone()
          .scale(0.36, 0.13, Math.hypot(run, baseHeight))
          .rotateX(slope)
          .translate((side * (span + 0.38)) / 2, baseHeight / 2, run / 2)
          .rotateY(yaw)
          .translate(x, 0, z),
      );
    }
  }

  const plinthWidth = width - 1.2;
  const plinthDepth = depth - 0.44;
  deck(0, 0, plinthWidth, plinthDepth);
  if (id !== 'wenhua-hall') {
    const north = id === 'wenhua-zhujing-hall';
    stairs(
      0,
      (north ? -1 : 1) * (plinthDepth / 2),
      north ? 6.3 : 5.35,
      north ? 3.7 : 2.85,
      north ? Math.PI : 0,
    );
    return;
  }

  const zFront = plinthDepth / 2;
  const terraceEnd = zFront + 11.7;
  const terraceWidth = 21.2;
  deck(0, (zFront + terraceEnd) / 2, terraceWidth, terraceEnd - zFront);
  for (const side of [-1, 1])
    stairs((side * terraceWidth) / 2, terraceEnd - 3.15, 4, 3.6, (side * Math.PI) / 2);

  const gate = wenhuaPlan.gate;
  const gateCenterZ = planPoint(gate[0], (gate[1] + gate[3]) / 2).z - center.z;
  const causewayEnd = gateCenterZ - wenhuaPlan.gateDepth / 2 + 0.05;
  const causewayLength = causewayEnd - terraceEnd;
  const causewayZ = (causewayEnd + terraceEnd) / 2;
  deck(0, causewayZ, 9.8, causewayLength);

  const rear = wenhuaPlan.rear;
  const rearCenterZ = planPoint(rear[0], (rear[1] + rear[3]) / 2).z - center.z;
  const corridorNorth = rearCenterZ + wenhuaPlan.rearDepth / 2 - 0.8;
  const corridorSouth = -zFront + 0.58;
  const corridorZ = (corridorNorth + corridorSouth) / 2;
  const corridorDepth = corridorSouth - corridorNorth;
  deck(0, corridorZ, 7.9, corridorDepth);
  for (const side of [-1, 1]) {
    const x = 3.77 * side;
    const opening = 3.7;
    const wallRun = (corridorDepth - opening) / 2;
    for (const edge of [-1, 1]) {
      const z = corridorZ + (edge * (opening + wallRun)) / 2;
      box('wenhua-wall', x, baseHeight + 1.84, z, 0.41, 3.68, wallRun);
      box('wenhua-wood', x, baseHeight + 1.84, corridorZ + (edge * opening) / 2, 0.49, 3.68, 0.22);
    }
    box('wenhua-beam', x, baseHeight + 3.62, corridorZ, 0.57, 0.42, corridorDepth);
    stairs(3.95 * side, corridorZ, opening, 3.1, (side * Math.PI) / 2);
  }
  const roof = createPalaceRoofGeometry({
    width: corridorDepth + 1.35,
    depth: 8.4,
    rise: 2.05,
    type: 'gable',
  });
  append('roof', roof.rotateY(Math.PI / 2).translate(0, baseHeight + 3.82, corridorZ));

  detail(() => {
    const slabs = (x, w, start, end, y, pitch, kind) => {
      const rows = Math.ceil((end - start) / pitch);
      const step = (end - start) / rows;
      for (let row = 0; row < rows; row++)
        box(kind, x, y, start + (row + 0.5) * step, w, 0.018, step - 0.028);
    };
    slabs(0, 2.27, zFront, causewayEnd, baseHeight + 0.014, 1.75, 'wenhua-stone');
    for (const side of [-1, 1]) {
      for (let lane = 0; lane < 6; lane++)
        slabs(
          side * (1.46 + lane * 0.58),
          0.562,
          terraceEnd,
          causewayEnd,
          baseHeight + 0.009,
          0.74 + (lane % 2) * 0.12,
          'wenhua-paving',
        );
      for (let lane = 0; lane < 6; lane++)
        slabs(
          side * (1.9 + lane * 1.56),
          1.538,
          zFront,
          terraceEnd,
          baseHeight + 0.009,
          1.52 + (lane % 2) * 0.2,
          'wenhua-paving',
        );
    }
  });
}

export function addWenhuaCourt({ center, roofDepth }, append, detail) {
  const unit = new THREE.BoxGeometry();
  const trunk = new THREE.CylinderGeometry(0.72, 1, 1, 9);
  const foliage = new THREE.IcosahedronGeometry(1, 2);
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, unit.clone().scale(w, h, d).translate(x, y, z));
  const localZ = (y) => planPoint(883, y).z - center.z;
  const gateZ = localZ((wenhuaPlan.gate[1] + wenhuaPlan.gate[3]) / 2);
  const rearZ = localZ((wenhuaPlan.rear[1] + wenhuaPlan.rear[3]) / 2);
  const north = rearZ - wenhuaPlan.rearDepth / 2 - 5.1;
  const south = gateZ + wenhuaPlan.gateDepth / 2 + 13;
  box('wenhua-paving', 2, 0.045, (north + south) / 2, 64.8, 0.021, south - north);

  for (const side of [-1, 1]) {
    const inside = 16.85 * side;
    const outside = side < 0 ? -30.2 : 35.9;
    const span = Math.abs(outside - inside);
    const x = (outside + inside) / 2;
    box('wenhua-wall', x, 1.7, gateZ, span, 3.4, 0.86);
    box('wenhua-brick', x, 0.22, gateZ, span, 0.44, 0.98);
    append(
      'qianqing-coping',
      createPalaceRoofGeometry({
        width: span + 0.16,
        depth: 1.32,
        rise: 0.38,
        type: 'gable',
      }).translate(x, 3.4, gateZ),
    );

    for (const [bedZ, length] of [
      [localZ(1435), 9.5],
      [localZ(1480), 11.7],
      [south - 4.5, 9],
    ]) {
      const bedX = side * (bedZ > gateZ ? 20.8 : 12.8);
      const bedWidth = bedZ > gateZ ? 23.5 : 12.4;
      box('wenhua-grass', bedX, 0.08, bedZ, bedWidth, 0.08, length);
      for (const step of [-1, 1]) {
        box('wenhua-stone', bedX + (step * bedWidth) / 2, 0.1, bedZ, 0.18, 0.12, length);
        box('wenhua-stone', bedX, 0.1, bedZ + (step * length) / 2, bedWidth, 0.12, 0.18);
      }
    }
    for (const [x, z, height] of [
      [14.15, localZ(1444), 9.3],
      [17.8, localZ(1431), 8.7],
      [13.6, localZ(1476), 10.8],
      [19.7, south - 6.4, 8.2],
      [26.2, south - 2.5, 7.4],
    ]) {
      const treeX = x * side;
      append(
        'wenhua-tree-trunk',
        trunk
          .clone()
          .scale(0.34, height * 0.72, 0.34)
          .rotateZ(0.09 * side)
          .translate(treeX, height * 0.36, z),
      );
      const offsets = [
        [-1.16, 0, 0.25],
        [0.2, 0.15, -0.94],
        [1.61, 0.4, 0.61],
        [-0.41, 1.7, 1.15],
        [0.95, 2.6, -0.46],
      ];
      offsets.forEach(([dx, y, dz], index) => {
        append(
          index % 2 ? 'wenhua-tree-green' : 'wenhua-tree-dark',
          foliage
            .clone()
            .scale(1.76, 2.17 - index * 0.12, 1.64)
            .rotateY(index)
            .translate(treeX + dx, height * 0.64 + y, z + dz),
        );
      });
    }

    // 两件带双层小亭盖的铜炉分列月台两侧。
    const xCenser = side * 8.5;
    const zCenser = roofDepth / 2 + 6.8;
    const floor = wenhuaPlan.floor;
    const vessel = new THREE.SphereGeometry(1, 16, 10);
    append(
      'wenhua-stone',
      new THREE.CylinderGeometry(0.75, 0.84, 0.24, 16).translate(xCenser, floor + 0.12, zCenser),
    );
    append(
      'wenhua-bronze',
      vessel
        .clone()
        .scale(0.78, 0.38, 0.68)
        .translate(xCenser, floor + 0.79, zCenser),
    );
    for (let leg = 0; leg < 3; leg++) {
      const angle = (leg * Math.PI * 2) / 3;
      append(
        'wenhua-bronze',
        vessel
          .clone()
          .scale(0.17, 0.29, 0.18)
          .translate(
            xCenser + 0.54 * Math.cos(angle),
            floor + 0.49,
            zCenser + 0.5 * Math.sin(angle),
          ),
      );
    }
    for (const corner of [-1, 1]) {
      box('wenhua-bronze', xCenser + corner * 0.53, floor + 1.33, zCenser - 0.38, 0.11, 0.75, 0.12);
      box('wenhua-bronze', xCenser + corner * 0.53, floor + 1.33, zCenser + 0.38, 0.11, 0.75, 0.12);
    }
    for (const [level, size] of [
      [1.62, 1.68],
      [1.99, 1.15],
    ]) {
      append(
        'wenhua-verdigris',
        createPalaceRoofGeometry({
          width: size,
          depth: size,
          rise: 0.42,
          type: 'pyramid',
        }).translate(xCenser, floor + level, zCenser),
      );
    }
    append(
      'wenhua-verdigris',
      vessel
        .clone()
        .scale(0.17, 0.22, 0.17)
        .translate(xCenser, floor + 2.46, zCenser),
    );
  }

  detail(() => {
    for (let row = 0, z = north + 0.65; z < south - 0.65; row++, z += 1.3) {
      for (let col = 0; col < 46; col++) {
        const x = -29 + 1.37 * col + (row % 2) * 0.64;
        const kind = (row + col * 3 + row * col) % 5 > 2 ? 'wenhua-paving-light' : 'wenhua-paving';
        box(kind, x, 0.061, z, 1.345, 0.015, 1.27);
      }
    }
    for (let z = gateZ + wenhuaPlan.gateDepth / 2 + 6; z < south - 0.95; z += 1.65)
      box('wenhua-stone', 0, 0.079, z, 2.25, 0.018, 1.624);
  });
}
