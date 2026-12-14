import * as THREE from 'three';
import { planPoint } from './layout.js';

export const wumenPassage = {
  axis: planPoint(684.5, 0).x,
  turn: 38,
  radius: 2.42,
};

export function addWumenWingBase(spec, append) {
  const { direction, depth, gateBaseWidth: length, gateBaseHeight: height } = spec;
  const { radius, turn } = wumenPassage;
  const spring = 4.55;
  const near = turn - radius;
  const far = turn + radius;
  const half = depth / 2;
  function block(kind, left, right, north, south, bottom, top) {
    append(kind, new THREE.BoxGeometry(south - north, top - bottom, right - left)
      .translate((length - north - south) / 2, (bottom + top) / 2, direction * (left + right) / 2));
  }
  block('wall', -half, -radius, 0, near, 0, height);
  block('wall', radius, half, 0, far, 0, height);
  block('wall', -half, half, far, length, 0, height);
  block('wall', -half, radius, near, far, spring, height);
  block('wumen-lining', -radius, radius, far - 0.045, far, 0, spring);
  block('wumen-lining', radius - 0.025, radius, 0, far, 0, spring);
  block('wumen-lining', -radius, -radius + 0.025, 0, near, 0, spring);
  const vault = new THREE.Shape();
  vault.moveTo(-radius, height);
  vault.lineTo(-radius, spring);
  vault.absarc(0, spring, radius, Math.PI, 0, true);
  vault.lineTo(radius, height);
  vault.closePath();
  append('wall', new THREE.ExtrudeGeometry(vault, { depth: near, bevelEnabled: false })
    .rotateY(Math.PI / 2).translate(length / 2 - near, 0, 0));
  append('platform-body', new THREE.TorusGeometry(radius + 0.105, 0.105, 6, 28, Math.PI)
    .rotateY(Math.PI / 2).translate(length / 2 + 0.075, spring, 0));
  for (const sign of [-1, 1]) {
    const jamb = sign * (radius + 0.13);
    block('stone', -half - 0.13, -half + 0.12, turn + jamb - 0.13, turn + jamb + 0.13, 0, spring);
    block('platform-body', jamb - 0.13, jamb + 0.13, -0.1, 0.1, 0, spring);
    block('platform-body', jamb - 0.23, jamb + 0.23, 0, near, 0, 1.14);
    block('platform-body', Math.min(sign * half, jamb), Math.max(sign * half, jamb), -0.12, 0, 0, 1.14);
    block('platform-body', sign * half - 0.1, sign * half + 0.1, far, length, 0, 1.14);
  }
  block('platform-body', -half - 0.1, -half + 0.1, 31.25, near, 0, 1.14);
  block('stone', -half - 0.13, -half + 0.12, near - 0.26, far + 0.26, spring, spring + 0.26);
  block('stone', -half, half, 0, length, height, height + 0.3);
  for (const [edge, start] of [[half, 22], [-half, 31.25]]) {
    block('stone', edge - 0.16, edge + 0.16, start, length, height + 0.72, height + 0.94);
    const count = Math.ceil((length - start) / 1.9);
    for (let index = 0; index <= count; index++) {
      const at = start + (length - start) * index / count;
      block('stone', edge - 0.12, edge + 0.12, at - 0.12, at + 0.12, height + 0.3, height + 1.14);
    }
  }
  const landing = height + 0.3;
  const run = 36;
  const slope = Math.atan2(landing, run);
  const ramp = new THREE.Shape();
  ramp.moveTo(0, 0);
  ramp.lineTo(0, landing);
  ramp.lineTo(run, 0);
  ramp.closePath();
  const surface = new THREE.ExtrudeGeometry(ramp, { depth: 7, bevelEnabled: false })
    .rotateY(-direction * Math.PI / 2).translate(length / 2 - 15 + direction * 3.5, 0, direction * half);
  append('donghua-ramp-brick', surface);
  function slopeBand(kind, distance, offset, lift, width, thickness, span) {
    append(kind, new THREE.BoxGeometry(span, thickness, width)
      .rotateX(direction * slope)
      .translate(length / 2 - 15 + offset, landing * (1 - distance / run) + lift, direction * (half + distance)));
  }
  const span = Math.hypot(run, landing);
  slopeBand('donghua-ramp-paving', run / 2, 0, 0.015, span, 0.06, 7);
  for (const side of [-1, 1]) {
    slopeBand('donghua-ramp-brick', run / 2, side * 3.32, 0.41, span, 0.85, 0.4);
    slopeBand('donghua-ramp-coping', run / 2, side * 3.32, 0.89, span, 0.14, 0.48);
  }
  for (let index = 1; index < 90; index++)
    slopeBand('donghua-ramp-arris', run * index / 90, 0, 0.065, 0.09, 0.052, 6.28);
}
