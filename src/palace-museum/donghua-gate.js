import * as THREE from 'three';
import { addQianqingPaintedBeam } from './qianqing-palace-paint.js';
import { createPalaceRoofGeometry, createPalaceSkirtGeometry } from './roof-geometry.js';
import { donghuaGround, donghuaPlatformDepth, donghuaPlatformHeight, donghuaPlatformLength } from './donghua-gate-layout.js';

const portals = [
  { x: -9.15, width: 5.55, spring: 3.32, rise: 2.11, lintel: 5.54 },
  { x: 0, width: 6.20, spring: 3.48, rise: 2.39, lintel: 6.12 },
  { x: 9.15, width: 5.55, spring: 3.32, rise: 2.11, lintel: 5.54 },
];

export function addSideCityGate(spec, append, detail) {
  const west = spec.variant === 'xihua-gate';
  const half = donghuaPlatformDepth / 2;
  const span = donghuaPlatformLength;
  const deck = donghuaPlatformHeight;
  const masonryTop = deck - 0.12;
  const recess = 4.1;
  const timber = new THREE.CylinderGeometry(1, 1.07, 1, 14);
  const block = new THREE.BoxGeometry();
  const box = (kind, x, y, z, w, h, d, yaw = 0) =>
    append(kind, block.clone().scale(w, h, d).translate(x, y, z).rotateY(yaw));
  const line = (kind, points, radius) => {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    append(kind, new THREE.TubeGeometry(path, Math.max(8, points.length * 2), radius, 6));
  };

  const edges = [-span / 2, ...portals.flatMap(({ x, width }) => [x - width / 2, x + width / 2]), span / 2];
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i], b = edges[i + 1];
    box('wall', (a + b) / 2, masonryTop / 2, 0, b - a, masonryTop, donghuaPlatformDepth);
    for (const side of [-1, 1]) {
      for (const [y, h, lip] of [[0.13, 0.25, 0.19], [0.39, 0.27, 0.105], [0.61, 0.15, 0.19]]) {
        box(y === 0.39 ? 'platform-body' : 'platform-trim', (a + b) / 2, donghuaGround + y,
          side * (half + lip / 2), b - a, h, lip);
      }
    }
  }

  for (const { x, width, spring, rise, lintel } of portals) {
    const radius = width / 2;
    const arc = Array.from({ length: 25 }, (_, i) => {
      const angle = Math.PI * i / 24;
      return [radius * Math.cos(angle), donghuaGround + spring + rise * Math.sin(angle)];
    });
    const profile = new THREE.Shape([
      new THREE.Vector2(-radius, masonryTop), new THREE.Vector2(radius, masonryTop),
      ...arc.map(([a, y]) => new THREE.Vector2(a, y)),
    ]);
    append('wall', new THREE.ExtrudeGeometry(profile, { depth: donghuaPlatformDepth - recess, bevelEnabled: false })
      .translate(x, 0, -half));
    line('platform-trim', arc.map(([a, y]) => [x + a, y, -half - 0.024]), 0.105);
    const y = donghuaGround + lintel;
    box('wall', x, (masonryTop + y) / 2, half - recess / 2, width, masonryTop - y, recess);
    box('qianqing-trim', x, y + 0.19, half + 0.08, width + 1.8, 0.36, 0.23);
    box('rear-brick', x, donghuaGround - 0.04, 0, width, 0.08, donghuaPlatformDepth);

    const leafWidth = width / 2 - 0.055;
    const leafHeight = lintel - 0.1;
    const leafZ = half - 2.12;
    for (const side of [-1, 1]) {
      const lx = x + side * (width / 4);
      const hinge = x + side * (radius - 0.037);
      function leafPart(kind, part) {
        if (x === 0) part.translate(-hinge, 0, -leafZ).rotateY(-side * Math.PI / 2).translate(hinge, 0, leafZ);
        append(kind, part);
      }
      leafPart('qianqing-palace-door', block.clone().scale(leafWidth, leafHeight, 0.25)
        .translate(lx, donghuaGround + leafHeight / 2, leafZ));
      leafPart('trim', block.clone().scale(0.19, 0.25, 0.10)
        .translate(x + side * 0.29, donghuaGround + 2.1, leafZ + 0.17));
      detail(() => {
        // The outer leaves carry 72 heads each in eight columns by nine rows.
        const stud = new THREE.SphereGeometry(0.078, 9, 6).scale(1, 1, 0.72);
        for (let col = 0; col < 8; col++) {
          for (let row = 0; row < 9; row++) {
            leafPart('donghua-door-stud', stud.clone().translate(
              lx + leafWidth * ((col + 1) / 9 - 0.5),
              donghuaGround + leafHeight * (0.11 + row * 0.096),
              leafZ + 0.143,
            ));
          }
        }
        stud.dispose();
      });
    }
  }

  box('platform-paving', 0, deck - 0.06, 0, span, 0.12, donghuaPlatformDepth);
  if (!west) {
    box('rear-brick', 0, deck + 0.44, -half + 0.28, span, 0.88, 0.46);
    box('platform-trim', 0, deck + 0.91, -half + 0.28, span, 0.1, 0.56);
    box('rear-brick', 0, deck + 0.31, half - 0.28, span, 0.62, 0.46);
    for (let i = 0; i < 23; i++)
      box('rear-brick-shade', (i + 0.5) * span / 23 - span / 2, deck + 0.85, half - 0.28,
        span * 0.56 / 23, 0.49, 0.47);
  }

  const floor = deck + 0.48;
  const posts = [-18.9, -11.5, -4.05, 4.05, 11.5, 18.9];
  const lowerY = floor + 6.21;
  const upperY = lowerY + 4.1;
  box('platform-body', 0, floor - 0.27, 0, 42.2, 0.42, 16.08);
  box('platform-trim', 0, floor - 0.07, 0, 42.6, 0.14, 16.30);
  box('qianqing-wood', 0, upperY - 1.95, 0, 34.2, 3.83, 12.25);
  function facade(postsAtFace, z, turn, front) {
    for (const x of postsAtFace) {
      append('qianqing-palace-column', timber.clone().scale(0.265, lowerY - floor - 0.92, 0.265)
        .translate(x, (lowerY + floor - 0.92) / 2, z).rotateY(turn));
      box('platform-trim', x, floor + 0.09, z, 0.68, 0.18, 0.63, turn);
    }
    addQianqingPaintedBeam(append, detail, {
      posts: postsAtFace, y: lowerY - 1.02, z: z + 0.09, height: 0.58, turn,
    });
    const span = postsAtFace.at(-1) - postsAtFace[0];
    box('bracket-dark', 0, lowerY - 0.2, z + 0.20, span + 0.82, 0.38, 0.98, turn);
    detail(() => {
      const count = Math.ceil(span / 0.85);
      for (let i = 0; i <= count; i++) {
        const x = span * (i / count - 0.5);
        for (let layer = 0; layer < 3; layer++)
          box(layer % 2 ? 'qianqing-blue' : 'qianqing-paint', x, lowerY - 0.64 + layer * 0.19,
            z + 0.2 + 0.11 * layer, 0.25 + 0.13 * layer, 0.14, 0.43 + 0.22 * layer, turn);
      }
    });
    for (let bay = 0; bay < postsAtFace.length - 1; bay++) {
      const from = postsAtFace[bay], to = postsAtFace[bay + 1];
      const n = front ? 4 : 3;
      const step = (to - from) / n;
      for (let i = 0; i < n; i++) {
        const x = from + (i + 0.5) * step;
        const face = z - 1.62;
        box('qianqing-palace-door', x, floor + 2.33, face, step - 0.06, 4.62, 0.27, turn);
        box('side-palace-infill', x, floor + 2.92, face + 0.16, step - 0.27, 2.98, 0.05, turn);
        for (const offset of [-0.5, 0.5]) box('trim', x + offset * (step - 0.22),
          floor + 2.92, face + 0.205, 0.062, 3.02, 0.057, turn);
        detail(() => {
          const columns = Math.max(3, Math.floor((step - 0.24) / 0.21));
          for (let ix = 0; ix < columns; ix++) {
            for (let iy = 0; iy < 13; iy++) {
              const u = x + (step - 0.29) * ((ix + 0.5) / columns - 0.5);
              append('side-palace-light-lattice', block.clone().scale(0.083, 0.083, 0.04).rotateZ(Math.PI / 4)
                .translate(u, floor + 1.60 + 0.21 * iy, face + 0.197).rotateY(turn));
            }
          }
        });
      }
    }
  }

  for (const side of [-1, 1]) {
    facade(posts, 7.23, side > 0 ? 0 : Math.PI, true);
    facade([-7.23, -2.48, 2.48, 7.23], 18.9, side * Math.PI / 2, false);
  }
  for (const side of [-1, 1]) {
    const z = side * (west ? half - 0.58 : 7.77);
    const railY = west ? deck : floor;
    const railSpan = west ? span - 0.82 : 39.96;
    if (west) box('rear-brick', 0, deck - 0.05, z, span, 0.34, 0.75);
    for (let i = 0; i <= 18; i++) {
      const x = (i / 18 - 0.5) * railSpan;
      if (!west && Math.abs(x) < 1.75) continue;
      box('platform-rails', x, railY + 0.46, z, 0.16, 0.92, 0.19);
      box('platform-rails', x, railY + 0.94, z, 0.22, 0.13, 0.24);
      if (i === 18 || (!west && x < 0 && x > -3.0)) continue;
      if (west) {
        for (const y of [0.19, 0.66])
          box('platform-rails', x + railSpan / 36, railY + y, z, railSpan / 18 - 0.12, 0.15, 0.15);
        box('platform-rails', x + railSpan / 36, railY + 0.42, z, 0.19, 0.43, 0.14);
      } else {
        box('platform-trim', x + 1.11, railY + 0.37, z, 2.18, 0.56, 0.14);
      }
    }
  }

  const lower = createPalaceSkirtGeometry({
    width: spec.width, depth: spec.depth, innerWidth: 34.3, innerDepth: 12.5, rise: 2.56,
  });
  const upper = createPalaceRoofGeometry({ width: 39.1, depth: 18.45, rise: 4.18, type: 'hip' });
  for (const [roof, y] of [[lower, lowerY], [upper, upperY]]) {
    for (const eave of roof.userData.profile.eaves)
      line('trim', eave.map(([x, a, z]) => [x, a + y + 0.03, z]), 0.105);
    for (const hip of roof.userData.profile.hips)
      line('trim', hip.map(([x, a, z]) => [x, a + y + 0.05, z]), 0.115);
    append('roof', roof.translate(0, y, 0));
  }
  box('trim', 0, upperY + 4.25, 0, 23.38, 0.23, 0.38);
  for (const side of [-1, 1]) {
    line('tile', [[side * 10.5, upperY + 4.31, 0], [side * 11.4, upperY + 4.62, 0],
      [side * 11.58, upperY + 4.95, 0]], 0.18);
    addQianqingPaintedBeam(append, detail, {
      posts: posts.map((x) => x * 0.9), y: upperY - 0.85, z: 6.23,
      height: 0.61, turn: side > 0 ? 0 : Math.PI,
    });
  }
  const plaqueY = upperY - 1.25;
  box('qianqing-wood', 0, plaqueY, 6.83, 1.83, 2.49, 0.22);
  box('gold', 0, plaqueY, 6.97, 1.65, 2.31, 0.12);
  append('side-palace-plaque', new THREE.PlaneGeometry(1.53, 2.19).translate(0, plaqueY, 7.042));
}
