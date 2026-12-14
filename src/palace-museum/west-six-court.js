import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addWestSixCourt(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const { westCourt, width, depth, frontDeck, courtDepth } = spec;
  const forecourt = depth * 0.4 + frontDeck;
  const z = forecourt + courtDepth - 3.15;
  const stone = westCourt === 'yongshou';
  const glaze = westCourt === 'taiji';
  const w = stone ? 5.25 : glaze ? 12.9 : 5.35;
  const h = stone ? 3.14 : glaze ? 4.39 : 2.64;
  const thickness = glaze ? 0.64 : 0.47;
  box('platform-body', 0, 0.21, z, w + 0.42, 0.42, 1.03);
  box(stone ? 'platform-body' : glaze ? 'shunzhen-plaster' : 'side-palace-wood',
    0, (h + 0.42) / 2, z, w, h - 0.42, thickness);
  const roof = createPalaceRoofGeometry({ width: w + 0.6, depth: glaze ? 1.47 : 1.26,
    rise: stone ? 0.36 : 0.61, type: 'hip', steps: 7 });
  append(stone ? 'platform-trim' : 'roof', roof.translate(0, h, z));
  for (const face of [-1, 1]) {
    const front = z + face * (thickness / 2 + 0.035);
    if (stone) {
      box('lingzhao-stone', 0, 1.79, front, w * 0.79, 1.95, 0.076);
      box('platform-trim', 0, h - 0.38, front, w + 0.14, 0.26, 0.15);
      for (const x of [-1, 1]) box('platform-trim', x * (w * 0.42), 1.62, front, 0.23, 2.46, 0.15);
    } else if (glaze) {
      for (const x of [-4.03, 0, 4.03]) {
        const medal = new THREE.CircleGeometry(x === 0 ? 0.89 : 0.7, 24);
        if (face < 0) medal.rotateY(Math.PI);
        append('shunzhen-glaze-green', medal.translate(x, 2.5, front));
        const ring = new THREE.TorusGeometry(x === 0 ? 0.9 : 0.71, 0.061, 7, 25);
        append('shunzhen-glaze-gold', ring.translate(x, 2.5, front + face * 0.03));
        detail(() => {
          for (let i = 0; i < 8; i++) {
            const theta = i * Math.PI / 4;
            const petal = new THREE.CircleGeometry(0.115, 9).scale(1.75, 0.72, 1).rotateZ(theta);
            if (face < 0) petal.rotateY(Math.PI);
            append('shunzhen-glaze-gold', petal.translate(x + Math.cos(theta) * 0.38,
              2.5 + Math.sin(theta) * 0.38, front + face * 0.033));
          }
        });
      }
    } else {
      for (const leaf of [-1.5, -0.5, 0.5, 1.5]) {
        const x = leaf * w / 4;
        box('wood', x, 1.48, front, w / 4 - 0.04, 2.01, 0.08);
        box('side-palace-infill', x, 1.77, front + face * 0.052, w * 0.18, 1.23, 0.044);
      }
    }
  }

  if (stone || glaze) for (const side of [-1, 1]) {
    const x = side * width * 0.33;
    const planter = forecourt + (stone ? 4.7 : 10.8);
    const tree = new THREE.CylinderGeometry(0.16, 0.37, 5, 9).rotateZ(side * 0.11).translate(x, 2.52, planter);
    append('shunzhen-trunk', tree);
    box('platform-trim', x, 0.12, planter, 2.2, 0.24, 2);
    for (const [dx, dy, dz, r] of [[0, 5.1, 0, 1.85], [1.02, 4.7, 0.2, 1.4], [-1.1, 4.95, -0.25, 1.56], [0.52, 6.05, -0.16, 1.19]]) {
      append('shunzhen-leaves', new THREE.IcosahedronGeometry(r, 1).scale(1, 0.89, 1).translate(x + dx, dy, planter + dz));
    }
  }
  block.dispose();
}
