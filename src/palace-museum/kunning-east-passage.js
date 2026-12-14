import * as THREE from 'three';

export function kunningPassagePlan(innerPost, cornerPost, front, rear) {
  const side = Math.sign(cornerPost);
  const inner = innerPost + side * 0.26;
  const outer = cornerPost - side * 0.47;
  const left = Math.min(inner, outer);
  const right = Math.max(inner, outer);
  const width = right - left;
  const center = (left + right) / 2;
  const portals = [
    { z: front, width: width - 0.62, height: 3.79, transom: 1.37 },
    side > 0
      ? { z: rear + 3.55, width: width * 0.43, height: 2.64, transom: 0, lowered: true }
      : { z: front - 3.45, width: width * 0.78, height: 3.6, transom: 1.38 },
    { z: rear, width: width * (side > 0 ? 0.78 : 0.79), height: 3.76, transom: 1.32 },
  ];
  return { side, inner, outer, left, right, width, center, portals };
}

export function addKunningPassage(
  { innerPost, cornerPost, outerFace, front, rear, floor, top },
  append,
  detail,
) {
  const { side, inner, outer, left, right, width, center, portals } = kunningPassagePlan(
    innerPost,
    cornerPost,
    front,
    rear,
  );
  const length = front - rear;
  const middle = (front + rear) / 2;
  const deck = floor + 0.11;
  const red = 'kunning-door';
  const timber = 'kunning-wood';
  const gold = 'qianqing-trim';
  const shade = 'kunning-recess';
  const stone = 'zhonghe-brick';
  const template = new THREE.BoxGeometry();

  function put(kind, x, y, z, w, h, d) {
    append(kind, template.clone().scale(w, h, d).translate(x, y, z));
  }

  function transom(x, y, z, w, h, direction) {
    put(gold, x, y, z, w, h, 0.031);
    put(timber, x, y, z + direction * 0.024, w - 0.08, h - 0.08, 0.036);
    const latticeWidth = w - 0.2;
    const latticeHeight = h - 0.2;
    put(shade, x, y, z + direction * 0.045, latticeWidth, latticeHeight, 0.02);
    detail(() => {
      const halfW = latticeWidth / 2;
      const halfH = latticeHeight / 2;
      for (const sign of [-1, 1]) {
        for (let offset = -halfW - halfH + 0.1; offset < halfW + halfH; offset += 0.14) {
          const x0 = Math.max(-halfW, -halfH - offset);
          const x1 = Math.min(halfW, halfH - offset);
          append(
            'kunning-lattice',
            template
              .clone()
              .scale((x1 - x0) * Math.SQRT2, 0.021, 0.023)
              .rotateZ((sign * Math.PI) / 4)
              .translate(
                x + (x0 + x1) / 2,
                y + sign * ((x0 + x1) / 2 + offset),
                z + direction * 0.064,
              ),
          );
        }
      }
    });
  }

  function portal(z, opening, height, transomHeight = 0, crown = top) {
    const head = deck + height;
    const jamb = (width - opening) / 2;
    for (const sign of [-1, 1]) {
      put(red, center + (sign * (opening + jamb)) / 2, (deck + head) / 2, z, jamb, height, 0.31);
      for (const face of [-1, 1])
        put(
          gold,
          center + (sign * (opening + 0.035)) / 2,
          (deck + head) / 2,
          z + face * 0.166,
          0.037,
          height,
          0.026,
        );
    }
    put(red, center, (head + crown) / 2, z, width, crown - head, 0.31);
    put(gold, center, head + 0.019, z + 0.166, opening + 0.073, 0.038, 0.026);
    put(gold, center, head + 0.019, z - 0.166, opening + 0.073, 0.038, 0.026);
    if (crown < top) {
      for (const direction of [-1, 1]) {
        const face = z + direction * 0.165;
        const panels = [-1, 1].map((sign) => ({
          x: center + (sign * (opening + jamb)) / 2,
          y: (deck + crown) / 2,
          w: jamb - 0.33,
          h: crown - deck - 0.5,
        }));
        panels.push({ x: center, y: head + (crown - head) * 0.58, w: opening - 0.26, h: 0.36 });
        for (const { x, y, w, h } of panels) {
          for (const sign of [-1, 1]) {
            put(gold, x + (sign * w) / 2, y, face, 0.027, h, 0.025);
            put(gold, x, y + (sign * h) / 2, face, w, 0.027, 0.025);
          }
        }
      }
    }
    if (transomHeight > 0) {
      const panelWidth = (opening - 0.24) / 2;
      for (const direction of [-1, 1]) {
        for (const sign of [-1, 1])
          transom(
            center + (sign * (panelWidth + 0.22)) / 2,
            head + 0.37 + transomHeight / 2,
            z + direction * 0.17,
            panelWidth,
            transomHeight,
            direction,
          );
      }
    }
  }

  const frontOpening = portals[0].width;
  for (const { z, width: opening, height, transom, lowered } of portals)
    portal(z, opening, height, transom, lowered ? top - 0.78 : top);

  put('wall', outer + side * 0.22, (floor + top) / 2, 0, 0.44, top - floor, outerFace * 2);
  put('wall', inner - side * 0.15, (floor + top) / 2, middle, 0.3, top - floor, length);
  for (const [x, sign] of [
    [left, 1],
    [right, -1],
  ]) {
    put(
      'qianqing-passage-wall',
      x + sign * 0.022,
      (floor + top) / 2,
      middle,
      0.042,
      top - floor,
      length - 0.035,
    );
    put(stone, x + sign * 0.055, floor + 0.5, middle, 0.065, 1, length - 0.04);
    put('kunning-passage-panel', x + sign * 0.061, floor + 2.67, middle, 0.05, 3.21, length - 0.15);
    put(
      'kunning-passage-display',
      x + sign * 0.09,
      floor + 1.53,
      middle,
      0.039,
      0.82,
      length - 0.22,
    );
    for (const t of [0.08, 0.39, 0.68, 0.92])
      put(timber, x + sign * 0.073, (deck + top) / 2, front - length * t, 0.093, top - deck, 0.11);
    put(timber, x + sign * 0.064, floor + 1.06, middle, 0.09, 0.09, length - 0.04);
  }
  const returnLength = outerFace - front;
  const returnCenter = (outerFace + front) / 2;
  const wallBase = floor + 1.34;
  put(
    'kunning-end-panel',
    outer - side * 0.042,
    (wallBase + top) / 2,
    returnCenter,
    0.055,
    top - wallBase,
    returnLength,
  );
  put(
    stone,
    outer - side * 0.044,
    (floor + wallBase) / 2,
    returnCenter,
    0.08,
    wallBase - floor,
    returnLength,
  );
  for (const z of [front + 0.07, outerFace - 0.09])
    put(
      'qianqing-glaze',
      outer - side * 0.081,
      (wallBase + top) / 2,
      z,
      0.025,
      top - wallBase,
      0.058,
    );
  for (const y of [wallBase + 0.032, top - 0.045])
    put('qianqing-glaze', outer - side * 0.081, y, returnCenter, 0.025, 0.06, returnLength - 0.13);

  const boardCount = Math.ceil(length / 0.24);
  const boardLength = length / boardCount;
  put(shade, center, floor + 0.04, middle, width, 0.08, length);
  for (let i = 0; i < boardCount; i++)
    put(
      'kunning-passage-floor',
      center,
      deck - 0.015,
      rear + (i + 0.5) * boardLength,
      width,
      0.03,
      boardLength - 0.012,
    );
  put(shade, center, top + 0.04, middle, width + 0.06, 0.14, length + 0.08);
  const rampLength = returnLength - 0.26;
  append(
    'qianqing-passage-paving',
    template
      .clone()
      .scale(frontOpening, 0.075, rampLength)
      .rotateX(Math.atan((deck - floor) / rampLength))
      .translate(center, (deck + floor) / 2 - 0.025, front + rampLength / 2),
  );
  put(timber, center, deck + 0.022, front, frontOpening, 0.044, 0.115);
  detail(() => {
    for (let z = rear + 0.44; z < front; z += 0.65)
      put(timber, center, top - 0.09, z, width + 0.02, 0.18, 0.13);
  });
  template.dispose();
}
