import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { qianqingGatePlatform } from './qianqing-gate-platform.js';

// Local +Z faces the courtyard. Doors and windows sit behind the eave columns.
export function addQianqingCourtRange(
  { width, depth, bays, roofType, gableEnd, gateJoin, innerCourt },
  append,
  detail,
) {
  const gate = roofType === 'gableHip';
  const floor = gate ? 0.9 : qianqingGatePlatform.galleryStair.floor;
  const blueFascia = gateJoin || innerCourt;
  const eave = gate ? (innerCourt ? 5.72 : 6.35) : 4.25;
  const rise = gate ? (innerCourt ? 3.35 : 3.9) : 2.7;
  const columnZ = depth * 0.36;
  const facadeZ = depth * 0.12;
  const half = width / 2 - (gate ? width * 0.115 : 0.3);
  // The last eave column meets the perpendicular colonnade under the valley.
  const roofSpan = (z, halfWidth = width / 2) => {
    if (!gableEnd) return [-halfWidth, halfWidth];
    const cut = gableEnd.ridgeX - (gableEnd.side * gableEnd.halfSpan * z) / (depth / 2);
    return gableEnd.side < 0 ? [cut, halfWidth] : [-halfWidth, cut];
  };
  const spanAt = (z, halfWidth = width / 2) => {
    const [left, right] = roofSpan(z, halfWidth);
    if (!gateJoin) return [left, right];
    return gateJoin.side < 0 ? [gateJoin.wallX, right] : [left, gateJoin.wallX];
  };
  const [frontLeft, frontRight] = spanAt(columnZ, half);
  const columnLeft = frontLeft + (gateJoin?.side === -1 ? 0.28 : 0);
  const columnRight = frontRight - (gateJoin?.side === 1 ? 0.28 : 0);
  const bay = (columnRight - columnLeft) / bays;
  const unit = new THREE.BoxGeometry();
  const column = new THREE.CylinderGeometry(1, 1.05, 1, 10);
  const block = (kind, x, y, z, w, h, d) =>
    append(kind, unit.clone().scale(w, h, d).translate(x, y, z));
  const course = (kind, y, z, h, d, end = spanAt(z)) =>
    block(kind, (end[0] + end[1]) / 2, y, z, end[1] - end[0], h, d);
  function slab(kind, bottom, height, halfDepth) {
    if (!gableEnd) {
      block(kind, 0, bottom + height / 2, -depth * 0.014, width, height, halfDepth * 2);
      return;
    }
    const [backLeft, backRight] = spanAt(-halfDepth);
    const [frontLeft, frontRight] = spanAt(halfDepth);
    const footprint = new THREE.Shape([
      new THREE.Vector2(backLeft, halfDepth),
      new THREE.Vector2(backRight, halfDepth),
      new THREE.Vector2(frontRight, -halfDepth),
      new THREE.Vector2(frontLeft, -halfDepth),
    ]);
    append(
      kind,
      new THREE.ExtrudeGeometry(footprint, { depth: height, bevelEnabled: false })
        .rotateX(-Math.PI / 2)
        .translate(0, bottom, 0),
    );
  }

  slab('qianqing-brick', 0, floor, depth * 0.445);
  slab('platform-trim', floor - 0.11, 0.11, depth * 0.46);
  if (gateJoin) {
    for (const y of [0.12, 0.28, 0.44]) course('rear-mortar', y, depth * 0.445, 0.038, 0.026);
  }
  course('qianqing-wall', (floor + eave) / 2, -columnZ, eave - floor, 0.34, roofSpan(-columnZ));
  for (let i = 0; i <= bays; i++) {
    const x = columnLeft + i * bay;
    // The two colonnades share one post at the inside corner.
    const atCorner = gableEnd?.side === -1 ? i === 0 : i === bays;
    if (gableEnd && !gableEnd.cornerPost && atCorner) continue;
    const radius = gate ? 0.28 : 0.19;
    block('stone', x, floor + 0.095, columnZ, radius * 2.8, 0.19, radius * 2.8);
    append(
      gateJoin ? 'qianqing-rear-column' : 'qianqing-column',
      column
        .clone()
        .scale(radius, eave - floor, radius)
        .translate(x, (floor + eave) / 2, columnZ),
    );
    block('paint', x, eave - 0.5, columnZ, radius * 3.3, 0.27, radius * 2.8);
    block('qianqing-trim', x, eave - 0.43, columnZ + 0.23, radius * 2.1, 0.08, 0.08);
  }
  slab('bracket-dark', eave - 0.27, 0.28, depth * 0.435);
  course(blueFascia ? 'qianqing-gallery-blue' : 'paint', eave - 0.31, columnZ, 0.39, 0.39);
  course('qianqing-trim', eave - 0.38, columnZ + 0.21, 0.06, 0.08);

  for (let i = 0; i < bays; i++) {
    const x = columnLeft + (i + 0.5) * bay;
    const door = gate ? i === 1 : i % 4 === 1;
    const opening = bay - (gate ? 0.46 : 0.29);
    const head = eave - 0.82;
    const sill = door ? floor : floor + 0.78;
    block('qianqing-wall', x, (floor + head) / 2, facadeZ - 0.11, bay, head - floor, 0.3);
    block('qianqing-wood', x, (sill + head) / 2, facadeZ + 0.08, opening, head - sill, 0.18);
    block(
      door ? 'qianqing-door' : blueFascia ? 'qianqing-gallery-glazing' : 'screen',
      x,
      (sill + head) / 2,
      facadeZ + 0.18,
      opening * 0.93,
      head - sill - 0.14,
      0.075,
    );
    for (let j = 1; j <= (door ? 1 : 7); j++) {
      const offset = door ? 0 : (j / 8 - 0.5) * opening;
      block(
        'qianqing-column',
        x + offset,
        (sill + head) / 2,
        facadeZ + 0.24,
        0.07,
        head - sill,
        0.058,
      );
    }
    if (!door) {
      block('qianqing-brick', x, floor + 0.36, facadeZ + 0.13, opening, 0.72, 0.17);
      if (blueFascia) {
        for (let row = 1; row < 7; row++)
          block(
            'qianqing-wood',
            x,
            sill + ((head - sill) * row) / 7,
            facadeZ + 0.24,
            opening * 0.93,
            0.055,
            0.06,
          );
      } else {
        block(
          'qianqing-trim',
          x,
          sill + (head - sill) * 0.62,
          facadeZ + 0.25,
          opening,
          0.063,
          0.07,
        );
      }
    } else {
      const tread = 0.29;
      const steps = gate ? 5 : 3;
      for (let j = 1; j <= steps; j++) {
        const y = floor * (j / steps);
        block(
          'qianqing-tread',
          x,
          y / 2,
          depth * 0.445 + (steps - j + 0.5) * tread,
          opening,
          y,
          tread,
        );
      }
    }
  }
  if (gableEnd) {
    const [left, right] = spanAt(facadeZ, half);
    const end = gableEnd.side < 0 ? [left, columnLeft] : [columnRight, right];
    course(
      'qianqing-wall',
      (floor + eave - 0.82) / 2,
      facadeZ - 0.11,
      eave - 0.82 - floor,
      0.3,
      end,
    );
  }
  if (gate && innerCourt) {
    for (const side of [-1, 1]) {
      const w = bay * 0.98;
      const z = depth * 0.445;
      block('platform-rails', side * bay, floor + 0.12, z, w, 0.24, 0.23);
      block('platform-rails', side * bay, floor + 0.5, z, w, 0.115, 0.19);
      for (const x of [-0.44, 0, 0.44])
        block('platform-rails', (side + x) * bay, floor + 0.43, z, 0.19, 0.86, 0.22);
    }
  }
  if (gate) block('qianqing-plaque', 0, eave - 0.72, columnZ + 0.23, bay * 0.47, 0.43, 0.15);

  const roof = createPalaceRoofGeometry({
    width,
    depth,
    rise,
    type: roofType,
    steps: 10,
    gableEnd,
  });
  append('roof', roof.translate(0, eave, 0));
  const ridgeWidth = gate ? width * 0.72 : width;
  course('trim', eave + rise + 0.02, 0, 0.16, 0.23, roofSpan(0, ridgeWidth / 2));
  course(
    'trim',
    eave + 0.03,
    depth / 2,
    0.13,
    0.14,
    roofSpan(depth / 2, width * (gate ? 0.445 : 0.5)),
  );
  if (gateJoin) {
    const { hips } = roof.userData.profile;
    detail(() => {
      const tileEnd = new THREE.SphereGeometry(1, 8, 5);
      const tileCourse = (kind, points, radius, segments) =>
        append(
          kind,
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 5, false),
        );
      const tileRows = Math.ceil(width / 0.43);
      for (const side of [-1, 1]) {
        for (let i = 0; i < tileRows; i++) {
          const points = Array.from({ length: 9 }, (_, j) => {
            const t = j / 8;
            const z = side * (depth / 2) * (1 - t);
            const [left, right] = roofSpan(z);
            return new THREE.Vector3(
              THREE.MathUtils.lerp(left, right, (i + 0.5) / tileRows),
              eave + rise * (0.18 * t + 0.82 * t * t) + 0.037,
              z,
            );
          });
          tileCourse('tile', points, 0.052, 10);
          const { x, y, z } = points[0];
          append(
            'trim',
            tileEnd
              .clone()
              .scale(0.081, 0.075, 0.08)
              .translate(x, y - 0.024, z),
          );
        }
      }
      const end = gateJoin.side < 0 ? 0 : 1;
      for (const line of [hips[end], hips[end + 2]]) {
        tileCourse(
          'trim',
          line.map(([x, y, z]) => new THREE.Vector3(x, eave + y + 0.068, z)),
          0.085,
          16,
        );
      }
      const tipX = gateJoin.side * (width / 2 - 0.09);
      tileCourse(
        'trim',
        [
          new THREE.Vector3(tipX - gateJoin.side * 0.53, eave + rise, 0),
          new THREE.Vector3(tipX, eave + rise + 0.12, 0),
          new THREE.Vector3(tipX - gateJoin.side * 0.05, eave + rise + 0.38, 0),
        ],
        0.12,
        10,
      );
      tileEnd.dispose();
    });
  }
  if (gate) {
    for (const side of [-1, 1]) {
      const x = (side * ridgeWidth) / 2;
      block('trim', x, eave + rise + 0.22, 0, 0.24, 0.45, 0.31);
    }
  }
  unit.dispose();
  column.dispose();
}
