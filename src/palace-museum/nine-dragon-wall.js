import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { dragonReliefSamples } from './nine-dragon-relief-data.js';

export function addNineDragonWall(spec, append, detail) {
  const { width, depth, wallHeight } = spec;
  const face = depth / 2;
  const block = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d) => {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  };
  box('shunzhen-stone', 0, 0.15, 0, width + 0.62, 0.30, depth + 0.49);
  box('platform-body', 0, 0.44, 0, width + 0.46, 0.29, depth + 0.38);
  box('platform-trim', 0, 0.63, 0, width + 0.53, 0.14, depth + 0.5);
  box('shunzhen-plaster', 0, (wallHeight + 0.62) / 2, 0, width, wallHeight - 0.62, depth);
  box('shunzhen-glaze-green', 0, 3.13, face + 0.05, width - 0.29, 0.32, 0.15);
  box('shunzhen-glaze-gold', 0, 3.02, face + 0.13, width - 0.34, 0.072, 0.10);
  box('shunzhen-glaze-gold', 0, 0.77, face + 0.12, width - 0.34, 0.085, 0.11);
  for (const side of [-1, 1]) {
    box('shunzhen-glaze-gold', side * (width / 2 - 0.16), 1.92, face + 0.075, 0.17, 2.36, 0.15);
  }
  const relief = new THREE.PlaneGeometry(width - 0.52, 2.22, 240, 20);
  const position = relief.attributes.position;
  const height = atob(dragonReliefSamples);
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, height.charCodeAt(i) * 0.00050);
  }
  relief.computeVertexNormals();
  append('ningshou-dragon-relief', relief.translate(0, 1.91, face + 0.043));

  const eaveY = wallHeight - 0.31;
  const roof = createPalaceRoofGeometry({
    width: width + 0.73, depth: 1.68, rise: 0.56, type: 'hip', steps: 10,
  });
  append('roof', roof.translate(0, eaveY + 0.11, -0.055));
  box('trim', 0, eaveY + 0.72, -0.055, width * 0.83, 0.14, 0.18);
  for (const side of [-1, 1])
    box('shunzhen-glaze-gold', 0, eaveY + 0.16, side * 0.79, width + 0.49, 0.11, 0.12);
  detail(() => {
    for (let i = 0; i < 44; i++) {
      const x = (i / 43 - 0.5) * (width - 0.38);
      box('paint', x, eaveY - 0.07, face + 0.30, 0.20, 0.17, 0.46);
      box('shunzhen-glaze-green', x, eaveY + 0.011, face + 0.36, 0.33, 0.12, 0.63);
      box('gold', x, eaveY - 0.13, face + 0.51, 0.10, 0.053, 0.09);
    }
    for (const x of [-width * 0.416, width * 0.416])
      append('trim', new THREE.SphereGeometry(1, 8, 5).scale(0.18, 0.25, 0.14).translate(x, eaveY + 0.85, 0));
  });
  block.dispose();
}
