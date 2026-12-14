import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { yangxinApproachLayout as layout } from './yangxin-layout.js';

function components(append, frame = { x: 0, z: 0, yaw: 0 }) {
  const cube = new THREE.BoxGeometry();
  const ball = new THREE.SphereGeometry(1, 9, 7);
  const post = new THREE.CylinderGeometry(1, 1.09, 1, 9);
  const move = (geometry) => geometry.rotateY(frame.yaw).translate(frame.x, 0, frame.z);
  function box(kind, x, y, z, w, h, d, angle = 0) {
    append(kind, move(cube.clone().scale(w, h, d).rotateY(angle).translate(x, y, z)));
  }
  function round(kind, x, y, z, w, h, d, angle = 0) {
    append(kind, move(ball.clone().scale(w, h, d).rotateZ(angle).translate(x, y, z)));
  }
  function column(kind, x, y, z, radius, height) {
    append(kind, move(post.clone().scale(radius, height, radius).translate(x, y, z)));
  }
  function roof(x, y, z, width, depth, rise, type = 'gable') {
    const form = createPalaceRoofGeometry({ width, depth, rise, type, steps: 8 });
    append('roof', move(form.translate(x, y, z)));
    const ridge = type === 'gable' ? width / 2 : width * 0.36;
    box('trim', x, y + rise + 0.045, z, ridge * 2, 0.14, 0.14);
  }
  function medallion(x, y, z, rx, ry) {
    round('shunzhen-glaze-green', x, y, z, rx, ry, 0.045);
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      round('shunzhen-glaze-gold', x + Math.cos(angle) * rx * 0.59, y + Math.sin(angle) * ry * 0.59,
        z, rx * 0.22, ry * 0.22, 0.063);
    }
    round('gold', x, y, z, rx * 0.19, ry * 0.19, 0.075);
  }
  const dispose = () => [cube, ball, post].forEach((shape) => shape.dispose());
  return { box, round, column, roof, medallion, dispose };
}

export function addYangxinGate(spec, append, detail) {
  const { box, round, roof, medallion, dispose } = components(append);
  const { opening, openingHeight, floor } = spec.yangxinGate;
  const { width, depth, roofRise } = spec;
  const inner = spec.id === 'yangxin-gate';
  const pierWidth = (width - opening) / 2;
  const lintel = floor + openingHeight;
  const eave = lintel + 0.55;
  const face = depth / 2;
  const stone = inner ? 'platform-trim' : 'shunzhen-stone';

  for (const side of [-1, 1]) {
    const x = side * (opening + pierWidth) / 2;
    box('shunzhen-plaster', x, lintel / 2, 0, pierWidth, lintel, depth);
    box(stone, x, floor + 0.14, 0, pierWidth + 0.03, 0.28, depth + 0.13);
    for (const direction of [-1, 1]) {
      const z = direction * (face + 0.034);
      for (const edge of [-1, 1])
        box('shunzhen-glaze-gold', x + edge * (pierWidth / 2 - 0.12), (floor + lintel) / 2, z, 0.13, openingHeight - 0.33, 0.10);
      for (const y of [floor + 0.33, lintel - 0.11])
        box('shunzhen-glaze-gold', x, y, z, pierWidth - 0.17, 0.105, 0.12);
    }
    // Open leaves sit in the reveal, leaving the same opening used by walking.
    const leafWidth = opening / 2 - 0.08;
    const jamb = side * (opening / 2 - 0.09);
    box('kunning-gate-door-leaf', jamb, floor + (openingHeight - 0.16) / 2, -0.08, 0.13,
      openingHeight - 0.16, leafWidth);
    if (inner) for (let row = 0; row < 4; row++)
      box('gold', jamb - side * 0.075, floor + 0.48 + row * 0.61, -0.08, 0.035, 0.035, leafWidth - 0.20);
    detail(() => {
      for (const direction of [-1, 1]) {
        const z = direction * (face + 0.06);
        if (inner) medallion(x, floor + 1.77, z, 0.39, 0.64);
        for (const dx of [-1, 1]) for (const h of [floor + 0.48, lintel - 0.25])
          round('shunzhen-glaze-green', x + dx * (pierWidth / 2 - 0.23), h, z, 0.19, 0.16, 0.06);
      }
    });
  }

  if (inner) box('platform-steps', 0, floor - 0.075, 0, opening, 0.15, depth);
  box('shunzhen-glaze-green', 0, (lintel + eave) / 2, 0, width, eave - lintel, depth + 0.10);
  for (const direction of [-1, 1]) {
    const z = direction * (face + 0.076);
    for (const y of [lintel + 0.055, lintel + 0.30, eave - 0.023])
      box('shunzhen-glaze-gold', 0, y, z, width + 0.07, 0.067, 0.075);
    const panels = inner ? 9 : 7;
    for (let i = 0; i <= panels; i++)
      box('gold', width * (i / panels - 0.5) * 0.98, lintel + 0.405, z, 0.043, 0.18, 0.055);
    detail(() => {
      for (let i = 0; i < panels; i++) {
        const x = width * ((i + 0.5) / panels - 0.5) * 0.97;
        medallion(x, lintel + 0.408, z + direction * 0.034, 0.115, 0.075);
        round('trim', x, eave - 0.065, direction * (face + 0.33), 0.075, 0.074, 0.09);
      }
    });
  }
  box('side-palace-wood', 0, eave + 0.02, 0, width + 0.17, 0.13, depth + 0.48);
  roof(0, eave + 0.075, 0, width + 0.43, depth + 0.79, roofRise);
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - 0.085);
    round('trim', x, eave + roofRise + 0.11, 0, 0.22, 0.20, 0.14, side * 0.42);
    round('trim', x - side * 0.11, eave + roofRise + 0.28, 0, 0.14, 0.15, 0.11);
    if (inner) {
      const wing = side * (width / 2 + 1.49);
      const wingTop = eave - 0.86;
      box('shunzhen-plaster', wing, wingTop / 2, 0.02, 3.04, wingTop, 2.0);
      box('shunzhen-stone', wing, 0.24, 0.02, 3.07, 0.40, 2.10);
      box('shunzhen-glaze-gold', wing, 0.55, 1.057, 2.98, 0.14, 0.11);
      box('shunzhen-glaze-green', wing, wingTop - 0.20, 1.057, 3.02, 0.19, 0.12);
      roof(wing, wingTop + 0.009, 0.02, 3.27, 2.27, 0.43);
      detail(() => medallion(wing, wingTop * 0.51, 1.10, 0.43, 0.29));
    }
  }
  const plaqueZ = face + 0.177;
  box('side-palace-wood', 0, lintel + 0.24, plaqueZ, 0.68, 0.96, 0.15);
  box('gold', 0, lintel + 0.24, plaqueZ + 0.08, 0.55, 0.82, 0.045);
  append('side-palace-plaque', new THREE.PlaneGeometry(0.48, 0.75).translate(0, lintel + 0.24, plaqueZ + 0.108));
  dispose();
}

const span = ({ min, max }) => ({
  x: (min.x + max.x) / 2, z: (min.z + max.z) / 2,
  w: max.x - min.x, d: max.z - min.z,
});

export function addYangxinApproach(spec, append, detail) {
  const part = (x, z, yaw = 0) => components(append, { x: x - spec.center.x, z: z - spec.center.z, yaw });
  for (const slab of layout.paving) {
    const { x, z, w, d } = span(slab);
    const { box, dispose } = part(x, z);
    box('shunzhen-paving-light', 0, layout.floor - 0.025, 0, w, 0.05, d);
    detail(() => {
      const rows = Math.ceil(d / 1.13);
      const columns = Math.ceil(w / 1.36);
      const course = d / rows;
      const slabWidth = w / columns;
      for (let row = 0; row < rows; row++) {
        const pz = row * course - d / 2;
        if (row) box('shunzhen-paving', 0, layout.floor + 0.001, pz, w, 0.003, 0.026);
        for (let column = 1; column < columns; column++) {
          const px = (column - (row % 2) * 0.5) * slabWidth - w / 2;
          box('shunzhen-paving', px, layout.floor + 0.001, pz + course / 2, 0.025, 0.003, course);
        }
      }
    });
    dispose();
  }
  for (const wall of layout.walls) {
    const { x, z, w, d } = span(wall);
    const across = w >= d;
    const length = Math.max(w, d);
    const depth = Math.min(w, d);
    const { box, roof, dispose } = part(x, z, across ? 0 : Math.PI / 2);
    box('shunzhen-plaster', 0, 1.70, 0, length, 3.30, depth);
    box('shunzhen-wall-skirt', 0, 0.20, 0, length, 0.32, depth + 0.05);
    roof(0, 3.37, 0, length, depth + 0.31, 0.24);
    dispose();
  }
  for (const wing of layout.wings) {
    const { x, z, w, d } = span(wing);
    const length = Math.max(w, d);
    const depth = Math.min(w, d);
    const { box, roof, column, dispose } = part(x, z, w >= d ? 0 : Math.PI / 2);
    const bays = Math.max(1, Math.round(length / 2.95));
    box('shunzhen-stone', 0, 0.14, 0, length, 0.28, depth + 0.12);
    box('shunzhen-plaster', 0, 1.54, 0, length, 2.53, depth);
    for (const side of [-1, 1]) {
      const face = side * (depth / 2 + 0.063);
      box('side-palace-painted', 0, 2.69, face, length, 0.26, 0.15);
      for (let i = 0; i <= bays; i++) column('wood', length * (i / bays - 0.5), 1.48, face, 0.104, 2.43);
      detail(() => {
        const bayWidth = length / bays;
        for (let i = 0; i < bays; i++) {
          const px = (i + 0.5) * bayWidth - length / 2;
          box('side-palace-wood', px, 1.38, face, bayWidth * 0.76, 1.85, 0.10);
          box('side-palace-infill', px, 1.75, face + side * 0.066, bayWidth * 0.61, 0.93, 0.033);
          for (let bar = -2; bar <= 2; bar++)
            box('side-palace-lattice', px + bar * bayWidth * 0.1, 1.75, face + side * 0.09, 0.029, 0.93, 0.039);
          for (const y of [1.4, 1.61, 1.85, 2.05])
            box('side-palace-lattice', px, y, face + side * 0.092, bayWidth * 0.62, 0.035, 0.035);
        }
      });
    }
    roof(0, 2.92, 0, length + 0.30, depth + 0.61, 0.82);
    dispose();
  }

  for (const [id, screen] of Object.entries(layout.screens)) {
    const { x, z, w, d } = span(screen);
    const width = Math.max(w, d);
    const depth = Math.min(w, d);
    const h = screen.height;
    const { box, roof, medallion, dispose } = part(x, z, screen.yaw);
    if (id === 'north') {
      const panel = (width - screen.opening) / 2;
      const { y } = layout.screenPassage;
      box('shunzhen-stone', 0, (y + layout.floor) / 2, 0, screen.opening, y - layout.floor, 1.52);
      box('side-palace-wood', 0, h - 0.34, 0, width, 0.64, depth);
      box('side-palace-painted', 0, h - 0.19, 0, width + 0.10, 0.19, depth + 0.14);
      roof(0, h, 0, width + 0.74, depth + 0.95, 0.51);
      for (const side of [-1, 1]) {
        const x = side * (screen.opening + panel) / 2;
        const edge = side * (width / 2 - 0.16);
        box('shunzhen-door', x, h / 2, 0, panel, h - 0.13, depth * 0.65);
        box('wood', edge, h / 2, 0, 0.23, h - 0.08, depth);
        box('wood', side * (screen.opening / 2 + 0.065), h / 2, 0, 0.13, h - 0.08, depth);
        box('shunzhen-stone', edge, 0.26, 0, 0.72, 0.45, depth + 0.31);
        for (const face of [-1, 1]) {
          box('qianqing-column', x, h / 2 - 0.09, face * depth * 0.36, panel - 0.15, h - 0.55, 0.085);
          box('side-palace-wood', edge, 0.66, face * depth * 0.34, 0.47, 0.49, depth * 0.47);
        }
      }
    } else {
      const ground = 0.47;
      const y = (h + ground) / 2;
      const color = id === 'zunyi' ? 'shunzhen-glaze-gold' : 'shunzhen-glaze-green';
      box('shunzhen-stone', 0, ground / 2, 0, width + 0.13, ground, depth + 0.12);
      box(color, 0, y, 0, width, h - ground, depth);
      for (const side of [-1, 1]) {
        const z = side * (depth / 2 + 0.05);
        for (const x of [-width / 2 + 0.09, width / 2 - 0.09])
          box('shunzhen-glaze-gold', x, y, z, 0.085, h - ground, 0.10);
        for (const y of [ground + 0.08, h - 0.15])
          box('shunzhen-glaze-green', 0, y, z, width, 0.11, 0.085);
        detail(() => medallion(0, y, z, 0.32, 0.39));
      }
      roof(0, h, 0, width + 0.29, depth + 0.50, 0.29);
    }
    dispose();
  }

  for (const [index, lion] of layout.lions.entries()) {
    const { box, round, column, dispose } = part(lion.x, lion.z, index ? -0.14 : 0.14);
    box('shunzhen-stone', 0, 0.16, 0, 1.45, 0.24, 1.67);
    box('stone', 0, 0.39, 0, 1.27, 0.26, 1.48);
    box('platform-trim', 0, 0.54, 0, 1.34, 0.08, 1.56);
    for (const z of [-0.85, 0.85]) {
      box('lingzhao-iron', 0, 0.27, z, 1.43, 0.055, 0.042);
      box('lingzhao-iron', 0, 0.43, z, 1.43, 0.055, 0.042);
    }
    for (const x of [-0.71, 0.71]) {
      box('lingzhao-iron', x, 0.27, 0, 0.042, 0.055, 1.70);
      box('lingzhao-iron', x, 0.43, 0, 0.042, 0.055, 1.70);
      for (let i = -2; i <= 2; i++) column('lingzhao-iron', x, 0.27, i * 0.415, 0.022, 0.43);
    }
    round('qianqing-bronze-dark', 0, 0.83, -0.11, 0.38, 0.34, 0.43);
    round('qianqing-bronze-dark', 0, 1.10, 0.15, 0.26, 0.43, 0.31);
    round('qianqing-bronze', 0, 1.43, 0.27, 0.27, 0.26, 0.28);
    round('qianqing-bronze-dark', 0, 1.32, 0.47, 0.17, 0.115, 0.15);
    round('qianqing-bronze', 0, 1.42, 0.50, 0.17, 0.09, 0.165);
    round('qianqing-bronze-dark', 0, 1.46, 0.62, 0.095, 0.050, 0.045);
    round('qianqing-bronze', 0.21, 0.98, -0.42, 0.10, 0.22, 0.098, -0.6);
    for (const x of [-0.19, 0.19]) {
      round('qianqing-bronze-dark', x, 1.62, 0.22, 0.075, 0.099, 0.081);
      round('qianqing-bronze', x, 0.79, 0.34, 0.105, 0.22, 0.13);
      round('qianqing-bronze-dark', x, 0.63, 0.42, 0.12, 0.073, 0.16);
    }
    detail(() => {
      for (const side of [-1, 1]) {
        const x = side * 0.108;
        round('qianqing-bronze-dark', x, 1.52, 0.506, 0.049, 0.032, 0.036);
        round('qianqing-bronze', x, 1.56, 0.48, 0.084, 0.039, 0.055, side * 0.4);
        for (const [y, z, spread] of [[1.61, 0.19, 0.237], [1.52, 0.10, 0.254], [1.39, 0.09, 0.274], [1.28, 0.21, 0.236]]) {
          round('qianqing-bronze-dark', side * spread, y, z, 0.10, 0.086, 0.112);
          round('qianqing-bronze', side * (spread + 0.06), y, z + 0.014, 0.041, 0.049, 0.048);
        }
      }
    });
    dispose();
  }
  for (const [index, tree] of layout.trees.entries()) {
    const scale = index ? 1 : 1.13;
    const { column, round, dispose } = part(tree.x, tree.z);
    column('shunzhen-trunk', 0, 2.18 * scale, 0, 0.26, 4.34 * scale);
    for (const [x, y, z, radius] of [
      [0, 4.12, 0, 1.41], [0.85, 4.68, 0.39, 1.31], [-0.78, 4.90, 0.10, 1.10],
      [0.26, 5.60, -0.57, 1.12], [-0.41, 6.27, 0.21, 0.87], [0.50, 6.46, 0.18, 0.66],
    ]) {
      round('shunzhen-leaves', x * scale, y * scale, z * scale,
        radius * scale, radius * scale * 0.68, radius * scale * 0.85);
    }
    dispose();
  }
}
