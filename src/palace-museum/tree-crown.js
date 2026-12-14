import * as THREE from 'three';

export function createCrownGeometry() {
  const crown = new THREE.IcosahedronGeometry(1, 2);
  const points = crown.attributes.position;
  for (let index = 0; index < points.count; index++) {
    const east = points.getX(index);
    const up = points.getY(index);
    const south = points.getZ(index);
    const scale = 1 + 0.14 * Math.sin(east * 14 + up * 7) * Math.cos(south * 11 - up * 4);
    points.setXYZ(index, east * scale, up * scale, south * scale);
  }
  crown.computeVertexNormals();
  return crown;
}
