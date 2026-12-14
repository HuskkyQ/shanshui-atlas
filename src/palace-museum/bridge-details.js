import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function bridgeDeckHeight({ depth, archRise }, localZ) {
  return 0.035 + (archRise - 0.55) * (1 - (Math.abs(localZ) / (depth / 2)) ** 1.65);
}

// Local X crosses the bridge; local Z follows its arch. Final meshes use the
// parent's shared materials and are released with the rest of the model.
export function addBridgeDetails(group, bridge, crown, materials) {
  const { id, width, depth, archSpan, archRise } = bridge;
  const half = depth / 2;
  const railX = width / 2 - 0.38;
  const central = id === 'jinshui-bridge-central' || id === 'wuying-bridge-central';
  const parts = { balustrade: [], carvings: [], paving: [], joints: [], 'arch-stones': [] };
  const box = new THREE.BoxGeometry();
  const flower = new THREE.ConeGeometry(0.18, 0.23, 8);
  const drum = new THREE.CylinderGeometry(0.2, 0.21, 0.35, 14);
  const ring = new THREE.TorusGeometry(0.205, 0.025, 5, 14);
  const cloud = new THREE.TorusGeometry(0.065, 0.018, 4, 10, Math.PI * 1.6);
  const bottle = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.1, 0),
      new THREE.Vector2(0.13, 0.035),
      new THREE.Vector2(0.12, 0.1),
      new THREE.Vector2(0.055, 0.18),
      new THREE.Vector2(0.05, 0.23),
      new THREE.Vector2(0.12, 0.28),
    ],
    10,
  );
  const matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  const heightAt = (z) => crown(THREE.MathUtils.clamp(z, -half, half));
  const horizontal = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    Math.PI / 2,
  );

  function place(
    kind,
    template,
    x,
    y,
    z,
    sx = 1,
    sy = 1,
    sz = 1,
    rotation = new THREE.Quaternion(),
  ) {
    matrix.compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(sx, sy, sz));
    parts[kind].push(template.clone().applyMatrix4(matrix));
  }
  function beam(kind, a, b, across, vertical = across) {
    const direction = b.clone().sub(a);
    const rotation = new THREE.Quaternion().setFromUnitVectors(up, direction.clone().normalize());
    const middle = a.clone().add(b).multiplyScalar(0.5);
    place(kind, box, middle.x, middle.y, middle.z, across, direction.length(), vertical, rotation);
  }
  function surface(kind, x0, x1, z0, z1, lift, flared = false) {
    const flare0 = flared ? Math.max(0, (Math.abs(z0) - half) / 0.8) * 0.65 : 0;
    const flare1 = flared ? Math.max(0, (Math.abs(z1) - half) / 0.8) * 0.65 : 0;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          x0 - flare0,
          heightAt(z0) + lift,
          z0,
          x0 - flare1,
          heightAt(z1) + lift,
          z1,
          x1 + flare1,
          heightAt(z1) + lift,
          z1,
          x1 + flare0,
          heightAt(z0) + lift,
          z0,
        ],
        3,
      ),
    );
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0], 2));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    parts[kind].push(geometry);
  }

  // Thin paving lies on the original deck. Separate flat landing pieces avoid
  // interpolating a ramp across the point where the bridge meets the court.
  const pavingZ = [
    -half - 0.8,
    ...Array.from({ length: 25 }, (_, i) => -half + (depth * i) / 24),
    half + 0.8,
  ];
  const walkHalf = width / 2 - 0.22;
  for (let i = 0; i < pavingZ.length - 1; i++) {
    const z0 = pavingZ[i],
      z1 = pavingZ[i + 1];
    surface('paving', -walkHalf, walkHalf, z0, z1, 0.012, true);
    for (const sign of [-1, 1]) {
      const x = sign * width * 0.2;
      surface('joints', x - 0.014, x + 0.014, z0, z1, 0.018);
    }
  }
  const rows = Math.ceil(depth / 1.4);
  for (let i = 1; i < rows; i++) {
    const z = -half + (depth * i) / rows;
    surface('joints', -walkHalf, walkHalf, z - 0.014, z + 0.014, 0.02);
  }

  function pillar(x, z, terminal = false) {
    const floor = heightAt(z);
    const size = terminal ? 1.12 : 1;
    place('balustrade', box, x, floor + 0.1, z, 0.43 * size, 0.18, 0.43 * size);
    place('balustrade', box, x, floor + 0.6, z, 0.25 * size, 0.9, 0.25 * size);
    place('carvings', box, x, floor + 1.045, z, 0.34 * size, 0.09, 0.34 * size);
    if (central) {
      place('carvings', drum, x, floor + 1.255, z, size, 1, size);
      for (const dy of [1.115, 1.4])
        place('carvings', ring, x, floor + dy, z, size, size, size, horizontal);
      // Curled relief silhouettes suggest the photographed carved drum heads.
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        const direction = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
        const rotation = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          direction,
        );
        place(
          'carvings',
          cloud,
          x + direction.x * 0.205 * size,
          floor + 1.255,
          z + direction.z * 0.205 * size,
          size,
          1,
          size,
          rotation,
        );
      }
    } else {
      place('carvings', flower, x, floor + 1.2, z, size, 1, size);
    }
  }

  function railBay(x0, z0, x1, z1, relief = true) {
    const length = Math.hypot(x1 - x0, z1 - z0);
    const nx = (z1 - z0) / length,
      nz = -(x1 - x0) / length;
    const y0 = heightAt(z0),
      y1 = heightAt(z1);
    const point = (t, h, normal = 0) =>
      new THREE.Vector3(
        THREE.MathUtils.lerp(x0, x1, t) + nx * normal,
        THREE.MathUtils.lerp(y0, y1, t) + h,
        THREE.MathUtils.lerp(z0, z1, t) + nz * normal,
      );
    beam('balustrade', point(0, 0.13), point(1, 0.13), 0.25, 0.2);
    beam('balustrade', point(0, 0.94), point(1, 0.94), 0.23, 0.14);
    const panel = box.clone();
    const vertices = panel.attributes.position;
    const inset = 0.12 / length;
    for (let i = 0; i < vertices.count; i++) {
      const p = point(
        THREE.MathUtils.lerp(inset, 1 - inset, vertices.getZ(i) + 0.5),
        0.24 + (vertices.getY(i) + 0.5) * 0.39,
        vertices.getX(i) * 0.16,
      );
      vertices.setXYZ(i, p.x, p.y, p.z);
    }
    panel.computeVertexNormals();
    parts.balustrade.push(panel);
    for (const t of [1 / 3, 2 / 3]) {
      const p = point(t, 0.63);
      place('carvings', bottle, p.x, p.y, p.z);
    }
    if (relief) {
      for (const side of [-1, 1])
        for (const [from, to] of [
          [0.13, 0.47],
          [0.53, 0.87],
        ]) {
          const corners = [
            point(from, 0.31, side * 0.09),
            point(to, 0.31, side * 0.09),
            point(to, 0.55, side * 0.09),
            point(from, 0.55, side * 0.09),
          ];
          corners.forEach((a, i) => beam('carvings', a, corners[(i + 1) % 4], 0.027));
        }
    }
  }

  // One common grid makes the upright pillars coincide with panel endpoints.
  const bays = Math.ceil(depth / 2.15);
  const railZ = Array.from({ length: bays + 1 }, (_, i) => -half + (depth * i) / bays);
  for (const side of [-1, 1]) {
    const x = side * railX;
    railZ.forEach((z) => pillar(x, z));
    for (let i = 0; i < bays; i++) railBay(x, railZ[i], x, railZ[i + 1]);
    for (const end of [-1, 1]) {
      const terminalX = side * (railX + 0.35),
        terminalZ = end * (half + 0.8);
      railBay(x, end * half, terminalX, terminalZ, false);
      pillar(terminalX, terminalZ, true);
    }
  }

  // Individually separated voussoirs sit outside the existing intrados. Their
  // undersides cannot close the water passage through the original arch.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const a0 = (Math.PI * i) / 16 + 0.012;
      const a1 = (Math.PI * (i + 1)) / 16 - 0.012;
      const stone = box.clone();
      const vertices = stone.attributes.position;
      for (let j = 0; j < vertices.count; j++) {
        const angle = vertices.getZ(j) > 0 ? a0 : a1;
        const radius = vertices.getY(j) > 0 ? 0.34 : 0.08;
        vertices.setXYZ(
          j,
          side * (width / 2 + 0.055) + vertices.getX(j) * 0.11,
          -1.2 + Math.sin(angle) * (archRise + radius),
          Math.cos(angle) * (archSpan / 2 + radius),
        );
      }
      stone.computeVertexNormals();
      parts['arch-stones'].push(stone);
    }
  }

  for (const [kind, geometries] of Object.entries(parts)) {
    const merged = mergeGeometries(geometries, false);
    geometries.forEach((geometry) => geometry.dispose());
    const material =
      kind === 'paving'
        ? materials.paving
        : kind === 'joints'
          ? materials.joint
          : kind === 'arch-stones'
            ? materials.stone
            : materials.rail;
    const mesh = new THREE.Mesh(merged, material);
    mesh.name = `${id}-${kind}`;
    mesh.castShadow = kind !== 'joints' && kind !== 'paving';
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  for (const template of [box, flower, drum, ring, cloud, bottle]) template.dispose();
}
