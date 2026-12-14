import * as THREE from 'three';

export function appendCiningLattice(width, height, place) {
  const halfW = width / 2, halfH = height / 2;
  for (const sign of [-1, 1]) {
    for (let offset = -halfW - halfH + 0.15; offset < halfW + halfH; offset += 0.16) {
      const x0 = Math.max(-halfW, offset - halfH);
      const x1 = Math.min(halfW, offset + halfH);
      const length = Math.SQRT2 * (x1 - x0);
      const x = (x0 + x1) / 2;
      place(new THREE.BoxGeometry(length, 0.022, 0.031).rotateZ(sign * Math.PI / 4)
        .translate(x, sign * (x - offset), 0));
    }
  }
}
