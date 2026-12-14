import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export function addImperialGardenTwinPavilion(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const column = new THREE.CylinderGeometry(1, 1.04, 1, 10);
  const { width, baseHeight: floor, wallHeight: wall, roofRise } = spec;
  const core = width * 0.51;
  const arm = width * 0.45;
  const portal = core * 0.42;
  const edge = width / 2;
  const eave = floor + wall;
  const trim = (x, y, z, w, h, d) => block.clone().scale(w, h, d).translate(x, y, z);
  for (let side = 0; side < 4; side++) {
    const yaw = side * Math.PI / 2;
    const box = (kind, x, y, z, w, h, d) => append(kind, trim(x, y, z, w, h, d).rotateY(yaw));
    box('platform-body', 0, floor / 2, (edge + core / 2) / 2, arm + 0.6, floor + 0.02, edge - core / 2 + 0.55);
    for (let step = 0; step < 7; step++) {
      const h = floor * (7 - step) / 7;
      box('platform-steps', 0, h / 2, edge + 0.26 + (step + 0.5) * 0.31, 3.3, h, 0.327);
    }
    const face = edge - 0.5;
    for (const sign of [-1, 1]) {
      const stoneRail = new THREE.LineCurve3(new THREE.Vector3(sign * 1.85, floor + 0.56, edge + 0.24),
        new THREE.Vector3(sign * 1.85, 0.56, edge + 2.42));
      append('platform-rails', new THREE.TubeGeometry(stoneRail, 1, 0.098, 6).rotateY(yaw));
      for (let j = 0; j <= 4; j++) box('platform-trim', sign * 1.85, 0.3 + floor * (1 - j / 4),
        edge + 0.24 + j * 0.55, 0.19, 0.58, 0.2);
      const end = sign * (arm * 0.5 + portal * 0.5) / 2;
      const bay = (arm - portal) / 2;
      box('side-palace-wood', end, floor + wall * 0.43, face, bay + 0.03, wall * 0.86, 0.34);
      box('shunzhen-glaze-green', end, floor + 0.21, face + 0.11, bay, 0.42, 0.22);
      box('side-palace-infill', end, floor + wall * 0.59, face + 0.19, bay * 0.68, wall * 0.35, 0.085);
      detail(() => {
        for (let i = -3; i <= 3; i++) {
          box('side-palace-lattice', end + i * bay * 0.091, floor + wall * 0.59, face + 0.24, 0.04, wall * 0.35, 0.038);
          box('side-palace-lattice', end, floor + wall * (0.59 + i * 0.043), face + 0.24, bay * 0.68, 0.04, 0.038);
        }
      });
      const x = sign * arm * 0.45;
      append('wood', column.clone().scale(0.17, wall, 0.17).translate(x, floor + wall / 2, face + 0.18).rotateY(yaw));
      box('platform-trim', x, floor + 0.085, face + 0.18, 0.38, 0.17, 0.38);
      box('wall', sign * (arm / 2 - 0.12), floor + wall * 0.44, (face + core / 2) / 2,
        0.21, wall * 0.88, face - core / 2);
      box('wood', sign * (portal / 2 - 0.1), floor + wall * 0.38, face - 0.42, 0.11, wall * 0.73, 0.86);
    }
    box('paint', 0, eave - 0.27, face, arm + 0.49, 0.52, 0.44);
    box('trim', 0, eave - 0.52, face + 0.07, arm + 0.43, 0.056, 0.38);
    box('side-palace-wood', 0, eave - 0.69, face - 0.06, portal, 0.31, 0.23);
    const porchDepth = 1.6 + edge - core / 2;
    const roof = createPalaceRoofGeometry({ width: arm + 1.22, depth: porchDepth, rise: 1.08,
      type: 'gableHip', steps: 10 });
    const z = (face + core / 2) / 2;
    append('roof', roof.translate(0, eave, z).rotateY(yaw));
    for (const edge of roof.userData.profile.eaves) {
      const points = edge.map(([x, h, span]) => new THREE.Vector3(x, eave + h + 0.045, z + span)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
      append('shunzhen-glaze-green', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.075, 6));
    }
  }
  append('platform-body', trim(0, floor / 2, 0, core + 0.13, floor, core + 0.13));
  const upper = eave + 0.37;
  append('paint', new THREE.CylinderGeometry(core * 0.48, core * 0.49, 1.11, 12).translate(0, upper + 0.28, 0));
  const radius = core * 0.73;
  const silhouette = [new THREE.Vector2(radius, -0.16), new THREE.Vector2(radius, 0)];
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    silhouette.push(new THREE.Vector2(radius * (1 - t), roofRise * (0.19 * t + 0.81 * t * t)));
  }
  append('roof', new THREE.LatheGeometry(silhouette, 36).translate(0, upper + 0.48, 0));
  append('shunzhen-glaze-green', new THREE.TorusGeometry(radius, 0.11, 7, 40).rotateX(Math.PI / 2).translate(0, upper + 0.47, 0));
  append('gold', new THREE.CylinderGeometry(0.16, 0.29, 0.36, 10).translate(0, upper + 0.52 + roofRise, 0));
  append('gold', new THREE.SphereGeometry(0.22, 12, 9).translate(0, upper + 0.81 + roofRise, 0));
  block.dispose();
  column.dispose();
}
