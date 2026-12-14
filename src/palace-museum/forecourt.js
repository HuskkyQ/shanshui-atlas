import * as THREE from 'three';
import { createPalaceArchitecture, disposePalaceArchitecture } from './architecture.js';
import { planRect, wumenWingSouth } from './layout.js';

// The supplied Wumen panorama shows low grey-tile ranges on both sides of the
// court, interrupted by taller single-eave gates. Keep their visitor-plan axes.
export function addPalaceForecourt(parent, { detail = 'full' } = {}) {
  const group = new THREE.Group();
  group.name = 'palace-wumen-forecourt';
  function building(id, name, rect, gate, angle) {
    const { min, max } = planRect(...rect);
    const width = max.z - min.z;
    const depth = max.x - min.x;
    const object = createPalaceArchitecture({
      id,
      name,
      width,
      depth,
      wallHeight: gate ? 5.7 : 3.4,
      roofRise: gate ? 4.1 : 1.8,
      roofType: gate ? 'hip' : 'gable',
      roofColor: gate ? '#b4985c' : '#626b65',
      trimColor: gate ? '#c7af76' : '#747b72',
      eaves: 1,
      bays: gate ? 5 : Math.round((width - 0.8) / 3.3),
      depthBays: gate ? 2 : 1,
      baseHeight: gate ? 0.85 : 0.32,
      baseWidth: width,
      baseDepth: depth,
      columnWidth: width - (gate ? 2 : 0.8),
      columnDepth: depth - (gate ? 2 : 1),
      bodyDepth: depth - 2.4,
      gatePassages: gate ? 3 : 0,
      entranceBay: -1,
      plaque: false,
      detail,
    });
    object.position.set((min.x + max.x) / 2, 0, (min.z + max.z) / 2);
    object.rotation.y = angle;
    group.add(object);
  }
  for (const { side, x, gateRect, angle } of [
    { side: 'west', x: [502, 517], gateRect: [497, 1787, 524, 1841], angle: Math.PI / 2 },
    { side: 'east', x: [679, 694], gateRect: [670, 1787, 698, 1841], angle: -Math.PI / 2 },
  ]) {
    building(`wumen-${side}-forecourt-gate`, '午门前庭侧门殿', gateRect, true, angle);
    for (const [segment, start, end] of [
      ['north', wumenWingSouth, 1787],
      ['south', 1841, 1998],
    ]) {
      building(
        `wumen-${side}-forecourt-${segment}`,
        '午门前庭灰瓦廊房',
        [x[0], start, x[1], end],
        false,
        angle,
      );
    }
  }
  parent.add(group);
  return () => {
    group.children.forEach(disposePalaceArchitecture);
    group.removeFromParent();
  };
}
