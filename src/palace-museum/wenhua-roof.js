import * as THREE from 'three';

export function addWenhuaRoofTrim({ profile, width, eaveY, rise }, append, detail) {
  const ridgeY = eaveY + rise;
  const halfRidge = width * 0.36;
  append(
    'qianqing-ridge-ornament',
    new THREE.BoxGeometry(width * 0.72, 0.31, 0.37).translate(0, ridgeY + 0.12, 0),
  );
  append('trim', new THREE.BoxGeometry(width * 0.72, 0.065, 0.39).translate(0, ridgeY + 0.29, 0));

  const end = new THREE.Shape();
  end.moveTo(-0.56, 0);
  end.lineTo(0.64, 0);
  end.quadraticCurveTo(0.48, 0.22, 0.21, 0.27);
  end.quadraticCurveTo(0.64, 0.55, 0.56, 0.83);
  end.bezierCurveTo(0.51, 1.28, -0.06, 1.16, 0.03, 0.86);
  end.quadraticCurveTo(0.095, 0.67, 0.24, 0.8);
  end.quadraticCurveTo(0.15, 0.48, -0.15, 0.54);
  end.quadraticCurveTo(-0.39, 0.53, -0.41, 0.92);
  end.quadraticCurveTo(-0.63, 0.97, -0.53, 0.65);
  end.lineTo(-0.56, 0);
  const size = width / 38.6;
  for (const side of [-1, 1]) {
    const finial = new THREE.ExtrudeGeometry(end, {
      depth: 0.37,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 1,
      curveSegments: 6,
    });
    append(
      'qianqing-ridge-ornament',
      finial
        .scale(size, size, size)
        .translate(0, 0, -0.18 * size)
        .rotateY(side === 1 ? Math.PI : 0)
        .translate(side * (halfRidge - 0.35 * size), ridgeY + 0.12, 0),
    );
  }

  detail(() => {
    const tube = (kind, curve, radius, segments) =>
      append(kind, new THREE.TubeGeometry(curve, segments, radius, 5, false));
    const line = (samples, offset) =>
      new THREE.CatmullRomCurve3(
        samples.map(([x, y, z]) => new THREE.Vector3(x, eaveY + y + offset, z)),
      );
    const tile = new THREE.CylinderGeometry(0.089, 0.089, 0.19, 8).rotateX(Math.PI / 2);
    const rafter = new THREE.BoxGeometry(0.104, 0.12, 0.95);
    for (const index of [0, 2]) {
      const curve = line(profile.eaves[index], 0.018);
      const count = Math.ceil(curve.getLength() / 0.31);
      tube('qianqing-ridge-ornament', curve, 0.105, 24);
      for (let i = 0; i < count; i++) {
        const { x, y, z } = curve.getPointAt((i + 0.5) / count);
        const side = Math.sign(z);
        append('tile', tile.clone().translate(x, y + 0.026, z + side * 0.055));
        append('taihe-rafters', rafter.clone().translate(x, y - 0.21, z - side * 0.39));
      }
    }
    for (const samples of profile.hips) {
      const curve = line(samples, 0.08);
      tube('qianqing-ridge-ornament', curve, 0.09, 17);
    }
  });
}
