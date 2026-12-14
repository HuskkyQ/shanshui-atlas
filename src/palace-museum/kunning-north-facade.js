import * as THREE from 'three';

export function addKunningNorthFacade({ posts, face, northInfill, floor, top }, append, detail) {
  const wood = 'kunning-wood';
  const frame = 'kunning-north-frame';
  const panel = 'kunning-north-panel';
  const lattice = 'kunning-north-lattice';
  const trim = 'qianqing-trim';
  const dark = 'kunning-recess';
  const z = -face + 0.23;
  const inset = -northInfill;
  function box(kind, x, y, z, width, height, depth, angle = 0) {
    append(kind, new THREE.BoxGeometry(width, height, depth).rotateZ(angle).translate(x, y, z));
  }

  const sill = floor + 0.2;
  const head = top - 0.28;
  const leafHeight = head - sill;
  const skirtTop = sill + leafHeight * 0.36;
  const glassLow = skirtTop + 0.22;
  const glassHigh = head - leafHeight * 0.14;
  for (let bay = 3; bay <= 5; bay++) {
    const left = posts[bay] + 0.38;
    const right = posts[bay + 1] - 0.38;
    const width = right - left;
    const x = (left + right) / 2;
    const leafWidth = (width - 0.32) / 4;
    box(wood, x, (head + top) / 2, z, width + 0.28, top - head, 0.54);
    box(wood, x, (sill + floor) / 2, z, width + 0.16, sill - floor, 0.34);
    box(dark, x, (head + sill) / 2, z + 0.16, width, leafHeight, 0.11);
    for (const end of [left + 0.08, right - 0.08]) {
      box(frame, end, (sill + head) / 2, z, 0.21, leafHeight, 0.23);
      box(trim, end, (sill + head) / 2, z - 0.13, 0.034, leafHeight, 0.025);
    }
    box(trim, x, head - 0.025, z - 0.13, width, 0.034, 0.025);

    for (let leaf = 0; leaf < 4; leaf++) {
      const cx = left + 0.16 + leafWidth * (leaf + 0.5);
      const panelWidth = leafWidth - 0.24;
      const panelY = (sill + skirtTop) / 2;
      box(panel, cx, panelY, z - 0.015, leafWidth - 0.09, skirtTop - sill, 0.18);
      box(panel, cx, (head + glassHigh) / 2, z, leafWidth - 0.11, head - glassHigh, 0.19);
      for (const sign of [-1, 1]) {
        const columnX = cx + sign * (leafWidth / 2 - 0.075);
        box(frame, columnX, (sill + head) / 2, z - 0.07, 0.13, leafHeight, 0.24);
        box(trim, columnX, (glassLow + glassHigh) / 2, z - 0.203, 0.034, 0.62, 0.023);
      }
      for (const y of [sill + 0.18, skirtTop + 0.057, glassHigh, head - 0.11]) {
        box(frame, cx, y, z - 0.08, leafWidth, 0.12, 0.24);
        box(trim, cx, y - 0.045, z - 0.206, leafWidth * 0.64, 0.026, 0.023);
      }
      detail(() => {
        const glassHeight = glassHigh - glassLow;
        const half = panelWidth / 2;
        // Clip both diagonal families to the lattice panel, rather than extending through the rails.
        for (const sign of [-1, 1]) {
          for (let intercept = -half - glassHeight; intercept < half; intercept += 0.245) {
            const low = Math.max(0, -half - intercept);
            const high = Math.min(glassHeight, half - intercept);
            if (high - low < 0.035) continue;
            const mid = (low + high) / 2;
            box(
              lattice,
              cx + sign * (intercept + mid),
              glassLow + mid,
              z - 0.153,
              0.049,
              (high - low) * Math.SQRT2,
              0.055,
              (-sign * Math.PI) / 4,
            );
          }
        }

        // Shallow paired scrolls and the raised border on the solid skirt panel.
        for (const sign of [-1, 1]) {
          const points = Array.from({ length: 18 }, (_, i) => {
            const t = i / 17;
            const angle = t * Math.PI * 1.65;
            const radius = (1 - t * 0.82) * Math.min(0.46, panelWidth * 0.25);
            return new THREE.Vector3(
              cx + sign * (panelWidth * 0.18 + Math.cos(angle) * radius),
              panelY - 0.09 + Math.sin(angle) * radius,
              z - 0.124,
            );
          });
          append(
            'kunning-north-carving',
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.037, 5, false),
          );
          box(
            'kunning-north-carving',
            cx + sign * half,
            panelY + 0.02,
            z - 0.124,
            0.046,
            skirtTop - sill - 0.44,
            0.036,
          );
        }
        for (const y of [sill + 0.24, skirtTop - 0.19])
          box('kunning-north-carving', cx, y, z - 0.125, panelWidth, 0.045, 0.036);
      });
    }
  }

  for (const bay of [1, 2, 6, 7]) {
    const x = (posts[bay] + posts[bay + 1]) / 2;
    const width = posts[bay + 1] - posts[bay] - 0.19;
    const east = bay > 5;
    box('wall', x, (floor + top) / 2, inset, width, top - floor, 0.27);
    box('kunning-brick', x, floor + 0.37, inset - 0.065, width, 0.74, 0.29);
    if (!east) continue;
    const low = floor + 0.86;
    const high = top - 1.14;
    box('kunning-north-infill', x, (low + high) / 2, inset - 0.176, width - 0.17, high - low, 0.11);
    for (const sign of [-1, 1]) {
      const cx = x + sign * width * 0.24;
      box(wood, cx, high + 0.41, inset - 0.16, width * 0.44, 0.73, 0.15);
      box(dark, cx, high + 0.41, inset - 0.242, width * 0.41, 0.55, 0.051);
      detail(() => {
        for (let dx = -width * 0.18; dx < width * 0.2; dx += 0.14)
          box(lattice, cx + dx, high + 0.41, inset - 0.274, 0.035, 0.53, 0.042);
      });
    }
  }
  for (const x of [posts[3], posts[6]]) {
    const depth = inset - z;
    box(wood, x, (floor + top) / 2, (inset + z) / 2, 0.31, top - floor, depth);
  }
}
