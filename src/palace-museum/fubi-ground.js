import * as THREE from 'three';
import { fubiLayout } from './fubi-layout.js';

// 浮碧亭下是东西向长池，亭身和抱厦落在池中的单券石桥上。
// 这里保留池水、券洞、桥栏和南北两处台阶，建筑立面由 fubi-pavilion.js 负责。
export function addFubiGround(append, detail = (task) => task(), layout = fubiLayout) {
  const { pool, floor, deck, riser, northDeck, southDeck, steps, tread, bridgeWidth, paths } =
    layout;
  const unit = new THREE.BoxGeometry();
  const box = (kind, x, y, z, width, height, depth, yaw = 0) =>
    append(kind, unit.clone().scale(width, height, depth).rotateY(yaw).translate(x, y, z));
  const line = (kind, from, to, y, width, height) => {
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    box(
      kind,
      (from[0] + to[0]) / 2,
      y,
      (from[1] + to[1]) / 2,
      width,
      height,
      Math.hypot(dx, dz),
      Math.atan2(dx, dz),
    );
  };

  // 池底、池水和四周压住水缘的条石。水面略低于路面和桥面。
  const poolWidth = pool.east - pool.west;
  const poolDepth = pool.south - pool.north;
  box(
    'fubi-pool-bed',
    (pool.west + pool.east) / 2,
    pool.bottom,
    (pool.north + pool.south) / 2,
    poolWidth,
    0.12,
    poolDepth,
  );
  box(
    'fubi-water',
    (pool.west + pool.east) / 2,
    pool.water - 0.0225,
    (pool.north + pool.south) / 2,
    poolWidth - 0.27,
    0.045,
    poolDepth - 0.27,
  );
  line(
    'fubi-pool-edge',
    [pool.west, pool.north],
    [pool.east, pool.north],
    floor - 0.01,
    0.42,
    0.26,
  );
  for (const [from, to] of [
    [
      [pool.west, pool.north],
      [pool.east, pool.north],
    ],
    [
      [pool.west, pool.south],
      [pool.east, pool.south],
    ],
    [
      [pool.west, pool.north],
      [pool.west, pool.south],
    ],
    [
      [pool.east, pool.north],
      [pool.east, pool.south],
    ],
  ]) {
    line('fubi-pool-edge', from, to, (floor + pool.bottom) / 2, 0.3, floor - pool.bottom);
  }
  line(
    'fubi-pool-edge',
    [pool.west, pool.south],
    [pool.east, pool.south],
    floor - 0.01,
    0.42,
    0.26,
  );
  line(
    'fubi-pool-edge',
    [pool.west, pool.north],
    [pool.west, pool.south],
    floor - 0.01,
    0.42,
    0.26,
  );
  line(
    'fubi-pool-edge',
    [pool.east, pool.north],
    [pool.east, pool.south],
    floor - 0.01,
    0.42,
    0.26,
  );

  // 单券洞石桥。剖面沿南北方向，石券沿东西方向贯通。
  const arch = layout.arch;
  const bridgeDepth = southDeck - northDeck;
  const bridgeCenterZ = (northDeck + southDeck) / 2;
  const bottom = pool.bottom + 0.1;
  const profile = new THREE.Shape();
  profile.moveTo(northDeck, deck - 0.075);
  profile.lineTo(southDeck, deck - 0.075);
  profile.lineTo(southDeck, bottom);
  profile.lineTo(arch.centerZ + arch.halfSpan, bottom);
  for (let index = 0; index <= 16; index += 1) {
    const angle = (Math.PI * index) / 16;
    profile.lineTo(
      arch.centerZ + Math.cos(angle) * arch.halfSpan,
      arch.spring + Math.sin(angle) * arch.rise,
    );
  }
  profile.lineTo(arch.centerZ - arch.halfSpan, bottom);
  profile.lineTo(northDeck, bottom);
  profile.closePath();
  const bridge = new THREE.ExtrudeGeometry(profile, {
    depth: bridgeWidth,
    bevelEnabled: false,
    curveSegments: 1,
  });
  bridge.rotateY(-Math.PI / 2).translate(bridgeWidth / 2, 0, 0);
  append('fubi-bridge', bridge);
  box('fubi-bridge-deck', 0, deck - 0.0375, bridgeCenterZ, bridgeWidth + 0.18, 0.075, bridgeDepth);
  for (let index = 0; index < 13; index++) {
    const pitch = Math.PI / 13;
    const start = index * pitch + 0.008;
    const end = (index + 1) * pitch - 0.008;
    const ring = new THREE.Shape();
    const point = (angle, offset) => [
      arch.centerZ + (arch.halfSpan + offset) * Math.cos(angle),
      arch.spring + (arch.rise + offset) * Math.sin(angle),
    ];
    ring.moveTo(...point(start, 0));
    ring.lineTo(...point(end, 0));
    ring.lineTo(...point(end, 0.18));
    ring.lineTo(...point(start, 0.18));
    ring.closePath();
    for (const x of [-bridgeWidth / 2 + 0.025, bridgeWidth / 2 + 0.055]) {
      append(
        'fubi-bridge-rim',
        new THREE.ExtrudeGeometry(ring, { depth: 0.08, bevelEnabled: false })
          .rotateY(-Math.PI / 2)
          .translate(x, 0, 0),
      );
    }
  }

  // 南北台阶，两级踏步接到抱厦和桥面，中央净宽保持为行走入口。
  for (const { side, edge } of steps) {
    box('fubi-step', 0, floor + riser, edge + side * (tread / 2), 2.8, riser * 2, tread);
    box('fubi-step', 0, floor + riser / 2, edge + side * (tread * 1.5), 2.8, riser, tread);
    const cheek = new THREE.Shape();
    cheek.moveTo(edge - side * 0.78, floor);
    cheek.lineTo(edge + side * 0.83, floor);
    cheek.quadraticCurveTo(edge + side * 0.73, floor + 0.24, edge + side * 0.49, floor + 0.28);
    cheek.quadraticCurveTo(edge + side * 0.08, deck + 0.43, edge - side * 0.32, deck + 0.56);
    cheek.lineTo(edge - side * 0.78, deck + 0.56);
    cheek.closePath();
    for (const x of [-1.58, 1.58]) {
      append(
        'fubi-rail',
        new THREE.ExtrudeGeometry(cheek, { depth: 0.24, bevelEnabled: false })
          .rotateY(-Math.PI / 2)
          .translate(x + 0.12, 0, 0),
      );
    }
  }

  function rail(from, to, y = floor, opening = 0) {
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    const length = Math.hypot(dx, dz);
    const ux = dx / length;
    const uz = dz / length;
    const intervals =
      opening > 0
        ? [
            [0, (length - opening) / 2],
            [(length + opening) / 2, length],
          ]
        : [[0, length]];
    for (const [start, end] of intervals) {
      line(
        'fubi-rail',
        [from[0] + ux * start, from[1] + uz * start],
        [from[0] + ux * end, from[1] + uz * end],
        y + 0.58,
        0.16,
        0.14,
      );
      line(
        'fubi-rail',
        [from[0] + ux * start, from[1] + uz * start],
        [from[0] + ux * end, from[1] + uz * end],
        y + 0.2,
        0.13,
        0.12,
      );
      const posts = Math.max(1, Math.ceil((end - start) / 1.2));
      for (let index = 0; index <= posts; index += 1) {
        const u = start + ((end - start) * index) / posts;
        box(
          'fubi-rail',
          from[0] + ux * u,
          y + 0.4,
          from[1] + uz * u,
          0.16,
          0.8,
          0.16,
          Math.atan2(ux, uz),
        );
      }
    }
    detail(() => {
      for (const [start, end] of intervals) {
        for (let index = 0; index < Math.ceil((end - start) / 1.2); index += 1) {
          const u = start + (index + 0.5) * 1.2;
          if (u >= end) continue;
          box('fubi-rail-panel', from[0] + ux * u, y + 0.4, from[1] + uz * u, 0.08, 0.42, 0.08);
        }
      }
    });
  }

  // 桥两侧栏杆沿南北布置。南北池缘在桥两侧断开，中央留出台阶入口。
  rail([-bridgeWidth / 2 + 0.04, northDeck], [-bridgeWidth / 2 + 0.04, southDeck], deck);
  rail([bridgeWidth / 2 - 0.04, northDeck], [bridgeWidth / 2 - 0.04, southDeck], deck);
  rail([pool.west, pool.north], [-bridgeWidth / 2, pool.north], floor);
  rail([bridgeWidth / 2, pool.north], [pool.east, pool.north], floor);
  rail([pool.west, pool.south], [-bridgeWidth / 2, pool.south], floor);
  rail([bridgeWidth / 2, pool.south], [pool.east, pool.south], floor);
  rail([pool.west, pool.north], [pool.west, pool.south], floor);
  rail([pool.east, pool.north], [pool.east, pool.south], floor);

  // 园路石砖由照片上的浅色牙边和深灰通行带确定色块，尺寸随路线转折拟合。
  for (const { id, width, points } of paths) {
    for (const [index, to] of points.slice(1).entries()) {
      const from = points[index];
      line('fubi-paving', from, to, floor - 0.023, width, 0.046);
      box('fubi-paving', to[0], floor - 0.023, to[1], width, 0.046, width);
      // 南阶前的短接段与池南甬道重合，沿用甬道石砖。
      if (id === 'fubi-south-entry') continue;
      detail(() => {
        const dx = to[0] - from[0];
        const dz = to[1] - from[1];
        const length = Math.hypot(dx, dz);
        const rows = Math.ceil(length / 0.69);
        const columns = 5;
        const tileWidth = width / columns;
        for (let row = 0; row < rows; row++) {
          const t = (row + 0.5) / rows;
          for (let col = 0; col < columns; col++) {
            const offset = (col + 0.5 - columns / 2) * tileWidth;
            const kind =
              col === 0 || col === columns - 1
                ? 'fubi-bridge-rim'
                : (row * 7 + col * 11) % 9 < 4
                  ? 'fubi-paving-joint'
                  : 'fubi-pool-edge';
            box(
              kind,
              from[0] + dx * t + (dz * offset) / length,
              floor + 0.004,
              from[1] + dz * t - (dx * offset) / length,
              tileWidth - 0.021,
              0.009,
              length / rows - 0.027,
              Math.atan2(dx, dz),
            );
          }
        }
      });
    }
  }

  const leaf = new THREE.SphereGeometry(1, 11, 6);
  const basins = [
    [-6.55, 0.72],
    [6.45, -1.55],
  ];
  for (const [cx, cz] of basins) {
    for (let i = 0; i < 17; i++) {
      const angle = i * 2.4;
      const distance = Math.sqrt(i / 17) * 1.14;
      const x = cx + Math.cos(angle) * distance;
      const z = cz + Math.sin(angle) * distance;
      const radius = 0.125 + ((i * 7) % 11) * 0.021;
      append(
        i % 4 === 0 ? 'fubi-lotus-light' : 'fubi-lotus',
        leaf
          .clone()
          .scale(radius, 0.024, radius * 0.84)
          .rotateY(angle)
          .translate(x, pool.water + 0.023 + (i % 3) * 0.008, z),
      );
    }
  }
  detail(() => {
    for (const [cx, cz] of basins) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const angle = (i * Math.PI * 2) / 5;
          append(
            'fubi-lotus-flower',
            leaf
              .clone()
              .scale(0.071, 0.047, 0.1)
              .rotateY(angle)
              .translate(
                cx + side * 0.62 + Math.sin(angle) * 0.064,
                pool.water + 0.13,
                cz + side * 0.43 + Math.cos(angle) * 0.064,
              ),
          );
        }
      }
    }
  });
  for (const [x, z] of [
    [pool.west + 0.21, -1.8],
    [pool.east - 0.21, 2.1],
  ]) {
    const side = Math.sign(x);
    append(
      'fubi-water-outlet',
      leaf
        .clone()
        .scale(0.18, 0.16, 0.21)
        .translate(x, floor - 0.22, z),
    );
    append(
      'fubi-paving-joint',
      new THREE.CylinderGeometry(0.062, 0.065, 0.025, 9)
        .rotateZ(Math.PI / 2)
        .translate(x - side * 0.168, floor - 0.224, z),
    );
  }
  for (const side of [-1, 1]) {
    const x = side * 6.88;
    const z = 6.85;
    box('fubi-planter', x, floor + 0.21, z, 3.15, 0.42, 2.22);
    box('fubi-planter', x, floor + 0.41, z, 3.23, 0.12, 2.3);
    box('fubi-pool-bed', x, floor + 0.471, z, 2.98, 0.055, 2.04);
    for (let i = 0; i < 11; i++) {
      const angle = i * 2.37;
      append(
        'fubi-planter-leaves',
        leaf
          .clone()
          .scale(0.5, 0.24 + (i % 3) * 0.055, 0.4)
          .rotateY(angle)
          .translate(
            x + Math.cos(angle) * (0.43 + (i % 4) * 0.23),
            floor + 0.6,
            z + Math.sin(angle) * (0.38 + (i % 3) * 0.2),
          ),
      );
    }
  }
  leaf.dispose();
  unit.dispose();
}
