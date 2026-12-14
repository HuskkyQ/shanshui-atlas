import * as THREE from 'three';
import { createPalaceRoofGeometry } from './roof-geometry.js';
import { shunzhenLayout } from './shunzhen-layout.js';
import { addWuyingPlaque } from './wuying-plaque.js';

const { northGates, sideGates, chengguang, floor, walls, wallThickness } = shunzhenLayout;

export function addShunzhenGate(spec, append, detail) {
  const block = new THREE.BoxGeometry();
  const stud = new THREE.SphereGeometry(1, 7, 5);
  const at = (geometry, point, yaw = 0) =>
    geometry.rotateY(yaw).translate(point.x - spec.center.x, 0, point.z - spec.center.z);
  for (const gate of [...northGates, ...sideGates, chengguang]) {
    const { id, width, depth, opening, threshold, ramp, open, yaw } = gate;
    const main = id === 'shunzhen-center';
    const north = Boolean(ramp);
    const pier = (width - opening) / 2;
    const jamb = opening / 2;
    const face = depth / 2;
    const openingHeight = main ? 3.35 : north ? 2.98 : 2.84;
    const lintel = threshold + openingHeight;
    const eave = lintel + (main ? 0.96 : 0.76);
    const rise = main ? 0.88 : 0.72;
    const g = (kind, geometry) => append(kind, at(geometry, gate, yaw));
    const box = (kind, x, y, z, w, h, d) =>
      g(kind, block.clone().scale(w, h, d).translate(x, y, z));
    const roofWidth = width + 0.55;
    const roofDepth = depth + (north ? 1.66 : 1.84);
    const front = roofDepth / 2;

    for (const side of [-1, 1]) {
      const x = side * (jamb + pier / 2);
      box('shunzhen-plaster', x, (floor + eave) / 2, 0, pier, eave - floor, depth);
      box('shunzhen-stone', x, floor + 0.16, 0, pier + 0.26, 0.32, depth + 0.23);
      box('shunzhen-paving-light', x, floor + 0.365, 0, pier + 0.13, 0.09, depth + 0.14);
      for (const direction of [-1, 1]) {
        const z = direction * (face + 0.03);
        const frameH = lintel - floor - 0.41;
        for (const offset of [-1, 1]) {
          box(
            'shunzhen-glaze-gold',
            x + offset * (pier / 2 - 0.08),
            floor + 0.42 + frameH / 2,
            z,
            0.13,
            frameH,
            0.105,
          );
        }
        box('shunzhen-glaze-gold', x, lintel - 0.035, z, pier, 0.16, 0.07);
        box('shunzhen-glaze-gold', x, floor + 0.47, z, pier, 0.11, 0.07);
        for (const horizontal of [-1, 1]) {
          for (const vertical of [-1, 1]) {
            const left = x + horizontal * (pier / 2 - 0.15);
            const cornerY = vertical > 0 ? floor + 0.51 : lintel - 0.105;
            const reach = Math.min(0.56, pier * 0.36);
            const corner = new THREE.Shape()
              .moveTo(left, cornerY)
              .lineTo(left - horizontal * reach, cornerY)
              .quadraticCurveTo(
                left - horizontal * reach * 0.36,
                cornerY + vertical * 0.18,
                left,
                cornerY + vertical * 0.51,
              );
            corner.closePath();
            g(
              'shunzhen-glaze-gold',
              new THREE.ExtrudeGeometry(corner, {
                depth: 0.024,
                bevelEnabled: false,
                curveSegments: 6,
              }).translate(0, 0, direction * (face + 0.068) - 0.012),
            );
            detail(() => {
              for (let row = 0; row < 4; row++) {
                for (let column = 0; column < 4 - row; column++) {
                  g(
                    'shunzhen-terracotta',
                    stud
                      .clone()
                      .scale(0.028, 0.028, 0.017)
                      .translate(
                        left - horizontal * reach * (0.13 + 0.16 * column),
                        cornerY + vertical * (0.075 + 0.078 * row),
                        direction * (face + 0.084),
                      ),
                  );
                }
              }
            });
          }
        }
      }
    }
    if (ramp) {
      box(
        'shunzhen-stone',
        0,
        (threshold + floor) / 2,
        0,
        opening,
        threshold - floor,
        depth + 0.01,
      );
      for (const side of [-1, 1]) {
        const run = side < 0 ? ramp.north : ramp.south;
        const rise = threshold - floor;
        const profile = new THREE.Shape()
          .moveTo(side * face, floor)
          .lineTo(side * face, threshold)
          .lineTo(side * (face + run), floor);
        profile.closePath();
        const slab = new THREE.ExtrudeGeometry(profile, { depth: opening, bevelEnabled: false });
        g('shunzhen-stone', slab.rotateY(-Math.PI / 2).translate(jamb, 0, 0));
        const rampLength = Math.hypot(run, rise);
        const tilt = side * Math.atan2(rise, run);
        const midway = side * (face + run / 2);
        for (const rim of [-1, 1]) {
          g(
            'shunzhen-paving-light',
            block
              .clone()
              .scale(0.17, 0.085, rampLength)
              .rotateX(tilt)
              .translate(rim * (jamb + 0.055), floor + rise / 2 + 0.017, midway),
          );
        }
        detail(() => {
          for (let row = 1; row < 8; row++) {
            const progress = row / 8;
            g(
              'shunzhen-paving-dark',
              block
                .clone()
                .scale(opening - 0.06, 0.006, 0.018)
                .rotateX(tilt)
                .translate(0, threshold - progress * rise + 0.003, side * (face + progress * run)),
            );
          }
        });
      }
    }
    box(
      'shunzhen-terracotta',
      0,
      (lintel + eave - 0.13) / 2,
      0,
      width,
      eave - 0.13 - lintel,
      depth,
    );
    for (const side of [-1, 1]) {
      box('shunzhen-glaze-green', 0, lintel + 0.12, side * (face + 0.04), width + 0.04, 0.27, 0.14);
      box('shunzhen-glaze-gold', 0, lintel + 0.25, side * (face + 0.09), width, 0.055, 0.14);
      box(
        'shunzhen-glaze-green',
        0,
        eave - 0.19,
        side * (front - 0.15),
        roofWidth - 0.2,
        0.2,
        0.16,
      );
      box(
        'shunzhen-glaze-gold',
        0,
        eave - 0.31,
        side * (front - 0.15),
        roofWidth - 0.35,
        0.075,
        0.13,
      );
      box(
        'shunzhen-glaze-green',
        0,
        eave - 0.29,
        (side * (face + front)) / 2,
        roofWidth - 0.4,
        0.075,
        front - face + 0.13,
      );
    }
    const roof = createPalaceRoofGeometry({
      width: roofWidth,
      depth: roofDepth,
      rise,
      type: 'hip',
    });
    const { eaves, hips } = roof.userData.profile;
    g('shunzhen-roof', roof.translate(0, eave, 0));
    box('shunzhen-glaze-gold', 0, eave + rise + 0.055, 0, roofWidth * 0.59, 0.14, 0.16);
    for (const side of [-1, 1]) {
      g(
        'shunzhen-glaze-gold',
        stud
          .clone()
          .scale(0.16, 0.22, 0.11)
          .translate(side * roofWidth * 0.29, eave + rise + 0.13, 0),
      );
    }

    for (const side of [-1, 1]) {
      const leafWidth = jamb - 0.095;
      const leafHeight = openingHeight - 0.075;
      // Pivot the two leaves away from the walkable opening. Closed leaves
      // occupy the same hinge line and retain their exterior framing.
      const hingeX = side * (jamb - 0.05);
      const hingeZ = north ? -face + 0.34 : -face + 0.16;
      const turn = open ? (side * Math.PI) / 2 : 0;
      const leaf = (kind, geometry) =>
        g(kind, geometry.rotateY(turn).translate(hingeX, threshold, hingeZ));
      leaf(
        'shunzhen-door',
        block
          .clone()
          .scale(leafWidth, leafHeight, 0.15)
          .translate((-side * leafWidth) / 2, leafHeight / 2 + 0.025, 0),
      );
      for (const end of [-1, 1]) {
        leaf(
          'shunzhen-terracotta',
          block
            .clone()
            .scale(leafWidth, 0.09, 0.046)
            .translate(
              (-side * leafWidth) / 2,
              0.075 + ((end + 1) * (leafHeight - 0.09)) / 2,
              -0.085,
            ),
        );
      }
      leaf(
        'shunzhen-bronze',
        stud
          .clone()
          .scale(0.09, 0.13, 0.065)
          .translate(-side * (leafWidth - 0.14), leafHeight * 0.43, -0.095),
      );
      detail(() => {
        const radius = north ? 0.031 : 0.025;
        for (let column = 0; column < 9; column++) {
          for (let row = 0; row < 9; row++) {
            leaf(
              'shunzhen-bronze',
              stud
                .clone()
                .scale(radius, radius, 0.025)
                .translate(
                  -side * (0.17 + ((leafWidth - 0.29) * column) / 8),
                  0.23 + ((leafHeight - 0.45) * row) / 8,
                  -0.089,
                ),
            );
          }
        }
      });
    }

    if (main) {
      for (const side of [-1, 1]) {
        addWuyingPlaque('順貞門', 0, 0, (kind, geometry) =>
          g(
            kind,
            geometry
              .scale(0.62, 0.57, 0.65)
              .rotateY(side < 0 ? Math.PI : 0)
              .translate(0, eave - 0.42, side * (front + 0.025)),
          ),
        );
      }
    }

    detail(() => {
      if (north) {
        for (const offset of [-0.36, -0.12, 0.12, 0.36]) {
          g(
            'shunzhen-glaze-gold',
            new THREE.TorusGeometry(0.077, 0.016, 5, 12).translate(
              opening * offset,
              lintel - 0.172,
              -face - 0.059,
            ),
          );
        }
      }
      const tubes = (points, radius, kind) =>
        g(
          kind,
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(
              points.map(([x, y, z]) => new THREE.Vector3(x, y + eave + 0.035, z)),
            ),
            12,
            radius,
            6,
            false,
          ),
        );
      for (const edge of hips) tubes(edge, 0.066, 'shunzhen-glaze-gold');
      for (const edge of eaves) tubes(edge, 0.073, 'shunzhen-glaze-gold');
      const rolls = Math.floor(roofWidth / 0.22);
      for (let i = 1; i < rolls; i++) {
        const u = (2 * i) / rolls - 1;
        for (const side of [-1, 1]) {
          const row = Array.from({ length: 5 }, (_, m) => {
            const t = m / 4;
            const lift = rise * 0.13 * Math.abs(u) ** 8 * (1 - t) ** 5;
            return [
              u * roofWidth * (0.5 - 0.21 * t),
              rise * (0.18 * t + 0.82 * t * t) + lift,
              side * front * (1 - t),
            ];
          });
          tubes(row, 0.046, i % 3 === 0 ? 'shunzhen-glaze-gold' : 'shunzhen-roof');
          const [edgeX, edgeY, edgeZ] = row[0];
          g(
            'shunzhen-glaze-gold',
            stud
              .clone()
              .scale(0.066, 0.064, 0.028)
              .translate(edgeX, eave + edgeY + 0.02, edgeZ + side * 0.028),
          );
          box(
            'shunzhen-glaze-green',
            (u * (roofWidth - 0.3)) / 2,
            eave - 0.35,
            side * (front - 0.24),
            0.085,
            0.21,
            0.45,
          );
          if (i % 2 === 0)
            box(
              'shunzhen-glaze-gold',
              (u * (width - 0.1)) / 2,
              lintel + 0.145,
              side * (face + 0.128),
              0.16,
              0.12,
              0.034,
            );
        }
      }
    });
  }

  for (const [a, b] of walls) {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const yaw = Math.atan2(a.z - b.z, b.x - a.x);
    const middle = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
    append(
      'shunzhen-plaster',
      at(
        block
          .clone()
          .scale(length, 2.45, wallThickness)
          .translate(0, floor + 1.225, 0),
        middle,
        yaw,
      ),
    );
    append(
      'shunzhen-wall-skirt',
      at(
        block
          .clone()
          .scale(length, 0.24, wallThickness + 0.04)
          .translate(0, floor + 0.12, 0),
        middle,
        yaw,
      ),
    );
    append(
      'shunzhen-roof',
      at(
        createPalaceRoofGeometry({
          width: length + 0.18,
          depth: wallThickness + 0.26,
          rise: 0.29,
          type: 'gable',
          steps: 4,
        }).translate(0, floor + 2.46, 0),
        middle,
        yaw,
      ),
    );
  }
  block.dispose();
  stud.dispose();
}
