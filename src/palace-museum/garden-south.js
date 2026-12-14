import * as THREE from 'three';
import { addGardenSouthOrnaments } from './garden-south-ornaments.js';
import { addGardenSouthTianyi } from './garden-south-tianyi.js';
import { addQinanCourt } from './qinan-court.js';

const pavingColors = ['#777879', '#8a8c88', '#888784', '#93928b', '#7c8182', '#a1a098'];
const paleStones = ['#c3bfb3', '#bab8ad', '#acaea9', '#d0cbbf', '#b2aea3'];
const hedgeGreens = ['#4b6336', '#687743', '#536f40', '#657e48', '#425a35'];
const canopyGreens = ['#536b45', '#424f36', '#65744b', '#6b7955', '#3d593b', '#68784f'];
const flowerGreens = ['#789057', '#81975e', '#61764a'];
const gardenGround = 0.034;

export function addImperialGardenSouth(parent, layout) {
  const { x, south, north, crossZ, beds, trees, min, max, guardianOffset, guardianZ } = layout;
  const group = new THREE.Group();
  group.name = 'palace-imperial-garden-south';
  parent.add(group);
  const forms = {
    box: new THREE.BoxGeometry(),
    limb: new THREE.CylinderGeometry(0.63, 1, 1, 7),
    foliage: new THREE.IcosahedronGeometry(1, 1),
    canopy: new THREE.IcosahedronGeometry(1, 2),
    rock: new THREE.DodecahedronGeometry(1, 0),
  };
  const canopy = forms.canopy.attributes.position;
  for (let i = 0; i < canopy.count; i++) {
    const px = canopy.getX(i);
    const py = canopy.getY(i);
    const pz = canopy.getZ(i);
    const contour = 1 + 0.11 * Math.sin(14 * px + 5 * py) * Math.cos(13 * pz + 4 * py);
    canopy.setXYZ(i, px * contour, py * contour, pz * contour);
  }
  forms.canopy.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ roughness: 0.91 });
  const batches = new Map();

  function put(name, shape, tint, position, scale, angle = 0) {
    if (!batches.has(name)) batches.set(name, { shape, items: [] });
    batches.get(name).items.push({ tint, position, scale, angle });
  }

  function box(name, tint, px, y, z, w, h, d, angle) {
    put(name, 'box', tint, [px, y, z], [w, h, d], angle);
  }

  function paving(name, left, right, back, front, size, colors, stagger = true) {
    const rows = Math.ceil((front - back) / size[1]);
    const depth = (front - back) / rows;
    const cols = Math.ceil((right - left) / size[0]);
    const width = (right - left) / cols;
    for (let row = 0; row < rows; row++) {
      const z = back + (row + 0.5) * depth;
      const shift = stagger && row % 2 ? 0.46 : 0;
      for (let col = 0; col < cols + (shift ? 1 : 0); col++) {
        const a = Math.max(left, left + (col - shift) * width);
        const b = Math.min(right, left + (col + 1 - shift) * width);
        box(
          name,
          colors[(row * 7 + col * 13 + Math.floor((col * row) / 7)) % colors.length],
          x + (a + b) / 2,
          gardenGround - 0.013,
          z,
          b - a - 0.014,
          0.026,
          depth - 0.015,
        );
      }
    }
  }

  const diagonalPositions = [];
  const diagonalColors = [];
  const shade = new THREE.Color();

  // The dark bricks between the pale stone lines turn diagonally, with cut ends at both edges.
  function diagonalPaving(left, right, back, front, turn) {
    const angle = (turn * Math.PI) / 4;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const middle = (back + front) / 2;
    const bounds = [
      [left, back],
      [left, front],
      [right, back],
      [right, front],
    ];
    const mapped = bounds.map(([px, z]) => [c * px + s * (z - middle), -s * px + c * (z - middle)]);
    const minU = Math.min(...mapped.map(([u]) => u));
    const maxU = Math.max(...mapped.map(([u]) => u));
    const minV = Math.min(...mapped.map(([, v]) => v));
    const maxV = Math.max(...mapped.map(([, v]) => v));
    for (let row = 0, v = minV; v < maxV; row++, v += 0.43) {
      for (let col = 0, u = minU - (row % 2) * 0.41; u < maxU; col++, u += 0.82) {
        let points = [
          [u + 0.009, v + 0.009],
          [u + 0.811, v + 0.009],
          [u + 0.811, v + 0.421],
          [u + 0.009, v + 0.421],
        ].map(([a, b]) => [a * c - b * s, middle + a * s + b * c]);
        for (const [axis, edge, sign] of [
          [0, left, 1],
          [0, right, -1],
          [1, back, 1],
          [1, front, -1],
        ]) {
          const clipped = [];
          for (const [i, b] of points.entries()) {
            const a = points[(i + points.length - 1) % points.length];
            const inA = sign * (a[axis] - edge) >= 0;
            const inB = sign * (b[axis] - edge) >= 0;
            if (inA !== inB) {
              const t = (edge - a[axis]) / (b[axis] - a[axis]);
              clipped.push(a.map((value, j) => value + (b[j] - value) * t));
            }
            if (inB) clipped.push(b);
          }
          points = clipped;
        }
        shade.set(pavingColors[(row * 3 + col * 7) % pavingColors.length]).multiplyScalar(0.8);
        for (let i = 2; i < points.length; i++) {
          for (const [px, z] of [points[0], points[i], points[i - 1]]) {
            diagonalPositions.push(x + px, gardenGround, z);
            diagonalColors.push(shade.r, shade.g, shade.b);
          }
        }
      }
    }
  }

  box(
    'garden-earth',
    '#8b806c',
    (min.x + max.x) / 2,
    0.014,
    (min.z + max.z) / 2,
    max.x - min.x,
    0.028,
    max.z - min.z,
  );
  paving('garden-axis-stone', -0.84, 0.84, north, south + 0.12, [1.68, 0.48], paleStones, false);
  for (const side of [-1, 1]) {
    const band = (name, inner, outer, back, front, size, colors) =>
      paving(
        name,
        Math.min(side * inner, side * outer),
        Math.max(side * inner, side * outer),
        back,
        front,
        size,
        colors,
      );
    diagonalPaving(
      Math.min(side * 0.84, side * 2.76),
      Math.max(side * 0.84, side * 2.76),
      north,
      south + 0.12,
      side,
    );
    box(
      'garden-under-paving',
      '#696861',
      x + side * 1.8,
      gardenGround - 0.012,
      (north + south + 0.12) / 2,
      1.92,
      0.011,
      south + 0.12 - north,
    );
    band('garden-axis-border', 2.76, 2.93, north, south + 0.12, [0.17, 1.05], paleStones);
    band('garden-axis-border', 3.04, 3.2, north, south + 0.12, [0.16, 1.05], paleStones);
    band('garden-axis-paving', 3.2, 5.05, north, south + 0.12, [0.65, 0.93], pavingColors);
    band(
      'garden-cross-paving',
      5.05,
      24.0,
      crossZ - 1.28,
      crossZ + 1.28,
      [0.98, 0.54],
      pavingColors,
    );
    for (const edge of [crossZ - 1.2, crossZ + 1.2])
      box(
        'garden-axis-border',
        '#bdb9ac',
        x + side * 14.5,
        gardenGround + 0.001,
        edge,
        18.9,
        0.012,
        0.085,
      );
    band(
      'garden-entrance-paving',
      5.05,
      26.4,
      south - 5.9,
      south + 1.65,
      [0.98, 0.63],
      pavingColors,
    );
    band(
      'garden-outer-paving',
      18.65,
      22.45,
      north + 0.56,
      crossZ - 1.28,
      [0.82, 0.75],
      pavingColors,
    );
    band(
      'garden-outer-paving',
      18.65,
      22.45,
      crossZ + 1.28,
      south - 5.9,
      [0.82, 0.75],
      pavingColors,
    );
  }

  const shrub = (name, tint, px, y, pz, rx, ry, rz, rot) =>
    put(
      name,
      name === 'garden-tree-canopy' ? 'canopy' : 'foliage',
      tint,
      [px, y, pz],
      [rx, ry, rz],
      rot,
    );

  for (const [index, { side, inner, outer, front, back }] of beds.entries()) {
    const left = x + Math.min(side * inner, side * outer);
    const right = x + Math.max(side * inner, side * outer);
    const length = front - back;
    const width = right - left;
    const cx = (left + right) / 2;
    const cz = (back + front) / 2;
    box('garden-bed-soil', '#70624b', cx, 0.087, cz, width - 0.25, 0.065, length - 0.25);
    for (const edge of [left, right]) {
      box('garden-bed-kerb', '#a39e8f', edge, 0.133, cz, 0.25, 0.24, length + 0.24);
      const count = Math.ceil(length / 0.49);
      for (let i = 0; i < count; i++) {
        const z = back + ((i + 0.5) * length) / count;
        shrub(
          'garden-hedges',
          hedgeGreens[(index * 3 + i) % hedgeGreens.length],
          edge + (edge === left ? 0.35 : -0.35),
          0.44 + 0.039 * (i % 4),
          z,
          0.45,
          0.44,
          0.42,
          i * 0.81,
        );
      }
    }
    for (const edge of [front, back]) {
      box('garden-bed-kerb', '#a39e8f', cx, 0.133, edge, width + 0.21, 0.24, 0.25);
      const count = Math.ceil(width / 0.49);
      for (let i = 0; i < count; i++) {
        const px = left + ((i + 0.5) * width) / count;
        shrub(
          'garden-hedges',
          hedgeGreens[(i * 3 + index) % hedgeGreens.length],
          px,
          0.48 + 0.039 * (i % 3),
          edge + (edge === front ? -0.37 : 0.37),
          0.43,
          0.46,
          0.44,
          i * 0.55,
        );
      }
    }

    const planterW = 4.5 + (index % 2) * 0.53;
    const planterD = 3.55;
    box('garden-planter', '#ada798', cx, 0.239, cz, planterW + 0.3, 0.28, planterD + 0.3);
    box('garden-planter', '#c5bcaa', cx, 0.404, cz, planterW + 0.36, 0.11, planterD + 0.36);
    box('garden-planter-earth', '#72634f', cx, 0.47, cz, planterW - 0.28, 0.055, planterD - 0.28);
    for (let i = 0; i < 14; i++) {
      const px = cx + ((i % 5) - 2) * 0.75;
      const pz = cz + (Math.floor(i / 5) - 1) * 0.69;
      shrub(
        'garden-planter-leaves',
        flowerGreens[(i + index) % flowerGreens.length],
        px,
        0.67 + (i % 3) * 0.07,
        pz,
        0.52,
        0.32,
        0.49,
        i * 0.41,
      );
      if ((i + index) % 3 === 0) {
        shrub(
          'garden-planter-flowers',
          ['#c67e83', '#b68795', '#d4c2ae'][index % 3],
          px + 0.15,
          0.91,
          pz + 0.11,
          0.18,
          0.09,
          0.19,
          i,
        );
      }
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const px = x + side * (23.2 + (i % 3) * 0.69);
      const z = south - 9.2 - Math.floor(i / 2) * 1.38;
      put(
        'garden-peripheral-rockery',
        'rock',
        ['#a7a295', '#817f75', '#b3ac9e'][i % 3],
        [px, 0.38 + i * 0.09, z],
        [0.8 + i * 0.065, 0.77 + (i % 3) * 0.32, 0.67 + (i % 2) * 0.4],
        i * 0.72,
      );
      shrub(
        'garden-hedges',
        hedgeGreens[i % hedgeGreens.length],
        px + side * 0.91,
        0.48,
        z + 0.48,
        0.6,
        0.51,
        0.66,
        i,
      );
    }
  }

  function limb(a, b, radius, tint) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const vector = end.clone().sub(start);
    const angle = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      vector.clone().normalize(),
    );
    const position = start.addScaledVector(vector, 0.5).toArray();
    put(
      'garden-tree-trunks',
      'limb',
      tint,
      position,
      [radius, vector.length() + 0.04, radius],
      angle,
    );
  }

  for (const [index, tree] of trees.entries()) {
    const { height, spread, lean, guard } = tree;
    const y = gardenGround;
    const z = tree.z;
    const root = [tree.x, y, z];
    const low = [tree.x + lean * 0.29, height * 0.33, z + 0.16];
    const crown = [tree.x + lean, height * 0.7, z + 0.32];
    const top = [tree.x + lean * 1.22, height * 0.94, z + 0.22];
    limb(root, low, 0.31 + height * 0.007, '#5f4f40');
    limb(low, crown, 0.255, '#6b5949');
    limb(crown, top, 0.154, '#655644');
    for (let i = 0; i < 8; i++) {
      const angle = i * 2.399 + index * 0.74;
      const lift = 0.55 + 0.048 * i;
      const stretch = spread * (1 - i * 0.058);
      const anchor = [
        THREE.MathUtils.lerp(low[0], crown[0], i / 7),
        height * (0.38 + i * 0.061),
        z + 0.22,
      ];
      const tip = [
        anchor[0] + Math.cos(angle) * stretch,
        height * lift,
        z + Math.sin(angle) * stretch,
      ];
      const fork = anchor.map((v, axis) => THREE.MathUtils.lerp(v, tip[axis], 0.57));
      limb(anchor, fork, 0.135 - i * 0.008, '#655241');
      limb(fork, tip, 0.081 - i * 0.005, '#6b5b46');
      for (let cluster = 0; cluster < 5; cluster++) {
        const spin = angle + cluster * 1.71;
        shrub(
          'garden-tree-canopy',
          canopyGreens[(index * 3 + i + cluster * 2) % canopyGreens.length],
          tip[0] + Math.cos(spin) * 0.69,
          tip[1] + 0.18 * cluster,
          tip[2] + Math.sin(spin) * 0.86,
          stretch * (0.57 + cluster * 0.021),
          spread * (0.23 + (cluster % 3) * 0.038),
          stretch * 0.51,
          spin,
        );
      }
    }
    if (guard) {
      const radius = 0.65;
      for (let i = 0; i < 25; i++) {
        const angle = (i * Math.PI * 2) / 25;
        box(
          'garden-tree-guards',
          ['#956539', '#a57742', '#b58b50'][i % 3],
          tree.x + Math.cos(angle) * radius,
          0.658,
          z + Math.sin(angle) * radius,
          0.14,
          1.22,
          0.078,
          Math.PI / 2 - angle,
        );
      }
      for (const h of [0.16, 0.68, 1.16])
        for (let i = 0; i < 16; i++) {
          const angle = ((i + 0.5) * Math.PI * 2) / 16;
          box(
            'garden-tree-guards',
            '#75593b',
            tree.x + Math.cos(angle) * radius * 1.06,
            h,
            z + Math.sin(angle) * radius * 1.06,
            0.28,
            0.045,
            0.062,
            Math.PI / 2 - angle,
          );
        }
    }
  }

  // The two guardian plinths are framed by low iron guards with clear track between them.
  for (const side of [-1, 1]) {
    const px = x + side * guardianOffset;
    for (const s of [-1, 1]) {
      for (const h of [0.14, 0.72]) {
        box('garden-guardian-rails', '#42433a', px + s * 1.18, h, guardianZ, 0.044, 0.041, 2.16);
        box('garden-guardian-rails', '#42433a', px, h, guardianZ + s * 1.08, 2.4, 0.041, 0.044);
      }
      for (let i = -4; i <= 4; i++) {
        box(
          'garden-guardian-rails',
          '#42433a',
          px + s * 1.18,
          0.41,
          guardianZ + i * 0.26,
          0.035,
          0.63,
          0.04,
        );
        box(
          'garden-guardian-rails',
          '#42433a',
          px + i * 0.29,
          0.41,
          guardianZ + s * 1.08,
          0.042,
          0.63,
          0.035,
        );
      }
    }
  }

  const transform = new THREE.Object3D();
  const tint = new THREE.Color();
  for (const [name, { shape, items }] of batches) {
    const mesh = new THREE.InstancedMesh(forms[shape], material, items.length);
    mesh.name = `palace-${name}`;
    mesh.receiveShadow = true;
    mesh.castShadow = shape !== 'box' || (!name.includes('paving') && !name.includes('stone'));
    items.forEach(({ tint: color, position, scale, angle }, index) => {
      transform.position.fromArray(position);
      transform.scale.fromArray(scale);
      if (typeof angle === 'number') transform.rotation.set(0, angle, 0);
      else transform.quaternion.copy(angle);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
      mesh.setColorAt(index, tint.set(color));
    });
    group.add(mesh);
  }
  const bricks = new THREE.BufferGeometry();
  bricks.setAttribute('position', new THREE.Float32BufferAttribute(diagonalPositions, 3));
  bricks.setAttribute('color', new THREE.Float32BufferAttribute(diagonalColors, 3));
  bricks.computeVertexNormals();
  const brickMaterial = new THREE.MeshStandardMaterial({ roughness: 0.95, vertexColors: true });
  const brickMesh = new THREE.Mesh(bricks, brickMaterial);
  brickMesh.name = 'palace-garden-axis-diagonal-bricks';
  brickMesh.receiveShadow = true;
  group.add(brickMesh);
  const disposeGate = addGardenSouthTianyi(group, layout);
  const disposeOrnaments = addGardenSouthOrnaments(group, layout);
  const disposeQinanCourt = addQinanCourt(group, layout.qinanCourt);
  return () => {
    disposeQinanCourt();
    disposeGate();
    disposeOrnaments();
    group.remove(brickMesh);
    group.children.forEach((mesh) => mesh.dispose());
    Object.values(forms).forEach((geometry) => geometry.dispose());
    material.dispose();
    bricks.dispose();
    brickMaterial.dispose();
    group.removeFromParent();
  };
}
