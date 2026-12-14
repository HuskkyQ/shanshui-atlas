import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 御景亭局部坐标：亭心为原点，+Z 朝南、+X 朝东。山体、登道和外围栏杆由布局负责。
export const yujingPavilionBounds = { width: 5.2, depth: 5.2, floor: 10.1, roofTop: 15.05 };

export function addYujingPavilion(append, detail) {
  const floor = 10.1;
  const width = 4.6;
  const depth = 4.6;
  const runDetail = detail;
  const block = new THREE.BoxGeometry();
  const column = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const post = (kind, x, y, z, radius, height) =>
    append(
      kind,
      column
        .clone()
        .scale(radius, height, radius)
        .translate(x, y + height / 2, z),
    );
  const beam = (kind, from, to, radius) => {
    const direction = new THREE.Vector3().subVectors(to, from);
    const orientation = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    );
    append(
      kind,
      new THREE.CylinderGeometry(radius, radius, direction.length(), 8)
        .applyQuaternion(orientation)
        .translate(...from.clone().add(to).multiplyScalar(0.5).toArray()),
    );
  };

  const half = width / 2;
  const side = depth / 2;
  const eave = floor + 2.74;
  const roofWidth = width + 0.48;
  const roofRise = 2.18;

  // 薄白石台基，范围控制在根布局的 summit terrace 内。
  box('stone', 0, floor - 0.12, 0, width + 0.48, 0.24, depth + 0.48);
  box('platform-trim', 0, floor + 0.035, 0, width + 0.6, 0.09, depth + 0.6);

  // 四柱方亭：柱脚、柱身和隔扇均保持四面开间比例。
  for (const x of [-half + 0.3, half - 0.3])
    for (const z of [-side + 0.3, side - 0.3]) {
      post('qinan-column', x, floor + 0.12, z, 0.19, 2.48);
      box('qinan-sill', x, floor + 0.2, z, 0.48, 0.15, 0.48);
    }

  function screen(sign, horizontal) {
    const span = (horizontal ? width : depth) - 0.6;
    const panelW = (span - 0.18) / 2;
    const wall = horizontal ? sign * (side - 0.07) : sign * (half - 0.07);
    for (const panelSign of [-1, 1]) {
      const offset = panelSign * (panelW / 2 + 0.045);
      const x = horizontal ? offset : wall;
      const z = horizontal ? wall : offset;
      // 现场照片中下部是朱红隔扇，上部退入深色窗龛，不做成打开的门扇。
      box(
        'qinan-door',
        x,
        floor + 0.98,
        z,
        horizontal ? panelW : 0.1,
        1.34,
        horizontal ? 0.1 : panelW,
      );
      box(
        'qinan-screen',
        x,
        floor + 1.98,
        z,
        horizontal ? panelW - 0.08 : 0.08,
        0.56,
        horizontal ? 0.08 : panelW - 0.08,
      );
      for (const edge of [-1, 1]) {
        box(
          'qinan-lattice',
          horizontal ? x + edge * (panelW / 2 - 0.05) : x,
          floor + 0.98,
          horizontal ? z : z + edge * (panelW / 2 - 0.05),
          horizontal ? 0.065 : 0.12,
          1.28,
          horizontal ? 0.12 : 0.065,
        );
      }
      runDetail(() => {
        const count = Math.max(3, Math.round(panelW / 0.31));
        for (let i = 1; i < count; i++) {
          const u = -panelW / 2 + (i * panelW) / count;
          box(
            'qinan-lattice',
            horizontal ? x + u : x,
            floor + 0.98,
            horizontal ? z : z + u,
            horizontal ? 0.04 : 0.065,
            1.18,
            horizontal ? 0.065 : 0.04,
          );
        }
        for (let i = 1; i < 4; i++) {
          const y = floor + 0.5 + i * 0.32;
          box(
            'qinan-lattice',
            x,
            y,
            z,
            horizontal ? panelW - 0.12 : 0.12,
            0.04,
            horizontal ? 0.12 : panelW - 0.12,
          );
        }
        // 交叉菱格是近景中最醒目的隔扇纹样。
        const cellW = panelW / Math.max(3, count);
        for (let i = 0; i < count; i++) {
          const cx = -panelW / 2 + (i + 0.5) * cellW;
          const addDiagonal = (rotation) => {
            const g = block
              .clone()
              .scale(horizontal ? cellW * 0.86 : 0.06, 0.038, horizontal ? 0.055 : cellW * 0.86);
            g.rotateZ(horizontal ? rotation : 0);
            g.rotateX(horizontal ? 0 : rotation);
            g.translate(horizontal ? x + cx : x, floor + 0.98, horizontal ? z : z + cx);
            append('qinan-lattice', g);
          };
          addDiagonal(Math.PI / 4);
          addDiagonal(-Math.PI / 4);
        }
      });
    }
  }
  screen(-1, true);
  screen(1, true);
  screen(-1, false);
  screen(1, false);

  // 蓝绿额枋与一斗二升式简化斗栱。
  for (const [x, z, w, d] of [
    [0, -side, width + 0.18, 0.25],
    [0, side, width + 0.18, 0.25],
    [-half, 0, 0.25, depth + 0.18],
    [half, 0, 0.25, depth + 0.18],
  ]) {
    box('qinan-eave-board', x, eave - 0.19, z, w, 0.27, d);
    box('qianqing-blue', x, eave - 0.45, z, w + 0.06, 0.11, d + 0.06);
  }
  for (const x of [-half + 0.3, half - 0.3])
    for (const z of [-side + 0.3, side - 0.3]) {
      box('qinan-soffit', x, eave - 0.43, z, 0.47, 0.2, 0.47);
      box('qinan-eave-board', x, eave - 0.64, z, 0.2, 0.43, 0.2);
    }

  // 近景可见的青绿彩画带与金色分隔线。
  for (const [x, z, w, d] of [
    [0, -side - 0.03, width - 0.1, 0.18],
    [0, side + 0.03, width - 0.1, 0.18],
    [-half - 0.03, 0, 0.18, depth - 0.1],
    [half + 0.03, 0, 0.18, depth - 0.1],
  ]) {
    box('qianqing-blue', x, floor + 2.31, z, w, 0.48, d);
    box('qinan-eave-board', x, floor + 2.59, z, w, 0.08, d + 0.03);
    box('qianqing-trim', x, floor + 2.03, z, w, 0.07, d + 0.03);
  }
  for (const x of [-1.35, -0.45, 0.45, 1.35]) {
    box('qianqing-trim', x, floor + 2.31, -side - 0.14, 0.045, 0.43, 0.04);
    box('qianqing-trim', x, floor + 2.31, side + 0.14, 0.045, 0.43, 0.04);
  }

  // 南梁下的蓝底鎏金悬匾，四字以金色竖向笔画表达“御景亭”题名。
  const plaqueZ = side + 0.18;
  box('qianqing-plaque', 0, floor + 2.02, plaqueZ, 0.82, 1.38, 0.09);
  box('qianqing-trim', 0, floor + 2.73, plaqueZ + 0.06, 1.04, 0.08, 0.12);
  box('qianqing-trim', 0, floor + 1.31, plaqueZ + 0.06, 1.04, 0.08, 0.12);
  for (const x of [-0.48, 0.48])
    box('qianqing-trim', x, floor + 2.02, plaqueZ + 0.06, 0.08, 1.42, 0.12);
  for (const [x, h, y] of [
    [-0.2, 0.3, 2.49],
    [0.2, 0.3, 2.49],
    [-0.2, 0.24, 2.05],
    [0.2, 0.24, 2.05],
    [-0.2, 0.22, 1.65],
    [0.2, 0.22, 1.65],
  ]) {
    box('gold', x, floor + y, plaqueZ + 0.13, 0.055, h, 0.035);
    box('gold', 0, floor + y + h / 2 - 0.02, plaqueZ + 0.13, 0.35, 0.04, 0.035);
  }

  // 翠绿琉璃瓦与黄色琉璃瓦剪边：外层金黄屋面露出窄边，内层为主瓦面。
  append(
    'shunzhen-glaze-gold',
    createPalaceRoofGeometry({
      width: roofWidth,
      depth: roofWidth,
      rise: roofRise,
      type: 'pyramid',
      steps: 10,
    }).translate(0, eave, 0),
  );
  append(
    'shunzhen-glaze-green',
    createPalaceRoofGeometry({
      width: roofWidth - 0.18,
      depth: roofWidth - 0.18,
      rise: roofRise - 0.04,
      type: 'pyramid',
      steps: 10,
    }).translate(0, eave + 0.04, 0),
  );
  box('shunzhen-glaze-gold', 0, eave + roofRise + 0.13, 0, 0.3, 0.2, 0.3);
  append(
    'shunzhen-glaze-gold',
    new THREE.CylinderGeometry(0.12, 0.17, 0.55, 8).translate(0, eave + roofRise + 0.46, 0),
  );
  append(
    'shunzhen-glaze-gold',
    new THREE.SphereGeometry(0.19, 10, 6).translate(0, eave + roofRise + 0.8, 0),
  );

  // 黄琉璃剪边的上扬脊线与成排绿瓦肋，形成照片中的明显屋顶节奏。
  for (const sign of [-1, 1]) {
    const z = sign * (roofWidth / 2 - 0.03);
    beam(
      'shunzhen-glaze-gold',
      new THREE.Vector3(-roofWidth / 2, eave + 0.08, z),
      new THREE.Vector3(0, eave + 0.25, z),
      0.065,
    );
    beam(
      'shunzhen-glaze-gold',
      new THREE.Vector3(0, eave + 0.25, z),
      new THREE.Vector3(roofWidth / 2, eave + 0.08, z),
      0.065,
    );
  }
  for (const sign of [-1, 1]) {
    const x = sign * (roofWidth / 2 - 0.03);
    beam(
      'shunzhen-glaze-gold',
      new THREE.Vector3(x, eave + 0.08, -roofWidth / 2),
      new THREE.Vector3(x, eave + 0.25, 0),
      0.065,
    );
    beam(
      'shunzhen-glaze-gold',
      new THREE.Vector3(x, eave + 0.25, 0),
      new THREE.Vector3(x, eave + 0.08, roofWidth / 2),
      0.065,
    );
  }
  for (const sign of [-1, 1])
    for (const offset of [-1.25, -0.42, 0.42, 1.25]) {
      beam(
        'shunzhen-glaze-green',
        new THREE.Vector3(offset, eave + 0.1, (sign * roofWidth) / 2),
        new THREE.Vector3(0, eave + roofRise, 0),
        0.045,
      );
      beam(
        'shunzhen-glaze-green',
        new THREE.Vector3((sign * roofWidth) / 2, eave + 0.1, offset),
        new THREE.Vector3(0, eave + roofRise, 0),
        0.045,
      );
    }
}
