import * as THREE from 'three';

export function addZhongheHallPlatform({ columnSpan, floor }, append) {
  const unit = new THREE.BoxGeometry();
  const span = columnSpan + 2.1;
  const edge = span / 2;
  const run = 2.35;
  const count = 6;
  const tread = run / count;
  function box(kind, x, y, z, width, height, depth, turn = 0) {
    append(kind, unit.clone().scale(width, height, depth).translate(x, y, z).rotateY(turn));
  }

  box('platform-body', 0, floor * 0.46, 0, span - 0.45, floor * 0.92, span - 0.45);
  box('platform-trim', 0, 0.1, 0, span + 0.65, 0.2, span + 0.65);
  box('platform-trim', 0, 0.3, 0, span + 0.35, 0.18, span + 0.35);
  box('platform-trim', 0, floor - 0.14, 0, span + 0.15, 0.28, span + 0.15);
  box('platform-paving', 0, floor - 0.015, 0, span, 0.03, span);

  function flight(kind, x, width, turn) {
    for (let i = 0; i < count; i++) {
      const top = (floor * (i + 1)) / count;
      const z = edge + run - (i + 0.5) * tread;
      box(kind, x, top / 2, z, width, top, tread + 0.012, turn);
      box('platform-trim', x, top - 0.026, z + tread / 2, width, 0.044, 0.038, turn);
    }
  }

  // A solid sloped stone panel, turned with its stairs on the north side.
  const rampHalf = 1.46;
  const toe = 0.035;
  const ramp = new THREE.BufferGeometry();
  ramp.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -rampHalf,
        floor,
        edge,
        rampHalf,
        floor,
        edge,
        rampHalf,
        toe,
        edge + run,
        -rampHalf,
        toe,
        edge + run,
        -rampHalf,
        0,
        edge,
        rampHalf,
        0,
        edge,
        rampHalf,
        0,
        edge + run,
        -rampHalf,
        0,
        edge + run,
      ],
      3,
    ),
  );
  ramp.setIndex([
    0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1, 2,
    6, 1, 6, 5,
  ]);
  ramp.computeVertexNormals();
  const rampLength = Math.hypot(floor - toe, run);
  const rampPitch = Math.atan2(floor - toe, run);
  const reliefPoint = (x, t) =>
    new THREE.Vector3(x, THREE.MathUtils.lerp(floor, toe, t) + 0.022, edge + run * t);

  for (const turn of [0, Math.PI]) {
    append('platform-ramp', ramp.clone().rotateY(turn));
    for (const sign of [-1, 1]) {
      flight('zhonghe-steps', sign * 7.83, 8.9, turn);
      flight('platform-steps', sign * 2.35, 1.62, turn);
      append(
        'platform-trim',
        unit
          .clone()
          .scale(0.15, 0.14, rampLength)
          .rotateX(rampPitch)
          .translate(sign * 1.51, (floor + toe) / 2 + 0.045, edge + run / 2)
          .rotateY(turn),
      );
      for (const t of [0.24, 0.46, 0.68, 0.83]) {
        const points = Array.from({ length: 21 }, (_, i) => {
          const angle = (i / 20) * 1.5 * Math.PI;
          const radius = THREE.MathUtils.lerp(1, 0.22, i / 20);
          return reliefPoint(
            sign * (0.61 + Math.cos(angle) * 0.36 * radius),
            t + Math.sin(angle) * 0.13 * radius,
          );
        });
        const curl = new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(points),
          20,
          0.024,
          5,
          false,
        );
        append('platform-relief', curl.rotateY(turn));
      }
    }
  }
  for (const turn of [-Math.PI / 2, Math.PI / 2]) flight('zhonghe-steps', 0, 5.8, turn);

  ramp.dispose();
  unit.dispose();
}
