import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { addZhongheHallRoof } from './zhonghe-hall-roof.js';

export function addJiaotaiHall({ width, baseHeight: floor, wallHeight, roofRise }, append, detail) {
  const span = width * 0.78;
  const edge = span / 2;
  const middle = span * 0.45;
  const posts = [-edge, -middle / 2, middle / 2, edge];
  const eaveY = floor + wallHeight;
  const beamBottom = wallHeight - 1.76;
  const block = new THREE.BoxGeometry();
  const column = new THREE.CylinderGeometry(0.32, 0.36, beamBottom - 0.1, 16);
  const apron = edge + 1.9;
  const facade = edge - 0.12;

  function box(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z).rotateY(turn));
  }

  function lattice(width, height) {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(width / 2, height);
    shape.lineTo(-width / 2, height);
    shape.closePath();
    const pitch = width / 7;
    const rowHeight = (Math.sqrt(3) * pitch) / 2;
    for (let row = 0, y = rowHeight * 0.65; y < height - pitch * 0.48; row++, y += rowHeight) {
      for (
        let x = -width / 2 + pitch * (row % 2 === 0 ? 0.5 : 1);
        x < width / 2 - pitch * 0.36;
        x += pitch
      ) {
        const hole = new THREE.Path();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3 + Math.PI / 6;
          const px = x + Math.cos(angle) * pitch * 0.48;
          const py = y + Math.sin(angle) * pitch * 0.48;
          if (i === 0) hole.moveTo(px, py);
          else hole.lineTo(px, py);
        }
        hole.closePath();
        shape.holes.push(hole);
      }
    }
    return new THREE.ShapeGeometry(shape);
  }

  for (const [extension, height] of [
    [2.68, floor * 0.34],
    [2.28, floor * 0.67],
    [1.9, floor],
  ]) {
    const size = 2 * (edge + extension);
    box('jiaotai-brick', 0, height / 2, 0, size, height, size);
    box('jiaotai-paving', 0, height - 0.016, 0, size + 0.065, 0.034, size + 0.065);
  }

  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const put = (kind, x, y, z, w, h, d) => box(kind, x, y, z, w, h, d, turn);
    const south = turn === 0;
    for (const x of posts.slice(0, -1)) {
      append(
        'qianqing-palace-column',
        column
          .clone()
          .translate(x, floor + (beamBottom + 0.1) / 2, edge)
          .rotateY(turn),
      );
      put('stone', x, floor + 0.055, edge, 0.84, 0.11, 0.84);
    }
    for (const side of [-1, 1]) {
      const sideWidth = edge - middle / 2;
      const x = side * (edge - sideWidth / 2);
      const plinth = 0.79;
      put('jiaotai-brick', x, floor + plinth / 2, facade - 0.13, sideWidth, plinth, 0.29);
      put(
        'jiaotai-plaster',
        x,
        floor + (beamBottom + plinth) / 2,
        facade - 0.15,
        sideWidth,
        beamBottom - plinth,
        0.3,
      );
      detail(() => {
        const course = plinth / 4;
        const brick = sideWidth / 7;
        for (let row = 0; row < 4; row++) {
          put('jiaotai-mortar', x, floor + course * row, facade + 0.021, sideWidth, 0.018, 0.023);
          for (let i = 1; i <= 6; i++) {
            put(
              'jiaotai-mortar',
              x - sideWidth / 2 + (i + (row % 2) * 0.5) * brick,
              floor + course * (row + 0.5),
              facade + 0.021,
              0.018,
              course,
              0.023,
            );
          }
        }
      });
    }

    const head = beamBottom - 0.02;
    const doorWidth = middle - 0.55;
    put('jiaotai-plaster', 0, floor + head / 2, facade - 0.26, middle + 0.08, head, 0.28);
    put('jiaotai-frame', 0, floor + head / 2, facade - 0.065, doorWidth + 0.17, head, 0.25);
    put('jiaotai-brick', 0, floor + 0.065, facade + 0.11, doorWidth, 0.13, 0.25);

    function leaf(x, width, bottom, top, door) {
      const grilleBottom = bottom + (door ? 1.16 : 0.29);
      const grilleTop = top - 0.31;
      const panel = width - 0.18;
      put(
        'jiaotai-frame',
        x,
        floor + (bottom + top) / 2,
        facade + 0.07,
        width - 0.032,
        top - bottom,
        0.18,
      );
      put(
        'qianqing-recess',
        x,
        floor + (grilleBottom + grilleTop) / 2,
        facade + 0.174,
        panel,
        grilleTop - grilleBottom,
        0.035,
      );
      for (const sign of [-1, 1]) {
        put(
          'qianqing-trim',
          x + sign * (width / 2 - 0.058),
          floor + (top + bottom) / 2,
          facade + 0.173,
          0.035,
          top - bottom - 0.07,
          0.032,
        );
        put(
          'jiaotai-lattice',
          x + sign * (panel / 2 + 0.008),
          floor + (grilleTop + grilleBottom) / 2,
          facade + 0.195,
          0.069,
          grilleTop - grilleBottom + 0.1,
          0.05,
        );
      }
      for (const y of [top - 0.17, grilleBottom - 0.12, bottom + 0.095]) {
        put('qianqing-rear-inlay', x, floor + y, facade + 0.174, panel - 0.08, 0.092, 0.039);
      }
      if (door) {
        put('jiaotai-lattice', x, floor + bottom + 0.57, facade + 0.172, panel, 0.65, 0.05);
        const ornament = new THREE.Shape();
        ornament.moveTo(-panel * 0.46, 0);
        ornament.quadraticCurveTo(-panel * 0.23, 0.38, 0, 0.29);
        ornament.quadraticCurveTo(panel * 0.26, 0.38, panel * 0.46, 0);
        ornament.quadraticCurveTo(panel * 0.25, -0.34, 0, -0.28);
        ornament.quadraticCurveTo(-panel * 0.25, -0.34, -panel * 0.46, 0);
        append(
          'qianqing-rear-inlay',
          new THREE.ShapeGeometry(ornament, 10)
            .translate(x, floor + bottom + 0.57, facade + 0.205)
            .rotateY(turn),
        );
      }
      detail(() => {
        append(
          'jiaotai-lattice',
          lattice(panel, grilleTop - grilleBottom)
            .translate(x, floor + grilleBottom, facade + 0.199)
            .rotateY(turn),
        );
        if (!door) return;
        for (const sign of [-1, 1]) {
          const relief = new THREE.CatmullRomCurve3(
            [
              [-0.35, -0.05],
              [-0.22, 0.09],
              [-0.08, 0.13],
              [0.05, 0],
              [0.18, -0.07],
              [0.28, 0.04],
              [0.12, 0.16],
            ].map(
              ([u, v]) =>
                new THREE.Vector3(
                  x + sign * u * panel,
                  floor + bottom + 0.57 + sign * v,
                  facade + 0.219,
                ),
            ),
          );
          append(
            'jiaotai-carving',
            new THREE.TubeGeometry(relief, 16, 0.019, 4, false).rotateY(turn),
          );
        }
      });
    }

    for (let i = 0; i < 4; i++)
      leaf(((i - 1.5) * doorWidth) / 4, doorWidth / 4, 0.16, head - 0.07, true);
    if (south) {
      for (const side of [-1, 1]) {
        const x = (side * (edge + middle / 2)) / 2;
        const windowWidth = (edge - middle / 2) * 0.79;
        put(
          'jiaotai-frame',
          x,
          floor + (head + 0.97) / 2,
          facade + 0.045,
          windowWidth,
          head - 0.97,
          0.16,
        );
        for (const sign of [-1, 1]) {
          leaf(
            x + (sign * windowWidth) / 2 - sign * windowWidth * 0.138,
            windowWidth * 0.271,
            1.04,
            head - 0.06,
            false,
          );
        }
        const grille = windowWidth * 0.57;
        const bottom = 1.06;
        const top = head - 0.1;
        const z = facade + 0.42;
        put('qianqing-recess', x, floor + (top + bottom) / 2, z - 0.18, grille, top - bottom, 0.14);
        for (let i = 0; i <= 8; i++) {
          put(
            'jiaotai-lattice',
            x + (i / 8 - 0.5) * grille,
            floor + (top + bottom) / 2,
            z,
            i % 8 === 0 ? 0.12 : 0.043,
            top - bottom,
            0.088,
          );
        }
        for (let i = 0; i <= 10; i++) {
          put(
            'jiaotai-lattice',
            x,
            floor + bottom + ((top - bottom) * i) / 10,
            z,
            grille,
            i % 10 === 0 ? 0.115 : 0.05,
            0.094,
          );
        }
      }
    }
    for (let i = -4; i <= 4; i++) {
      const x = (i * span) / 8;
      put('jiaotai-bracket', x, eaveY - 0.41, edge + 0.18, 0.38, 0.48, 0.66);
      for (let tier = 0; tier < 3; tier++) {
        const shift = 0.22 * tier;
        const y = eaveY - 0.58 + tier * 0.23;
        put('jiaotai-bracket', x, y, edge + 0.34 + shift, 0.64 + shift, 0.13, 0.34);
        put('qianqing-rear-inlay', x, y + 0.06, edge + 0.523 + shift, 0.31, 0.047, 0.04);
      }
    }

    addQianqingPaintedBeam(append, detail, {
      posts,
      y: eaveY - 0.94,
      z: edge + 0.23,
      height: 0.59,
      turn,
    });
    addQianqingPaintedBeam(append, detail, {
      posts,
      y: eaveY - 1.53,
      z: edge + 0.2,
      height: 0.49,
      turn,
      secondary: true,
    });
    for (let i = -4; i <= 4; i++) {
      put('jiaotai-mortar', (i * span) / 8, floor + 0.004, apron - 0.83, 0.024, 0.014, 1.65);
    }
  }
  const plaqueY = eaveY - 0.83;
  const plaqueZ = edge + 0.82;
  box('bracket-dark', 0, plaqueY + 0.47, edge + 0.46, 0.36, 0.13, 0.88);
  box('qianqing-wood', 0, plaqueY, plaqueZ, 0.91, 1.27, 0.18);
  box('qianqing-palace-sign', 0, plaqueY, plaqueZ + 0.112, 0.69, 1.09, 0.065);
  for (const sign of [-1, 1]) {
    box('qianqing-rear-inlay', sign * 0.41, plaqueY, plaqueZ + 0.11, 0.052, 1.19, 0.06);
    box('qianqing-wood', 0, plaqueY + sign * 0.56, plaqueZ, 1.04, 0.14, 0.26);
  }
  const characters = [
    [
      [-2, 2, 2, 2],
      [0, 3, 0, 2],
      [-1, 1, -2, 0],
      [1, 1, 2, 0],
      [-1, 0, 1, -2],
      [1, 0, -1, -2],
    ],
    [
      [-2, 2, 2, 2],
      [-1, 3, -1, 1],
      [1, 3, 1, 1],
      [-2, 0, 2, 0],
      [-1, 1, -2, -1],
      [1, 1, 2, -1],
      [0, 0, 0, -2],
      [-1, -1, -2, -2],
      [1, -1, 2, -2],
    ],
    [
      [-2, 3, 1, 3],
      [-2, 3, -2, 0],
      [-2, 2, 1, 2],
      [1, 3, 1, 2],
      [-2, 1, 1, 1],
      [-1, 1, -1, 0],
      [0, 1, 0, 0],
      [-2, 0, 1, 0],
      [1, 0, 0, -1],
      [0, -1, 1, -2],
      [0, -1, -1, -2],
      [2, 3, 2, 1],
      [2, 0, 2, -1],
    ],
  ];
  for (const [i, strokes] of characters.entries())
    for (const [ax, ay, bx, by] of strokes) {
      const dx = (bx - ax) * 0.044;
      const dy = (by - ay) * 0.04;
      append(
        'qianqing-trim',
        block
          .clone()
          .scale(Math.hypot(dx, dy) + 0.016, 0.018, 0.012)
          .rotateZ(Math.atan2(dy, dx))
          .translate(
            (ax + bx) * 0.022,
            plaqueY + (1 - i) * 0.32 + (ay + by) * 0.02,
            plaqueZ + 0.149,
          ),
      );
    }
  block.dispose();
  column.dispose();
  addZhongheHallRoof({ width, eaveY, rise: roofRise, columnSpan: span, jiaotai: true }, append);
}
