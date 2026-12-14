import * as THREE from 'three';
import { planPoint } from './layout.js';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { addQianqingPalaceRoof } from './qianqing-palace-roof.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addQianqingPalace(spec, append, detail) {
  const { width, depth, baseHeight: terrace, wallHeight } = spec;
  const floor = terrace + 0.57;
  const columnWidth = width * 0.84;
  const columnDepth = depth * 0.65;
  const frontZ = columnDepth / 2;
  const doorZ = frontZ - depth * 0.12;
  const head = floor + wallHeight - 1.08;
  const weights = [0.64, 0.83, 1, 1, 1.24, 1, 1, 0.83, 0.64];
  const bayUnit = columnWidth / weights.reduce((sum, weight) => sum + weight);
  const posts = [-columnWidth / 2];
  weights.forEach((weight) => posts.push(posts.at(-1) + weight * bayUnit));
  const box = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(1, 1.06, 1, 14);
  const matrix = new THREE.Matrix4();
  const vertical = new THREE.Vector3(0, 1, 0);

  function block(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, box.clone().scale(w, h, d).translate(x, y, z).rotateY(turn));
  }
  function column(x, z) {
    append(
      'qianqing-palace-column',
      cylinder
        .clone()
        .scale(0.43, wallHeight, 0.43)
        .translate(x, floor + wallHeight / 2, z),
    );
    block('platform-trim', x, floor + 0.078, z, 1.13, 0.156, 1.13);
    append(
      'stone',
      cylinder
        .clone()
        .scale(0.58, 0.19, 0.58)
        .translate(x, floor + 0.17, z),
    );
  }
  function line(kind, ax, ay, bx, by, z, thickness, turn) {
    const axis = new THREE.Vector3(bx - ax, by - ay, 0);
    const length = axis.length();
    matrix.compose(
      new THREE.Vector3((ax + bx) / 2, (ay + by) / 2, z),
      new THREE.Quaternion().setFromUnitVectors(vertical, axis.normalize()),
      new THREE.Vector3(thickness, length, thickness),
    );
    append(kind, box.clone().applyMatrix4(matrix).rotateY(turn));
  }
  function outline(kind, x, y, z, width, height, thickness, turn = 0) {
    for (const sign of [-1, 1]) {
      block(kind, x + (sign * width) / 2, y, z, thickness, height, 0.027, turn);
      block(kind, x, y + (sign * height) / 2, z, width + thickness, thickness, 0.027, turn);
    }
  }
  function flowerLattice(x, bottom, top, width, turn = 0, z = doorZ + 0.255, pitch = 0.28) {
    const height = top - bottom;
    const left = x - width / 2;
    const kind = 'qianqing-palace-lattice';
    const slope = Math.sqrt(3);
    for (let v = (pitch * slope) / 2; v < height; v += (pitch * slope) / 2)
      block(kind, x, bottom + v, z, width, 0.029, 0.031, turn);
    for (const m of [-slope, slope]) {
      for (let i = -Math.ceil(height / pitch); i * pitch < width + height; i++) {
        const start = i * pitch;
        const from = Math.max(0, Math.min(-start * m, (width - start) * m));
        const to = Math.min(height, Math.max(-start * m, (width - start) * m));
        if (to - from > 0.03)
          line(
            kind,
            left + start + from / m,
            bottom + from,
            left + start + to / m,
            bottom + to,
            z,
            0.029,
            turn,
          );
      }
    }
  }

  // 踏跺围绕殿身，东西两侧台阶上口与穿堂及檐柱同高。
  const plinthWidth = columnWidth + 1.22;
  const plinthDepth = columnDepth + 1.22;
  block('platform-body', 0, (terrace + floor) / 2, 0, plinthWidth, floor - terrace, plinthDepth);
  block('platform-paving', 0, floor - 0.045, 0, plinthWidth + 0.04, 0.09, plinthDepth + 0.04);
  const stairBase = terrace + 0.03;
  const stepRun = 0.42;
  for (const [turn, span, edge] of [
    [0, plinthWidth, plinthDepth / 2],
    [Math.PI, plinthWidth, plinthDepth / 2],
    [Math.PI / 2, plinthDepth, plinthWidth / 2],
    [-Math.PI / 2, plinthDepth, plinthWidth / 2],
  ]) {
    for (let tread = 0; tread < 3; tread++) {
      const rise = ((floor - stairBase) * (3 - tread)) / 3;
      const z = edge + (tread + 0.5) * stepRun;
      block('qianqing-tread', 0, stairBase + rise / 2, z, span, rise, stepRun, turn);
      block(
        'platform-trim',
        0,
        stairBase + rise - 0.018,
        z + stepRun / 2,
        span,
        0.036,
        0.056,
        turn,
      );
    }
  }

  // 游览图上沿东西庑接出的横墙，在靠近正殿处保留门洞。
  const wallZ = planPoint(0, 658).z - spec.center.z;
  const wallTop = terrace + 2.7;
  const openingTop = terrace + 2.17;
  const inner = plinthWidth / 2 + 3 * stepRun - 0.03;
  const nearJamb = inner + 0.72;
  const farJamb = nearJamb + 2.32;
  const terraceEdge = width * 0.511;
  for (const side of [-1, 1]) {
    const outer = Math.abs(planPoint(side < 0 ? 511 : 684, 658).x - spec.center.x);
    const profile = new THREE.Shape();
    profile.moveTo(side * inner, terrace);
    profile.lineTo(side * nearJamb, terrace);
    profile.lineTo(side * nearJamb, openingTop);
    profile.lineTo(side * farJamb, openingTop);
    profile.lineTo(side * farJamb, terrace);
    profile.lineTo(side * terraceEdge, terrace);
    profile.lineTo(side * terraceEdge, 0);
    profile.lineTo(side * outer, 0);
    profile.lineTo(side * outer, wallTop);
    profile.lineTo(side * inner, wallTop);
    profile.closePath();
    append(
      'qianqing-court-wall',
      new THREE.ExtrudeGeometry(profile, { depth: 0.48, bevelEnabled: false }).translate(
        0,
        0,
        wallZ - 0.24,
      ),
    );
    for (const [from, to, bottom] of [
      [inner, nearJamb, terrace],
      [farJamb, terraceEdge, terrace],
      [terraceEdge, outer, 0],
    ])
      block('qianqing-brick', (side * (from + to)) / 2, bottom + 0.2, wallZ, to - from, 0.4, 0.51);
    for (const jamb of [nearJamb, farJamb])
      block(
        'qianqing-wood',
        side * jamb,
        (terrace + openingTop) / 2,
        wallZ,
        0.17,
        openingTop - terrace,
        0.61,
      );
    block(
      'qianqing-wood',
      (side * (nearJamb + farJamb)) / 2,
      openingTop,
      wallZ,
      farJamb - nearJamb + 0.17,
      0.18,
      0.61,
    );
    const wallCenter = (side * (inner + outer)) / 2;
    block('qianqing-glaze', wallCenter, wallTop - 0.07, wallZ, outer - inner, 0.15, 0.59);
    append(
      'qianqing-coping',
      createPalaceRoofGeometry({
        type: 'gable',
        width: outer - inner + 0.12,
        depth: 0.85,
        rise: 0.2,
        steps: 6,
      }).translate(wallCenter, wallTop + 0.06, wallZ),
    );
  }

  block('bracket-dark', 0, floor + wallHeight - 0.27, 0, columnWidth, 0.54, columnDepth);
  for (const side of [-1, 1]) {
    for (const x of posts) column(x, side * frontZ);
    for (let bay = 1; bay < 5; bay++)
      column((side * columnWidth) / 2, columnDepth * (bay / 5 - 0.5));
  }

  // 东西尽间各形成一条有顶的南北穿堂，檐柱在门框之外。
  const end = posts.at(-1);
  const innerEdge = posts[8] + 0.18;
  const outerEdge = end - 1.83;
  const passageWidth = outerEdge - innerEdge;
  const passageZ = frontZ - 1.62;
  const passageTop = floor + 3.66;
  const passageLength = passageZ * 2;
  for (const side of [-1, 1]) {
    const x = (side * (outerEdge + innerEdge)) / 2;
    for (const edge of [innerEdge - 0.18, outerEdge + 0.18]) {
      block(
        'qianqing-passage-wall',
        side * edge,
        (floor + head) / 2,
        0,
        0.36,
        head - floor,
        passageLength,
      );
      block('zhonghe-brick', side * edge, floor + 0.48, 0, 0.376, 0.96, passageLength);
    }
    block(
      'qianqing-passage-timber',
      x,
      passageTop + 0.14,
      0,
      passageWidth + 0.29,
      0.28,
      passageLength,
    );
    block('qianqing-passage-paving', x, floor + 0.017, 0, passageWidth, 0.034, passageLength);
    const courses = Math.ceil(passageLength / 0.67);
    const run = passageLength / courses;
    for (let row = 0; row < courses; row++) {
      const z = -passageZ + (row + 0.5) * run;
      for (const offset of row % 2 ? [-0.28, 0.08, 0.39] : [-0.4, -0.1, 0.23])
        block('qianqing-tread', x + offset * passageWidth, floor + 0.035, z, 0.019, 0.004, run);
      if (row > 0)
        block('qianqing-tread', x, floor + 0.035, z - run / 2, passageWidth, 0.004, 0.017);
      if (row % 2 === 0)
        block('qianqing-wood', x, passageTop - 0.004, z, passageWidth, 0.104, 0.14);
    }
    for (const offset of [-0.27, 0, 0.27])
      block(
        'qianqing-wood',
        x + offset * passageWidth,
        passageTop - 0.003,
        0,
        0.09,
        0.078,
        passageLength,
      );

    for (const turn of [0, Math.PI]) {
      const jambZ = passageZ + 0.018;
      for (const edge of [innerEdge - 0.115, outerEdge + 0.115])
        block(
          'qianqing-wood',
          side * edge,
          (floor + passageTop) / 2,
          jambZ,
          0.23,
          passageTop - floor,
          0.26,
          turn,
        );
      block('qianqing-wood', x, passageTop + 0.11, jambZ, passageWidth + 0.46, 0.22, 0.27, turn);
      block(
        'qianqing-rear-plaster',
        x,
        (passageTop + head) / 2 + 0.11,
        passageZ - 0.085,
        passageWidth + 0.48,
        head - passageTop - 0.22,
        0.22,
        turn,
      );
      block('qianqing-tread', x, floor + 0.022, passageZ + 0.35, passageWidth, 0.044, 0.68, turn);

      const flankX = (side * (outerEdge + end)) / 2;
      const flankWidth = end - outerEdge;
      block(
        'qianqing-rear-plaster',
        flankX,
        (floor + head) / 2,
        passageZ - 0.012,
        flankWidth,
        head - floor,
        0.28,
        turn,
      );
      block('zhonghe-brick', flankX, floor + 0.48, passageZ + 0.015, flankWidth, 0.96, 0.29, turn);
      for (const bay of [-1, 0, 1]) {
        const panelX = x + (bay * passageWidth) / 3;
        const panelY = passageTop + 0.91;
        const panelZ = passageZ + 0.048;
        const panelWidth = passageWidth / 3 - 0.17;
        block('qianqing-recess', panelX, panelY, panelZ, panelWidth, 0.71, 0.042, turn);
        outline(
          'qianqing-rear-inlay',
          panelX,
          panelY,
          panelZ + 0.028,
          panelWidth,
          0.71,
          0.041,
          turn,
        );
        detail(() =>
          flowerLattice(
            panelX,
            panelY - 0.31,
            panelY + 0.31,
            panelWidth - 0.08,
            turn,
            panelZ + 0.034,
            0.137,
          ),
        );
      }
    }
  }

  for (let bay = 1; bay <= 7; bay++) {
    const x = (posts[bay] + posts[bay + 1]) / 2;
    const span = posts[bay + 1] - posts[bay];
    const door = bay >= 3 && bay <= 5;
    const kind = door ? 'qianqing-palace-door' : 'qianqing-palace-window';
    const sill = floor + (door ? 1.15 : 1.38);
    block('qianqing-wood', x, (floor + head + 0.56) / 2, doorZ, span, head + 0.56 - floor, 0.32);
    if (!door) block('zhonghe-brick', x, floor + 0.63, doorZ + 0.167, span - 0.31, 1.26, 0.19);

    const leafWidth = (span - 0.44) / 4;
    for (let leaf = 0; leaf < 4; leaf++) {
      const center = x + (leaf - 1.5) * leafWidth;
      const clear = leafWidth - 0.19;
      const height = head - sill;
      block(kind, center, (head + sill) / 2, doorZ + 0.177, clear, height, 0.068);
      outline(
        'qianqing-rear-inlay',
        center,
        (head + sill) / 2,
        doorZ + 0.226,
        clear,
        height,
        0.065,
      );
      if (door) {
        outline(
          'qianqing-rear-inlay',
          center,
          floor + 0.62,
          doorZ + 0.206,
          clear * 0.81,
          0.78,
          0.044,
        );
        block('qianqing-palace-door', center, floor + 0.62, doorZ + 0.176, clear, 0.89, 0.061);
      }
      detail(() => flowerLattice(center, sill + 0.07, head - 0.07, clear - 0.09));
    }
    block(
      'qianqing-wood',
      posts[bay + 1],
      (floor + head) / 2,
      doorZ + 0.025,
      0.23,
      head - floor,
      0.46,
    );
  }

  const north = Math.PI;
  const rearDoorZ = frontZ - 0.59;
  const headerBottom = head - 0.66;
  const latticeBottom = floor + 2.19;
  const medallion = new THREE.TorusGeometry(1, 0.055, 5, 22);
  const medallionField = new THREE.CircleGeometry(1, 22);
  for (let bay = 3; bay <= 5; bay++) {
    const left = posts[bay];
    const right = posts[bay + 1];
    const width = right - left;
    const center = (left + right) / 2;
    const leafWidth = (width - 0.32) / 4;
    block('qianqing-wood', center, (floor + head) / 2, rearDoorZ, width, head - floor, 0.28, north);
    for (let leaf = 0; leaf < 4; leaf++) {
      const x = center + (leaf - 1.5) * leafWidth;
      const clear = leafWidth - 0.1;
      const z = rearDoorZ + 0.215;
      block('wood', x, (floor + head) / 2, z - 0.04, clear, head - floor - 0.16, 0.09, north);
      outline(
        'qianqing-rear-inlay',
        x,
        (floor + head) / 2,
        z + 0.028,
        clear - 0.1,
        head - floor - 0.25,
        0.078,
        north,
      );

      const latticeHeight = headerBottom - latticeBottom - 0.19;
      const latticeY = (headerBottom + latticeBottom) / 2;
      block('qianqing-recess', x, latticeY, z + 0.025, clear - 0.31, latticeHeight, 0.052, north);
      outline(
        'qianqing-rear-inlay',
        x,
        latticeY,
        z + 0.055,
        clear - 0.3,
        latticeHeight,
        0.052,
        north,
      );
      outline('qianqing-rear-inlay', x, head - 0.4, z + 0.035, clear - 0.34, 0.32, 0.046, north);
      outline('qianqing-rear-inlay', x, floor + 0.34, z + 0.035, clear - 0.34, 0.29, 0.048, north);
      const panelY = floor + 1.27;
      outline('qianqing-rear-inlay', x, panelY, z + 0.038, clear - 0.29, 1.28, 0.055, north);
      const radius = Math.min(0.55, (clear - 0.31) * 0.42);
      append(
        'qianqing-rear-inlay',
        medallion
          .clone()
          .scale(radius, radius, radius)
          .translate(x, panelY, z + 0.055)
          .rotateY(north),
      );
      append(
        'qianqing-rear-inlay',
        medallion
          .clone()
          .scale(radius * 0.84, radius * 0.84, radius * 0.84)
          .translate(x, panelY, z + 0.055)
          .rotateY(north),
      );
      append(
        'qianqing-glaze-gold',
        medallionField
          .clone()
          .scale(radius * 0.84, radius * 0.84, 1)
          .translate(x, panelY, z + 0.069)
          .rotateY(north),
      );
      detail(() => {
        flowerLattice(
          x,
          latticeY - latticeHeight / 2,
          latticeY + latticeHeight / 2,
          clear - 0.32,
          north,
          z + 0.062,
        );
        const petal = (i) => {
          const angle = (i * Math.PI) / 8;
          const r = radius * (i % 2 === 0 ? 0.66 : 0.33);
          return [x + Math.cos(angle) * r, panelY + Math.sin(angle) * r];
        };
        for (let i = 0; i < 16; i++)
          line('qianqing-palace-lattice', ...petal(i), ...petal(i + 1), z + 0.079, 0.026, north);
      });
    }
  }
  medallion.dispose();
  medallionField.dispose();

  // 三间隔扇两侧各有两间退在檐廊内的红墙，墙上沿做横披。
  const wallHead = head - 1.42;
  for (const side of [-1, 1]) {
    const inner = posts[6];
    const outer = posts[8];
    const width = outer - inner;
    const x = (side * (inner + outer)) / 2;
    block('rear-wall', x, (floor + wallHead) / 2, doorZ, width, wallHead - floor, 0.38, north);
    block('zhonghe-brick', x, floor + 0.44, doorZ + 0.035, width, 0.88, 0.4, north);
    block('qianqing-wood', x, (wallHead + head) / 2, doorZ, width, head - wallHead, 0.38, north);
    block(
      'qianqing-wall',
      side * inner,
      (floor + head) / 2,
      (doorZ + rearDoorZ) / 2,
      0.32,
      head - floor,
      rearDoorZ - doorZ,
      north,
    );
    for (const dy of [0.18, 1.22])
      block('qianqing-rear-inlay', x, wallHead + dy, doorZ + 0.224, width, 0.048, 0.046, north);
    const transoms = Math.round(width / 0.84);
    for (let i = 0; i < transoms; i++) {
      const u = x + width * ((i + 0.5) / transoms - 0.5);
      for (const dy of [0.7, 1.03]) {
        block(
          'qianqing-recess',
          u,
          wallHead + dy,
          doorZ + 0.212,
          width / transoms - 0.17,
          0.2,
          0.047,
          north,
        );
        outline(
          'qianqing-rear-inlay',
          u,
          wallHead + dy,
          doorZ + 0.24,
          width / transoms - 0.22,
          0.18,
          0.024,
          north,
        );
      }
      outline('qianqing-rear-inlay', u, wallHead + 0.37, doorZ + 0.222, 0.39, 0.16, 0.037, north);
    }
  }

  const architraveY = floor + wallHeight - 1.04;
  const sidePosts = Array.from({ length: 6 }, (_, i) => columnDepth * (i / 5 - 0.5));
  for (const [turn, edges, edge] of [
    [0, posts, frontZ],
    [Math.PI, posts, frontZ],
    [Math.PI / 2, sidePosts, columnWidth / 2],
    [-Math.PI / 2, sidePosts, columnWidth / 2],
  ]) {
    block('zhonghe-paint', 0, architraveY, edge, edges.at(-1) * 2 + 0.28, 1.36, 0.75, turn);
    addQianqingPaintedBeam(append, detail, {
      posts: edges,
      y: architraveY + 0.25,
      z: edge + 0.38,
      height: 0.8,
      turn,
    });
    addQianqingPaintedBeam(append, detail, {
      posts: edges,
      y: architraveY - 0.42,
      z: edge + 0.38,
      height: 0.53,
      turn,
      secondary: true,
    });
    for (let bay = 0; bay < edges.length - 1; bay++) {
      for (const side of [-1, 1]) {
        const x = edges[bay + (side > 0 ? 1 : 0)] - side * 0.15;
        const z = edge + 0.21;
        const top = architraveY - 0.66;
        const profile = new THREE.Shape();
        profile.moveTo(x, top);
        profile.lineTo(x - side * 1.25, top);
        profile.quadraticCurveTo(x - side * 0.88, top - 0.06, x - side * 0.63, top - 0.23);
        profile.quadraticCurveTo(x - side * 0.44, top - 0.37, x, top - 0.37);
        profile.closePath();
        append(
          'zhonghe-inlay',
          new THREE.ExtrudeGeometry(profile, { depth: 0.19, bevelEnabled: false, curveSegments: 4 })
            .translate(0, 0, z)
            .rotateY(turn),
        );
      }
    }
  }

  const { frontPlaque } = addQianqingPalaceRoof({ ...spec, baseHeight: floor }, append, detail);
  const { y: plaqueY, z: plaqueZ } = frontPlaque;
  const surround = new THREE.Shape();
  surround.moveTo(-1.24, 1.18);
  surround.quadraticCurveTo(-0.65, 1.36, 0, 1.25);
  surround.quadraticCurveTo(0.65, 1.36, 1.24, 1.18);
  surround.lineTo(1.14, 0.98);
  surround.quadraticCurveTo(1.32, 0.77, 1.12, 0.55);
  surround.lineTo(1.12, -0.82);
  surround.quadraticCurveTo(1.15, -0.99, 1.28, -1.13);
  surround.quadraticCurveTo(1.09, -1.34, 0.84, -1.28);
  surround.quadraticCurveTo(0.43, -1.41, 0, -1.19);
  surround.quadraticCurveTo(-0.43, -1.41, -0.84, -1.28);
  surround.quadraticCurveTo(-1.09, -1.34, -1.28, -1.13);
  surround.quadraticCurveTo(-1.15, -0.99, -1.12, -0.82);
  surround.lineTo(-1.12, 0.55);
  surround.quadraticCurveTo(-1.32, 0.77, -1.14, 0.98);
  surround.closePath();
  block('qianqing-wood', 0, plaqueY + 1.05, plaqueZ - 0.89, 1.5, 0.27, 1.84);
  append(
    'qianqing-palace-column',
    new THREE.ExtrudeGeometry(surround, {
      depth: 0.24,
      bevelThickness: 0.046,
      bevelSize: 0.041,
      bevelSegments: 2,
      curveSegments: 6,
    }).translate(0, plaqueY, plaqueZ),
  );
  block('qianqing-palace-sign', 0, plaqueY + 0.05, plaqueZ + 0.28, 1.72, 1.93, 0.08);
  outline('qianqing-wood', 0, plaqueY + 0.05, plaqueZ + 0.326, 1.75, 1.96, 0.075);
  const characters = [
    [
      [-0.94, 0.62, -0.24, 0.62],
      [-0.59, 0.92, -0.59, 0.33],
      [-0.9, 0.32, -0.27, 0.32],
      [-0.9, 0.32, -0.9, -0.37],
      [-0.27, 0.32, -0.27, -0.37],
      [-0.9, -0.02, -0.27, -0.02],
      [-0.9, -0.37, -0.27, -0.37],
      [-0.96, -0.63, -0.21, -0.63],
      [-0.59, -0.4, -0.59, -0.94],
      [0.35, 0.91, 0.12, 0.4],
      [0.18, 0.54, 0.93, 0.54],
      [0.21, 0.16, 0.82, 0.16],
      [0.82, 0.16, 0.33, -0.44],
      [0.33, -0.44, 0.29, -0.73],
      [0.29, -0.73, 0.51, -0.87],
      [0.51, -0.87, 0.94, -0.82],
    ],
    [
      [-0.87, 0.81, -0.61, 0.61],
      [-0.94, 0.28, -0.68, 0.08],
      [-0.91, -0.8, -0.59, -0.27],
      [-0.28, 0.63, 0.9, 0.63],
      [-0.16, 0.31, 0.77, 0.31],
      [-0.34, 0.02, 0.95, 0.02],
      [0.31, 0.92, 0.31, 0.02],
      [-0.12, -0.24, 0.75, -0.24],
      [-0.12, -0.24, -0.12, -0.93],
      [0.75, -0.24, 0.75, -0.93],
      [-0.12, -0.48, 0.75, -0.48],
      [-0.12, -0.69, 0.75, -0.69],
    ],
    [
      [-0.12, 0.93, 0.09, 0.78],
      [-0.9, 0.4, -0.82, 0.66],
      [-0.82, 0.66, 0.86, 0.66],
      [0.86, 0.66, 0.76, 0.42],
      [-0.48, 0.33, 0.47, 0.33],
      [-0.48, 0.33, -0.48, -0.09],
      [0.47, 0.33, 0.47, -0.09],
      [-0.48, -0.09, 0.47, -0.09],
      [0.05, -0.09, -0.19, -0.39],
      [-0.57, -0.42, 0.58, -0.42],
      [-0.57, -0.42, -0.57, -0.9],
      [0.58, -0.42, 0.58, -0.9],
      [-0.57, -0.85, 0.58, -0.85],
    ],
  ];
  detail(() => {
    const z = plaqueZ + 0.331;
    for (const [row, strokes] of characters.entries()) {
      const y = plaqueY + (1 - row) * 0.56 + 0.055;
      for (const [ax, ay, bx, by] of strokes)
        line(
          'gold',
          -0.36 + ax * 0.24,
          y + ay * 0.225,
          -0.36 + bx * 0.24,
          y + by * 0.225,
          z,
          0.039,
          0,
        );
    }
    // 右列按参考照片的笔画分布塑形。
    const inscription = [
      [0.2, 0.84],
      [0.35, 0.76],
      [0.35, 0.61],
      [0.25, 0.54],
      [0.35, 0.45],
      [0.35, 0.31],
      [0.49, 0.25],
      [0.35, 0.16],
      [0.24, 0.24],
      [0.35, 0.06],
      [0.35, -0.1],
      [0.29, -0.2],
      [0.41, -0.31],
      [0.35, -0.42],
      [0.35, -0.54],
      [0.46, -0.62],
      [0.36, -0.74],
    ];
    for (let i = 1; i < inscription.length; i++) {
      const [ax, ay] = inscription[i - 1];
      const [bx, by] = inscription[i];
      line('gold', ax, plaqueY + ay, bx, plaqueY + by, z, 0.029, 0);
    }
  });
  box.dispose();
  cylinder.dispose();
}
