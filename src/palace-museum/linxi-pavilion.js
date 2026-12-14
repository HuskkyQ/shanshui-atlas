import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { appendCiningLattice } from './cining-garden-lattice.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

// 临溪亭局部坐标：亭心为原点，+Z 朝南、+X 朝东。
// 桥、池水、南北踏步及路线不在本模块中，交由慈宁宫花园布局接入。
export function addLinxiPavilion(spec, append, detail) {
  const floor = spec.baseHeight;
  const wall = spec.wallHeight;
  const halfW = 4.1;
  const halfD = 4.08;
  const eave = floor + wall;
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const column = (x, z, radius = 0.2, height = wall - 0.2) =>
    append(
      'qinan-column',
      post.clone().scale(radius, height, radius).translate(x, floor + 0.18 + height / 2, z),
    );

  const bay = 2.8;
  const xPosts = [-halfW, -bay / 2, bay / 2, halfW];
  for (const x of xPosts)
    for (const z of [-halfD, halfD]) column(x, z);
  for (const x of [-halfW, halfW])
    for (const z of [-bay / 2, bay / 2]) column(x, z);

  // Four sides have a central doorway in the historical description. The
  // north/south doorway is open for the visitor route; side bays are closed.
  function facade(sign, horizontal) {
    const span = (horizontal ? halfW : halfD) * 2;
    const face = horizontal ? sign * (halfD - 0.08) : sign * (halfW - 0.08);
    const sidePanelOffset = 2.34;
    const panelW = 2.30;
    for (const u of [-sidePanelOffset, sidePanelOffset]) {
      const x = horizontal ? u : face;
      const z = horizontal ? face : u;
      box('qinan-door', x, floor + 1.65, z, horizontal ? panelW : 0.1, 2.65, horizontal ? 0.1 : panelW);
      box('qinan-lattice', x, floor + 3.26, z, horizontal ? panelW - 0.12 : 0.08, 0.62, horizontal ? 0.08 : panelW - 0.12);
      // Yellow-green glazed tile panels below the side windows.
      box('shunzhen-glaze-green', x, floor + 0.45, z, horizontal ? panelW - 0.06 : 0.16, 0.48, horizontal ? 0.16 : panelW - 0.06);
      for (const offset of [-0.68, 0, 0.68]) {
        const rosette = new THREE.TorusGeometry(0.13, 0.028, 7, 13).rotateY(horizontal ? 0 : Math.PI / 2);
        append('qianqing-trim', rosette.translate(
          horizontal ? x + offset : x + sign * 0.095, floor + 0.46, horizontal ? z + sign * 0.095 : z + offset,
        ));
      }
      const paneW = panelW / 2 - 0.13;
      const paneY = floor + 2.12;
      const paneH = 1.73;
      for (const side of [-1, 1]) {
        const along = u + side * panelW / 4;
        const a = horizontal ? along : face + sign * 0.072;
        const b = horizontal ? face + sign * 0.072 : along;
        box('side-palace-infill', a, paneY, b, horizontal ? paneW : 0.03, paneH, horizontal ? 0.03 : paneW);
        for (const offset of [-1, 1]) {
          const shift = offset * paneW / 2;
          box('qianqing-trim', horizontal ? a + shift : a, paneY, horizontal ? b : b + shift,
            horizontal ? 0.054 : 0.070, paneH, horizontal ? 0.070 : 0.054);
          box('qianqing-trim', a, paneY + offset * paneH / 2, b,
            horizontal ? paneW + 0.05 : 0.070, 0.055, horizontal ? 0.070 : paneW + 0.05);
        }
        detail(() => appendCiningLattice(paneW - 0.06, paneH - 0.09, (part) => {
          const n = sign * 0.028;
          append('qinan-lattice', part.rotateY(horizontal ? 0 : Math.PI / 2)
            .translate(a + (horizontal ? 0 : n), paneY, b + (horizontal ? n : 0)));
        }));
      }
    }

    // The north/south middle bay is an actual void. On east/west, use a
    // timber rail behind the opening to show the pond-side guard condition.
    if (!horizontal) {
      const y = floor + 1.02;
      box('qinan-door', face - sign * 0.12, floor + 1.60, 0, 0.11, 2.77, 2.29);
      box('qinan-column', face + sign * 0.24, floor + 0.45, 0, 0.24, 0.9, 0.15);
      box('qianqing-trim', face + sign * 0.24, floor + 0.91, 0, 0.22, 0.12, bay * 0.9);
      for (const z of [-1.14, 1.14]) box('qianqing-trim', face - sign * 0.21, y + 0.33, z, 0.12, 2.50, 0.10);
    } else {
      for (const s of [-1, 1]) {
        box('qinan-door', s * 1.34, floor + 1.56, face, 0.43, 2.65, 0.13);
        box('qianqing-trim', s * 1.08, floor + 1.56, face + sign * 0.085, 0.06, 2.66, 0.11);
      }
    }

    const turn = horizontal ? (sign > 0 ? 0 : Math.PI) : sign * Math.PI / 2;
    box('qianqing-blue', horizontal ? 0 : face, eave - 0.22, horizontal ? face : 0,
      horizontal ? span + 0.25 : 0.26, 0.38, horizontal ? 0.26 : span + 0.25);
    addQianqingPaintedBeam(append, detail, { posts: xPosts, y: eave - 0.48, z: Math.abs(face) + 0.15, height: 0.44, turn });
  }
  facade(-1, true);
  facade(1, true);
  facade(-1, false);
  facade(1, false);

  // Simple bracket rhythm below the eaves, kept separate for detail LOD.
  for (const x of xPosts)
    for (const z of [-halfD, halfD]) {
      box('qianqing-trim', x, eave - 0.62, z, 0.48, 0.18, 0.25);
      detail(() => box('gold', x, eave - 0.78, z, 0.22, 0.16, 0.18));
    }

  // Four-corner pyramidal roof: yellow glazed tile face with green edge trim.
  box('side-palace-soffit', 0, eave - 0.19, 0, halfW * 2, 0.16, halfD * 2);
  for (const at of [-2.04, 0, 2.04]) {
    box('qianqing-paint', at, eave - 0.32, 0, 0.11, 0.12, halfD * 2);
    box('qianqing-paint', 0, eave - 0.32, at, halfW * 2, 0.12, 0.11);
  }
  const rise = spec.roofRise;
  const roof = createPalaceRoofGeometry({
    width: spec.width,
    depth: spec.depth,
    rise,
    type: 'pyramid',
    steps: 12,
  });
  const { eaves, hips } = roof.userData.profile;
  append('roof', roof.translate(0, eave, 0));
  for (const profile of [...eaves, ...hips]) {
    const curve = new THREE.CatmullRomCurve3(profile.map(([x, y, z]) => new THREE.Vector3(x, y + eave + 0.025, z)));
    append('shunzhen-glaze-green', new THREE.TubeGeometry(curve, 18, 0.10, 7));
  }
  box('shunzhen-glaze-gold', 0, eave + rise + 0.16, 0, 0.36, 0.2, 0.36);
  append('shunzhen-glaze-gold', new THREE.CylinderGeometry(0.13, 0.18, 0.48, 8)
    .translate(0, eave + rise + 0.48, 0));

  block.dispose();
  post.dispose();
}
