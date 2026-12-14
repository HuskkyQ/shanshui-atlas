import * as THREE from 'three';
import { addKunningPassage } from './kunning-east-passage.js';
import { addKunningNorthFacade } from './kunning-north-facade.js';
import { addKunningPalaceRoof } from './kunning-palace-roof.js';

const columnDepthRatio = 0.72;
const southLanding = 1.72;
const southTread = 0.62;

export function kunningSouthStepFoot(depth) {
  return (depth * columnDepthRatio) / 2 + southLanding + southTread;
}

export function kunningColumnGrid(width, depth) {
  const columnWidth = width * 0.89;
  const columnDepth = depth * columnDepthRatio;
  const face = columnDepth / 2;
  const posts = [-0.5, -0.409, -0.319, -0.219, -0.082, 0.082, 0.219, 0.319, 0.409, 0.5].map(
    (n) => n * columnWidth,
  );
  return { columnWidth, columnDepth, face, posts, southInfill: face - 2.85, northInfill: face - 1.95 };
}

export function addKunningPalace(spec, append, detail) {
  const { width, depth, baseHeight: floor, wallHeight } = spec;
  const { columnWidth, columnDepth, face, posts, southInfill, northInfill } = kunningColumnGrid(width, depth);
  const porchDepth = face - southInfill;
  const side = columnWidth / 2;
  const bodyDepth = southInfill + northInfill;
  const bodyCenter = (southInfill - northInfill) / 2;
  const sidePosts = [-0.5, -0.34, -0.115, 0.115, 0.34, 0.5].map((n) => n * columnDepth);
  const eaveY = floor + wallHeight;
  const sill = floor + 0.42;
  const top = eaveY - 1.88;
  const sashHead = top - 0.98;
  const timber = 'kunning-wood';
  const dark = 'kunning-recess';
  const brick = 'kunning-brick';
  const door = 'kunning-door';
  const edge = 'qianqing-trim';
  const block = new THREE.BoxGeometry();
  const post = new THREE.CylinderGeometry(0.44, 0.51, 1, 18);
  const postFoot = new THREE.CylinderGeometry(0.49, 0.62, 0.138, 18);
  const ring = new THREE.TorusGeometry(0.078, 0.016, 5, 12);
  function put(kind, x, y, z, w, h, d, turn = 0) {
    append(kind, block.clone().scale(w, h, d).translate(x, y, z).rotateY(turn));
  }

  const apronWidth = columnWidth + 2.2;
  const southEdge = face + southLanding;
  const northEdge = face + 1.325;
  const apronDepth = southEdge + northEdge;
  const apronCenter = (southEdge - northEdge) / 2;
  const base = floor - 0.09;
  const treadRise = floor * 0.52;
  put(brick, 0, base / 2, apronCenter, apronWidth, base, apronDepth);
  put('kunning-stone', 0, floor - 0.045, apronCenter, apronWidth + 0.16, 0.09, apronDepth + 0.16);
  for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
    const across = Math.abs(turn) === Math.PI / 2;
    const line = across ? sidePosts.slice(1, -1) : posts;
    const span = across ? side : face;
    for (const x of line) {
      append(
        'kunning-column',
        post
          .clone()
          .scale(1, wallHeight - 0.65, 1)
          .translate(x, floor + (wallHeight - 0.65) / 2, span)
          .rotateY(turn),
      );
      append(
        'kunning-stone',
        postFoot
          .clone()
          .translate(x, floor + 0.069, span)
          .rotateY(turn),
      );
    }
    if (turn === 0) {
      put(
        'kunning-stone',
        0,
        treadRise / 2,
        southEdge + southTread / 2,
        apronWidth + 0.88,
        treadRise,
        southTread,
      );
      put('kunning-stone', 0, base / 2, southEdge + 0.043, apronWidth + 0.16, base, 0.094);
      continue;
    }
    const apronEdge = across ? apronWidth / 2 : northEdge;
    const stepCenter = across ? -apronCenter * Math.sin(turn) : 0;
    put(
      'kunning-stone',
      stepCenter,
      floor * 0.295,
      apronEdge + 0.22,
      across ? apronDepth : apronWidth - 0.12,
      floor * 0.59,
      0.44,
      turn,
    );
    put(
      'kunning-stone',
      stepCenter,
      floor * 0.45,
      apronEdge + 0.086,
      across ? apronDepth : apronWidth,
      floor * 0.9,
      0.18,
      turn,
    );
  }
  detail(() => {
    const landingLength = southEdge - southInfill;
    const tileDepth = landingLength / 3;
    for (let row = 0; row < 3; row++) {
      const z = southInfill + row * tileDepth;
      if (row > 0) put(brick, 0, floor + 0.003, z, apronWidth, 0.006, 0.024);
      for (let x = -apronWidth / 2 + 0.9 + (row % 2) * 0.78; x < apronWidth / 2; x += 2.3)
        put(brick, x, floor + 0.003, z + tileDepth / 2, 0.024, 0.006, tileDepth);
    }
    for (let x = -apronWidth / 2 + 1.1; x < apronWidth / 2; x += 2.3)
      put(brick, x, treadRise + 0.003, southEdge + southTread / 2, 0.021, 0.006, southTread - 0.07);
  });

  function headLight(x, w, z, turn, head = top, h = 1.03) {
    put(timber, x, head - h / 2, z, w, h, 0.26, turn);
    put(dark, x, head - h / 2, z + 0.15, w - 0.17, h - 0.15, 0.06, turn);
    for (const dy of [0.085, h - 0.085])
      put(edge, x, head - dy, z + 0.186, w - 0.11, 0.035, 0.022, turn);
    detail(() => {
      const count = Math.ceil(w / 0.145);
      for (let i = 1; i < count; i++)
        put(
          'kunning-lattice',
          x + w * (i / count - 0.5),
          head - h / 2,
          z + 0.192,
          0.038,
          h - 0.16,
          0.041,
          turn,
        );
      for (const y of [head - 0.34, head - 0.64])
        put('kunning-lattice', x, y, z + 0.192, w - 0.12, 0.044, 0.041, turn);
    });
  }

  function raisedSash(x, width, z, y) {
    const projection = porchDepth - 0.34;
    const angle = Math.atan(0.105 / projection);
    const pane = (kind, dx, dz, w, thick, d) =>
      append(
        kind,
        block.clone().scale(w, thick, d).translate(dx, 0, dz).rotateX(angle).translate(x, y, z),
      );
    for (const along of [-width / 2, width / 2])
      pane(timber, along, projection / 2, 0.095, 0.092, projection);
    pane(timber, 0, 0.04, width, 0.088, 0.098);
    pane('kunning-lattice', 0, projection, width, 0.105, 0.12);
    detail(() => {
      const count = Math.ceil(width / 0.145);
      for (let i = 1; i < count; i++)
        pane(
          'kunning-lattice',
          width * (i / count - 0.5),
          projection / 2,
          0.045,
          0.055,
          projection - 0.08,
        );
      for (const n of [0.32, 0.65]) pane('kunning-lattice', 0, projection * n, width, 0.036, 0.049);
    });
  }

  function window(x, w, z, { turn = 0, south = false, barred = false, transom = true } = {}) {
    const upper = sashHead - 0.25;
    const divider = sill + 1.57;
    const panels = w < 2.65 ? 1 : w > 5.5 ? 3 : 2;
    const leafWidth = w / panels;
    put(brick, x, (floor + sill) / 2, z - 0.03, w + 0.18, sill - floor, 0.47, turn);
    put(door, x, sill + 0.038, z + 0.23, w + 0.2, 0.076, 0.18, turn);
    put(timber, x, upper + 0.145, z + 0.015, w, 0.29, 0.22, turn);
    for (let i = 0; i < panels; i++) {
      const leaf = x + leafWidth * (i + 0.5 - panels / 2);
      if (transom) headLight(leaf, leafWidth, z, turn);
      put(dark, leaf, (sill + upper) / 2, z - 0.09, leafWidth, upper - sill, 0.16, turn);
      const paneLow = south && !barred ? divider : sill + 0.14;
      if (!barred)
        put(
          'kunning-paper',
          leaf,
          (paneLow + upper) / 2,
          z + 0.032,
          leafWidth - 0.13,
          upper - paneLow,
          0.055,
          turn,
        );
      for (const y of barred ? [sill + 0.084, upper] : [sill + 0.084, divider, upper])
        put(timber, leaf, y, z + 0.17, leafWidth, 0.12, 0.14, turn);
      for (const sign of [-1, 1])
        put(
          timber,
          leaf + sign * (leafWidth / 2 - 0.03),
          (sill + upper) / 2,
          z + 0.15,
          0.13,
          upper - sill,
          0.14,
          turn,
        );
      detail(() => {
        const count = Math.ceil(leafWidth / (barred ? 0.14 : 0.36));
        for (let i = 1; i < count; i++)
          put(
            'kunning-lattice',
            leaf + leafWidth * (i / count - 0.5),
            (paneLow + upper) / 2,
            z + 0.155,
            0.038,
            upper - paneLow,
            0.049,
            turn,
          );
        if (!barred)
          for (let y = paneLow + 0.26; y < upper - 0.1; y += 0.26)
            put('kunning-lattice', leaf, y, z + 0.156, leafWidth - 0.07, 0.036, 0.04, turn);
      });
    }
    put(edge, x, upper + 0.025, z + 0.215, w, 0.042, 0.042, turn);
  }

  for (const x of posts.slice(1, -1)) {
    append(
      timber,
      post
        .clone()
        .scale(0.7, top - floor, 0.7)
        .translate(x, (floor + top) / 2, southInfill),
    );
    append(
      'kunning-stone',
      postFoot
        .clone()
        .scale(0.73, 0.8, 0.73)
        .translate(x, floor + 0.055, southInfill),
    );
  }
  for (let i = 1; i < posts.length - 2; i++) {
    const a = posts[i];
    const b = posts[i + 1];
    const w = b - a;
    const x = (a + b) / 2;
    const z = southInfill;
    if (i === spec.entranceBay) {
      const opening = w * 0.31;
      const entry = a + w * 0.31;
      const head = floor + 3.38;
      const doorFront = z + 0.25;
      for (const sign of [-1, 1]) {
        put(
          door,
          entry + (sign * opening) / 4,
          (head + floor) / 2,
          z + 0.11,
          opening / 2 - 0.038,
          head - floor,
          0.18,
        );
        put(
          timber,
          entry + sign * (opening / 2 + 0.1),
          (head + floor) / 2,
          doorFront,
          0.2,
          head - floor,
          0.21,
        );
        put(dark, entry + sign * 0.137, floor + 1.31, doorFront, 0.116, 0.21, 0.045);
        append(dark, ring.clone().translate(entry + sign * 0.137, floor + 1.265, doorFront + 0.04));
      }
      for (const [left, right] of [
        [a + 0.3, entry - opening / 2 - 0.2],
        [entry + opening / 2 + 0.2, b - 0.3],
      ]) {
        window((left + right) / 2, right - left, z, { south: true });
        raisedSash((left + right) / 2, right - left, z + 0.19, sashHead + 0.1);
      }
      put(edge, entry, head, doorFront, opening + 0.05, 0.042, 0.035);
      const transomTop = head + 0.95;
      headLight(entry, opening + 0.22, z + 0.064, 0, transomTop, 0.71);
      put(timber, entry, (transomTop + top) / 2, z, opening + 0.25, top - transomTop, 0.22);
      put('kunning-stone', entry, floor + 0.07, z + 0.18, opening + 0.28, 0.14, 0.45);
    } else if (i === 1) {
      const passage = w * 0.76;
      const lining = (w - passage) / 2;
      const head = floor + 3.7;
      const wallTop = sashHead - 0.1;
      const recess = 2.32;
      const recessCenter = z - recess / 2;
      headLight(x, w - 0.56, z, 0);
      put('kunning-end-panel', x, (head + wallTop) / 2, z - 0.24, passage, wallTop - head, 0.33);
      put(timber, x, head, z - 0.09, passage + 0.17, 0.16, 0.29);
      for (const sign of [-1, 1]) {
        const cheek = x + (sign * (passage + lining)) / 2;
        put(timber, cheek, (floor + wallTop) / 2, recessCenter, lining, wallTop - floor, recess);
        put(brick, cheek, floor + 0.43, recessCenter, lining + 0.035, 0.86, recess + 0.045);
      }
      put(
        door,
        x + passage * 0.16,
        (floor + head) / 2,
        z - recess + 0.19,
        passage * 0.65,
        head - floor,
        0.14,
      );
      put('kunning-stone', x, floor + 0.031, z - 0.11, passage, 0.062, 0.39);
    } else if (i === 2) {
      const split = a + w * 0.56;
      headLight(x, w - 0.58, z, 0);
      window((a + 0.29 + split - 0.19) / 2, split - a - 0.48, z, {
        south: true,
        barred: true,
        transom: false,
      });
      window((split + 0.19 + b - 0.29) / 2, b - split - 0.48, z, { south: true, transom: false });
      put(timber, split, (floor + sashHead) / 2, z + 0.02, 0.38, sashHead - floor, 0.33);
      raisedSash(x, w - 0.64, z + 0.19, sashHead + 0.1);
    } else {
      window(x, w - 0.61, z, { south: true });
      raisedSash(x, w - 0.64, z + 0.19, sashHead + 0.1);
    }
  }

  const westWall = -side + 0.2;
  put('wall', westWall, floor + (top - floor) / 2, bodyCenter, 0.38, top - floor, bodyDepth + 0.3);
  put(brick, westWall, floor + 0.49, bodyCenter, 0.46, 0.98, bodyDepth + 0.37);
  const westReturn = -side + 0.29;
  for (const [sign, innerFace, plinth] of [
    [-1, northInfill, 1],
    [1, southInfill, 1.33],
  ]) {
    const panelDepth = face - innerFace;
    const panelCenter = (sign * (face + innerFace)) / 2;
    put(
      'kunning-end-panel',
      westReturn,
      floor + (top - floor) / 2,
      panelCenter,
      0.36,
      top - floor,
      panelDepth + 0.13,
    );
    put(brick, westReturn, floor + plinth / 2, panelCenter, 0.44, plinth, panelDepth + 0.15);
  }
  const panelX = -side + 0.5;
  const panelZ = (face + southInfill) / 2;
  const panelHalf = porchDepth / 2 - 0.13;
  const turnLine = posts[1] - 1.22;
  const endLine = -side + 0.31;
  const returnSpan = turnLine - endLine;
  const returnCenter = (turnLine + endLine) / 2;
  // The west return is the south mouth of the continuous side passage.  Keep
  // its lintel and outer post, but leave the span below open for a through path.
  put(timber, turnLine, (floor + top) / 2, southInfill - 1.68, 0.18, top - floor, 0.4);
  put(timber, returnCenter, top + 0.55, southInfill - 1.68, returnSpan + 0.18, 1.1, 0.36);
  for (const z of [panelZ - panelHalf, panelZ + panelHalf])
    put('qianqing-glaze', panelX, (floor + 1.35 + top) / 2, z, 0.075, top - floor - 1.35, 0.055);
  for (const y of [floor + 1.35, top - 0.055])
    put('qianqing-glaze', panelX, y, panelZ, 0.075, 0.055, panelHalf * 2 + 0.05);
  put(timber, 0, top + 0.14, southInfill - 0.11, posts[8] - posts[1], 0.3, 0.42);
  put(timber, 0, top + 0.14, -northInfill + 0.11, posts[8] - posts[1], 0.3, 0.42);
  put('wall', posts[1], (floor + top) / 2, bodyCenter, 0.42, top - floor, bodyDepth);
  put(brick, posts[1], floor + 0.41, bodyCenter, 0.49, 0.82, bodyDepth + 0.02);
  addKunningNorthFacade({ posts, face, northInfill, floor, top }, append, detail);
  for (const z of [southInfill - 2.31, -northInfill + 0.84])
    put(dark, 0, (floor + top) / 2, z, posts[8] - posts[1], top - floor, 0.29);

  for (const [innerPost, cornerPost] of [[posts[1], posts[0]], [posts[8], posts[9]]]) {
    addKunningPassage(
      { innerPost, cornerPost, outerFace: face, front: southInfill, rear: -northInfill, floor, top },
      append,
      detail,
    );
  }
  addKunningPalaceRoof(
    { ...spec, columnWidth, columnDepth, posts, sidePosts, eaveY },
    append,
    detail,
  );
  block.dispose();
  post.dispose();
  postFoot.dispose();
  ring.dispose();
}
