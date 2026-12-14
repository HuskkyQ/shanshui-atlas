import * as THREE from 'three';

export function addQianqingPaintedBeam(append, detail, { posts, y, z, height, turn, secondary }) {
  const span = posts.at(-1) - posts[0];
  const place = (kind, geometry, x, depth) =>
    append(kind, geometry.translate(x, y, z + depth).rotateY(turn));
  const bar = (kind, width, h, x, dy, depth) =>
    place(kind, new THREE.BoxGeometry(width, h, 0.045).translate(0, dy, 0), x, depth);

  bar('qianqing-rear-paint', span + 0.28, height, 0, 0, 0);
  for (const sign of [-1, 1])
    bar('qianqing-rear-inlay', span + 0.27, 0.046, 0, sign * (height / 2 - 0.037), 0.026);

  function cartouche(kind, width, h, x, depth) {
    const right = width / 2;
    const top = h / 2;
    const shoulder = Math.min(right * 0.27, h * 0.42);
    const shape = new THREE.Shape();
    shape.moveTo(-right + shoulder, top);
    shape.lineTo(right - shoulder, top);
    shape.quadraticCurveTo(right - shoulder * 0.85, top * 0.6, right, 0);
    shape.quadraticCurveTo(right - shoulder * 0.85, -top * 0.6, right - shoulder, -top);
    shape.lineTo(-right + shoulder, -top);
    shape.quadraticCurveTo(-right + shoulder * 0.85, -top * 0.6, -right, 0);
    shape.quadraticCurveTo(-right + shoulder * 0.85, top * 0.6, -right + shoulder, top);
    place(kind, new THREE.ShapeGeometry(shape, 5), x, depth);
  }

  for (const post of posts) {
    bar('qianqing-blue', 0.33, height * 0.92, post, 0, 0.019);
    bar('zhonghe-inlay', 0.21, height * 0.69, post, 0, 0.044);
    cartouche('qianqing-paint', 0.17, height * 0.45, post, 0.071);
  }
  for (let bay = 0; bay < posts.length - 1; bay++) {
    const center = (posts[bay] + posts[bay + 1]) / 2;
    const width = posts[bay + 1] - posts[bay];
    const field = secondary || bay % 2 === 0 ? 'qianqing-paint' : 'qianqing-blue';
    cartouche('zhonghe-inlay', width * 0.8, height * 0.73, center, 0.036);
    cartouche(field, width * 0.8 - 0.16, height * 0.6, center, 0.039);
    cartouche('qianqing-rear-inlay', width * 0.57, height * 0.52, center, 0.043);
    cartouche(field, width * 0.57 - 0.13, height * 0.43, center, 0.047);

    detail(() => {
      // 卷草纹沿枋心展开，两端配小团花。
      for (const sign of [-1, 1]) {
        const scroll = new THREE.CatmullRomCurve3(
          [
            [0.02, 0],
            [0.07, 0.13],
            [0.16, -0.1],
            [0.23, -0.07],
            [0.245, 0.085],
            [0.185, 0.104],
            [0.18, 0.01],
          ].map(([x, dy]) => new THREE.Vector3(sign * x * width, sign * dy * height, 0)),
        );
        place(
          'qianqing-rear-inlay',
          new THREE.TubeGeometry(scroll, 15, height * 0.022, 4, false),
          center,
          0.064,
        );
        cartouche(
          'qianqing-rear-inlay',
          width * 0.075,
          height * 0.28,
          center + sign * width * 0.33,
          0.056,
        );
        cartouche(
          'qianqing-paint',
          width * 0.051,
          height * 0.17,
          center + sign * width * 0.33,
          0.059,
        );
      }
      cartouche('qianqing-rear-inlay', height * 0.39, height * 0.24, center, 0.065);
    });
  }
}
