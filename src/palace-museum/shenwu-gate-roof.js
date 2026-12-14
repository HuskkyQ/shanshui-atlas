import * as THREE from 'three';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';

// 神武门的屋顶是门楼最醒目的比例锚点：下层连续围护檐，叠一层较窄的重檐庑殿。
// 尺寸采用故宫公开资料的归一化门楼尺寸；瓦当、脊饰属于可见细节，因此放在 detail 阶段。
export function addShenwuGateRoof({ width, depth, lowerY, upperY, rise }, append, detail) {
  const openingWidth = width * 0.79;
  const openingDepth = depth * 0.68;
  const lowerRise = 2.5;
  const upperWidth = width * 0.85;
  const upperDepth = depth * 0.75;

  const lower = createPalaceSkirtGeometry({
    width,
    depth,
    innerWidth: openingWidth,
    innerDepth: openingDepth,
    rise: lowerRise,
    steps: 30,
  }).translate(0, lowerY, 0);
  append('roof', lower);

  const upper = createPalaceRoofGeometry({
    width: upperWidth,
    depth: upperDepth,
    rise,
    type: 'hip',
    steps: 34,
  }).translate(0, upperY, 0);
  const top = [];
  const underside = [];
  const vertices = upper.attributes.position;
  const indices = upper.index.array;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2];
    const bx = vertices.getX(b) - vertices.getX(a);
    const bz = vertices.getZ(b) - vertices.getZ(a);
    const cx = vertices.getX(c) - vertices.getX(a);
    const cz = vertices.getZ(c) - vertices.getZ(a);
    (bz * cx - bx * cz > 0 ? top : underside).push(a, b, c);
  }
  const ceiling = upper.clone();
  ceiling.setIndex(underside);
  append('bracket-dark', ceiling);
  upper.setIndex(top);
  append('roof', upper);

  const bead = new THREE.SphereGeometry(1, 8, 5);
  const matrix = new THREE.Matrix4();
  function place(kind, x, y, z, sx, sy, sz) {
    matrix.compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion(),
      new THREE.Vector3(sx, sy, sz),
    );
    append(kind, bead.clone().applyMatrix4(matrix));
  }
  function tube(kind, points, radius) {
    append(kind, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, radius, 5, false));
  }
  function profileTube(profile, y, kind, radius) {
    for (const line of profile) {
      tube(
        kind,
        line.map(([x, yy, z]) => new THREE.Vector3(x, y + yy + 0.08, z)),
        radius,
      );
    }
  }

  // A tile roll runs from the eave toward the ridge/opening.  Sampling the
  // same quadratic rise as roof-geometry keeps each roll seated on the shell
  // instead of leaving a straight floating stripe above it.
  function tileRolls(w, d, innerW, innerD, y, roofRise) {
    const curve = (t) => 0.18 * t + 0.82 * t * t;
    for (const side of [false, true]) {
      const span = side ? d : w;
      const rows = Math.floor(span / 0.62);
      const reach = side ? w / 2 : d / 2;
      const innerSpan = side ? innerD : innerW;
      const innerReach = (side ? innerW : innerD) / 2;
      for (const sign of [-1, 1]) {
        for (let row = 0; row < rows; row++) {
          const s = (2 * (row + 0.5)) / rows - 1;
          const points = [];
          for (let i = 0; i <= 12; i++) {
            const t = (0.97 * i) / 12;
            const sideSpan = THREE.MathUtils.lerp(span, innerSpan, t);
            const sideReach = THREE.MathUtils.lerp(reach, innerReach, t);
            const u = (s * sideSpan) / 2;
            const lift = roofRise * 0.13 * Math.abs(s) ** 8 * (1 - t) ** 5;
            const localY = roofRise * curve(t) + lift + 0.075;
            points.push(
              new THREE.Vector3(
                side ? sign * sideReach : u,
                y + localY,
                side ? u : sign * sideReach,
              ),
            );
          }
          tube('tile', points, 0.048);
        }
      }
    }
  }

  // Continuous lower eave and the raised upper eave follow the sampled curves,
  // keeping the corner lift instead of approximating the roofs with straight bars.
  profileTube(lower.userData.profile.eaves, lowerY, 'trim', 0.105);
  profileTube(upper.userData.profile.eaves, upperY, 'trim', 0.12);
  profileTube(upper.userData.profile.hips, upperY, 'gold', 0.078);
  profileTube(lower.userData.profile.hips, lowerY, 'gold', 0.06);

  const ridgeY = upperY + rise;
  append(
    'trim',
    new THREE.BoxGeometry(upperWidth * 0.58, 0.12, 0.38).translate(0, ridgeY + 0.12, 0),
  );
  append(
    'gold',
    new THREE.BoxGeometry(upperWidth * 0.52, 0.075, 0.43).translate(0, ridgeY + 0.23, 0),
  );
  for (const sign of [-1, 1]) {
    const end = upperWidth * 0.29;
    tube(
      'gold',
      [
        [end - 0.3, 0.15],
        [end + 0.05, 0.32],
        [end + 0.26, 0.65],
        [end + 0.18, 0.87],
        [end - 0.02, 0.83],
      ].map(([x, y]) => new THREE.Vector3(sign * x, ridgeY + y, 0)),
      0.15,
    );
    place('gold', sign * (end - 0.24), ridgeY + 0.32, 0, 0.31, 0.27, 0.24);
  }

  detail(() => {
    tileRolls(width, depth, openingWidth, openingDepth, lowerY, lowerRise);
    tileRolls(upperWidth, upperDepth, upperWidth * 0.58, 0, upperY, rise);
    // Parallel tile-end courses are placed on the actual eave curves.  They are
    // deliberately light-weight: the roof shell carries the distant silhouette.
    for (const [profile, y, kind, spacing] of [
      [lower.userData.profile.eaves, lowerY, 'tile', 0.48],
      [upper.userData.profile.eaves, upperY, 'tile', 0.38],
    ]) {
      for (const line of profile) {
        for (let i = 1; i < line.length - 1; i += Math.max(1, Math.round(spacing / 0.34))) {
          const [x, yy, z] = line[i];
          place(kind, x, y + yy + 0.13, z, 0.11, 0.07, 0.16);
        }
      }
    }
  });
}
