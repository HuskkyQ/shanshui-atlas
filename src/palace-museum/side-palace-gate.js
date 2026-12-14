import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addSidePalaceGate(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const ornament = new THREE.SphereGeometry(1, 7, 5);

  function box(kind, x, y, z, w, h, d, yaw = 0, pitch = 0) {
    append(kind, block.clone().scale(w, h, d).rotateX(pitch).rotateY(yaw).translate(x, y, z));
  }
  function round(kind, x, y, z, w, h, d) {
    append(kind, ornament.clone().scale(w, h, d).translate(x, y, z));
  }
  function roof(x, z, y, width, depth, rise, type = 'gableHip', roundedRidge = false) {
    const canopy = createPalaceRoofGeometry({ width, depth, rise, type, roundedRidge, steps: 10 });
    append('roof', canopy.translate(x, y, z));
    const { hips, eaves } = canopy.userData.profile;
    for (const curve of [...hips, ...eaves]) {
      const points = curve.map(([px, py, pz]) => new THREE.Vector3(x + px, y + py + 0.045, z + pz));
      append('trim', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.062, 5));
    }
    if (roundedRidge) return;
    const halfRidge = width * (type === 'gable' ? 0.5 : 0.36);
    box('trim', x, y + rise + 0.06, z, halfRidge * 2, 0.16, 0.16);
    for (const side of [-1, 1]) {
      round('trim', x + side * halfRidge, y + rise + 0.15, z, 0.16, 0.26, 0.12);
    }
  }
  function stoneTreads(x, end, direction, width, height, runs, kind = 'platform-steps') {
    const count = Math.ceil(height / 0.16);
    const tread = runs / count;
    for (let i = 0; i < count; i++) {
      const y = height * (1 - i / count);
      box(kind, x, y / 2, end + direction * (i + 0.5) * tread, width, y, tread + 0.008);
    }
  }
  function stoneRamp(x, end, direction, width, height, run) {
    const shape = new THREE.Shape();
    shape.moveTo(direction * end, 0);
    shape.lineTo(direction * end, height);
    shape.lineTo(direction * (end + run), 0);
    shape.closePath();
    const slab = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    append('platform-ramp', slab.rotateY(-Math.PI / 2).translate(x + width / 2, 0, 0));
  }
  function rail(x1, z1, x2, z2, floor) {
    const run = Math.hypot(x2 - x1, z2 - z1);
    const yaw = -Math.atan2(z2 - z1, x2 - x1);
    const posts = Math.ceil(run / 1.75);
    for (const y of [0.14, 0.54])
      box('platform-rails', (x1 + x2) / 2, floor + y, (z1 + z2) / 2, run, 0.115, 0.11, yaw);
    for (let i = 0; i <= posts; i++) {
      const x = THREE.MathUtils.lerp(x1, x2, i / posts);
      const z = THREE.MathUtils.lerp(z1, z2, i / posts);
      box('platform-rails', x, floor + 0.34, z, 0.18, 0.68, 0.18);
      box('platform-trim', x, floor + 0.72, z, 0.21, 0.1, 0.21);
    }
  }
  function doorPair(x, floor, z, width, height, open, studs, lattice = false) {
    const leaf = width / 2 - 0.035;
    for (const side of [-1, 1]) {
      const centerX = x + side * (open ? width / 2 - 0.11 : width / 4);
      const centerZ = z - (open ? leaf / 2 : 0);
      const yaw = open ? (side * Math.PI) / 2 : 0;
      box(
        lattice ? 'side-palace-wood' : 'kunning-gate-door-leaf',
        centerX,
        floor + height / 2,
        centerZ,
        leaf,
        height,
        0.17,
        yaw,
      );
      if (!open && lattice)
        windowPanel(centerX, floor + height * 0.29, centerZ + 0.095, leaf * 0.86, height * 0.63);
      if (open) continue;
      detail(() => {
        const handleX = x + side * 0.2;
        for (const face of [-1, 1]) {
          round(
            'qianqing-bronze-dark',
            handleX,
            floor + height * 0.45,
            z + face * 0.1,
            0.1,
            0.14,
            0.037,
          );
          if (!studs) continue;
          for (let row = 0; row < studs; row++) {
            for (let column = 0; column < studs; column++) {
              round(
                'kunning-gate-door-stud',
                centerX + leaf * (column / (studs - 1) - 0.5) * 0.73,
                floor + height * (0.14 + (0.72 * row) / (studs - 1)),
                z + face * 0.082,
                0.038,
                0.034,
                0.032,
              );
            }
          }
        }
      });
    }
  }
  function windowPanel(x, floor, z, width, height, side = 1) {
    box('side-palace-infill', x, floor + height / 2, z, width, height, 0.095);
    for (const y of [0.025, height * 0.8, height - 0.025])
      box('side-palace-lattice', x, floor + y, z + side * 0.065, width, 0.052, 0.07);
    for (let i = 0; i <= 4; i++) {
      box(
        'wood',
        x + width * (i / 4 - 0.5),
        floor + height / 2,
        z + side * 0.07,
        0.073,
        height,
        0.069,
      );
    }
    detail(() => {
      for (let j = 1; j < 12; j++)
        box(
          'side-palace-lattice',
          x + width * (j / 12 - 0.5),
          floor + height / 2,
          z + side * 0.059,
          0.027,
          height,
          0.044,
        );
      for (let j = 1; j < 7; j++)
        box(
          'side-palace-lattice',
          x,
          floor + (height * j) / 7,
          z + side * 0.059,
          width,
          0.027,
          0.044,
        );
    });
  }
  function board(y, z, width, height) {
    box('gold', 0, y, z - 0.061, width + 0.12, height + 0.09, 0.11);
    append('side-palace-plaque', new THREE.PlaneGeometry(width, height).translate(0, y, z));
  }
  function postAt(x, z, floor, height, radius) {
    append(
      'wood',
      post
        .clone()
        .scale(radius, height, radius)
        .translate(x, floor + height / 2, z),
    );
    append(
      'stone',
      post
        .clone()
        .scale(radius * 1.35, 0.18, radius * 1.35)
        .translate(x, floor + 0.09, z),
    );
  }
  function paintedBeam(x, z, y, bay, direction) {
    box('paint', x, y, z, bay, 0.43, 0.36);
    box('blue', x, y, z + direction * 0.186, bay * 0.72, 0.22, 0.035);
    box('gold', x, y - 0.13, z + direction * 0.19, bay * 0.87, 0.028, 0.047);
    detail(() => {
      const interval = bay / Math.max(3, Math.ceil(bay / 1.25));
      for (let px = x - bay / 2 + interval / 2; px < x + bay / 2; px += interval) {
        box('bracket-dark', px, y + 0.24, z + direction * 0.16, 0.23, 0.27, 0.52);
        box('paint', px, y + 0.32, z + direction * 0.16, 0.41, 0.12, 0.54);
        round('gold', px, y + 0.05, z + direction * 0.22, 0.045, 0.04, 0.024);
      }
    });
  }

  const { width, depth, baseHeight: floor, wallHeight, roofRise, opening, gate } = spec;
  const eave = floor + wallHeight;
  if (gate.type === 'wall-door') {
    const masonryWidth = width - 0.5;
    const pier = (masonryWidth - opening) / 2;
    const head = eave - 0.51;
    for (const side of [-1, 1]) {
      const x = side * (opening / 2 + pier / 2);
      box('wall', x, head / 2, 0, pier, head, depth - 0.34);
      box('stone', x, 0.12, 0, pier + 0.04, 0.24, depth - 0.26);
      postAt(side * (opening / 2 - 0.02), 0.58, floor, head - floor, 0.09);
    }
    box('wall', 0, (eave + head) / 2, 0, masonryWidth, eave - head, depth - 0.34);
    box('platform-paving', 0, floor / 2, 0, opening + 0.14, floor, depth - 0.18);
    box('wood', 0, head - 0.11, 1.31, opening, 0.22, 0.23);
    doorPair(0, floor, 0, opening, head - floor - 0.1, gate.open, gate.studs);
    roof(0, 0, eave, width, depth, roofRise, spec.roofType);
    board(head + 0.15, depth / 2 - 0.11, 1.68, 0.55);
    return;
  }
  if (gate.type === 'glazed') {
    const masonryWidth = width - 0.52;
    const face = (depth - 1.5) / 2;
    const pier = (masonryWidth - opening) / 2;
    const head = eave - 0.77;
    box('platform-paving', 0, floor / 2, 0, masonryWidth + 0.13, floor, face * 2 + 0.5);
    for (const side of [-1, 1]) {
      const x = side * (opening / 2 + pier / 2);
      box('shunzhen-plaster', x, (floor + head) / 2, 0, pier, head - floor, face * 2);
      box('shunzhen-stone', x, floor + 0.16, 0, pier + 0.15, 0.32, face * 2 + 0.15);
      stoneTreads(0, face + 0.25, side, opening + 0.16, floor, gate.treads);
      for (const direction of [-1, 1]) {
        const z = direction * (face + 0.045);
        for (const dx of [-1, 1]) {
          box(
            'shunzhen-glaze-gold',
            x + dx * (pier / 2 - 0.1),
            (floor + head) / 2 + 0.12,
            z,
            0.085,
            head - floor - 0.52,
            0.09,
          );
        }
        for (const h of [floor + 0.43, head - 0.16])
          box('shunzhen-glaze-gold', x, h, z, pier - 0.17, 0.095, 0.09);
        if (gate.medallions) medallion(x, floor + wallHeight * 0.48, z, pier * 0.36, direction);
        for (const dx of [-1, 1]) {
          for (const dy of [-1, 1]) {
            const corner = new THREE.Shape();
            const px = x + dx * (pier / 2 - 0.15);
            const py = dy > 0 ? head - 0.22 : floor + 0.48;
            corner.moveTo(px, py);
            corner.lineTo(px - dx * 0.4, py);
            corner.quadraticCurveTo(px - dx * 0.17, py - dy * 0.12, px, py - dy * 0.43);
            corner.closePath();
            append(
              'shunzhen-glaze-green',
              new THREE.ExtrudeGeometry(corner, {
                depth: 0.032,
                bevelEnabled: false,
                curveSegments: 6,
              }).translate(0, 0, z + direction * 0.022 - 0.016),
            );
          }
        }
        box(
          'wood',
          side * (opening / 2 - 0.055),
          floor + (head - floor) / 2,
          z,
          0.17,
          head - floor,
          0.155,
        );
      }
    }
    box('shunzhen-terracotta', 0, (head + eave) / 2, 0, masonryWidth, eave - head, face * 2);
    for (const direction of [-1, 1]) {
      const z = direction * (face + 0.14);
      box('shunzhen-glaze-green', 0, head + 0.16, z, masonryWidth + 0.08, 0.37, 0.19);
      box('shunzhen-glaze-gold', 0, head + 0.32, z, masonryWidth + 0.12, 0.055, 0.22);
      paintedBeam(0, direction * face, eave - 0.55, masonryWidth, direction);
      for (const offset of [-0.36, 0.36]) {
        box(
          'shunzhen-glaze-gold',
          masonryWidth * offset,
          head + 0.19,
          z + direction * 0.12,
          0.06,
          0.21,
          0.045,
        );
        medallion(masonryWidth * offset, head + 0.49, z + direction * 0.12, 0.15, direction);
      }
    }
    roof(0, 0, eave, width, depth, roofRise, spec.roofType);
    doorPair(0, floor, 0, opening, head - floor - 0.13, gate.open, gate.studs);
    if (gate.plaque) board(eave - 0.31, face + 0.27, 0.62, 0.89);
    if (gate.innerScreen) {
      const z = -depth / 2 - 0.72;
      const outer = opening / 2 + 1.06;
      for (const side of [-1, 1]) {
        box('side-palace-wood', side * outer, 1.58, z, 1.48, 2.95, 0.24);
        postAt(side * (outer + 0.66), z, 0.16, 3.07, 0.14);
      }
      box('wood', 0, 3.07, z, opening + 3.26, 0.24, 0.49);
      append('rear-step', createPalaceRoofGeometry({ width: opening + 3.75, depth: 1.6, rise: 0.43, type: 'gable', steps: 7 })
        .translate(0, 3.18, z));
    }
    const wingLength = gate.shortScreens ? 4.3 : 2.8;
    for (const side of [-1, 1]) {
      const x = (side * (masonryWidth + wingLength)) / 2;
      box('shunzhen-stone', x, 0.23, 0, wingLength, 0.46, 1.39);
      if (gate.shortScreens) {
        box('wall', x, 1.77, 0, wingLength, 3.17, 1.33);
        roof(x, 0, 3.33, wingLength + 0.12, 1.69, 0.3, 'gable');
        for (const direction of [-1, 1]) {
          const z = direction * 0.69;
          box('shunzhen-glaze-green', x, 2.98, z, wingLength, 0.19, 0.065);
          box('shunzhen-glaze-gold', x, 0.56, z, wingLength, 0.16, 0.067);
          medallion(x, 1.74, z, 0.48, direction);
        }
      }
      if (gate.lanterns) {
        const lanternX = side * (masonryWidth / 2 + 0.85);
        const z = face + 1.04;
        box('shunzhen-stone', lanternX, 0.13, z, 0.47, 0.26, 0.44);
        box('shunzhen-paving-light', lanternX, 0.41, z, 0.31, 0.58, 0.28);
        box('shunzhen-stone', lanternX, 0.74, z, 0.44, 0.11, 0.41);
      }
    }
  } else {
    const temple = gate.type === 'ceremonial';
    const colWidth = width * (temple ? 0.8 : 0.89);
    const span = colWidth / 5;
    const portal = span * 0.84;
    const edge = depth * 0.4;
    const deckWidth = width * 0.91;
    const deckFront = edge + (temple ? 2.1 : 0.35);
    const deckBack = -edge - 0.25;
    const face = edge * 0.63;
    const doorZ = temple ? -edge * 0.72 : 0;
    box(
      'platform-body',
      0,
      floor / 2,
      (deckFront + deckBack) / 2,
      deckWidth,
      floor,
      deckFront - deckBack,
    );
    box(
      'platform-paving',
      0,
      floor - 0.049,
      (deckFront + deckBack) / 2,
      deckWidth + 0.1,
      0.1,
      deckFront - deckBack + 0.08,
    );
    box(
      'platform-trim',
      0,
      floor - 0.17,
      (deckFront + deckBack) / 2,
      deckWidth + 0.13,
      0.1,
      deckFront - deckBack + 0.12,
    );
    for (const direction of [-1, 1]) {
      for (let i = 0; i <= 5; i++) {
        postAt(span * (i - 2.5), direction * edge, floor, wallHeight - 0.08, temple ? 0.23 : 0.17);
      }
      for (let i = -2; i <= 2; i++)
        paintedBeam(i * span, direction * edge, eave - 0.43, span, direction);
      for (const i of [-2, -1, 1, 2]) {
        if (temple && Math.abs(i) < 2) continue;
        const x = i * span;
        const partition = temple && direction > 0 ? edge - 0.09 : doorZ;
        box(
          'side-palace-wood',
          x,
          floor + wallHeight * 0.42,
          partition,
          span,
          wallHeight * 0.84,
          0.3,
        );
        box('platform-relief', x, floor + 0.23, partition, span - 0.42, 0.46, 0.4);
        if (!temple || direction > 0)
          windowPanel(
            x,
            floor + 0.46,
            partition + direction * 0.16,
            span * 0.82,
            wallHeight * 0.57,
            direction,
          );
      }
      for (const x of [-colWidth / 2, colWidth / 2])
        box('wall', x, floor + wallHeight * 0.44, 0, 0.33, wallHeight * 0.88, face * 2);
    }
    const gateBays = temple ? [-1, 0, 1] : [0];
    for (const i of gateBays) {
      const x = i * span;
      const open = gate.open && i === 0;
      box('wood', x, eave - 0.92, doorZ, span, 0.3, 0.28);
      for (const side of [-1, 1])
        box(
          'wood',
          x + (side * portal) / 2,
          (floor + eave - 1.0) / 2,
          doorZ,
          0.19,
          wallHeight - 1.0,
          0.28,
        );
      doorPair(x, floor, doorZ, portal, wallHeight - 1.07, open, gate.studs, !temple);
    }
    roof(0, 0, eave, width, depth, roofRise, spec.roofType);
    board(eave - 1.0, edge + 0.26, temple ? 0.8 : 1.45, temple ? 1.12 : 0.53);

    if (temple) {
      const run = 3.55;
      const sideStair = span * 1.48;
      for (const side of [-1, 1]) {
        stoneTreads(side * span * 1.52, deckFront, 1, sideStair, floor, run);
        stoneTreads(side * span * 0.32, deckFront, 1, span * 0.34, floor, run);
        const x = (side * deckWidth) / 2;
        rail(x, deckBack, x, deckFront, floor);
        rail(x, deckFront, side * span * 2.3, deckFront, floor);
        rail(side * span * 0.55, deckFront, side * span * 0.74, deckFront, floor);
      }
      stoneRamp(0, deckFront, 1, span * 0.34, floor, run);
      const causewayEnd = -gate.causeway;
      const length = deckBack - causewayEnd;
      box('platform-body', 0, floor / 2, (deckBack + causewayEnd) / 2, 5.5, floor, length);
      box('platform-paving', 0, floor - 0.04, (deckBack + causewayEnd) / 2, 5.58, 0.09, length);
      for (const side of [-1, 1]) {
        rail(side * 2.71, deckBack, side * 2.71, causewayEnd, floor);
        const wing = side * (deckWidth / 2 + 4.8);
        const direction = -side * 0.46;
        const z = gate.screenZ;
        box('shunzhen-stone', wing, 0.21, z, 10.7, 0.42, 0.9, direction);
        box('wall', wing, 1.91, z, 10.7, 3.32, 0.68, direction);
        append(
          'roof',
          createPalaceRoofGeometry({
            width: 11,
            depth: 1.72,
            rise: 0.4,
            type: 'gableHip',
            steps: 8,
          })
            .rotateY(direction)
            .translate(wing, 3.63, z),
        );
        const basis = new THREE.Vector3(0, 0, 0.385).applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          direction,
        );
        box('shunzhen-glaze-green', wing + basis.x, 3.31, z + basis.z, 10.4, 0.35, 0.11, direction);
        box('shunzhen-glaze-gold', wing + basis.x, 0.66, z + basis.z, 10.4, 0.22, 0.11, direction);
        append(
          'shunzhen-glaze-gold',
          block
            .clone()
            .scale(0.85, 0.85, 0.13)
            .rotateZ(Math.PI / 4)
            .rotateY(direction)
            .translate(wing + basis.x, 1.9, z + basis.z),
        );
        round('shunzhen-glaze-green', wing + basis.x, 1.9, z + basis.z + 0.085, 0.42, 0.31, 0.12);

        const bronzeX = side * span * 0.8;
        const bronzeZ = deckFront + run * 0.75;
        box('platform-steps', bronzeX, 0.38, bronzeZ, 1.32, 0.74, 1.23);
        round('qianqing-bronze', bronzeX, 1.01, bronzeZ, 0.31, 0.37, 0.39);
        round('qianqing-bronze', bronzeX, 1.35, bronzeZ + 0.23, 0.24, 0.23, 0.22);
        for (const ear of [-1, 1])
          round('qianqing-bronze', bronzeX + ear * 0.15, 1.55, bronzeZ + 0.24, 0.07, 0.13, 0.065);
      }
    } else {
      stoneTreads(0, deckFront, 1, span * 1.02, floor, 1.16);
      stoneTreads(0, -deckBack, -1, span * 1.02, floor, 1.16);
      for (const side of [-1, 1]) {
        const wingWidth = span * 1.67;
        const wingX = side * (colWidth / 2 + wingWidth / 2);
        const wingDepth = depth * 0.42;
        const passage = wingWidth * 0.34;
        for (const pier of [-1, 1])
          box(
            'side-palace-wood',
            wingX + (pier * (passage + wingWidth)) / 4,
            1.25,
            0,
            (wingWidth - passage) / 2,
            2.5,
            wingDepth,
          );
        box('side-palace-wood', wingX, 2.67, 0, wingWidth, 0.34, wingDepth);
        roof(wingX, 0, 2.82, wingWidth + 0.28, wingDepth + 0.51, 1.04, 'gable');
        box('side-palace-court', wingX, 0.035, 0, passage, 0.065, wingDepth + 0.7);
      }
      if (gate.stage) {
        const stageWidth = span * 3.2;
        const stageFront = deckBack - 4.0;
        const center = (deckBack + stageFront) / 2;
        box('platform-body', 0, floor / 2, center, stageWidth, floor, 4.0);
        box('side-palace-soffit', 0, floor + 0.1, center, stageWidth + 0.1, 0.2, 4.0);
        for (const i of [-1.5, -0.5, 0.5, 1.5])
          postAt(i * span, stageFront + 0.28, floor, wallHeight * 0.76, 0.16);
        paintedBeam(0, stageFront + 0.28, eave - wallHeight * 0.24 - 0.25, stageWidth, -1);
        roof(
          0,
          center,
          eave - wallHeight * 0.24,
          stageWidth + 0.45,
          5.3,
          roofRise * 0.64,
          'gable',
          true,
        );
        for (const side of [-1, 1]) {
          box('side-palace-wood', side * span, floor + 0.31, stageFront, span * 0.94, 0.28, 0.13);
          box('wood', side * span, floor + 0.5, stageFront, span * 0.94, 0.1, 0.15);
          for (let i = -2; i <= 2; i++)
            box(
              'side-palace-lattice',
              side * span + i * span * 0.16,
              floor + 0.4,
              stageFront,
              0.06,
              0.17,
              0.13,
            );
        }
      }
    }
  }
  function medallion(x, y, z, r, direction) {
    append(
      'shunzhen-glaze-gold',
      block
        .clone()
        .scale(r * 1.35, r * 1.35, 0.074)
        .rotateZ(Math.PI / 4)
        .translate(x, y, z),
    );
    round('shunzhen-glaze-green', x, y, z + direction * 0.055, r * 0.67, r * 0.67, 0.09);
    detail(() => {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        round(
          'shunzhen-glaze-gold',
          x + Math.cos(a) * r * 0.33,
          y + Math.sin(a) * r * 0.33,
          z + direction * 0.135,
          r * 0.144,
          r * 0.14,
          0.022,
        );
      }
    });
  }
  block.dispose();
  post.dispose();
  ornament.dispose();
}
