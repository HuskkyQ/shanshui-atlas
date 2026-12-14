import * as THREE from 'three';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

export function addBaoheHallRoof(
  { width, depth, lowerEave, lowerRise, upperEave, upperRise, drumWidth, drumDepth },
  append,
) {
  const upperWidth = width * 0.8;
  const upperDepth = depth * 0.8;
  const upperShoulder = upperRise * 0.34;
  const ridgeHalf = upperWidth * 0.36;
  const shoulderDepth = upperDepth * 0.25;
  const steps = 32;
  const lower = createPalaceSkirtGeometry({
    width,
    depth,
    innerWidth: drumWidth,
    innerDepth: drumDepth,
    rise: lowerRise,
    steps,
  });
  const upper = createPalaceRoofGeometry({
    width: upperWidth,
    depth: upperDepth,
    rise: upperRise,
    type: 'gableHip',
    steps,
  });
  const curve = (t) => 0.18 * t + 0.82 * t * t;
  const ball = new THREE.SphereGeometry(1, 8, 6);

  function appendShell(geometry, elevation, hasGables) {
    const mesh = geometry.index ? geometry.toNonIndexed() : geometry;
    const { position, normal, uv } = mesh.attributes;
    const batches = {
      roof: { position: [], normal: [], uv: [] },
      'bracket-dark': { position: [], normal: [], uv: [] },
      'zhonghe-paint': { position: [], normal: [], uv: [] },
    };
    for (let i = 0; i < position.count; i += 3) {
      const ax = position.getX(i);
      const bx = position.getX(i + 1);
      const cx = position.getX(i + 2);
      const az = position.getZ(i);
      const crossY =
        (position.getZ(i + 1) - az) * (cx - ax) - (bx - ax) * (position.getZ(i + 2) - az);
      const gable =
        hasGables &&
        ax === bx &&
        ax === cx &&
        Math.abs(Math.abs(ax) - ridgeHalf) < 0.001 &&
        Math.min(position.getY(i), position.getY(i + 1), position.getY(i + 2)) >=
          upperShoulder - 0.001;
      const batch = batches[gable ? 'zhonghe-paint' : crossY > 1e-8 ? 'roof' : 'bracket-dark'];
      for (let vertex = i; vertex < i + 3; vertex++) {
        batch.position.push(
          position.getX(vertex),
          position.getY(vertex) + elevation,
          position.getZ(vertex),
        );
        batch.normal.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex));
        batch.uv.push(uv.getX(vertex), uv.getY(vertex));
      }
    }
    for (const [kind, batch] of Object.entries(batches)) {
      if (batch.position.length === 0) continue;
      const part = new THREE.BufferGeometry();
      part.setAttribute('position', new THREE.Float32BufferAttribute(batch.position, 3));
      part.setAttribute('normal', new THREE.Float32BufferAttribute(batch.normal, 3));
      part.setAttribute('uv', new THREE.Float32BufferAttribute(batch.uv, 2));
      append(kind, part);
    }
    if (mesh !== geometry) mesh.dispose();
  }

  function tube(kind, points, radius, segments = 12) {
    append(
      kind,
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 5, false),
    );
  }

  function bead(kind, point, width, height, depth) {
    append(kind, ball.clone().scale(width, height, depth).translate(point.x, point.y, point.z));
  }

  function addTileCourses(
    outerWidth,
    outerDepth,
    innerWidth,
    innerDepth,
    elevation,
    rise,
    upperRise = 0,
  ) {
    for (const side of [false, true]) {
      const outerAcross = (side ? outerDepth : outerWidth) / 2;
      const innerAcross = (side ? innerDepth : innerWidth) / 2;
      const outerRun = (side ? outerWidth : outerDepth) / 2;
      const innerRun = (side ? innerWidth : innerDepth) / 2;
      const count = Math.ceil((outerAcross * 2) / 0.36);
      for (const sign of [-1, 1]) {
        const eave = [];
        for (let i = 0; i <= count; i++) {
          const across = outerAcross * ((2 * i) / count - 1);
          const end = Math.min(1, (outerAcross - Math.abs(across)) / (outerAcross - innerAcross));
          const pointAt = (t, lift = 0) => {
            const run = THREE.MathUtils.lerp(outerRun, innerRun, t) * sign;
            const s = across / THREE.MathUtils.lerp(outerAcross, innerAcross, t);
            const y =
              elevation +
              rise * curve(t) +
              (rise + upperRise) * 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5 +
              lift;
            return new THREE.Vector3(side ? run : across, y, side ? across : run);
          };
          const start = pointAt(0);
          eave.push(start);
          bead('tile', pointAt(0, 0.065), 0.105, 0.085, 0.105);
          if (end > 0.02) {
            const course = Array.from({ length: 9 }, (_, j) => pointAt((end * j) / 8, 0.036));
            if (upperRise && !side && end === 1) {
              for (let j = 1; j <= 8; j++) {
                const t = j / 8;
                course.push(
                  new THREE.Vector3(
                    across,
                    elevation + rise + upperRise * curve(t) + 0.036,
                    sign * innerRun * (1 - t),
                  ),
                );
              }
            }
            tube('tile', course, 0.068, 16);
          }
          if (i % 2 === 0 && end > 0.15) {
            const length = Math.min(end, upperRise ? 0.64 : 0.73);
            tube(
              'bracket-dark',
              [pointAt(0, -0.2), pointAt(length / 2, -0.21), pointAt(length, -0.2)],
              0.085,
              5,
            );
          }
        }
        tube('trim', eave, 0.092, count);
      }
    }
  }

  function addHipRidges(hips, elevation, eaveHips) {
    hips.forEach((line, index) => {
      const points = line.map(([x, y, z]) => new THREE.Vector3(x, elevation + y + 0.07, z));
      const path = new THREE.CatmullRomCurve3(points);
      append('gold', new THREE.TubeGeometry(path, 24, 0.1, 5, false));
      if (!eaveHips.includes(index)) return;
      for (let i = 0; i < 9; i++) {
        const point = path.getPointAt(0.04 + i * 0.039);
        const size = i === 8 ? 0.22 : 0.123;
        point.y += size * 0.72;
        bead('gold', point, size * 0.78, size * 1.46, size);
      }
    });
  }

  appendShell(lower, lowerEave, false);
  appendShell(upper, upperEave, true);
  addTileCourses(width, depth, drumWidth, drumDepth, lowerEave, lowerRise);
  addTileCourses(
    upperWidth,
    upperDepth,
    ridgeHalf * 2,
    shoulderDepth * 2,
    upperEave,
    upperShoulder,
    upperRise - upperShoulder,
  );
  addHipRidges(lower.userData.profile.hips, lowerEave, [0, 1, 2, 3]);
  addHipRidges(upper.userData.profile.hips, upperEave, [0, 1, 4, 5]);

  const ridgeY = upperEave + upperRise;
  tube(
    'gold',
    [
      new THREE.Vector3(-ridgeHalf, ridgeY + 0.12, 0),
      new THREE.Vector3(ridgeHalf, ridgeY + 0.12, 0),
    ],
    0.19,
    4,
  );
  for (const sign of [-1, 1]) {
    const x = sign * ridgeHalf;
    const curl = [
      [x - sign * 0.54, ridgeY + 0.13],
      [x + sign * 0.24, ridgeY + 0.28],
      [x + sign * 0.56, ridgeY + 0.76],
      [x + sign * 0.42, ridgeY + 1.32],
      [x + sign * 0.04, ridgeY + 1.47],
      [x - sign * 0.12, ridgeY + 1.16],
    ].map(([u, y]) => new THREE.Vector3(u, y, 0));
    tube('gold', curl, 0.24, 16);
    bead('gold', curl[1], 0.46, 0.38, 0.31);
  }
  lower.dispose();
  upper.dispose();
  ball.dispose();
}
