import * as THREE from 'three';
import { planPoint } from './layout.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export const zhenfeiWell = planPoint(1014, 300);

export const ningshouWellBuilding = {
  id: 'zhenfei-well', viewId: 'zhenfeijing', name: '珍妃井',
  rect: [1011.5, 297, 1016.5, 303], variant: 'zhenfei-well',
  description: '宁寿宫北端贞顺门内的旧井。鼓形井口石留有圆孔，侧面有穿铁棍的小洞，外设白石栏板。',
};

export function addNingshouWell(append, detail) {
  const block = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d) => append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  const stone = [{ r: 0.49, y: 0.12 }, { r: 0.56, y: 0.20 }, { r: 0.6, y: 0.42 },
    { r: 0.58, y: 0.73 }, { r: 0.51, y: 0.88 }, { r: 0.32, y: 0.90 },
    { r: 0.26, y: 0.86 }, { r: 0.26, y: 0.43 }];
  append('lingzhao-stone', new THREE.LatheGeometry(stone.map(({ r, y }) => new THREE.Vector2(r, y)), 40));
  append('screen', new THREE.CircleGeometry(0.263, 28).rotateX(-Math.PI / 2).translate(0, 0.445, 0));
  box('shunzhen-paving', 0, 0.024, 0.4, 8.9, 0.048, 10.4);
  box('lingzhao-stone', 0, 0.08, 0, 1.54, 0.15, 1.6);
  const half = 1.82;
  for (const side of [-1, 1]) {
    const edge = side * half;
    for (const along of [-half, 0, half]) {
      box('platform-trim', along, 0.49, edge, 0.19, 0.87, 0.19);
      box('platform-rails', along, 0.95, edge, 0.22, 0.18, 0.22);
    }
    box('platform-trim', edge, 0.49, 0, 0.19, 0.87, 0.19);
    box('platform-rails', edge, 0.95, 0, 0.22, 0.18, 0.22);
    for (const rail of [false, true]) {
      const shape = (kind, along, y, width, h, depth) => rail
        ? box(kind, edge, y, along, depth, h, width) : box(kind, along, y, edge, width, h, depth);
      shape('platform-body', 0, 0.27, half * 2, 0.33, 0.14);
      shape('platform-rails', 0, 0.76, half * 2, 0.11, 0.12);
      for (const along of [-1.41, -0.91, -0.42, 0.42, 0.91, 1.41]) {
        shape('platform-rails', along, 0.59, 0.17, 0.27, 0.105);
        detail(() => shape('platform-trim', along, 0.665, 0.28, 0.12, 0.13));
      }
    }
  }
  box('shunzhen-plaster', -2.21, 1.34, -1.4, 0.37, 2.68, 6.7);
  box('shunzhen-wall-skirt', -2.21, 0.27, -1.4, 0.42, 0.54, 6.7);
  box('shunzhen-door', -2.0, 1.15, -1.82, 0.13, 2.09, 1.18);
  append('roof', createPalaceRoofGeometry({ width: 6.75, depth: 0.77, type: 'gable', rise: 0.25, steps: 5 })
    .rotateY(Math.PI / 2).translate(-2.21, 2.68, -1.4));
  detail(() => {
    append('screen', new THREE.CircleGeometry(0.047, 12).translate(0, 0.40, 0.596));
    append('screen', new THREE.CircleGeometry(0.047, 12).rotateY(Math.PI).translate(0, 0.40, -0.596));
    append('screen', new THREE.CylinderGeometry(0.021, 0.021, 1.28, 10)
      .rotateX(Math.PI / 2).translate(0, 0.40, 0));
    for (let i = -7; i < 7; i++) box('shunzhen-paving-dark', i * 0.6, 0.049, 0.4, 0.016, 0.004, 10.0);
    for (let i = -11; i < 12; i++) box('shunzhen-paving-dark', 0, 0.049, i * 0.42, 8.85, 0.004, 0.016);
  });
  block.dispose();
}
