import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { addWuyingPlaque } from './wuying-plaque.js';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';

// 武英门正面朝南。南侧全景显示五间门屋、中央三间开敞柱廊和退入后檐的门扇。
export function addWuyingGate(spec, append, detail) {
  const { width, depth, baseHeight, wallHeight, roofRise } = spec;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const floor = baseHeight;
  const block = new THREE.BoxGeometry();
  const columnTemplate = new THREE.CylinderGeometry(1, 1.06, 1, 12);

  function box(kind, x, y, z, w, h, d) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  }

  function column(x, z, radius = 0.32) {
    append(
      'qianqing-palace-column',
      columnTemplate
        .clone()
        .scale(radius, wallHeight, radius)
        .translate(x, floor + wallHeight / 2, z),
    );
    box('platform-trim', x, floor + 0.1, z, radius * 2.5, 0.2, radius * 2.5);
  }

  // White stone platform, including the two shallow side returns visible in the oblique view.
  box('platform-body', 0, baseHeight * 0.38, 0, width + 1.25, baseHeight * 0.76, depth + 1.1);
  box('platform-trim', 0, baseHeight * 0.86, 0, width + 0.9, 0.2, depth + 0.72);
  box('platform-paving', 0, baseHeight + 0.06, 0, width + 0.55, 0.12, depth + 0.42);

  const posts = [-15.2, -9.4, -3.65, 3.65, 9.4, 15.2];
  const frontZ = halfDepth - 0.52;
  const rearZ = -halfDepth + 0.46;
  for (const x of posts) {
    column(x, frontZ);
    column(x, rearZ, 0.29);
  }
  for (const z of [frontZ, rearZ]) {
    box('qianqing-wood', 0, floor + wallHeight - 0.3, z, width - 0.25, 0.62, 0.34);
    box(
      'qianqing-paint',
      0,
      floor + wallHeight - 0.06,
      z + (z > 0 ? 0.2 : -0.2),
      width - 0.18,
      0.12,
      0.1,
    );
  }
  for (const x of [-halfWidth + 0.35, halfWidth - 0.35])
    box('qianqing-wood', x, floor + wallHeight / 2, 0, 0.52, wallHeight, depth - 0.4);

  // Only the two end bays are enclosed on the front plane. The three middle bays remain open.
  for (const x of [-12.3, 12.3]) {
    const panelWidth = 5.45;
    box('qianqing-palace-door', x, floor + 2.62, frontZ - 0.18, panelWidth, 4.55, 0.22);
    box('qianqing-palace-window', x, floor + 3.66, frontZ + 0.04, panelWidth - 0.26, 2.2, 0.04);
    detail(() => {
      for (let i = -4; i <= 4; i++) {
        box(
          'qianqing-palace-lattice',
          x + (i * (panelWidth - 0.32)) / 9,
          floor + 3.66,
          frontZ + 0.085,
          0.055,
          2.15,
          0.06,
        );
        box(
          'qianqing-palace-lattice',
          x,
          floor + 3.66 + (i * 2.05) / 9,
          frontZ + 0.09,
          panelWidth - 0.3,
          0.055,
          0.06,
        );
      }
    });
  }

  // Narrow rear leaves sit beside the central jambs and leave the middle passage open.
  for (const x of [-3.08, 3.08]) {
    box('qianqing-palace-door', x, floor + 2.52, -0.42, 0.58, 4.35, 0.25);
    box('qianqing-palace-lattice', x, floor + 3.58, -0.56, 0.4, 2.04, 0.05);
  }

  for (const side of [-1, 1]) {
    const x = side * 6.52;
    box('qianqing-wood', x, floor + 2.52, -0.57, 5.74, 5.04, 0.26);
    box('qianqing-palace-door', x, floor + 2.18, -0.399, 5.32, 3.92, 0.12);
    for (const h of [0.4, 3.95]) box('qianqing-rear-inlay', x, floor + h, -0.322, 5.1, 0.043, 0.03);
    for (const edge of [-1, 1])
      box('qianqing-rear-inlay', x + edge * 2.55, floor + 2.18, -0.322, 0.044, 3.58, 0.03);
  }

  // Painted beam bands and a small blue plaque are visible beneath the yellow roof.
  for (const y of [floor + wallHeight - 0.95, floor + wallHeight - 0.28]) {
    box('qianqing-paint', 0, y, frontZ + 0.18, width - 0.12, 0.48, 0.12);
    box('qianqing-trim', 0, y - 0.29, frontZ + 0.25, width - 0.05, 0.08, 0.06);
  }
  addQianqingPaintedBeam(append, detail, {
    posts,
    y: floor + wallHeight - 0.68,
    z: frontZ + 0.26,
    height: 0.48,
    turn: 0,
  });
  addWuyingPlaque('武英門', floor + wallHeight - 1.43, frontZ + 0.26, append);

  const stairTop = halfDepth + 0.2;
  const stairRun = 4.18;
  const landing = baseHeight + 0.12;
  const rampPitch = Math.atan2(landing - 0.055, stairRun);
  const rampLength = Math.hypot(stairRun, landing - 0.055);
  const rampZ = stairTop + stairRun / 2;
  const rampY = (landing + 0.055) / 2;
  const ramp = new THREE.Shape([
    new THREE.Vector2(stairTop, 0),
    new THREE.Vector2(stairTop + stairRun, 0),
    new THREE.Vector2(stairTop + stairRun, 0.05),
    new THREE.Vector2(stairTop, landing),
  ]);
  append(
    'platform-body',
    new THREE.ExtrudeGeometry(ramp, { depth: 3.76, bevelEnabled: false })
      .rotateY(-Math.PI / 2)
      .translate(1.88, 0, 0),
  );
  append(
    'platform-relief',
    block
      .clone()
      .scale(3.7, 0.045, rampLength)
      .rotateX(rampPitch)
      .translate(0, rampY + 0.018, rampZ),
  );
  detail(() => {
    for (const side of [-1, 1]) {
      const points = Array.from({ length: 8 }, (_, i) => {
        const t = i / 7;
        return new THREE.Vector3(
          side * (0.46 + 0.25 * Math.sin(i * 2)),
          landing + 0.047 - (landing - 0.055) * t,
          stairTop + stairRun * t,
        );
      });
      append(
        'platform-trim',
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 28, 0.044, 5, false),
      );
    }
  });

  function stairs(x, w, run) {
    for (let i = 0; i < 7; i++) {
      const depth = run * (1 - i / 7);
      const height = (landing * (i + 1)) / 7;
      box('platform-steps', x, height / 2, stairTop + depth / 2, w, height, depth);
    }
  }

  function rail(from, to, z) {
    const pitch = (to - from) / Math.ceil((to - from) / 1.9);
    const count = Math.round((to - from) / pitch);
    for (let i = 0; i <= count; i++) {
      const x = from + pitch * i;
      box('platform-rails', x, landing + 0.47, z, 0.22, 0.96, 0.26);
      box('platform-rails', x, landing + 1.04, z, 0.3, 0.17, 0.31);
      if (i === count) continue;
      box('platform-body', x + pitch / 2, landing + 0.32, z, pitch - 0.19, 0.43, 0.18);
      box('platform-rails', x + pitch / 2, landing + 0.65, z, pitch, 0.12, 0.22);
    }
  }

  for (const side of [-1, 1]) {
    stairs(side * 2.97, 2.16, stairRun);
    stairs(side * 11.3, 3.75, 3.15);
    for (const [a, b, z] of [
      [4.11, 9.33, stairTop - 0.16],
      [13.24, 17.2, stairTop - 0.16],
      [3.83, 17.2, -halfDepth],
    ])
      rail(side > 0 ? a : -b, side > 0 ? b : -a, z);
    for (const x of [side * 4.09, side * 9.29, side * 13.31]) {
      const run = Math.abs(x) > 5 ? 3.15 : stairRun;
      const slope = Math.atan2(landing, run);
      append(
        'platform-rails',
        block
          .clone()
          .scale(0.23, 0.11, Math.hypot(landing, run))
          .rotateX(slope)
          .translate(x, landing / 2 + 0.84, stairTop + run / 2),
      );
      for (let i = 0; i <= 3; i++)
        box(
          'platform-rails',
          x,
          landing * (1 - i / 3) + 0.39,
          stairTop + (run * i) / 3,
          0.22,
          0.78,
          0.25,
        );
    }
  }
  const northLength = 11.15 - halfDepth;
  const northCenter = -halfDepth - northLength / 2;
  box('platform-body', 0, (landing - 0.14) / 2, northCenter, 7.6, landing - 0.14, northLength);
  box('platform-paving', 0, landing - 0.07, northCenter, 7.6, 0.14, northLength);

  const eaveY = floor + wallHeight;
  const roof = createPalaceRoofGeometry({
    width,
    depth,
    rise: roofRise,
    type: 'gableHip',
    steps: 22,
  });
  roof.translate(0, eaveY, 0);
  append('roof', roof);
  detail(() => {
    const profile = roof.userData.profile;
    for (const line of profile.eaves)
      append(
        'trim',
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            line.map(([x, y, z]) => new THREE.Vector3(x, eaveY + y + 0.08, z)),
          ),
          18,
          0.1,
          5,
          false,
        ),
      );
    for (const line of profile.hips)
      append(
        'gold',
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            line.map(([x, y, z]) => new THREE.Vector3(x, eaveY + y + 0.12, z)),
          ),
          18,
          0.065,
          5,
          false,
        ),
      );
  });
}
