import layout, {
  donghuaGateCenter, northeastMoatPlan, northwestMoatPlan, shenwuNorthApron, southwestMoatPlan,
} from './layout.js';
import { northeastMoatEnds } from './northeast-corner-moat.js';
import { northwestMoatEnds } from './northwest-corner-moat.js';
import { southwestMoatEnds } from './southwest-corner-moat.js';
import { xihuaApproach } from './xihua-approach.js';

export function addMoatReaches(parent, { surface, solid, rectangle }, forecourt, materials) {
  const west = northwestMoatPlan;
  const east = northeastMoatPlan;
  const south = southwestMoatPlan;
  const { bankWidth } = east;
  const { minX, maxX } = layout.siteBounds;
  const { water, stone, paving, grass } = materials;
  function reach(name, horizontal, start, end, inner, outer, land) {
    const sign = Math.sign(outer - inner);
    function strip(from, to) {
      const low = Math.min(from, to);
      const high = Math.max(from, to);
      return horizontal ? rectangle(start, end, low, high) : rectangle(low, high, start, end);
    }
    const prefix = 'palace-moat-' + name;
    const bed = strip(inner, outer);
    solid(parent, prefix + '-bed', stone, bed, -4.1, 2.05);
    surface(parent, prefix + '-water', water, bed, -1.15);
    solid(parent, prefix + '-path', [paving, stone], strip(land, inner), -4.1, 4.1);
    solid(parent, prefix + '-bank', [grass, stone], strip(outer, outer + sign * bankWidth), -4.1, 4.1);
    surface(parent, prefix + '-walk', paving, strip(outer + sign * 0.45, outer + sign * 3.7), 0.025);
    for (const edge of [inner, outer])
      solid(parent, prefix + '-coping', stone, strip(edge - 0.24, edge + 0.24), -1.3, 1.56);
  }
  const north = shenwuNorthApron;
  reach('north-west', true, northwestMoatEnds.east, north.minX, west.innerZ, west.outerZ, north.maxZ);
  reach('north-east', true, north.maxX, northeastMoatEnds.west, east.innerZ, east.outerZ, north.maxZ);
  solid(parent, 'palace-moat-shenwu', paving, rectangle(north.minX, north.maxX, north.minZ - bankWidth, north.minZ), -4.1, 4.1);
  for (const [name, plan, start, end, edge, halfWidth] of [
    ['west', west, northwestMoatEnds.south, southwestMoatEnds.north, minX, xihuaApproach.apronWidth / 2],
    ['east', east, northeastMoatEnds.south, south.innerZ, maxX, 32.6],
  ]) {
    const before = donghuaGateCenter.z - halfWidth;
    const after = donghuaGateCenter.z + halfWidth;
    reach(name + '-north', false, start, before, plan.innerX, plan.outerX, edge);
    reach(name + '-south', false, after, end, plan.innerX, plan.outerX, edge);
    const outside = plan.outerX + Math.sign(edge) * bankWidth;
    solid(parent, 'palace-moat-' + name + '-crossing', [paving, stone],
      rectangle(Math.min(edge, outside), Math.max(edge, outside), before, after), -4.1, 4.1);
  }
  reach('south-west', true, southwestMoatEnds.east, forecourt.min.x, south.innerZ, south.outerZ, forecourt.min.z);
  reach('south-east', true, forecourt.max.x, maxX, south.innerZ, south.outerZ, forecourt.min.z);
  const corner = rectangle(maxX, east.outerX, south.innerZ, south.outerZ);
  solid(parent, 'palace-southeast-moat-bed', stone, corner, -4.1, 2.05);
  surface(parent, 'palace-southeast-moat-water', water, corner, -1.15);
  solid(parent, 'palace-southeast-moat-east-bank', [grass, stone],
    rectangle(east.outerX, east.outerX + bankWidth, south.innerZ, south.outerZ + bankWidth), -4.1, 4.1);
  solid(parent, 'palace-southeast-moat-south-bank', [grass, stone],
    rectangle(maxX, east.outerX, south.outerZ, south.outerZ + bankWidth), -4.1, 4.1);
  for (const [name, line, path] of [
    ['east', rectangle(east.outerX - 0.24, east.outerX + 0.24, south.innerZ, south.outerZ),
      rectangle(east.outerX + 0.45, east.outerX + 3.7, south.innerZ, south.outerZ + 3.7)],
    ['south', rectangle(maxX, east.outerX, south.outerZ - 0.24, south.outerZ + 0.24),
      rectangle(maxX, east.outerX + 0.45, south.outerZ + 0.45, south.outerZ + 3.7)],
    ['inner', rectangle(maxX, east.innerX, south.innerZ - 0.24, south.innerZ + 0.24)],
  ]) {
    solid(parent, 'palace-southeast-' + name + '-coping', stone, line, -1.3, 1.56);
    if (path) surface(parent, 'palace-southeast-' + name + '-walk', paving, path, 0.025);
  }
}
