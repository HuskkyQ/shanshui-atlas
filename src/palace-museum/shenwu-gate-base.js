import * as THREE from 'three';

const museumCharacters = [
  // 故、宮、博、物、院，依匾面字序排列。
  [
    [
      [1, 2],
      [5, 2],
    ],
    [
      [3, 1],
      [3, 5],
    ],
    [
      [1, 5],
      [5, 5],
      [5, 8],
      [1, 8],
      [1, 5],
    ],
    [
      [7, 1],
      [6, 4],
    ],
    [
      [6, 3],
      [9, 3],
    ],
    [
      [8, 3],
      [7.3, 6.3],
      [5.5, 9],
    ],
    [
      [6, 4],
      [7.4, 6.5],
      [9.2, 8.9],
    ],
  ],
  [
    [
      [5, 0.7],
      [5.7, 1.6],
    ],
    [
      [1, 4],
      [1.5, 2.3],
      [9, 2.3],
      [8.4, 3.7],
    ],
    [
      [3.1, 4],
      [7.1, 4],
      [7.1, 5.8],
      [3.1, 5.8],
      [3.1, 4],
    ],
    [
      [5.2, 5.8],
      [4.5, 7],
    ],
    [
      [2, 7],
      [8.5, 7],
      [8.5, 9.1],
      [2, 9.1],
      [2, 7],
    ],
  ],
  [
    [
      [0.5, 4],
      [3.5, 4],
    ],
    [
      [2, 1.2],
      [2, 9],
    ],
    [
      [4, 2.2],
      [9.4, 2.2],
    ],
    [
      [7.8, 0.9],
      [8.9, 1.7],
    ],
    [
      [4.2, 6.3],
      [4.2, 3.5],
      [9, 3.5],
      [9, 6.3],
    ],
    [
      [4.3, 4.9],
      [8.8, 4.9],
    ],
    [
      [6.4, 1],
      [6.4, 6.3],
    ],
    [
      [3.7, 7],
      [9.5, 7],
    ],
    [
      [8, 6],
      [8, 9],
      [6.9, 8.8],
    ],
    [
      [4.7, 7.9],
      [5.6, 8.6],
    ],
  ],
  [
    [
      [1.2, 2.3],
      [0.8, 5],
    ],
    [
      [1, 4],
      [4.4, 4],
    ],
    [
      [2.8, 1.3],
      [2.8, 9],
    ],
    [
      [0.7, 7],
      [4.5, 6],
    ],
    [
      [6, 1.2],
      [5, 4.6],
    ],
    [
      [5.6, 3.6],
      [9.3, 3.6],
      [8.6, 8.9],
      [7.6, 8.9],
    ],
    [
      [6.8, 3.6],
      [6.1, 6],
      [4.4, 7.6],
    ],
    [
      [8.1, 3.6],
      [7.4, 6.6],
      [5.6, 9],
    ],
  ],
  [
    [
      [1.3, 9],
      [1.3, 1.5],
      [4.2, 1.5],
      [3.3, 4],
      [4.2, 5.8],
      [3.2, 7],
      [2.4, 6.7],
    ],
    [
      [6.6, 0.7],
      [7.6, 1.8],
    ],
    [
      [4.8, 4],
      [4.8, 2.5],
      [9.4, 2.5],
      [9.1, 3.8],
    ],
    [
      [5.8, 4.4],
      [8.6, 4.4],
    ],
    [
      [4.7, 6],
      [9.6, 6],
    ],
    [
      [6.3, 6],
      [5.7, 8.1],
      [4.4, 9.1],
    ],
    [
      [7.9, 6],
      [7.9, 8.8],
      [9.2, 8.8],
      [9.6, 8.1],
    ],
  ],
];

export function addShenwuGateBase(spec, append, detail) {
  const {
    gateBaseWidth: width,
    gateBaseDepth: depth,
    gateBaseHeight: height,
    gateOpeningSpacing: spacing,
  } = spec;
  const openings = [
    { x: -spacing, w: 5.8, spring: 4.3, lintel: 6.4 },
    { x: 0, w: 6.5, spring: 4.75, lintel: 7.1 },
    { x: spacing, w: 5.8, spring: 4.3, lintel: 6.4 },
  ];
  const half = depth / 2;
  const recess = 2.5;
  const block = new THREE.BoxGeometry();

  function box(kind, x, y, z, w, h, d) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  }

  // Keep three open slots in the wall. Each cap is separately extruded
  // over one aperture, so the southern arch and the northern lintel can differ.
  const edges = [-width / 2, ...openings.flatMap(({ x, w }) => [x - w / 2, x + w / 2]), width / 2];
  for (let i = 0; i < edges.length - 1; i += 2) {
    const left = edges[i];
    const right = edges[i + 1];
    const pier = new THREE.Shape([
      new THREE.Vector2(left, 0),
      new THREE.Vector2(right, 0),
      new THREE.Vector2(right - (i === edges.length - 2 ? 0.72 : 0), height),
      new THREE.Vector2(left + (i === 0 ? 0.72 : 0), height),
    ]);
    append(
      'wall',
      new THREE.ExtrudeGeometry(pier, { depth, bevelEnabled: false }).translate(0, 0, -half),
    );
    for (const side of [-1, 1]) {
      for (const [y, h, lip] of [
        [0.16, 0.32, 0.11],
        [0.45, 0.26, 0.16],
        [0.69, 0.16, 0.21],
        [0.83, 0.1, 0.25],
      ]) {
        box(
          y === 0.45 ? 'platform-body' : 'platform-trim',
          (left + right) / 2,
          y,
          side * (half + lip / 2),
          right - left,
          h,
          lip * 1.05,
        );
      }
    }
  }
  for (const { x, w, spring, lintel } of openings) {
    const radius = w / 2;
    const cap = new THREE.Shape();
    cap.moveTo(-radius, height);
    cap.lineTo(radius, height);
    cap.lineTo(radius, spring);
    cap.absarc(0, spring, radius, 0, Math.PI, false);
    cap.closePath();
    append(
      'wall',
      new THREE.ExtrudeGeometry(cap, { depth: depth - recess, bevelEnabled: false }).translate(
        x,
        0,
        -half + recess,
      ),
    );
    box('wall', x, (height + lintel) / 2, -half + recess / 2, w, height - lintel, recess);
    box('qianqing-trim', x, lintel + 0.22, -half - 0.1, w + 1.4, 0.43, 0.2);
    box('shenwu-vault', x, lintel + 0.015, -half + recess / 2 + 0.027, w, 0.065, recess - 0.054);
    for (const side of [-1, 1]) {
      box(
        'shenwu-vault',
        x + side * radius,
        lintel / 2,
        -half + recess / 2 + 0.027,
        0.07,
        lintel,
        recess - 0.054,
      );
      if (x === 0) continue;
      const leaf = x + side * (radius - 0.14);
      const leafZ = -half + 0.55 + (w - 0.23) / 4;
      box('screen', leaf, lintel / 2, leafZ, 0.18, lintel - 0.34, (w - 0.23) / 2);
      detail(() => {
        for (let row = 0; row < 7; row++) {
          for (let col = 0; col < 4; col++) {
            box(
              'kunning-gate-door-stud',
              leaf - side * 0.106,
              0.7 + row * 0.77,
              leafZ + (col - 1.5) * 0.57,
              0.06,
              0.1,
              0.1,
            );
          }
        }
      });
    }

    const yMin = 0.025;
    box('rear-mortar', x, yMin / 2, 0, w, yMin, depth);
    detail(() => {
      const pitch = depth / 16;
      for (let row = 0; row < 16; row++) {
        const z = -half + (row + 0.5) * pitch;
        const shift = (row % 2 ? -1 : 1) * w * 0.08;
        for (const side of [-1, 1]) {
          const halfWidth = radius + side * shift;
          const stone = (row + side) % 6 === 0 ? 'rear-brick-shade' : 'rear-brick';
          box(
            stone,
            x + side * (radius - halfWidth / 2),
            yMin,
            z,
            halfWidth - 0.036,
            0.025,
            pitch - 0.04,
          );
        }
      }
    });
    const linerZ = -half + recess + 0.055;
    const end = half - 0.042;
    for (const side of [-1, 1]) {
      box(
        'shenwu-vault',
        x + side * radius,
        spring / 2,
        (linerZ + end) / 2,
        0.05,
        spring,
        end - linerZ,
      );
      box(
        'platform-trim',
        x + side * (radius - 0.016),
        0.5,
        (linerZ + end) / 2,
        0.055,
        0.79,
        end - linerZ,
      );
    }
    const vault = new THREE.CylinderGeometry(
      radius - 0.026,
      radius - 0.026,
      end - linerZ,
      48,
      1,
      true,
      0,
      Math.PI,
    );
    const vertices = vault.attributes.position;
    // CylinderGeometry starts at +Z. This half cylinder opens toward the floor.
    for (let i = 0; i < vertices.count; i++) {
      const u = vertices.getX(i);
      const v = vertices.getY(i);
      const z = vertices.getZ(i);
      vertices.setXYZ(i, x + z, spring + u, (linerZ + end) / 2 + v);
    }
    const indices = vault.index.array;
    for (let i = 0; i < indices.length; i += 3) {
      [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
    }
    vault.computeVertexNormals();
    append('shenwu-vault', vault);
  }

  // 外城台北缘是灰砖垛口。南面照片能看见连续的压顶线脚。
  box('platform-trim', 0, height - 0.16, 0, width + 0.14, 0.32, depth + 0.1);
  box('platform-paving', 0, height + 0.08, 0, width, 0.16, depth);
  box('rear-brick', 0, height + 0.18, -half + 0.35, width, 0.74, 0.7);
  for (let i = 0; i < 38; i++) {
    const x = width * ((i + 0.5) / 38 - 0.5);
    box('rear-brick', x, height + 0.65, -half + 0.35, 1.04, 0.43, 0.72);
    box('rear-brick-shade', x, height + 0.875, -half + 0.35, 1.09, 0.09, 0.77);
  }

  const plaqueZ = -half - 0.2;
  const plaqueY = height - 1.95;
  box('rear-brick', 0, plaqueY, plaqueZ, 12.1, 2.58, 0.27);
  box('platform-rails', 0, plaqueY, plaqueZ - 0.15, 11.66, 2.23, 0.13);
  detail(() => {
    for (const [i, paths] of museumCharacters.entries()) {
      for (const path of paths) {
        for (let j = 1; j < path.length; j++) {
          const [ax, ay] = path[j - 1];
          const [bx, by] = path[j];
          append(
            'screen',
            block
              .clone()
              .scale(0.19 * Math.hypot(bx - ax, by - ay) + 0.014, 0.075, 0.02)
              .rotateZ(Math.atan2(by - ay, ax - bx))
              .translate(
                (2 - i) * 2.18 - (ax + bx - 10) * 0.095,
                plaqueY + (10 - ay - by) * 0.095,
                plaqueZ - 0.225,
              ),
          );
        }
      }
    }
  });
}
