import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { addWuyingPlaque } from './wuying-plaque.js';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { addWenhuaRoofTrim } from './wenhua-roof.js';

// 文华门全景中的门屋为五间，中央三间是退入檐下的门廊，两端为槛窗间。
// 这里保持门屋自身的局部坐标，院落铺地和甬路由调用方接入。
export function addWenhuaGate({ width, depth, baseHeight, wallHeight, roofRise }, append, detail) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const floor = baseHeight;
  const frontZ = halfDepth - 0.52;
  const rearZ = -halfDepth + 0.45;
  const block = new THREE.BoxGeometry();
  const postTemplate = new THREE.CylinderGeometry(1, 1.06, 1, 12);

  const box = (kind, x, y, z, w, h, d, turn = 0) => {
    append(kind, block.clone().scale(w, h, d).rotateY(turn).translate(x, y, z));
  };
  const post = (x, z, radius = 0.31) => {
    append(
      'wenhua-wood',
      postTemplate
        .clone()
        .scale(radius, wallHeight, radius)
        .translate(x, floor + wallHeight / 2, z),
    );
    box('platform-trim', x, floor + 0.1, z, radius * 2.6, 0.2, radius * 2.6);
  };

  // 砖砌台明和浅色石面，把门屋从周边红墙中托起。
  box('wenhua-brick', 0, (floor - 0.16) / 2, 0, width + 0.42, floor - 0.16, depth + 0.36);
  box('wenhua-stone', 0, floor - 0.08, 0, width + 0.55, 0.16, depth + 0.36);
  detail(() => {
    for (const side of [-1, 1]) {
      for (let row = 1; row * 0.17 < floor - 0.16; row++) {
        const z = side * (halfDepth + 0.18);
        box('wenhua-mortar', 0, row * 0.17, z, width + 0.42, 0.013, 0.014);
        for (let x = -halfWidth + 0.34 + (row % 2) * 0.22; x < halfWidth; x += 0.44)
          box('wenhua-mortar', x, row * 0.17 - 0.085, z, 0.013, 0.16, 0.014);
      }
    }
  });

  const posts = [-0.447, -0.275, -0.104, 0.104, 0.275, 0.447].map((fraction) => fraction * width);
  for (const x of posts) {
    post(x, frontZ);
    post(x, rearZ, 0.28);
  }
  for (const z of [frontZ, rearZ]) {
    box('qianqing-wood', 0, floor + wallHeight - 0.28, z, width - 0.2, 0.62, 0.34);
    box(
      'qianqing-paint',
      0,
      floor + wallHeight - 0.04,
      z + (z > 0 ? 0.18 : -0.18),
      width - 0.15,
      0.12,
      0.1,
    );
  }
  for (const x of [posts[0], posts.at(-1)]) {
    box('wenhua-wall', x, floor + wallHeight / 2, 0, 0.42, wallHeight, rearZ * -2);
  }

  // 端间的菱花槅窗和门槛墙，中央三间保持通透的柱廊关系。
  for (const side of [-1, 1]) {
    const x = (side * (posts[4] + posts[5])) / 2;
    const bay = posts[5] - posts[4] - 0.35;
    for (const z of [frontZ - 0.17, rearZ + 0.17]) {
      box('wenhua-plinth', x, floor + 0.42, z, bay, 0.84, 0.28);
      box('wenhua-wood', x, floor + (wallHeight + 0.84) / 2, z, bay, wallHeight - 0.84, 0.26);
      const face = z + Math.sign(z) * 0.147;
      const panel = bay / 4 - 0.19;
      const aperture = 2.77;
      for (let leaf = 0; leaf < 4; leaf++) {
        const pane = x + ((leaf + 0.5) / 4 - 0.5) * bay;
        box('screen', pane, floor + 2.56, face, panel, aperture, 0.08);
        detail(() => {
          for (const slope of [-1, 1]) {
            for (let offset = -aperture; offset < panel + aperture; offset += 0.29) {
              const start = Math.max(0, slope > 0 ? -offset : offset - panel);
              const end = Math.min(aperture, slope > 0 ? panel - offset : offset);
              if (end <= start) continue;
              const mid = (start + end) / 2;
              append(
                'wenhua-lattice',
                block
                  .clone()
                  .scale(Math.SQRT2 * (end - start), 0.027, 0.027)
                  .rotateZ((slope * Math.PI) / 4)
                  .translate(
                    pane - panel / 2 + offset + slope * mid,
                    floor + 2.56 - aperture / 2 + mid,
                    face + Math.sign(z) * 0.055,
                  ),
              );
            }
          }
        });
      }
    }
  }

  // The rear view shows a full central passage. The two neighboring bays stay closed,
  // while the center pair is folded back into the jambs.
  for (const x of [-0.196, 0, 0.196].map((fraction) => fraction * width)) {
    if (x === 0) {
      for (const side of [-1, 1]) {
        const leafX = side * 2.36;
        box(
          'qianqing-palace-door',
          leafX,
          floor + 2.22,
          -0.06,
          2.42,
          3.9,
          0.1,
          (side * Math.PI) / 2,
        );
        box(
          'qianqing-rear-inlay',
          leafX,
          floor + 2.2,
          -0.12,
          0.05,
          3.52,
          0.035,
          (side * Math.PI) / 2,
        );
      }
      box('rear-brick', -2.86, floor + 2.42, -0.34, 0.2, 4.85, 0.22);
      box('rear-brick', 2.86, floor + 2.42, -0.34, 0.2, 4.85, 0.22);
      continue;
    }
    box('qianqing-wood', x, floor + 2.58, -0.48, 5.55, 5.15, 0.22);
    const leafWidth = 2.53;
    for (const leaf of [-1, 1]) {
      const leafX = x + leaf * (leafWidth / 2 + 0.019);
      box('wenhua-wood', leafX, floor + 1.96, -0.48, leafWidth, 3.92, 0.29);
      for (const face of [-0.65, -0.31]) {
        for (const y of [0.22, 3.7])
          box('wenhua-trim', leafX, floor + y, face, leafWidth - 0.24, 0.034, 0.028);
        detail(() => {
          for (let row = 0; row < 5; row++)
            for (let col = -2; col <= 2; col++)
              box(
                'qianqing-bronze-dark',
                leafX + col * 0.39,
                floor + 0.53 + row * 0.7,
                face,
                0.061,
                0.061,
                0.045,
              );
        });
        box('qianqing-bronze', x + leaf * 0.28, floor + 1.69, face, 0.15, 0.22, 0.069);
      }
    }
  }

  for (const y of [floor + wallHeight - 0.92, floor + wallHeight - 0.25]) {
    box('qianqing-paint', 0, y, frontZ + 0.18, width - 0.1, 0.48, 0.12);
    box('qianqing-trim', 0, y - 0.29, frontZ + 0.25, width - 0.04, 0.08, 0.06);
  }
  addQianqingPaintedBeam(append, detail, {
    posts,
    y: floor + wallHeight - 0.66,
    z: frontZ + 0.26,
    height: 0.48,
    turn: 0,
  });
  addWuyingPlaque('文華門', floor + wallHeight - 1.42, frontZ + 0.27, append);

  // Central sloped carved causeway, paired stair flights and a modest rear landing.
  const stairTop = halfDepth + 0.18;
  const landing = floor;
  const run = 4.15;
  const stairs = (x, w, length, side) => {
    const count = 8;
    const pitch = length / count;
    for (let i = 0; i < count; i++) {
      const height = (floor * (count - i)) / count;
      box(
        'platform-steps',
        x,
        height / 2,
        side * (stairTop + (i + 0.5) * pitch),
        w,
        height,
        pitch + 0.012,
      );
    }
  };
  for (const side of [-1, 1]) {
    stairs(side * 3.12, 2.38, run, 1);
    stairs(side * 9.5, 4.35, 3.85, 1);
    stairs(side * 7.4, 4.38, 3.45, -1);
  }
  const rampPitch = Math.atan2(landing, run);
  append(
    'platform-body',
    block
      .clone()
      .scale(3.76, 0.12, Math.hypot(run, floor))
      .rotateX(rampPitch)
      .translate(0, landing / 2, stairTop + run / 2),
  );
  append(
    'platform-relief',
    block
      .clone()
      .scale(3.58, 0.055, Math.hypot(run, floor) - 0.08)
      .rotateX(rampPitch)
      .translate(0, landing / 2 + 0.06, stairTop + run / 2),
  );

  // White balustrades enclose the carved panel. The adjoining steps are open.
  for (const [y, z] of [
    [floor, stairTop - 0.1],
    [0, stairTop + run - 0.09],
  ]) {
    for (const x of [-1.9, 0, 1.9]) box('platform-rails', x, y + 0.43, z, 0.2, 0.86, 0.21);
    for (const railY of [0.22, 0.69]) box('platform-rails', 0, y + railY, z, 3.8, 0.13, 0.21);
    for (const x of [-0.99, 0.99]) {
      box('platform-relief', x, y + 0.34, z, 1.69, 0.21, 0.13);
      box('platform-relief', x, y + 0.61, z, 1.6, 0.15, 0.12);
    }
  }

  const slopedRail = (x) => {
    const length = Math.hypot(run, landing);
    append(
      'platform-rails',
      block
        .clone()
        .scale(0.2, 0.13, length)
        .rotateX(rampPitch)
        .translate(x, landing / 2 + 0.82, stairTop + run / 2 - 0.12),
    );
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      box('platform-rails', x, 0.48 + landing * (1 - t), stairTop + run * t - 0.12, 0.2, 0.72, 0.2);
    }
  };
  slopedRail(-1.9);
  slopedRail(1.9);

  detail(() => {
    const finial = new THREE.SphereGeometry(0.16, 10, 8);
    for (const x of [-1.9, 1.9])
      append(
        'platform-rails',
        finial
          .clone()
          .scale(1, 1.2, 1)
          .translate(x, landing + 0.9, stairTop - 0.12),
      );
  });

  // The panorama shows a bronze vat and a stone lantern on each side of the front court.
  const addVat = (x) => {
    append(
      'qianqing-bronze-dark',
      new THREE.CylinderGeometry(0.82, 0.68, 0.87, 18).translate(x, 0.435, stairTop + 1.25),
    );
    append(
      'qianqing-bronze-dark',
      new THREE.TorusGeometry(0.7, 0.08, 8, 18)
        .rotateX(Math.PI / 2)
        .translate(x, 0.87, stairTop + 1.25),
    );
  };
  const addLantern = (x) => {
    box('stone', x, 0.11, stairTop + 1.25, 0.85, 0.22, 0.85);
    box('stone', x, 0.32, stairTop + 1.25, 0.55, 0.3, 0.55);
    box('stone', x, 0.91, stairTop + 1.25, 0.28, 1.25, 0.28);
    box('stone', x, 1.53, stairTop + 1.25, 0.78, 0.16, 0.78);
    box('wenhua-bronze', x, 1.84, stairTop + 1.25, 0.55, 0.57, 0.55);
    append(
      'wenhua-bronze',
      createPalaceRoofGeometry({
        width: 0.87,
        depth: 0.87,
        rise: 0.29,
        type: 'pyramid',
      }).translate(x, 2.12, stairTop + 1.25),
    );
  };
  addVat(-15.3);
  addVat(15.3);
  addLantern(-17.1);
  addLantern(17.1);

  const eaveY = floor + wallHeight;
  const roof = createPalaceRoofGeometry({
    width,
    depth,
    rise: roofRise,
    type: 'gableHip',
    steps: 22,
  }).translate(0, eaveY, 0);
  append('roof', roof);
  addWenhuaRoofTrim(
    { profile: roof.userData.profile, width, eaveY, rise: roofRise },
    append,
    detail,
  );
}
