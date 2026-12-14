import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';

export const xieheGallerySpan = {
  north: [13.2, 66.4],
  south: [-56.9, -13.2],
  bays: 11,
};

export const xiheGallerySpan = {
  north: [-66.4, -13.2],
  south: [13.2, 56.9],
  bays: 11,
};

export function addXieheGalleries(append, detail) {
  addGalleries(xieheGallerySpan, 'qianqing-gallery-blue', 'wenhua-lattice', append, detail);
}

export function addXiheGalleries(append, detail) {
  addGalleries(xiheGallerySpan, 'qianqing-blue', 'qianqing-palace-lattice', append, detail);
}

// 广场一侧出柱廊，外侧以连续朱墙收边。局部 -Z 永远向广场。
function addGalleries(span, fascia, lattice, append, detail) {
  const unit = new THREE.BoxGeometry();
  const box = (kind, x, y, z, width, height, depth) =>
    append(kind, unit.clone().scale(width, height, depth).translate(x, y, z));

  const addGalleryRange = (start, end) => {
    const length = end - start;
    const bayCount = span.bays;
    const bay = length / bayCount;
    const center = (start + end) / 2;
    const frontZ = -2.05;
    const rearZ = 1.8;
    const floor = 1.35;
    const eave = 5.6;
    const wallHeight = eave - floor - 0.16;

    // 后檐的连续砖墙和台基，形成全景中清晰的红墙实墙面。
    box('qianqing-brick', center, floor / 2, 0.2, length + 0.55, floor, 4.55);
    box('qianqing-wall', center, floor + wallHeight / 2, rearZ, length, wallHeight, 0.65);

    // 窗扇退入柱线，保留朝房前廊。
    for (let i = 0; i <= bayCount; i++) {
      const x = start + i * bay;
      box('qianqing-column', x, floor + 2.0, frontZ, 0.32, 4.0, 0.32);
      box('stone', x, floor + 0.22, frontZ, 0.72, 0.44, 0.72);
    }
    for (let i = 0; i < bayCount; i++) {
      const x = start + (i + 0.5) * bay;
      const opening = Math.max(0.7, bay - 0.42);
      box('qianqing-palace-window', x, floor + 1.76, frontZ + 0.16, opening, 2.65, 0.14);
      box(lattice, x, floor + 1.76, frontZ - 0.02, 0.09, 2.55, 0.08);
      box(lattice, x, floor + 1.76, frontZ - 0.02, opening, 0.08, 0.08);
    }

    // 蓝绿色檐下彩画与长枋，分出每间的开间节奏。
    box(fascia, center, eave - 0.29, frontZ, length + 0.25, 0.28, 0.42);
    box(fascia, center, eave - 0.34, rearZ - 1.43, length + 0.25, 0.22, 0.34);
    box('qianqing-trim', center, eave, frontZ, length + 0.5, 0.16, 0.58);
    for (let i = 1; i < bayCount; i++) {
      const x = start + i * bay;
      box('qianqing-wood', x, eave - 0.31, frontZ - 0.02, 0.14, 0.32, 0.58);
    }

    // 两端山墙与通脊黄瓦；后檐与连庑的风火檐接合。
    box('qianqing-gable-panel', start - 0.12, floor + 2.55, -0.1, 0.3, 3.45, 4.18);
    box('qianqing-gable-panel', end + 0.12, floor + 2.55, -0.1, 0.3, 3.45, 4.18);
    const roof = createPalaceRoofGeometry({
      width: length + 0.9,
      depth: 5.9,
      rise: 1.22,
      type: 'gable',
    });
    append('roof', roof.translate(center, eave, -0.08));
    box('qianqing-ridge-ornament', center, eave + 1.39, -0.08, length + 0.45, 0.14, 0.22);

    // 广场侧的低栏杆在踏步处留口。
    const railZ = frontZ - 0.58;
    const stairCenters = [start + bay * 0.8, end - bay * 0.8];
    const rails = [
      start,
      stairCenters[0] - 1.08,
      stairCenters[0] + 1.08,
      stairCenters[1] - 1.08,
      stairCenters[1] + 1.08,
      end,
    ];
    for (let i = 0; i < rails.length; i += 2) {
      box(
        'platform-rails',
        (rails[i] + rails[i + 1]) / 2,
        floor + 0.62,
        railZ,
        rails[i + 1] - rails[i],
        0.14,
        0.18,
      );
    }
    for (let i = 0; i <= bayCount; i++) {
      const x = start + i * bay;
      if (stairCenters.every((stair) => Math.abs(stair - x) > 1.08))
        box('platform-rails', x, floor + 0.38, railZ, 0.16, 0.76, 0.16);
    }
    for (const x of stairCenters) {
      for (let step = 0; step < 5; step++)
        box(
          'platform-steps',
          x,
          floor - ((step + 0.5) * floor) / 5,
          frontZ - 0.22 - step * 0.34,
          2.0,
          floor / 5,
          0.7,
        );
    }

    detail(() => {
      // 细木枋和柱脚只在细节层生成，远景保留完整的连庑轮廓。
      for (let i = 0; i <= bayCount; i++) {
        const x = start + i * bay;
        box('qianqing-passage-timber', x, eave - 1.08, frontZ - 0.2, 0.12, 0.18, 0.52);
        box('qianqing-column', x, floor + 0.61, frontZ, 0.42, 0.12, 0.42);
      }
      for (let i = 0; i < bayCount; i++) {
        const x = start + (i + 0.5) * bay;
        box(lattice, x, floor + 1.76, frontZ - 0.09, 0.06, 2.51, 0.05);
      }
    });
  };

  addGalleryRange(...span.north);
  addGalleryRange(...span.south);
}
