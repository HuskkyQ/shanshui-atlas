import * as THREE from 'three';
import { planPoint } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// Local +Z faces south. Each angled 9.7 m screen is attached by a short return.
export function addQianqingGateWings(spec, append) {
  const edge = spec.columnWidth / 2 - 0.12;
  const elbow = edge + 7;
  const frontZ = spec.depth * 0.14;
  const wingLengthX = 7.5;
  const wingEndX = elbow + wingLengthX;
  const wingEndZ = frontZ + Math.sqrt(9.7 ** 2 - wingLengthX ** 2);
  const box = new THREE.BoxGeometry();
  const bead = new THREE.SphereGeometry(1, 10, 6);
  const crest = new THREE.TorusGeometry(1, 0.09, 5, 28);
  const halfThickness = 0.59;

  for (const side of [-1, 1]) {
    for (const [startX, startZ, endX, endZ, height] of [
      [edge, frontZ, elbow + 0.14, frontZ, 6.45],
      [elbow, frontZ, wingEndX, wingEndZ, 8],
    ]) {
      const angled = startZ !== endZ;
      const length = Math.hypot(endX - startX, endZ - startZ);
      const angle = Math.atan2(startZ - endZ, side * (endX - startX));
      const face = side;
      const centerX = (side * (startX + endX)) / 2;
      const centerZ = (startZ + endZ) / 2;
      const eave = height - 0.62;
      const transform = (geometry) => geometry.rotateY(angle).translate(centerX, 0, centerZ);
      function piece(kind, template, x, y, z, w, h, d) {
        append(kind, transform(template.clone().scale(w, h, d).translate(x, y, z)));
      }
      const block = (kind, x, y, z, w, h, d) => piece(kind, box, x, y, z, w, h, d);

      block('qianqing-screen-wall', 0, eave / 2, 0, length, eave, halfThickness * 2);
      block('platform-body', 0, 0.24, 0, length + 0.22, 0.48, 1.46);
      block('qianqing-glaze-gold', 0, 0.62, 0, length + 0.18, 0.2, 1.38);
      block('qianqing-glaze', 0, eave - 0.27, 0, length + 0.22, 0.38, 1.29);
      block('qianqing-glaze-gold', 0, eave - 0.47, 0, length + 0.25, 0.075, 1.32);

      const y = angled ? 4.1 : 3.56;
      const w = angled ? 1.84 : 0.92;
      const h = angled ? 1.01 : 0.92;
      const z = face * (halfThickness + 0.09);
      piece('qianqing-glaze', bead, 0, y, z, w, h, 0.15);
      piece('qianqing-glaze-gold', crest, 0, y, z + face * 0.085, w, h, 0.11);
      for (let i = 0; i < 20; i++) {
        const t = i * ((2 * Math.PI) / 20);
        piece(
          'qianqing-glaze-gold',
          bead,
          Math.cos(t) * w * 0.78,
          y + Math.sin(t) * h * 0.74,
          z + face * 0.12,
          0.135,
          0.145,
          0.082,
        );
      }
      for (let i = 0; i < 8; i++) {
        const t = (i * Math.PI) / 4;
        piece(
          'qianqing-glaze-gold',
          bead,
          Math.cos(t) * w * 0.33,
          y + Math.sin(t) * h * 0.37,
          z + face * 0.16,
          0.16,
          0.16,
          0.11,
        );
      }
      for (const end of [-1, 1]) {
        for (const line of [0.83, eave - 0.83]) {
          for (let i = 0; i < 5; i++) {
            piece(
              'qianqing-glaze',
              bead,
              end * (length / 2 - 0.19 - i * 0.23),
              line + (line < eave / 2 ? 1 : -1) * (0.65 - i * 0.13),
              z,
              0.28,
              0.24,
              0.085,
            );
          }
        }
      }
      const coping = createPalaceRoofGeometry({
        width: length + 0.62,
        depth: 1.84,
        rise: 0.54,
        type: 'gable',
        steps: 8,
      });
      append('qianqing-coping', transform(coping.translate(0, eave, 0)));
      block('qianqing-glaze-gold', 0, height - 0.03, 0, length + 0.66, 0.14, 0.2);
      const count = Math.round(length / 0.24);
      for (let i = 0; i <= count; i++) {
        const x = (i / count - 0.5) * (length + 0.5);
        for (const edge of [-1, 1]) {
          piece('qianqing-glaze-gold', bead, x, eave + 0.04, edge * 0.92, 0.083, 0.09, 0.1);
        }
      }
    }
  }

  // The visitor plan fixes the outer ends of the forecourt walls and the small doors.
  // Their inner ends follow the angled screens instead of projecting into the square.
  for (const [side, outerPlanX, doorPlanX] of [
    [-1, 363, 486],
    [1, 838, 711],
  ]) {
    const outer = planPoint(outerPlanX, 0).x - spec.center.x;
    const inner = side * (wingEndX - 0.27);
    const center = (outer + inner) / 2;
    const length = Math.abs(outer - inner);
    const axisZ = wingEndZ - 0.26;
    const thickness = 1.36;
    const eave = 6.53;
    function block(kind, x, y, z, w, h, d) {
      append(kind, box.clone().scale(w, h, d).translate(x, y, z));
    }
    block('qianqing-court-wall', center, eave / 2, axisZ, length, eave, thickness);
    block('qianqing-brick', center, 0.26, axisZ, length + 0.06, 0.52, thickness + 0.21);
    block('platform-body', center, 0.095, axisZ, length + 0.12, 0.19, thickness + 0.33);
    block('qianqing-glaze', center, eave - 0.21, axisZ, length + 0.16, 0.22, thickness + 0.19);
    block(
      'qianqing-glaze-gold',
      center,
      eave - 0.065,
      axisZ,
      length + 0.17,
      0.075,
      thickness + 0.25,
    );
    const coping = createPalaceRoofGeometry({
      width: length + 0.4,
      depth: 1.96,
      rise: 0.47,
      type: 'gable',
      steps: 8,
    });
    append('qianqing-coping', coping.translate(center, eave, axisZ));
    block('qianqing-glaze-gold', center, eave + 0.46, axisZ, length + 0.46, 0.15, 0.19);

    const doorX = planPoint(doorPlanX, 0).x - spec.center.x;
    const doorZ = axisZ + thickness / 2;
    block('qianqing-column', doorX, 1.39, doorZ + 0.06, 1.68, 2.78, 0.18);
    block('qianqing-door', doorX, 1.29, doorZ + 0.16, 1.39, 2.58, 0.06);
    block('qianqing-glaze', doorX, 2.8, doorZ + 0.18, 1.92, 0.19, 0.37);
    block('qianqing-glaze-gold', doorX, 2.94, doorZ + 0.19, 2.03, 0.11, 0.46);
    block('qianqing-bronze-dark', doorX, 1.26, doorZ + 0.2, 0.025, 2.52, 0.025);
  }
  for (const template of [box, bead, crest]) template.dispose();
}
