import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

const paintPalette = {
  'qianqing-blue': 'kunning-beam-field',
  'qianqing-paint': 'zhonghe-paint',
  'qianqing-rear-inlay': 'zhonghe-inlay',
};

// 坤宁宫的重檐庑殿顶比乾清宫收敛，正脊短、上下檐之间的木构层较浅。
// eaveY is the absolute local elevation of the lower roof eave.
export function addKunningPalaceRoof(spec, append, detail) {
  const { width, depth, roofRise, eaveY, columnWidth, columnDepth, posts, sidePosts } = spec;
  // The 1959 section keeps a readable lower roof tier below the shallow
  // timber band; a 0.45 rise ratio preserves that separation at this scale.
  const lowerRise = Math.min(2.8, roofRise * 0.45);
  const drumWidth = columnWidth * 0.95;
  const drumDepth = columnDepth * 0.94;
  const upperEave = eaveY + lowerRise + 0.95;
  const upperWidth = width * 0.86;
  const upperDepth = depth * 0.84;
  const lower = createPalaceSkirtGeometry({
    width,
    depth,
    innerWidth: drumWidth,
    innerDepth: drumDepth,
    rise: lowerRise,
    steps: 24,
  });
  const upper = createPalaceRoofGeometry({
    width: upperWidth,
    depth: upperDepth,
    rise: roofRise,
    type: 'hip',
    steps: 28,
  });
  append('roof', lower.translate(0, eaveY, 0));
  append('roof', upper.translate(0, upperEave, 0));

  function box(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, new THREE.BoxGeometry(w, h, d).translate(x, y, z).rotateY(turn));
  }

  function eaveTimber(span, reach, supportSpan, edge, y, rise, turn) {
    box('taihe-rafters', 0, y - 0.33, edge, supportSpan + 0.32, 0.49, 0.48, turn);
    detail(() => {
      for (let x = -span / 2 + 0.25; x < span / 2 - 0.18; x += 0.43) {
        const corner = Math.abs(x) / (span / 2);
        const lift = rise * 0.13 * corner ** 8;
        const projection =
          (reach - edge) * Math.min(1, (span / 2 - Math.abs(x)) / ((span - supportSpan) / 2));
        box(
          'taihe-rafters',
          x,
          y - 0.295 + lift * 0.76,
          reach - projection / 2 - 0.05,
          0.17,
          0.23,
          projection,
          turn,
        );
        box('taihe-rafters', x, y - 0.235 + lift, reach - 0.18, 0.255, 0.14, 0.31, turn);
      }
      for (let x = -supportSpan / 2 + 0.41; x < supportSpan / 2; x += 1.16) {
        for (let layer = 0; layer < 3; layer++) {
          const reach = 0.33 + layer * 0.2;
          box(
            'taihe-rafters',
            x,
            y - 0.49 + layer * 0.12,
            edge + reach / 2,
            0.29 + layer * 0.08,
            0.16,
            reach + 0.25,
            turn,
          );
        }
      }
    });
  }

  const drumHeight = upperEave - eaveY;
  box('bracket-dark', 0, eaveY + drumHeight / 2, 0, drumWidth, drumHeight, drumDepth);
  const painted = (kind, geometry) => append(paintPalette[kind] ?? kind, geometry);
  for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
    const side = Math.abs(turn) === Math.PI / 2;
    const line = side ? sidePosts : posts;
    const drumSpan = side ? drumDepth : drumWidth;
    const drumFace = (side ? drumWidth : drumDepth) / 2;
    const supportSpan = side ? columnDepth : columnWidth;
    const front = (side ? columnWidth : columnDepth) / 2;
    addQianqingPaintedBeam(painted, detail, {
      posts: line.map((x) => x * (side ? 0.94 : 0.95)),
      y: upperEave - 0.82,
      z: drumFace + 0.06,
      height: 0.76,
      turn,
    });
    for (const [offset, height] of [
      [0.73, 0.75],
      [1.48, 0.55],
    ]) {
      addQianqingPaintedBeam(painted, detail, {
        posts: line,
        y: eaveY - offset,
        z: front + 0.12,
        height,
        turn,
        secondary: offset > 1,
      });
    }
    eaveTimber(
      side ? depth : width,
      (side ? width : depth) / 2,
      supportSpan,
      front,
      eaveY,
      lowerRise,
      turn,
    );
    eaveTimber(
      side ? upperDepth : upperWidth,
      (side ? upperWidth : upperDepth) / 2,
      drumSpan,
      drumFace,
      upperEave,
      roofRise,
      turn,
    );

    const y = eaveY - 1.72;
    for (let bay = 0; bay < line.length - 1; bay++) {
      const breadth = Math.min(1.55, (line[bay + 1] - line[bay]) * 0.29);
      const bracket = new THREE.Shape();
      bracket.moveTo(0, 0);
      bracket.lineTo(breadth, 0);
      bracket.quadraticCurveTo(breadth * 0.88, -0.25, breadth * 0.58, -0.29);
      bracket.quadraticCurveTo(breadth * 0.38, -0.5, breadth * 0.15, -0.48);
      bracket.lineTo(0, -0.56);
      bracket.closePath();
      const corner = new THREE.ExtrudeGeometry(bracket, {
        depth: 0.26,
        bevelEnabled: false,
        curveSegments: 5,
      });
      append(
        'zhonghe-inlay',
        corner
          .clone()
          .translate(line[bay] + 0.13, y, front - 0.06)
          .rotateY(turn),
      );
      append(
        'zhonghe-inlay',
        corner
          .rotateY(Math.PI)
          .translate(line[bay + 1] - 0.13, y, front + 0.2)
          .rotateY(turn),
      );
      // Only the clones are retained by append(); release the template after
      // both mirrored bracket pieces have been queued.
      corner.dispose();
    }
  }

  const ridgeHalf = upperWidth * 0.29;
  const ridgeY = upperEave + roofRise;
  box('qianqing-ridge-ornament', 0, ridgeY + 0.12, 0, ridgeHalf * 2, 0.24, 0.38);
  box('trim', 0, ridgeY + 0.28, 0, ridgeHalf * 2 + 0.2, 0.08, 0.46);

  const plaqueY = upperEave - 0.86;
  const plaqueZ = drumDepth / 2 + 0.67;
  box('bracket-dark', 0, plaqueY + 0.75, plaqueZ - 0.4, 0.9, 0.23, 1.2);
  box('kunning-wood', 0, plaqueY, plaqueZ, 1.35, 1.92, 0.24);
  box('kunning-stone', 0, plaqueY, plaqueZ + 0.14, 1.03, 1.66, 0.055);
  // A shallow profiled frame keeps the plaque legible at the normal overview
  // distance without turning it into a flat oversized sign.
  for (const [x, y, w, h] of [
    [0, plaqueY + 0.87, 1.18, 0.09],
    [0, plaqueY - 0.87, 1.18, 0.09],
    [-0.57, plaqueY, 0.09, 1.66],
    [0.57, plaqueY, 0.09, 1.66],
  ])
    box('qianqing-rear-inlay', x, y, plaqueZ + 0.19, w, h, 0.035);
  for (const side of [-1, 1]) {
    box('kunning-wood', side * 0.64, plaqueY, plaqueZ + 0.024, 0.15, 1.67, 0.27);
    box('qianqing-rear-inlay', 0, plaqueY + side * 0.93, plaqueZ + 0.02, 1.42, 0.12, 0.24);
  }
  const glyphs = [
    [
      [0, 4, 0, 0],
      [0, 1, 2, 1],
      [0, 3, 2, 3],
      [3, 4, 8, 4],
      [3, 4, 3, 0],
      [8, 4, 8, 0],
      [3, 0, 8, 0],
      [3, 2, 8, 2],
      [5.5, 4.8, 5.5, -1],
    ],
    [
      [4, 5, 5, 4],
      [1, 3.8, 8, 3.8],
      [1, 3.8, 0.5, 2.8],
      [8, 3.8, 8, 2.8],
      [0.8, 1.8, 8, 1.8],
      [5, 1.8, 5, -0.7],
      [5, -0.7, 4, -0.7],
    ],
    [
      [4, 5, 5, 4],
      [1, 3.8, 8, 3.8],
      [1, 3.8, 0.5, 2.7],
      [8, 3.8, 8, 2.7],
      [2, 2.8, 7, 2.8],
      [2, 2.8, 2, 1.4],
      [7, 2.8, 7, 1.4],
      [2, 1.4, 7, 1.4],
      [1, 0.8, 8, 0.8],
      [1, 0.8, 1, -0.5],
      [8, 0.8, 8, -0.5],
      [1, -0.5, 8, -0.5],
    ],
  ];
  for (const [row, lines] of glyphs.entries())
    for (const [ax, ay, bx, by] of lines) {
      const dx = (bx - ax) * 0.035;
      const dy = (by - ay) * 0.05;
      append(
        'kunning-recess',
        new THREE.BoxGeometry(Math.hypot(dx, dy) + 0.016, 0.023, 0.014)
          .rotateZ(Math.atan2(dy, dx))
          .translate(
            0.205 + ((ax + bx) / 2 - 4) * 0.035,
            plaqueY + (1 - row) * 0.4 + ((ay + by) / 2 - 2) * 0.05,
            plaqueZ + 0.173,
          ),
      );
    }
  // 满文列按实物的纵向轮廓简化。
  box('kunning-recess', -0.19, plaqueY, plaqueZ + 0.177, 0.027, 1.17, 0.019);
  for (let i = 0; i < 10; i++)
    box(
      'kunning-recess',
      -0.221 - (i % 3) * 0.019,
      plaqueY + 0.49 - 0.106 * i,
      plaqueZ + 0.177,
      0.061 + (i % 3) * 0.037,
      0.025,
      0.019,
    );

  detail(() => {
    function tube(kind, points, radius, segments = 24) {
      const path = new THREE.CatmullRomCurve3(points);
      append(kind, new THREE.TubeGeometry(path, segments, radius, 5, false));
      return path;
    }
    const bead = new THREE.SphereGeometry(1, 8, 5);
    const curve = (s, t, rise) =>
      rise * (0.18 * t + 0.82 * t * t + 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5);
    for (const [w, d, endW, endD, y, rise] of [
      [width, depth, drumWidth, drumDepth, eaveY, lowerRise],
      [upperWidth, upperDepth, upperWidth * 0.58, 0, upperEave, roofRise],
    ]) {
      for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
        const side = Math.abs(turn) === Math.PI / 2;
        const span = side ? d : w;
        const endSpan = side ? endD : endW;
        const reach = (side ? w : d) / 2;
        const end = (side ? endW : endD) / 2;
        const unit = 0.46;
        for (let x = -span / 2 + unit / 2; x < span / 2; x += unit) {
          const tEnd = Math.min(1, (span - Math.abs(x) * 2 - 0.05) / (span - endSpan));
          const points = Array.from({ length: 7 }, (_, i) => {
            const t = (tEnd * i) / 6;
            const s = (x * 2) / THREE.MathUtils.lerp(span, endSpan, t);
            return new THREE.Vector3(
              x,
              y + curve(s, t, rise) + 0.035,
              THREE.MathUtils.lerp(reach, end, t),
            ).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
          });
          tube('tile', points, 0.066, 6);
          const point = points[0];
          append(
            'trim',
            bead
              .clone()
              .scale(0.101, 0.094, 0.099)
              .translate(point.x, point.y - 0.039, point.z),
          );
        }
      }
    }
    for (const [roof, y] of [
      [lower, eaveY],
      [upper, upperEave],
    ]) {
      for (const line of roof.userData.profile.eaves)
        tube(
          'trim',
          line.map(([x, h, z]) => new THREE.Vector3(x, y + h + 0.055, z)),
          0.09,
        );
      for (const line of roof.userData.profile.hips) {
        const hip = tube(
          'gold',
          line.map(([x, h, z]) => new THREE.Vector3(x, y + h + 0.09, z)),
          0.089,
        );
        const length = hip.getLength();
        for (let i = 0; i < 9; i++) {
          const { x, y, z } = hip.getPointAt((0.36 + i * 0.59) / length);
          const scale = i === 8 ? 1.6 : 0.74;
          append(
            'qianqing-ridge-ornament',
            bead
              .clone()
              .scale(0.17 * scale, 0.24 * scale, 0.15 * scale)
              .translate(x, y + 0.19 * scale, z),
          );
        }
      }
    }
    for (const side of [-1, 1]) {
      const points = [
        new THREE.Vector3(side * (ridgeHalf - 0.74), ridgeY + 0.27, 0),
        new THREE.Vector3(side * (ridgeHalf - 0.05), ridgeY + 0.53, 0),
        new THREE.Vector3(side * (ridgeHalf + 0.03), ridgeY + 1.13, 0),
        new THREE.Vector3(side * (ridgeHalf - 0.53), ridgeY + 1.29, 0),
        new THREE.Vector3(side * (ridgeHalf - 0.67), ridgeY + 0.95, 0),
      ];
      tube('qianqing-ridge-ornament', points, 0.215, 14);
      box('trim', side * (ridgeHalf - 0.34), ridgeY + 0.3, 0, 0.94, 0.34, 0.52);
    }
    bead.dispose();
  });
}
