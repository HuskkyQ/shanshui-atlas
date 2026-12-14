import { createPalaceMuseumModel } from './model.js';

let model;
self.onmessage = ({ data: name }) => {
  model ??= createPalaceMuseumModel({ detail: 'coarse' });
  const { object, build } = model.detailJobs.get(name);
  const start = object.children.length;
  build();
  const buffers = [];
  const meshes = object.children.slice(start).map((mesh) => {
    const { geometry, material } = mesh;
    const attributes = Object.entries(geometry.attributes).map(([key, attribute]) => {
      buffers.push(attribute.array.buffer);
      return [key, attribute.array, attribute.itemSize];
    });
    const index = geometry.index?.array;
    if (index) buffers.push(index.buffer);
    geometry.computeBoundingSphere();
    mesh.removeFromParent();
    geometry.dispose();
    return {
      name: mesh.name,
      attributes,
      index,
      sphere: [...geometry.boundingSphere.center, geometry.boundingSphere.radius],
      material: material.toJSON(),
    };
  });
  self.postMessage({ name, meshes }, buffers);
};
