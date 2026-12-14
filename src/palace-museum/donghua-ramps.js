import * as THREE from 'three';
import { donghuaGround, donghuaPlatformDepth, donghuaRamps } from './donghua-gate-layout.js';

const lerp = THREE.MathUtils.lerp;

export function addDonghuaRamps(append, detail) {
  const cube = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, cube.clone().scale(w, h, d).translate(x, y, z));

  function strip(kind, a, b, sign, bottom) {
    const at = ({ x, y, z, width }, height) => [sign * x, height, z - width, sign * x, height, z];
    const vertices = [
      ...at(a, a.y), ...at(b, b.y), ...at(a, bottom(a)), ...at(b, bottom(b)),
    ];
    const indices = [
      0, 1, 3, 0, 3, 2, 4, 7, 5, 4, 6, 7,
      0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6,
      0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3,
    ];
    if (sign < 0) indices.reverse();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    append(kind, geometry);
  }

  function wall(a, b, sign, high, westSide) {
    const edge = (p) => westSide ? p.z - p.width + 0.12 : p.z + 0.30;
    const top = (p, height, width) => ({ x: p.x, y: p.y + height, z: edge(p), width });
    strip('donghua-ramp-brick', top(a, high, 0.48), top(b, high, 0.48), sign, (p) => p.y - high - 0.09);
    strip('donghua-ramp-coping', top(a, high + 0.11, 0.56), top(b, high + 0.11, 0.56),
      sign, (p) => p.y - 0.11);
  }

  function flight([a, b], sign, parapet, westSide) {
    strip('donghua-ramp-brick', { ...a, y: a.y - 0.075 }, { ...b, y: b.y - 0.075 }, sign, () => 0);
    strip('donghua-ramp-paving', a, b, sign, (p) => p.y - 0.075);
    wall(a, b, sign, parapet, westSide);
    detail(() => {
      const courses = Math.ceil((b.x - a.x) / 0.25);
      for (let i = 1; i < courses; i++) {
        const u = i / courses;
        const x = sign * lerp(a.x, b.x, u);
        const y = lerp(a.y, b.y, u);
        const z = lerp(a.z, b.z, u);
        const width = lerp(a.width, b.width, u);
        for (let lane = 0; lane < 3; lane++) {
          box('donghua-ramp-arris', x, y + 0.015, z - width * (lane + 0.5) / 3,
            0.065, 0.045, width / 3 - 0.12);
        }
      }
    });
  }

  for (const { sign, upper, lower, landing, lowerParapet } of donghuaRamps) {
    flight(upper, sign, 0.925, true);
    flight(lower, sign, lowerParapet, true);
    const far = { ...landing, x: landing.endX };
    strip('donghua-ramp-brick', landing, far, sign, () => 0);
    strip('donghua-ramp-paving', landing, far, sign, (p) => p.y - 0.075);
    box('donghua-ramp-brick', sign * (landing.endX - 0.23), landing.y + 0.40,
      landing.z - landing.width / 2, 0.46, 0.8, landing.width);
    box('donghua-ramp-coping', sign * (landing.endX - 0.23), landing.y + 0.86,
      landing.z - landing.width / 2, 0.52, 0.12, landing.width + 0.08);
    wall(landing, far, sign, lowerParapet, true);
    const foot = lower[0];
    box('donghua-ramp-paving', sign * (foot.x - 1.6), donghuaGround / 2,
      foot.z - foot.width / 2, 3.2, donghuaGround, foot.width);
  }

  const half = donghuaPlatformDepth / 2;
  const extent = 35;
  box('donghua-forecourt-edge', 0, -1.92, (half + extent) / 2, 65.2, 4.1, extent - half);
  box('donghua-ramp-paving', 0, 0.128, (half + extent) / 2, 65.2, donghuaGround - 0.008, extent - half);
  box('donghua-ramp-paving', 0, donghuaGround / 2, -half - 1.35, 49, donghuaGround, 2.7);
}
