import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { addWuyingPlaque } from './wuying-plaque.js';
import { addWenhuaRoofTrim } from './wenhua-roof.js';

// 武英殿和文华殿均为五间三进。各院的月台、穿廊和配殿独立建模。
export function addWuyingHall(
  { id, width, depth, baseHeight, wallHeight, roofRise, roofType, variant },
  append,
  detail,
) {
  const floor = baseHeight;
  const columnSpan = width - 3.4;
  const columnDepth = depth - 2.2;
  const bayWeights = [6.5, 6.5, 7.4, 6.5, 6.5];
  const bayUnit = columnSpan / bayWeights.reduce((sum, value) => sum + value, 0);
  const posts = [-columnSpan / 2];
  bayWeights.forEach((value) => posts.push(posts.at(-1) + value * bayUnit));
  const sidePosts = [-0.5, -0.29, 0.29, 0.5].map((t) => t * columnDepth);
  const top = floor + wallHeight;
  const eaveY = top + 0.22;
  const block = new THREE.BoxGeometry();
  const column = new THREE.CylinderGeometry(1, 1.04, 1, 14);
  const isWenhua = id.startsWith('wenhua-');
  const isRear = id === 'wuying-jingsi-hall' || id === 'wenhua-zhujing-hall';
  const isSideHall = variant === 'wenhua-side-hall';
  const wood = isWenhua ? 'wenhua-wood' : 'qianqing-wood';
  const lattice = isWenhua ? 'wenhua-lattice' : 'qianqing-palace-lattice';

  function box(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z).rotateY(turn));
  }

  function beam(kind, x, y, z, length, thickness, depthAlong, angle, turn = 0) {
    append(
      kind,
      block
        .clone()
        .scale(length, thickness, depthAlong)
        .rotateZ(angle)
        .translate(x, y, z)
        .rotateY(turn),
    );
  }

  function columnAt(x, z, radius = 0.28) {
    append(
      isWenhua ? wood : 'qianqing-palace-column',
      column
        .clone()
        .scale(radius, wallHeight, radius)
        .translate(x, floor + wallHeight / 2, z),
    );
    box('platform-trim', x, floor + 0.08, z, radius * 2.45, 0.16, radius * 2.45);
  }

  function paintedFascia(turn, span, edge, fasciaPosts) {
    const put = (kind, u, y, n, w, h, d) => box(kind, u, y, n, w, h, d, turn);
    if (isWenhua) {
      put('wenhua-beam', 0, top - 0.53, edge, span + 0.75, 0.28, 0.38);
      put('wenhua-trim', 0, top - 0.66, edge + 0.21, span + 0.75, 0.045, 0.035);
      put('wenhua-beam', 0, top + 0.08, edge, span + 1, 0.23, 0.46);
    }
    put('qianqing-paint', 0, top - 0.14, edge, span + 0.82, 0.56, 0.44);
    put('qianqing-blue', 0, top - 0.38, edge + 0.24, span + 0.84, 0.08, 0.06);
    put('qianqing-trim', 0, top + 0.16, edge + 0.06, span + 0.88, 0.1, 0.18);
    for (let index = 0; index <= 25; index++) {
      const u = -span / 2 + (span * index) / 25;
      put('bracket-dark', u, top + 0.026, edge + 0.31, 0.25, 0.19, 0.67);
      put('qianqing-blue', u, top - 0.067, edge + 0.48, 0.15, 0.11, 0.45);
      if (index % 2 === 0)
        put('qianqing-rear-inlay', u, top - 0.13, edge + 0.24, 0.14, 0.08, 0.035);
    }
    addQianqingPaintedBeam(append, detail, {
      posts: fasciaPosts,
      y: top - 0.18,
      z: edge + 0.27,
      height: 0.36,
      turn,
    });
  }

  for (const x of posts) {
    columnAt(x, columnDepth / 2);
    columnAt(x, -columnDepth / 2);
  }
  for (const z of sidePosts.slice(1, -1)) {
    columnAt(-columnSpan / 2, z);
    columnAt(columnSpan / 2, z);
  }

  function latticePanel(x, z, panelWidth, turn, door) {
    const lower = door ? 0.18 : 0.88;
    const upper = Math.max(lower + 0.3, wallHeight - 0.46);
    const panel = panelWidth - 0.16;
    const put = (kind, u, y, n, w, h, d) => box(kind, u, y, n, w, h, d, turn);
    put(wood, x, floor + (lower + upper) / 2, z, panelWidth, upper - lower, 0.2);
    put('screen', x, floor + (lower + upper) / 2, z + 0.13, panel, upper - lower - 0.2, 0.04);
    put(
      isWenhua ? wood : 'qianqing-trim',
      x - panelWidth / 2 + 0.06,
      floor + (lower + upper) / 2,
      z + 0.18,
      0.07,
      upper - lower,
      0.035,
    );
    put(
      isWenhua ? wood : 'qianqing-trim',
      x + panelWidth / 2 - 0.06,
      floor + (lower + upper) / 2,
      z + 0.18,
      0.07,
      upper - lower,
      0.035,
    );
    if (door) {
      put(
        isWenhua ? wood : 'qianqing-palace-door',
        x,
        floor + lower + 0.55,
        z + 0.17,
        panel,
        1.06,
        0.07,
      );
      put('qianqing-rear-inlay', x, floor + lower + 0.91, z + 0.22, panel - 0.21, 0.043, 0.038);
      put('qianqing-rear-inlay', x, floor + lower + 0.24, z + 0.22, panel - 0.21, 0.043, 0.038);
    }
    detail(() => {
      const latticeBottom = lower + (door ? 1.13 : 0.1);
      const height = upper - latticeBottom - 0.12;
      const pitch = 0.34;
      for (const slope of [-1, 1]) {
        for (let offset = -height; offset < panelWidth + height; offset += pitch) {
          const start = Math.max(0, slope > 0 ? -offset : offset - panel);
          const end = Math.min(height, slope > 0 ? panel - offset : offset);
          if (end <= start) continue;
          const length = Math.hypot(end - start, (end - start) * slope);
          beam(
            lattice,
            x - panel / 2 + offset + ((start + end) * slope) / 2,
            floor + latticeBottom + (start + end) / 2,
            z + 0.21,
            length,
            0.032,
            0.035,
            Math.atan2(end - start, slope * (end - start)),
            turn,
          );
        }
      }
      if (isWenhua) {
        // The straight bars pass through the crossed bars in the six-petal lattice.
        for (let y = latticeBottom + 0.16; y < upper - 0.14; y += 0.24) {
          put(lattice, x, floor + y, z + 0.218, panel, 0.025, 0.026);
        }
      }
    });
  }

  function face(turn, edge, isSouth, axisPosts) {
    const put = (kind, u, y, n, w, h, d) => box(kind, u, y, n, w, h, d, turn);
    const longFace = axisPosts === posts;
    const joinsGallery = longFace && !isSideHall && isSouth === isRear;
    for (let index = 0; index < axisPosts.length - 1; index++) {
      if (joinsGallery && index === 2) continue;
      const from = axisPosts[index] + 0.13;
      const width = axisPosts[index + 1] - from - 0.13;
      const mid = from + width / 2;
      const zhujingBack = isWenhua && isRear && longFace && !isSouth && index !== 2;
      const sideWall = isWenhua && (!longFace || (isSideHall && !isSouth));
      if (zhujingBack || sideWall) {
        const window = zhujingBack || (!isSideHall && index === 1);
        const openingWidth = window ? Math.min(width * 0.65, zhujingBack ? 2.25 : 1.65) : 0;
        const panelY = floor + wallHeight * 0.68;
        put('wenhua-wall', mid, floor + wallHeight / 2, edge, width, wallHeight, 0.38);
        put('wenhua-plinth', mid, floor + 0.47, edge + 0.09, width, 0.94, 0.26);
        if (openingWidth) {
          const height = wallHeight * 0.35;
          put(wood, mid, panelY, edge + 0.2, openingWidth, height, 0.12);
          put('screen', mid, panelY, edge + 0.29, openingWidth - 0.15, height - 0.13, 0.04);
          for (let grid = -4; grid <= 4; grid++) {
            put(
              lattice,
              mid + (grid * openingWidth) / 10,
              panelY,
              edge + 0.32,
              grid === 0 ? 0.1 : 0.035,
              height - 0.13,
              0.055,
            );
            put(
              lattice,
              mid,
              panelY + (grid * height) / 11,
              edge + 0.33,
              openingWidth - 0.15,
              0.03,
              0.05,
            );
          }
        }
        continue;
      }
      const door = longFace && index === 2;
      const openEntrance = isWenhua && isSouth && !isRear && !isSideHall && door;
      const low = door ? 0.18 : 0.88;
      put(
        door ? wood : isWenhua ? 'wenhua-plinth' : 'rear-brick',
        from + width / 2,
        floor + low / 2,
        edge,
        width,
        low,
        0.3,
      );
      const leaves = isWenhua && door && !isSideHall ? 6 : longFace ? 4 : 3;
      for (let leaf = 0; leaf < leaves; leaf++) {
        if (openEntrance && (leaf === 2 || leaf === 3)) continue;
        const x = from + ((leaf + 0.5) * width) / leaves;
        latticePanel(x, edge, width / leaves - 0.052, turn, door);
      }
    }
    const span = axisPosts.at(-1) - axisPosts[0];
    put('qianqing-wood', 0, top - 0.66, edge, span + 0.18, 0.18, 0.24);
    paintedFascia(turn, span, edge, axisPosts);
  }

  face(0, columnDepth / 2, true, posts);
  face(Math.PI, columnDepth / 2, false, posts);
  face(Math.PI / 2, columnSpan / 2, false, sidePosts);
  face(-Math.PI / 2, columnSpan / 2, false, sidePosts);

  if (!isRear && !isSideHall) {
    addWuyingPlaque(isWenhua ? '文華殿' : '武英殿', top - 1.24, columnDepth / 2 + 0.28, append);
    if (isWenhua) {
      // 入口内侧的展厅屏风在正门之后，留出进深和左右转入的空间。
      box(
        'kunning-recess',
        0,
        floor + wallHeight * 0.43,
        columnDepth / 2 - 3.5,
        5,
        wallHeight * 0.86,
        0.13,
      );
    }
  }

  const roof = createPalaceRoofGeometry({
    width,
    depth,
    rise: roofRise,
    type: roofType,
    steps: 24,
  }).translate(0, eaveY, 0);
  append('roof', roof);
  const profile = roof.userData.profile;
  if (isWenhua) {
    addWenhuaRoofTrim({ profile, width, eaveY, rise: roofRise }, append, detail);
    return;
  }
  detail(() => {
    for (const line of profile.eaves) {
      append(
        'trim',
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            line.map(([x, y, z]) => new THREE.Vector3(x, eaveY + y + 0.1, z)),
          ),
          20,
          0.11,
          5,
          false,
        ),
      );
    }
    for (const line of profile.hips) {
      append(
        'gold',
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            line.map(([x, y, z]) => new THREE.Vector3(x, eaveY + y + 0.13, z)),
          ),
          16,
          0.07,
          5,
          false,
        ),
      );
    }
    const ridge = width * 0.72;
    box('qianqing-trim', 0, eaveY + roofRise + 0.16, 0, ridge, 0.15, 0.32);
    box('gold', 0, eaveY + roofRise + 0.25, 0, ridge * 0.94, 0.08, 0.38);
  });
}
