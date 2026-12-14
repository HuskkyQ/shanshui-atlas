import * as THREE from 'three';

// Local courtyard accents for the east/west palace compounds.  The hall,
// terrace, stairs and rails stay in the architecture owner; this file only
// adds the low paving and the documented landmark objects in front of them.
export function addSidePalaceCourtyard(spec, append, detail) {
  const { width, depth, baseHeight: floor, frontDeck: deck, courtDepth } = spec;
  const deckFront = depth * 0.4 + deck;
  const front = deckFront + 0.05;
  const courtZ = front + courtDepth / 2;
  const block = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 12);

  function box(kind, x, y, z, w, h, d, yaw = 0) {
    append(kind, block.clone().scale(w, h, d).rotateY(yaw).translate(x, y, z));
  }
  function cylinderPart(kind, x, y, z, radius, height, radial = 12) {
    const geometry = radial === 12 ? cylinder.clone() : new THREE.CylinderGeometry(1, 1, 1, radial);
    append(kind, geometry.scale(radius, height, radius).translate(x, y, z));
  }
  function paving(kind, x, z, w, d, y = 0.035) {
    box(kind, x, y, z, w, 0.07, d);
  }
  function incense(x, y, z, scale) {
    cylinderPart('qianqing-bronze-dark', x, y + 0.15 * scale, z, 0.79 * scale, 0.3 * scale);
    cylinderPart('qianqing-bronze', x, y + 0.64 * scale, z, 0.53 * scale, 0.72 * scale, 10);
    cylinderPart('qianqing-bronze-dark', x, y + 1.0 * scale, z, 0.65 * scale, 0.16 * scale, 10);
    cylinderPart('qianqing-bronze', x, y + 1.2 * scale, z, 0.39 * scale, 0.3 * scale, 10);
    cylinderPart('qianqing-bronze-dark', x, y + 1.44 * scale, z, 0.1 * scale, 0.18 * scale, 8);
  }
  function basin(x, z, r) {
    cylinderPart('platform-body', x, 0.19, z, r * 0.83, 0.36);
    const profile = [
      [0.49, 0.29],
      [0.73, 0.43],
      [1, 0.97],
      [0.96, 1.05],
      [0.84, 1.01],
      [0.67, 0.52],
      [0, 0.4],
    ];
    const shape = new THREE.LatheGeometry(
      profile.map(([a, b]) => new THREE.Vector2(a * r, b * r)),
      16,
    );
    append('qianqing-bronze', shape.translate(x, 0, z));
  }
  const round = new THREE.IcosahedronGeometry(1, 1);
  function rounded(kind, x, y, z, w, h, d, tilt = 0) {
    append(kind, round.clone().scale(w, h, d).rotateX(tilt).translate(x, y, z));
  }
  function cypress(x, z, scale) {
    cylinderPart('shunzhen-trunk', x, 1.55 * scale, z, 0.21 * scale, 3.1 * scale, 8);
    for (const [dx, dz, y, r] of [
      [0, 0, 3.0, 1.44],
      [0.57, -0.44, 3.61, 1.25],
      [-0.54, 0.45, 3.8, 1.24],
      [0.08, -0.12, 4.92, 0.8],
    ])
      rounded(
        'shunzhen-leaves',
        x + dx * scale,
        y * scale,
        z + dz * scale,
        r * scale,
        r * 0.92 * scale,
        r * 0.87 * scale,
      );
  }

  // Quiet stone paving establishes the court without covering the route or
  // recreating the hall's platform.
  const edge = Math.max(2.8, width * 0.42);
  paving('side-palace-court', 0, courtZ, edge * 2, courtDepth, 0.025);
  paving('platform-paving', 0, courtZ, width * 0.13, courtDepth - 0.13, 0.038);
  for (const side of [-1, 1]) {
    paving('platform-trim', side * (edge - 0.24), courtZ, 0.18, courtDepth - 0.25, 0.09);
  }
  detail(() => {
    for (let z = front + 1.4; z < front + courtDepth - 0.6; z += 2.15)
      paving('platform-relief', 0, z, edge * 2 - 0.44, 0.045, 0.083);
  });

  switch (spec.id) {
    case 'cining-palace': {
      // The Cining forecourt is documented with four gilt-bronze incense
      // burners on the moon platform. Keep the middle passage clear.
      const z = deckFront - 2.8;
      for (const x of [-width * 0.31, -width * 0.12, width * 0.12, width * 0.31])
        detail(() => incense(x, floor, z, 0.95));
      detail(() => {
        for (const side of [-1, 1]) basin(side * width * 0.28, front + 3.1, 0.88);
      });
      break;
    }
    case 'fengxian-hall': {
      detail(() => {
        for (const side of [-1, 1]) basin(side * 6.2, front + 2.7, 1.15);
      });
      break;
    }
    case 'chuxiu-palace': {
      // The official palace description calls out bronze dragons/deer and two
      // ancient cypresses below the south facade. They sit off the walk.
      const z = front + 1.3;
      detail(() => {
        for (const side of [-1, 1]) {
          const x = side * width * 0.3;
          box('platform-body', x, 0.23, z, 0.98, 0.43, 1.62);
          rounded('qianqing-bronze-dark', x, 1.1, z, 0.26, 0.32, 0.53);
          rounded('qianqing-bronze', x, 1.39, z + 0.32, 0.16, 0.37, 0.18, 0.56);
          rounded('qianqing-bronze', x, 1.64, z + 0.53, 0.18, 0.17, 0.24);
          for (const leg of [-1, 1])
            for (const foot of [-1, 1])
              box('qianqing-bronze-dark', x + leg * 0.18, 0.75, z + foot * 0.31, 0.1, 0.62, 0.11);
          if (side > 0) {
            for (const antler of [-1, 1])
              box('qianqing-bronze', x + antler * 0.13, 1.87, z + 0.47, 0.056, 0.32, 0.052);
          } else {
            rounded('qianqing-bronze', x, 1.22, z - 0.53, 0.11, 0.39, 0.17, -0.5);
          }
        }
        cypress(-width * 0.43, front + courtDepth * 0.59, 1.62);
        cypress(width * 0.43, front + courtDepth * 0.59, 1.43);
      });
      break;
    }
    case 'yikun-palace': {
      // Small bronze furnishings flank the central approach, matching the
      // restrained court objects visible in the palace reference photos.
      const z = deckFront - 0.9;
      detail(() => {
        for (const x of [-width * 0.31, width * 0.31]) incense(x, floor, z, 1.24);
      });
      break;
    }
    case 'shoukang-palace': {
      // Three parallel stone bands register the three-ramp court while staying
      // flush with the ground; the actual ramp and stair bodies remain owned
      // by the main architecture module.
      const z = front + courtDepth * 0.54;
      for (const x of [-width * 0.26, 0, width * 0.26])
        paving('platform-trim', x, z, width * 0.17, 2.1, 0.09);
      break;
    }
    case 'changchun-palace': {
      // Changchun's south connection is represented only by asymmetric side
      // paving; no stage roof is invented where the exact adjacent roof is
      // not part of this localized spec.
      paving(
        'platform-body',
        -width * 0.34,
        front + courtDepth * 0.55,
        width * 0.23,
        courtDepth * 0.42,
        0.09,
      );
      paving(
        'platform-body',
        width * 0.22,
        front + courtDepth * 0.72,
        width * 0.15,
        courtDepth * 0.24,
        0.09,
      );
      break;
    }
    default:
      break;
  }
}
