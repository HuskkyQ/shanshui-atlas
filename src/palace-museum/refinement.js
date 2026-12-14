import * as THREE from 'three';

const DETAIL_RADIUS = 150;

export function createPalaceRefinement(jobs) {
  const loaded = new Map();
  const materialLoader = new THREE.MaterialLoader();
  let worker, pending;
  let failed = false;

  function request(name) {
    if (!worker) {
      worker = new Worker(new URL('./detail-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data: { name, meshes } }) => {
        pending = null;
        const group = new THREE.Group();
        group.visible = false;
        for (const { name, attributes, index, sphere, material } of meshes) {
          const geometry = new THREE.BufferGeometry();
          for (const [key, array, itemSize] of attributes)
            geometry.setAttribute(key, new THREE.BufferAttribute(array, itemSize));
          if (index) geometry.setIndex(new THREE.BufferAttribute(index, 1));
          const [x, y, z, radius] = sphere;
          geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), radius);
          const mesh = new THREE.Mesh(geometry, materialLoader.parse(material));
          mesh.name = name;
          // The coarse model supplies the baked shadow map for all viewing distances.
          mesh.receiveShadow = true;
          group.add(mesh);
        }
        jobs.get(name).object.add(group);
        loaded.set(name, group);
      };
      worker.onerror = (error) => {
        console.error('Failed to refine Palace Museum geometry', error.message);
        failed = true;
        worker.terminate();
        worker = null;
      };
    }
    pending = name;
    worker.postMessage(name);
  }

  function update(target, close, moving) {
    let next,
      nearest = Infinity;
    let ready = close && !moving;
    for (const [name, { center, coarse }] of jobs) {
      const distance = (target.x - center.x) ** 2 + (target.z - center.z) ** 2;
      const nearby = close && distance < DETAIL_RADIUS ** 2;
      const detail = loaded.get(name);
      if (detail) {
        detail.visible = nearby && (!moving || detail.visible);
        coarse?.forEach((part) => (part.visible = !detail.visible));
      } else if (nearby) {
        ready = false;
        if (distance < nearest) {
          nearest = distance;
          next = name;
        }
      }
    }
    if (next && !moving && !pending && !failed) request(next);
    return ready;
  }

  function dispose() {
    worker?.terminate();
    for (const group of loaded.values()) {
      for (const { geometry, material } of group.children) {
        geometry.dispose();
        material.dispose();
      }
      group.removeFromParent();
    }
    loaded.clear();
  }

  return { update, dispose };
}
