import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

export function addQianqingPalaceRoof(spec, append, detail) {
  const { width, depth, roofRise, baseHeight, wallHeight } = spec;
  const lowerEave = baseHeight + wallHeight;
  const lowerRise = 2.65;
  const upperEave = lowerEave + lowerRise + 1.29;
  const drumWidth = width * 0.77;
  const drumDepth = depth * 0.68;
  const upperWidth = width * 0.86;
  const upperDepth = depth * 0.84;
  const lower = createPalaceSkirtGeometry({
    width,
    depth,
    innerWidth: drumWidth,
    innerDepth: drumDepth,
    rise: lowerRise,
    steps: 28,
  });
  const upper = createPalaceRoofGeometry({
    width: upperWidth,
    depth: upperDepth,
    rise: roofRise,
    type: 'hip',
    steps: 32,
  });
  append('roof', lower.translate(0, lowerEave, 0));
  append('roof', upper.translate(0, upperEave, 0));

  function block(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, new THREE.BoxGeometry(w, h, d).translate(x, y, z).rotateY(turn));
  }
  const drumHeight = upperEave - lowerEave;
  block(
    'bracket-dark',
    0,
    lowerEave + (drumHeight - 0.28) / 2,
    0,
    drumWidth,
    drumHeight + 0.28,
    drumDepth,
  );
  for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
    const side = Math.abs(turn) === Math.PI / 2;
    const span = side ? drumDepth : drumWidth;
    const bays = side ? 5 : 9;
    addQianqingPaintedBeam(append, detail, {
      posts: Array.from({ length: bays + 1 }, (_, i) => span * (i / bays - 0.5)),
      y: upperEave - 0.83,
      z: (side ? drumWidth : drumDepth) / 2 + 0.075,
      height: 0.88,
      turn,
    });
  }

  // 正脊两端的构件外侧立起，内侧向脊心卷曲。
  const ridgeHalf = upperWidth * 0.29;
  const ridgeY = upperEave + roofRise;
  block('qianqing-ridge-ornament', 0, ridgeY + 0.13, 0, ridgeHalf * 2, 0.26, 0.39);
  block('trim', 0, ridgeY + 0.28, 0, ridgeHalf * 2, 0.08, 0.46);
  const chiwen = new THREE.Shape();
  chiwen.moveTo(-1.19, 0.04);
  chiwen.lineTo(1.22, 0.04);
  chiwen.lineTo(1.09, 0.27);
  chiwen.quadraticCurveTo(0.66, 0.29, 0.53, 0.44);
  chiwen.quadraticCurveTo(1.22, 0.88, 1.27, 1.44);
  chiwen.bezierCurveTo(1.33, 2.23, 0.39, 2.21, 0.4, 1.58);
  chiwen.quadraticCurveTo(0.41, 1.36, 0.7, 1.35);
  chiwen.quadraticCurveTo(0.31, 0.91, -0.15, 0.97);
  chiwen.quadraticCurveTo(-0.47, 1.08, -0.6, 0.9);
  chiwen.lineTo(-0.67, 1.76);
  chiwen.lineTo(-0.54, 1.91);
  chiwen.quadraticCurveTo(-0.89, 2.12, -1.09, 1.86);
  chiwen.lineTo(-0.92, 1.67);
  chiwen.lineTo(-0.98, 0.56);
  chiwen.quadraticCurveTo(-0.99, 0.29, -1.19, 0.24);
  chiwen.closePath();
  for (const turn of [0, Math.PI]) {
    append(
      'qianqing-ridge-ornament',
      new THREE.ExtrudeGeometry(chiwen, {
        depth: 0.49,
        bevelSegments: 2,
        bevelThickness: 0.08,
        bevelSize: 0.065,
        curveSegments: 7,
      })
        .translate(-ridgeHalf + 0.43, ridgeY + 0.14, -0.245)
        .rotateY(turn),
    );
  }

  detail(() => {
    const tileEnd = new THREE.SphereGeometry(1, 8, 5);
    function bead(kind, point, sx, sy, sz) {
      append(kind, tileEnd.clone().scale(sx, sy, sz).translate(point.x, point.y, point.z));
    }
    function tube(kind, points, radius, segments) {
      const path = new THREE.CatmullRomCurve3(points);
      append(kind, new THREE.TubeGeometry(path, segments, radius, 5, false));
      return path;
    }
    function tileCourses(w, d, innerWidth, innerDepth, y, rise) {
      for (const side of [false, true]) {
        const span = side ? d : w;
        const reach = side ? w : d;
        const endSpan = side ? innerDepth : innerWidth;
        const endReach = side ? innerWidth : innerDepth;
        const count = Math.ceil(span / 0.42);
        for (const sign of [-1, 1]) {
          const eave = [];
          for (let i = 0; i < count; i++) {
            const across = span * ((i + 0.5) / count - 0.5);
            const end = Math.min(1, (span - 2 * Math.abs(across)) / (span - endSpan));
            const points = Array.from({ length: 13 }, (_, j) => {
              const t = (end * j) / 12;
              const widthAt = THREE.MathUtils.lerp(span, endSpan, t);
              const s = widthAt === 0 ? 0 : (2 * across) / widthAt;
              const along = (sign * THREE.MathUtils.lerp(reach, endReach, t)) / 2;
              const height =
                y + rise * (0.18 * t + 0.82 * t * t + 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5);
              return new THREE.Vector3(
                side ? along : across,
                height + 0.038,
                side ? across : along,
              );
            });
            tube('tile', points, 0.063, 14);
            const p = points[0];
            bead(
              'trim',
              p
                .clone()
                .add(new THREE.Vector3(side ? sign * 0.035 : 0, -0.055, side ? 0 : sign * 0.035)),
              0.089,
              0.09,
              0.089,
            );
            eave.push(p);
          }
          tube('trim', eave, 0.082, count);
        }
      }
    }
    const roofBeast = new THREE.Shape();
    roofBeast.moveTo(-0.39, 0);
    roofBeast.lineTo(0.4, 0);
    roofBeast.lineTo(0.34, 0.17);
    roofBeast.quadraticCurveTo(0.48, 0.36, 0.38, 0.61);
    roofBeast.quadraticCurveTo(0.27, 0.42, 0.05, 0.43);
    roofBeast.quadraticCurveTo(-0.09, 0.75, -0.27, 0.61);
    roofBeast.lineTo(-0.41, 0.57);
    roofBeast.lineTo(-0.38, 0.43);
    roofBeast.lineTo(-0.25, 0.4);
    roofBeast.quadraticCurveTo(-0.19, 0.26, -0.27, 0.15);
    roofBeast.closePath();
    const beastGeometry = new THREE.ExtrudeGeometry(roofBeast, {
      depth: 0.28,
      bevelSegments: 1,
      bevelSize: 0.035,
      bevelThickness: 0.038,
      curveSegments: 4,
    }).translate(0, 0, -0.14);
    function hips(profile, y) {
      for (const line of profile.hips) {
        const path = tube(
          'gold',
          line.map(([x, h, z]) => new THREE.Vector3(x, y + h + 0.07, z)),
          0.12,
          24,
        );
        const length = path.getLength();
        for (let i = 0; i < 11; i++) {
          const t = (i === 10 ? 7.55 : 0.29 + i * 0.68) / length;
          const { x, y: height, z } = path.getPointAt(t);
          const tangent = path.getTangentAt(t);
          const scale = i === 10 ? 1.42 : i === 0 ? 0.87 : 0.57;
          append(
            'qianqing-ridge-ornament',
            beastGeometry
              .clone()
              .scale(scale, scale, scale)
              .rotateY(Math.atan2(-tangent.z, tangent.x))
              .translate(x, height + 0.078, z),
          );
        }
      }
    }

    function brackets(spanWidth, spanDepth, roofWidth, roofDepth, y, levels) {
      for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const side = Math.abs(turn) === Math.PI / 2;
        const span = side ? spanDepth : spanWidth;
        const edge = (side ? spanWidth : spanDepth) / 2;
        const overhang = (side ? roofWidth : roofDepth) / 2 - edge;
        const count = Math.ceil(span / 1.55);
        for (let i = 0; i <= count; i++) {
          const x = span * (i / count - 0.5);
          for (let level = 0; level < levels; level++) {
            const reach = 0.27 + ((overhang * (level + 1)) / (levels + 1)) * 0.77;
            const height = y - 0.055 - (levels - level) * 0.038;
            block(
              'bracket-dark',
              x,
              height,
              edge + (reach - 0.38) / 2,
              0.28 + level * 0.072,
              0.16,
              reach + 0.38,
              turn,
            );
            block('zhonghe-inlay', x, height, edge + reach, 0.11, 0.075, 0.051, turn);
          }
        }
      }
    }

    tileCourses(width, depth, drumWidth, drumDepth, lowerEave, lowerRise);
    tileCourses(upperWidth, upperDepth, upperWidth * 0.58, 0, upperEave, roofRise);
    hips(lower.userData.profile, lowerEave);
    hips(upper.userData.profile, upperEave);
    brackets(width * 0.84, depth * 0.65, width, depth, lowerEave, 5);
    brackets(drumWidth, drumDepth, upperWidth, upperDepth, upperEave, 7);

    beastGeometry.dispose();
    tileEnd.dispose();
  });

  return { frontPlaque: { y: upperEave - 1.29, z: drumDepth / 2 + 1.78 } };
}
