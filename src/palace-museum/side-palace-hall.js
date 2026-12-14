import * as THREE from 'three';
import { planRect } from './layout.js';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

export function createSidePalacePlaqueTexture(title, horizontal = false) {
  if (!title || typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = horizontal ? 180 : 96;
  canvas.height = horizontal ? 68 : 144;
  const context = canvas.getContext('2d');
  context.fillStyle = '#274667';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#bb9960';
  context.lineWidth = 2;
  context.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  context.fillStyle = '#ebce8b';
  context.font = 'bold 35px "Songti TC", "Noto Serif CJK TC", serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  if (horizontal) context.fillText([...title].reverse().join(' '), 90, 36);
  else [...title].forEach((character, i) => context.fillText(character, 48, 31 + i * 41));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function addSidePalaceHall(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(1, 1.08, 1, 10);
  const box = (kind, x, y, z, w, h, d) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z));
  function rail(kind, a, b, radius) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    append(kind, new THREE.TubeGeometry(new THREE.LineCurve3(start, end), 1, radius, 5));
  }
  function column(x, z, floor, height, radius) {
    append(
      'wood',
      post
        .clone()
        .scale(radius, height, radius)
        .translate(x, floor + height / 2, z),
    );
    append(
      'stone',
      post
        .clone()
        .scale(radius * 1.34, 0.2, radius * 1.34)
        .translate(x, floor + 0.1, z),
    );
  }
  function terrace(x, z, w, d, y) {
    box('platform-body', x, (y - 0.04) / 2, z, w, y + 0.04, d);
    box('platform-paving', x, y - 0.06, z, w + 0.08, 0.12, d + 0.08);
    box('platform-trim', x, y - 0.18, z, w + 0.12, 0.12, d + 0.12);
    if (y > 1.4) {
      box('platform-trim', x, 0.17, z, w + 0.13, 0.19, d + 0.13);
      box('platform-relief', x, y * 0.42, z, w + 0.05, y * 0.36, d + 0.05);
    }
  }
  function steps(x, z, y, w) {
    const count = Math.ceil(y / 0.15);
    const rise = y / count;
    const tread = 0.3;
    for (let i = 0; i < count; i++) {
      const h = y - i * rise;
      box('platform-steps', x, h / 2, z + (i + 0.5) * tread, w, h, tread + 0.028);
    }
    for (const side of [-1, 1]) {
      const edge = x + side * (w / 2 + 0.14);
      const start = new THREE.Vector3(edge, y - 0.015, z);
      const end = new THREE.Vector3(edge, 0.1, z + count * tread);
      box('platform-trim', edge, 0.1, end.z, 0.28, 0.2, 0.36);
      append(
        'platform-ramp',
        block
          .clone()
          .scale(0.29, Math.hypot(y - 0.115, count * tread), 0.17)
          .rotateX(Math.atan2(count * tread, 0.115 - y))
          .translate(edge, (start.y + end.y) / 2, (start.z + end.z) / 2),
      );
    }
  }
  function balustrade(x1, z1, x2, z2, y) {
    const length = Math.hypot(x2 - x1, z2 - z1);
    const span = Math.ceil(length / 1.9);
    for (const offset of [0.14, 0.6]) {
      rail('platform-rails', [x1, y + offset, z1], [x2, y + offset, z2], 0.079);
    }
    for (let i = 0; i <= span; i++) {
      const x = THREE.MathUtils.lerp(x1, x2, i / span);
      const z = THREE.MathUtils.lerp(z1, z2, i / span);
      box('platform-rails', x, y + 0.34, z, 0.195, 0.68, 0.195);
      box('platform-trim', x, y + 0.71, z, 0.23, 0.1, 0.23);
      if (i < span) {
        const midX = THREE.MathUtils.lerp(x1, x2, (i + 0.5) / span);
        const midZ = THREE.MathUtils.lerp(z1, z2, (i + 0.5) / span);
        box('platform-rails', midX, y + 0.3, midZ, 0.11, 0.39, 0.11);
      }
    }
  }
  function roofSurface({ x, z, y, width, depth, rise, type, innerWidth, innerDepth }) {
    const options = { width, depth, rise, type, innerWidth, innerDepth, steps: 10 };
    const roof = innerWidth
      ? createPalaceSkirtGeometry(options)
      : createPalaceRoofGeometry(options);
    append('roof', roof.translate(x, y, z));
    for (const [kind, curves, radius, lift] of [
      ['tile', roof.userData.profile.eaves, 0.078, 0.005],
      ['trim', roof.userData.profile.hips, 0.105, 0.068],
    ]) {
      for (const curve of curves) {
        const points = curve.map(([a, b, c]) => new THREE.Vector3(x + a, y + b + lift, z + c));
        append(kind, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, radius, 5));
      }
    }
    if (type) {
      const ridgeHalf = width * (type === 'gable' ? 0.5 : type === 'gableHip' ? 0.36 : 0.29);
      rail('trim', [x - ridgeHalf, y + rise + 0.1, z], [x + ridgeHalf, y + rise + 0.1, z], 0.15);
      for (const side of [-1, 1]) {
        const edge = x + side * ridgeHalf;
        rail('trim', [edge - 0.46 * side, y + rise + 0.1, z], [edge, y + rise + 0.35, z], 0.145);
      }
    }
  }
  function facade({ x, z, y, h, spans, doorBays, doorIndex, direction, lattice }) {
    for (let i = 0; i < spans.length - 1; i++) {
      const left = x + spans[i];
      const width = spans[i + 1] - spans[i];
      const middle = left + width / 2;
      const isDoor = doorIndex === undefined
        ? Math.abs(i - (spans.length - 2) / 2) < doorBays / 2
        : i === doorIndex;
      const frame = width * 0.9;
      const sill = isDoor ? 0.12 : h * 0.37;
      const head = h * 0.81;
      const panelHeight = head - sill;
      const centerY = y + (sill + head) / 2;
      const lightBottom = y + sill + panelHeight * (isDoor ? 0.37 : 0.12);
      const panelZ = z + direction * 0.075;
      box('side-palace-wood', middle, y + h * 0.45, z, width + 0.04, h * 0.9, 0.21);
      box(
        'side-palace-infill',
        middle,
        centerY,
        panelZ + direction * 0.05,
        frame,
        panelHeight,
        0.15,
      );
      for (const level of [y + sill, lightBottom, y + head]) {
        box('wood', middle, level, panelZ + direction * 0.147, frame, 0.108, 0.124);
      }
      for (let j = 0; j <= 4; j++) {
        const stileX = middle + frame * (j / 4 - 0.5);
        box('wood', stileX, centerY, panelZ + direction * 0.145, 0.085, panelHeight, 0.123);
      }
      detail(() => {
        const height = y + head - lightBottom;
        const meshZ = panelZ + direction * 0.135;
        for (let j = 1; j < 12; j++) {
          const px = middle + frame * (j / 12 - 0.5);
          box(lattice, px, lightBottom + height / 2, meshZ, 0.029, height, 0.045);
        }
        for (let j = 1; j < 5; j++) {
          box(lattice, middle, lightBottom + (height * j) / 5, meshZ, frame, 0.024, 0.045);
        }
        if (isDoor) {
          for (const side of [-1, 1])
            box(
              'gold',
              middle + side * 0.11,
              lightBottom - 0.14,
              meshZ + direction * 0.055,
              0.068,
              0.15,
              0.05,
            );
        }
      });
    }
  }
  function hall({
    x,
    z,
    floor,
    w,
    d,
    cw = w * 0.86,
    cd = d * 0.72,
    h,
    rise,
    bays,
    depthBays,
    type = 'gableHip',
    eaves = 1,
    doorBays = 1,
    bayWidths,
    frontDivisions = 1,
    beam = 'paint',
    lattice = 'side-palace-lattice',
    nameboard = false,
  }) {
    const spans = [-cw / 2];
    for (let i = 0; i < bays; i++) {
      spans.push(spans[i] + (bayWidths ? bayWidths[i] : cw / bays));
    }
    const halfD = cd / 2;
    const frontZ = z + halfD;
    const rearZ = z - halfD;
    const y = floor + h;
    const radius = w >= 40 ? 0.25 : 0.19;
    const panelLine = cd * 0.33;
    const panels = spans
      .slice(0, -1)
      .flatMap((left, i) =>
        Array.from({ length: frontDivisions }, (_, j) =>
          THREE.MathUtils.lerp(left, spans[i + 1], j / frontDivisions),
        ),
      );
    panels.push(spans.at(-1));
    for (const direction of [-1, 1]) {
      const rowZ = z + direction * halfD;
      for (const px of spans) column(x + px, rowZ, floor, h, radius);
      box(beam, x, y - 0.32, rowZ, cw + 0.58, 0.61, 0.4);
      box('wood', x, y - 0.71, rowZ, cw + 0.54, 0.11, 0.44);
      box(
        'side-palace-soffit',
        x,
        y - 0.12,
        z + direction * (d + cd) * 0.25,
        w * 0.976,
        0.15,
        (d - cd) * 0.51,
      );
      const rowSpans = direction > 0 ? panels : spans;
      if (direction > 0 && frontDivisions > 1) {
        for (const px of panels.filter((_, i) => i % frontDivisions !== 0)) {
          column(x + px, rowZ, floor, h - 0.52, 0.095);
        }
      }
      facade({
        x,
        z: z + direction * panelLine,
        y: floor,
        h,
        spans: rowSpans,
        direction,
        doorBays: direction > 0 ? doorBays : Math.min(3, doorBays),
        doorIndex: direction > 0 ? spec.frontDoorIndex : undefined,
        lattice,
      });
      detail(() => {
        const brackets = spans.flatMap((left, i) =>
          i === bays ? [left] : [left, (left + spans[i + 1]) / 2],
        );
        for (const px of brackets) {
          box('bracket-dark', x + px, y - 0.19, rowZ + direction * 0.2, 0.3, 0.4, 0.66);
          box(beam, x + px, y - 0.08, rowZ + direction * 0.36, 0.47, 0.16, 0.58);
          box('gold', x + px, y - 0.32, rowZ + direction * 0.34, 0.16, 0.04, 0.34);
        }
        for (let i = 0; i < spans.length - 1; i++) {
          const center = (spans[i] + spans[i + 1]) / 2;
          const bay = spans[i + 1] - spans[i];
          box('blue', x + center, y - 0.47, rowZ + direction * 0.235, bay * 0.71, 0.19, 0.055);
          box('gold', x + center, y - 0.47, rowZ + direction * 0.268, bay * 0.43, 0.033, 0.025);
        }
      });
    }
    for (const side of [-1, 1]) {
      const sideX = x + side * (cw / 2 - 0.23);
      box('wall', sideX, floor + h * 0.452, z, 0.35, h * 0.904, panelLine * 2);
      box(beam, x + (side * cw) / 2, y - 0.32, z, 0.4, 0.61, cd);
      for (let i = 1; i < depthBays; i++)
        column(x + (side * cw) / 2, rearZ + ((frontZ - rearZ) * i) / depthBays, floor, h, radius);
    }
    if (nameboard && eaves === 1) plaque(x, y - 0.96, frontZ + 0.14, 0.68, 1.05);
    if (eaves === 1) {
      roofSurface({ x, z, y, width: w, depth: d, rise, type });
    } else {
      const innerWidth = w * 0.76;
      const innerDepth = d * 0.69;
      const apronRise = 1.25;
      roofSurface({ x, z, y, width: w, depth: d, rise: apronRise, innerWidth, innerDepth });
      box(beam, x, y + apronRise + 0.45, z, innerWidth, 1.06, innerDepth);
      for (const direction of [-1, 1]) {
        for (let i = 0; i <= bays; i++) {
          const px = x + innerWidth * (i / bays - 0.5);
          box(
            'bracket-dark',
            px,
            y + apronRise + 0.72,
            z + (direction * innerDepth) / 2,
            0.44,
            0.43,
            0.5,
          );
        }
      }
      if (nameboard) {
        plaque(x, y + apronRise + 0.56, z + innerDepth / 2 + 0.22, 0.74, 1.14);
      }
      roofSurface({ x, z, y: y + apronRise + 0.97, width: w * 0.86, depth: d * 0.83, rise, type });
    }
  }
  function plaque(x, y, z, w, h) {
    box('gold', x, y, z, w, h, 0.14);
    append(
      'side-palace-plaque',
      new THREE.PlaneGeometry(w * 0.84, h * 0.9).translate(x, y, z + 0.076),
    );
  }

  const {
    id,
    width,
    depth,
    baseHeight,
    wallHeight,
    roofRise,
    roofType,
    eaves,
    frontDeck,
    frontSteps,
    rear,
    bays,
    depthBays,
    doorBays,
    columnWidth,
    columnDepth,
  } = spec;
  const deckWidth = spec.frontDeckWidth ?? width * 0.93;
  const front = depth * 0.4 + frontDeck;
  const deckJoin = depth * 0.39;
  const back = -depth * 0.47;
  terrace(0, (back + deckJoin) / 2, width * 0.92, deckJoin - back, baseHeight);
  terrace(0, (front + deckJoin) / 2, deckWidth, front - deckJoin, baseHeight);
  const stairWidth =
    spec.stairWidth ??
    (frontSteps.length === 1 ? Math.min(4.5, width * 0.17) : Math.min(4.5, width * 0.133));
  for (const x of frontSteps) steps(x, front, baseHeight, stairWidth);
  if (spec.frontWaterVat) {
    const [x, z] = spec.frontWaterVat;
    const profile = [[0, 0.03], [0.43, 0.03], [0.62, 0.27], [0.71, 0.76],
      [0.73, 1.04], [0.64, 1.04], [0.61, 0.39], [0, 0.34]];
    append('wenhua-bronze', new THREE.LatheGeometry(
      profile.map(([radius, y]) => new THREE.Vector2(radius, y)), 24,
    ).translate(x, 0, z));
  }
  if (spec.frontStoneSeats) {
    for (const side of [-1, 1]) for (let i = 0; i < spec.frontStoneSeats; i++) {
      const x = side * (stairWidth / 2 + 0.75 + i * 0.86);
      box('platform-body', x, baseHeight + 0.16, front - 0.96, 0.71, 0.32, 0.69);
      box('platform-trim', x, baseHeight + 0.36, front - 0.96, 0.77, 0.09, 0.75);
    }
  }
  if (spec.rail) {
    const edge = deckWidth / 2 - 0.24;
    const railZ = front - 0.14;
    for (const side of [-1, 1]) balustrade(side * edge, deckJoin, side * edge, railZ, baseHeight);
    let last = -edge;
    for (const x of frontSteps) {
      const gap = stairWidth / 2 + 0.39;
      balustrade(last, railZ, x - gap, railZ, baseHeight);
      last = x + gap;
    }
    balustrade(last, railZ, edge, railZ, baseHeight);
  }
  hall({
    x: 0,
    z: 0,
    floor: baseHeight,
    w: width,
    d: depth,
    cw: columnWidth,
    cd: columnDepth,
    h: wallHeight,
    rise: roofRise,
    bays,
    depthBays,
    type: roofType,
    eaves,
    doorBays,
    nameboard: Boolean(spec.inscription) && id !== 'yangxin-hall',
    frontDivisions: id === 'yangxin-hall' ? 3 : 1,
    bayWidths: spec.bayWidths,
    beam: id === 'changchun-palace' || id === 'chuxiu-palace' ? 'side-palace-painted' : 'paint',
    lattice: id === 'changchun-palace' ? 'side-palace-light-lattice' : 'side-palace-lattice',
  });

  if (id === 'yangxin-hall') {
    // 明间和西次间的卷棚抱厦顺着正檐，面向院落的两段檐口相接。
    for (const x of [-12, 0]) {
      const halfDepth = 4.15;
      const porchCenter = 7.52;
      const porchEave = baseHeight + 3.82;
      column(x + 6, 10.68, baseHeight, 3.77, 0.19);
      if (x < 0) column(x - 6, 10.68, baseHeight, 3.77, 0.19);
      box('side-palace-painted', x, porchEave - 0.26, 10.68, 12, 0.51, 0.45);
      const form = createPalaceRoofGeometry({
        width: 12,
        depth: halfDepth * 2,
        rise: 1.26,
        type: 'gable',
      });
      const positions = form.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const t = 1 - Math.abs(positions.getZ(i)) / halfDepth;
        const offset = positions.getY(i) - 1.26 * (0.18 * t + 0.82 * t * t);
        positions.setY(i, 1.26 * t * t * (2.6 - 1.6 * t) + offset);
      }
      positions.needsUpdate = true;
      form.computeVertexNormals();
      append('roof', form.translate(x, porchEave, porchCenter));
      rail(
        'trim',
        [x - 6, porchEave + 0.045, porchCenter + halfDepth],
        [x + 6, porchEave + 0.045, porchCenter + halfDepth],
        0.105,
      );
    }
    plaque(0, baseHeight + 3.07, 7.36, 0.79, 1.12);
  }

  if (spec.frontPorch) {
    const frontZ = front - 0.85;
    const backZ = depth * 0.25;
    const porchWidth = columnWidth * 0.64;
    const height = wallHeight - 0.45;
    for (let i = 0; i <= 3; i++) column(porchWidth * (i / 3 - 0.5), frontZ, baseHeight, height, 0.205);
    box('side-palace-painted', 0, baseHeight + height - 0.25, frontZ,
      porchWidth + 0.36, 0.47, 0.39);
    const porch = createPalaceRoofGeometry({ width: porchWidth + 1.1, depth: frontZ - backZ + 1.25,
      rise: 1.65, type: 'gableHip', roundedRidge: true, steps: 9 });
    append('roof', porch.translate(0, baseHeight + height, (frontZ + backZ) / 2));
  }

  if (rear) {
    const { min, max } = planRect(...rear.rect);
    const { min: mainMin, max: mainMax } = planRect(...spec.rect);
    const x = rear.offsetX ?? (min.x + max.x - mainMin.x - mainMax.x) / 2;
    const z = (min.z + max.z - mainMin.z - mainMax.z) / 2;
    const linked = id === 'yangxin-hall' || id === 'fengxian-hall';
    const floor = linked ? baseHeight : 0.65;
    const rearFront = z + rear.depth * 0.48;
    terrace(x, z, rear.width * 0.92, rear.depth * 0.96, floor);
    if (!linked) steps(x, rearFront, floor, rear.width * 0.16);
    hall({
      x,
      z,
      floor,
      w: rear.width,
      d: rear.depth,
      h: rear.height,
      rise: rear.rise,
      bays: rear.bays,
      depthBays: 2,
      type: rear.roofType,
      doorBays: 3,
    });
    if (linked && back > rearFront) {
      const mid = (back + rearFront) / 2;
      const run = back - rearFront + 1.1;
      const passageWidth = id === 'fengxian-hall' ? 8.1 : 5.2;
      terrace(x / 2, mid, passageWidth + 0.45, run, floor);
      box('wall', x / 2, floor + 1.65, mid, passageWidth - 0.45, 3.3, run + 0.25);
      const linkRoof = createPalaceRoofGeometry({
        width: run + 1.1,
        depth: passageWidth,
        rise: 1.32,
        type: 'gable',
      });
      append('roof', linkRoof.rotateY(Math.PI / 2).translate(x / 2, floor + 3.44, mid));
      rail('trim', [x / 2, floor + 4.86, rearFront - 0.8], [x / 2, floor + 4.86, back + 0.8], 0.1);
    }
  }
  block.dispose();
  post.dispose();
}
