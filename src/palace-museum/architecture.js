import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addTileRolls, createPalaceRoofGeometry } from './roof-geometry.js';
import { addTaiheGatePlatform } from './taihe-gate-platform.js';
import { addTaiheGateUpper } from './taihe-gate-upper.js';
import { addTaiheSideGate } from './taihe-side-gate.js';
import { addTaiheHall } from './taihe-hall.js';
import { addTaiheHallSideGate } from './taihe-hall-side-gate.js';
import { addZhongheHall } from './zhonghe-hall.js';
import { addBaoheHall } from './baohe-hall.js';
import { addQianqingGate } from './qianqing-gate.js';
import { addQianqingGatePlatform } from './qianqing-gate-platform.js';
import { addQianqingGateWings } from './qianqing-gate-wings.js';
import { addQianqingCourtRange } from './qianqing-court-range.js';
import { addQianqingPalace } from './qianqing-palace.js';
import { addQianqingPalacePlatform } from './qianqing-palace-platform.js';
import { addJiaotaiHall } from './jiaotai-hall.js';
import { addKunningPalace } from './kunning-palace.js';
import { addKunningGate } from './kunning-gate.js';
import { addKunningGateCourt } from './kunning-gate-court.js';
import { addQinanHall } from './qinan-hall.js';
import { addShunzhenGate } from './shunzhen-gate.js';
import { addShunzhenGround } from './shunzhen-ground.js';
import { addDuixiuGround } from './duixiu-ground.js';
import { addDuixiuRockery } from './duixiu-rockery.js';
import { addFubiGround } from './fubi-ground.js';
import { addFubiPavilion } from './fubi-pavilion.js';
import { addYujingPavilion } from './yujing-pavilion.js';
import { addShenwuGateBase } from './shenwu-gate-base.js';
import { addShenwuGateTower } from './shenwu-gate.js';
import { addShenwuGateApproach } from './shenwu-gate-approach.js';
import { addWuyingHall } from './wuying-hall.js';
import { addWuyingGate } from './wuying-gate.js';
import { addWuyingCourt } from './wuying-court.js';
import { addWuyingCourtRange } from './wuying-court-range.js';
import { addWenhuaGate } from './wenhua-gate.js';
import { addWenhuaCourt, addWenhuaPlatforms } from './wenhua-court.js';
import { addWenyuanPavilion } from './wenyuan-pavilion.js';
import { addWenyuanCourt } from './wenyuan-court.js';
import { addWenyuanGarden } from './wenyuan-garden.js';
import { addWenyuanMonument } from './wenyuan-monument.js';
import { addForecourtSideGate } from './xiehe-gate.js';
import { addXiehePlatform, xihePlatform } from './xiehe-platform.js';
import { addXieheGalleries, addXiheGalleries } from './xiehe-galleries.js';
import { addXieheApproach } from './xiehe-approach.js';
import { addXiheApproach } from './xihe-approach.js';
import { addSidePalaceHall, createSidePalacePlaqueTexture } from './side-palace-hall.js';
import { addSidePalaceGate } from './side-palace-gate.js';
import { addSidePalaceCourtyard } from './side-palace-courtyard.js';
import { addLingzhaoPavilion } from './lingzhao-pavilion.js';
import { addYangxinApproach, addYangxinGate } from './yangxin-approach.js';
import { addHuangjiGate } from './huangji-gate.js';
import { addNineDragonWall } from './nine-dragon-wall.js';
import { addNingshouEntrance, addNingshouPlatform, addNingshouRearGround, addNingshouTheatreCourt } from './ningshou-ground.js';
import { addNingshouGate } from './ningshou-main.js';
import { addNingshouRear } from './ningshou-rear.js';
import { addNingshouTheatre } from './ningshou-theatre.js';
import { addNingshouGarden } from './ningshou-garden.js';
import { addNingshouSideGate } from './ningshou-side-gates.js';
import { addNingshouZhenshun } from './ningshou-zhenshun.js';
import { addNingshouWell } from './ningshou-well.js';
import { addEastSixCourt } from './east-six-court.js';
import { addWestSixCourt } from './west-six-court.js';
import { addQianqingPlazaGate } from './qianqing-plaza-gates.js';
import { addTwinPavilion } from './twin-pavilions.js';
import { addImperialGardenTwinPavilion } from './imperial-garden-twin-pavilions.js';
import { addImperialGardenNorth } from './imperial-garden-north.js';
import { addGardenZhaiXuan } from './garden-zhaixuan.js';
import { addCornerTower } from './corner-tower.js';
import { addSideCityGate } from './donghua-gate.js';
import { addDonghuaRamps } from './donghua-ramps.js';
import { addXihuaApproach } from './xihua-approach.js';
import { addLinxiPavilion } from './linxi-pavilion.js';
import { addWumenWingBase } from './wumen-wing.js';
import { addTaiheFurnishings } from './taihe-furnishings.js';
import { addXianruoHall } from './xianruo-hall.js';
import { addLanshengGate } from './lansheng-gate.js';

const COLORS = {
  roof: '#c99b45',
  trim: '#e0bc70',
  wood: '#a14330',
  wall: '#994c3c',
  'wumen-lining': '#754032',
  screen: '#492c28',
  paint: '#315e5b',
  blue: '#294e66',
  gold: '#cfb36e',
  tile: '#d5a550',
  'bracket-dark': '#293d31',
  'taihe-bronze': '#36534e',
  'taihe-patina': '#58746a',
  'taihe-bronze-dark': '#243b39',
  'corner-tower-masonry': '#888379',
  'corner-tower-coping': '#a49a86',
  'corner-tower-joint': '#726e64',
  'corner-tower-soffit': '#4a3e30',
  'corner-tower-walkway': '#938776',
  'corner-tower-walkway-joint': '#736d61',
  'corner-tower-walkway-steel': '#787d78',
  'donghua-door-stud': '#ad8750',
  'donghua-ramp-brick': '#8e8479',
  'donghua-ramp-paving': '#ada394',
  'donghua-ramp-coping': '#b0a492',
  'donghua-ramp-arris': '#938679',
  'donghua-forecourt-edge': '#7c7061',
  'xihua-paving': '#a99e8b',
  'xihua-paving-edge': '#bcb29c',
  'xihua-stele': '#a2998a',
  'xihua-screen-masonry': '#b9aa8f',
  'xihua-screen-frame': '#8b4b3d',
  'xihua-screen-roof': '#8e7853',
  'xihua-guard-roof': '#77746d',
  'side-palace-wood': '#813b30',
  'side-palace-infill': '#49392f',
  'side-palace-painted': '#4c675d',
  'side-palace-soffit': '#584338',
  'side-palace-lattice': '#a96246',
  'side-palace-light-lattice': '#b9825a',
  'side-palace-court': '#a9a195',
  'side-palace-plaque': '#294e66',
  'ningshou-dragon-relief': '#43797d',
  'lingzhao-pool-bed': '#8b7b61',
  'lingzhao-stone': '#b2a595',
  'lingzhao-stone-trim': '#c0b39e',
  'lingzhao-arch-ring': '#ad9d85',
  'lingzhao-iron': '#59564b',
  'lingzhao-iron-floor': '#6b6559',
  'lingzhao-iron-detail': '#807669',
  'lingzhao-bridge': '#aba394',
  'lingzhao-bridge-trim': '#b3a899',
  'lingzhao-rail': '#6c6252',
  'rear-wall': '#ae5143',
  'rear-mortar': '#797675',
  'rear-brick': '#928b87',
  'rear-brick-shade': '#9a938f',
  'rear-step': '#686c70',
  'zhonghe-steps': '#656b71',
  'zhonghe-brick': '#727675',
  'zhonghe-paint': '#65706a',
  'zhonghe-inlay': '#aea38a',
  'zhonghe-plaque': '#244b91',
  'baohe-end-panel': '#997343',
  'baohe-end-frame': '#478478',
  'baohe-end-plinth': '#555957',
  'baohe-end-joint': '#666b68',
  stone: '#dcd5c2',
  dark: '#233d39',
  'platform-body': '#cbc8bb',
  'platform-trim': '#dedbcf',
  'platform-paving': '#d8d4c8',
  'platform-steps': '#e6e2d5',
  'platform-ramp': '#bcb4a4',
  'platform-rails': '#e6e2d5',
  'platform-relief': '#bdb6a7',
  'taihe-columns': '#a63f30',
  'taihe-wood': '#843c2b',
  'taihe-walls': '#9c3f2d',
  'taihe-recess': '#392e28',
  'taihe-doors': '#582f27',
  'taihe-gold': '#cfb36e',
  'taihe-paint': '#345e59',
  'taihe-blue': '#294e66',
  'taihe-brackets': '#30594d',
  'taihe-rafters': '#493a2a',
  'taihe-sign': '#1a416a',
  'qianqing-column': '#9a4030',
  'qianqing-rear-column': '#bb3534',
  'qianqing-wood': '#713226',
  'qianqing-wall': '#86402f',
  'qianqing-rear-plaster': '#b77b57',
  'qianqing-recess': '#302724',
  'qianqing-door': '#783e31',
  'qianqing-rear-door': '#bb3040',
  'qianqing-paint': '#47736d',
  'qianqing-rear-paint': '#878573',
  'qianqing-rear-inlay': '#caa367',
  'jiaotai-brick': '#8b8580',
  'jiaotai-paving': '#bdb4a4',
  'jiaotai-mortar': '#b4a99a',
  'jiaotai-plaster': '#a84b43',
  'jiaotai-frame': '#47372e',
  'jiaotai-lattice': '#af4539',
  'jiaotai-carving': '#a78651',
  'jiaotai-bracket': '#37554c',
  'kunning-gate-door-leaf': '#a53533',
  'kunning-gate-door-stud': '#897652',
  'kunning-gate-step': '#888681',
  'kunning-gate-ramp': '#b2aaa0',
  'kunning-gate-iron': '#474439',
  'kunning-gate-glaze': '#4f7651',
  'kunning-column': '#ad4b37',
  'kunning-wood': '#924735',
  'kunning-door': '#a94d3c',
  'kunning-lattice': '#a76a50',
  'kunning-recess': '#28241f',
  'kunning-paper': '#605648',
  'kunning-stone': '#beb4a2',
  'kunning-brick': '#91887c',
  'kunning-end-panel': '#aa774f',
  'kunning-passage-floor': '#57524c',
  'kunning-passage-panel': '#baab91',
  'kunning-passage-display': '#918674',
  'kunning-beam-field': '#55594e',
  'kunning-north-frame': '#38443c',
  'kunning-north-panel': '#a35b49',
  'kunning-north-lattice': '#976353',
  'kunning-north-carving': '#bc7759',
  'kunning-north-infill': '#beb6a0',
  'qinan-column': '#a13d2f',
  'qinan-door': '#8d4a36',
  'qinan-lattice': '#904e38',
  'qinan-screen': '#352b24',
  'qinan-sill': '#99917e',
  'qinan-eave-board': '#39766e',
  'qinan-soffit': '#755b38',
  'shunzhen-plaster': '#aa4f46',
  'shunzhen-terracotta': '#804236',
  'shunzhen-wall-skirt': '#615953',
  'shunzhen-glaze-green': '#456b50',
  'shunzhen-glaze-gold': '#c19852',
  'shunzhen-roof': '#ad8346',
  'shunzhen-bronze': '#655544',
  'shunzhen-door': '#823e39',
  'shunzhen-stone': '#96938a',
  'shunzhen-paving': '#948d82',
  'shunzhen-paving-light': '#beb6a7',
  'shunzhen-paving-dark': '#81796f',
  'shunzhen-leaves': '#536449',
  'shunzhen-trunk': '#746757',
  'duixiu-step': '#b1a99a',
  'duixiu-paving-warm': '#a2907f',
  'duixiu-rock-light': '#b3ab9c',
  'duixiu-rock-mid': '#989185',
  'duixiu-rock-shadow': '#746f67',
  'duixiu-recess': '#3f3a32',
  'duixiu-stone': '#c2baaa',
  'duixiu-plaque': '#48453e',
  'duixiu-carving': '#cfc2a3',
  'duixiu-cypress-tip': '#667959',
  'fubi-water': '#3c625a',
  'fubi-pool-bed': '#77766a',
  'fubi-pool-edge': '#a49d8f',
  'fubi-bridge': '#a9a497',
  'fubi-bridge-rim': '#c5bcaa',
  'fubi-bridge-deck': '#aaa99a',
  'fubi-step': '#b1aaa0',
  'fubi-rail': '#d1c9b5',
  'fubi-rail-panel': '#c2b9a6',
  'fubi-water-outlet': '#aca492',
  'fubi-paving': '#9e998c',
  'fubi-paving-joint': '#777369',
  'fubi-lotus': '#5a7540',
  'fubi-lotus-light': '#87984e',
  'fubi-lotus-flower': '#dec3c3',
  'fubi-planter': '#74463b',
  'fubi-planter-leaves': '#63794a',
  'fubi-column': '#a64036',
  'fubi-column-base': '#c8c0ae',
  'fubi-beam': '#733a32',
  'fubi-eave-board': '#3d6659',
  'fubi-painted-beam': '#4d6f61',
  'fubi-gold-trim': '#d1a24e',
  'fubi-bracket': '#456b60',
  'fubi-glaze-gold': '#c99b45',
  'fubi-glaze-green': '#408287',
  'fubi-porch-gable': '#9b3e35',
  'fubi-plaque': '#194a7a',
  'fubi-plaque-gold': '#d1a24e',
  'fubi-ceiling': '#385e54',
  'fubi-ceiling-trim': '#b58f51',
  'fubi-ceiling-gold': '#d0a64f',
  'fubi-ceiling-flower': '#a94a42',
  'qianqing-gallery-blue': '#357185',
  'qianqing-gallery-glazing': '#a69a89',
  'qianqing-gable-frame': '#766d62',
  'qianqing-gable-panel': '#a46654',
  'qianqing-palace-column': '#ad4938',
  'qianqing-palace-door': '#824d3b',
  'qianqing-palace-window': '#55433b',
  'qianqing-palace-lattice': '#a2583e',
  'qianqing-palace-sign': '#2f3d59',
  'qianqing-passage-wall': '#835c47',
  'qianqing-passage-timber': '#4c352b',
  'qianqing-passage-paving': '#756e62',
  'qianqing-ridge-ornament': '#bc873c',
  'qianqing-blue': '#315b73',
  'qianqing-trim': '#e0bc70',
  'qianqing-plaque': '#244b91',
  'qianqing-bronze': '#b29446',
  'qianqing-bronze-dark': '#6c5029',
  'qianqing-screen-wall': '#b45d45',
  'qianqing-court-wall': '#bc6952',
  'qianqing-glaze': '#466f55',
  'qianqing-glaze-gold': '#c49a54',
  'qianqing-coping': '#bd9142',
  'qianqing-tread': '#a8a69b',
  'qianqing-brick': '#807a70',
  'shenwu-vault': '#a48258',
  'shenwu-court-warm': '#c3a581',
  'shenwu-court-cool': '#ac9f8b',
  'shenwu-gray-roof': '#777777',
  'wuying-court': '#a29b91',
  'wuying-court-joint': '#8f8880',
  'wuying-gray-roof': '#74736d',
  'wuying-terrace-paving': '#a29b90',
  'wenhua-wood': '#9f3029',
  'wenhua-wall': '#a54a3d',
  'wenhua-lattice': '#b74135',
  'wenhua-plinth': '#b0a18e',
  'wenhua-beam': '#365648',
  'wenhua-trim': '#a89976',
  'wenhua-stone': '#b8b1a2',
  'wenhua-brick': '#79736d',
  'wenhua-mortar': '#928a7f',
  'wenhua-paving': '#918d85',
  'wenhua-paving-light': '#9a968e',
  'wenhua-grass': '#596240',
  'wenhua-tree-trunk': '#615340',
  'wenhua-tree-green': '#556748',
  'wenhua-tree-dark': '#405642',
  'wenhua-bronze': '#474d44',
  'wenhua-verdigris': '#607e68',
  'wenyuan-post': '#5d806b',
  'wenyuan-beam': '#365047',
  'wenyuan-wall': '#6c8170',
  'wenyuan-gable': '#858274',
  'wenyuan-screen-shadow': '#624137',
  'wenyuan-sash': '#ab6b59',
  'wenyuan-sash-frame': '#bb947b',
  'wenyuan-fret': '#84966a',
  'wenyuan-glaze': '#4f794b',
  'wenyuan-tile-end': '#74925a',
  'wenyuan-water': '#477172',
  'xiehe-door': '#863d33',
  'xiehe-painted-accent': '#a58d53',
  'xiehe-porch-panel': '#947550',
  'xihe-porch-stone': '#a39f95',
  'xihe-porch-stone-dark': '#969288',
  'xiehe-brick': '#696561',
  'xiehe-brick-seam': '#79756a',
  'xiehe-stone': '#c9c1ae',
  'xiehe-rail': '#d5caba',
  'xiehe-ramp': '#827f77',
  'xiehe-approach': '#918f87',
  'xiehe-approach-edge': '#c7beab',
  'wenyuan-monument-platform': '#9f9b89',
  'wenyuan-monument-platform-cap': '#c4bfad',
  'wenyuan-monument-platform-trim': '#a9a493',
  'wenyuan-monument-column': '#4c6559',
  'wenyuan-monument-wall': '#985548',
  'wenyuan-monument-beam': '#38594f',
  'wenyuan-monument-capital': '#718b77',
  'wenyuan-monument-roof': '#ba8739',
  'wenyuan-monument-roof-edge': '#d3ab58',
  'wenyuan-monument-finial': '#bf963e',
  'wenyuan-monument-stele': '#756f61',
  'wenyuan-monument-stele-base': '#a7a08d',
  'wenyuan-monument-stele-cap': '#898272',
  'wenyuan-monument-stair': '#c4bfae',
  'wenyuan-monument-lattice': '#3e6257',
};

function tileTexture() {
  const size = 32,
    data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const ridge = (x % 8) / 8;
      const tone = y % 16 === 0 ? 168 : Math.round(214 + 40 * Math.sin(ridge * Math.PI));
      data.set([tone, tone, tone, 255], (y * size + x) * 4);
    }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createPalaceArchitecture(spec) {
  const fullDetail = spec.detail !== 'coarse';
  const {
    id,
    width: w,
    depth: d,
    wallHeight: h,
    roofRise,
    roofType,
    eaves,
    bays,
    depthBays,
    baseHeight,
    gateBaseHeight = 0,
    gatePassages = 0,
    entranceBay = Math.floor(bays / 2),
    roofColor = COLORS.roof,
  } = spec;
  const group = new THREE.Group();
  group.name = `palace-architecture-${id}`;
  group.userData.structure = { ...spec, gateBaseHeight, gatePassages };
  const parts = new Map();
  const detailTasks = [];
  const boxTemplate = new THREE.BoxGeometry();
  const columnTemplate = new THREE.CylinderGeometry(1, 1.07, 1, 10);
  const matrix = new THREE.Matrix4(),
    orientation = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  function append(kind, geometry) {
    if (!parts.has(kind)) parts.set(kind, []);
    parts.get(kind).push(geometry);
  }
  function detail(task) {
    if (fullDetail) task();
    else detailTasks.push(task);
  }
  function box(kind, x, y, z, width, height, depth) {
    matrix.compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion(),
      new THREE.Vector3(width, height, depth),
    );
    append(kind, boxTemplate.clone().applyMatrix4(matrix));
  }
  function column(x, z, bottom, height, radius) {
    matrix.compose(
      new THREE.Vector3(x, bottom + height / 2, z),
      new THREE.Quaternion(),
      new THREE.Vector3(radius, height, radius),
    );
    append('wood', columnTemplate.clone().applyMatrix4(matrix));
    box('stone', x, bottom + 0.12, z, radius * 2.6, 0.24, radius * 2.6);
  }
  function addPostDetails(x, z, floor, h, radius) {
    for (let i = 0; i < 3; i++) {
      box(
        'paint',
        x,
        floor + h - 0.7 + i * 0.24,
        z,
        radius * (2.1 + i * 1.7),
        0.19,
        radius * (2.1 + i * 1.7),
      );
      box('trim', x, floor + h - 0.67 + i * 0.24, z, radius * 0.6, 0.23, radius * (3 + i * 2));
    }
  }
  function beam(kind, from, to, thickness) {
    const direction = new THREE.Vector3().subVectors(to, from);
    orientation.setFromUnitVectors(up, direction.clone().normalize());
    matrix.compose(
      from.clone().add(to).multiplyScalar(0.5),
      orientation,
      new THREE.Vector3(thickness, direction.length(), thickness),
    );
    append(kind, boxTemplate.clone().applyMatrix4(matrix));
  }
  function tube(kind, points, radius) {
    append(kind, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, radius, 5, false));
  }
  function stairs(frontZ, height, width, bottom = 0) {
    const count = Math.max(2, Math.ceil(height / 0.22));
    for (let i = 0; i < count; i++) {
      const rise = (height * (i + 1)) / count;
      box('stone', 0, bottom + rise / 2, frontZ + (count - i - 0.5) * 0.32, width, rise, 0.33);
    }
  }
  function balustrade(y, width, depth, opening) {
    for (const sign of [-1, 1]) {
      const z = (sign * depth) / 2;
      const spans =
        sign === 1
          ? [
              [-width / 2, -opening / 2],
              [opening / 2, width / 2],
            ]
          : [[-width / 2, width / 2]];
      for (const [from, to] of spans) {
        box('stone', (from + to) / 2, y + 1.05, z, to - from, 0.18, 0.2);
        box('stone', (from + to) / 2, y + 0.4, z, to - from, 0.12, 0.16);
        const count = Math.ceil((to - from) / 1.8);
        for (let i = 0; i <= count; i++)
          box('stone', THREE.MathUtils.lerp(from, to, i / count), y + 0.6, z, 0.22, 1.3, 0.22);
      }
      box('stone', (sign * width) / 2, y + 1.05, 0, 0.2, 0.18, depth);
      for (let z = -depth / 2; z <= depth / 2; z += 1.8)
        box('stone', (sign * width) / 2, y + 0.6, z, 0.22, 1.3, 0.22);
    }
  }

  const floor = baseHeight + gateBaseHeight;
  const colWidth = spec.columnWidth ?? w * 0.84,
    colDepth = spec.columnDepth ?? d * 0.76;
  if (id === 'taihe-hall') {
    addTaiheHall(spec, append, detail);
    addTaiheFurnishings(spec, append, detail);
  } else if (id === 'zhonghe-hall') {
    addZhongheHall(spec, append);
  } else if (id === 'baohe-hall') {
    addBaoheHall(spec, append);
  } else if (id === 'qianqing-gate') {
    addQianqingGatePlatform(spec, append);
    addQianqingGate(spec, append);
    addQianqingGateWings(spec, append);
  } else if (id === 'qianqing-palace') {
    addQianqingPalacePlatform(spec, append, detail);
    addQianqingPalace(spec, append, detail);
  } else if (id === 'jiaotai-hall') {
    addJiaotaiHall(spec, append, detail);
  } else if (id === 'kunning-palace') {
    addKunningPalace(spec, append, detail);
  } else if (id === 'kunning-gate') {
    addKunningGate(spec, append, detail);
    addKunningGateCourt(spec, append, detail);
  } else if (id === 'qinan-hall') {
    addQinanHall(spec, append, detail);
  } else if (id === 'duixiu-hill') {
    addDuixiuRockery(append, detail);
    addDuixiuGround(append, detail);
    addYujingPavilion(append, detail);
  } else if (id === 'fubi-pavilion') {
    addFubiGround(append, detail);
    addFubiPavilion(append, detail);
  } else if (id === 'shunzhen-gate') {
    addShunzhenGate(spec, append, detail);
    addShunzhenGround(spec, append, detail);
  } else if (id === 'shenwu-gate') {
    addShenwuGateBase(spec, append, detail);
    addShenwuGateTower(spec, append, detail);
    addShenwuGateApproach(spec, append, detail);
  } else if (id === 'wuying-hall' || id === 'wuying-jingsi-hall') {
    addWuyingHall(spec, append, detail);
    if (id === 'wuying-hall') {
      addWuyingCourt(spec, append, detail);
      addWuyingCourtRange(spec, append, detail);
    }
  } else if (id === 'wuying-gate') {
    addWuyingGate(spec, append, detail);
  } else if (id === 'wenhua-gate') {
    addWenhuaGate(spec, append, detail);
  } else if (id.startsWith('wenhua-')) {
    addWenhuaPlatforms(spec, append, detail);
    addWuyingHall(spec, append, detail);
    if (id === 'wenhua-hall') addWenhuaCourt(spec, append, detail);
  } else if (id === 'wenyuan-pavilion') {
    addWenyuanPavilion(spec, append, detail);
    addWenyuanCourt(append, detail);
    addWenyuanMonument(spec, append, detail);
    addWenyuanGarden(spec, append, detail);
  } else if (id === 'xiehe-gate') {
    addXiehePlatform(append, detail);
    addForecourtSideGate(spec, append, detail);
    addXieheGalleries(append, detail);
    addXieheApproach(append, detail);
  } else if (id === 'xihe-gate') {
    addXiehePlatform(append, detail, xihePlatform);
    addForecourtSideGate(spec, append, detail);
    addXiheGalleries(append, detail);
    addXiheApproach(append, detail);
  } else if (id === 'yanxi-palace') {
    addLingzhaoPavilion(spec, append, detail);
  } else if (id === 'yangxin-hall') {
    addSidePalaceHall(spec, append, detail);
    addYangxinApproach(spec, append, detail);
  } else if (spec.variant === 'yangxin-gate') {
    addYangxinGate(spec, append, detail);
  } else if (spec.variant === 'huangji-gate') {
    addHuangjiGate(spec, append, detail);
    addNingshouEntrance(spec, append, detail);
  } else if (spec.variant === 'nine-dragon-wall') {
    addNineDragonWall(spec, append, detail);
  } else if (spec.variant === 'ningshou-gate') {
    addNingshouGate(spec, append, detail);
    addNingshouPlatform(spec, append);
  } else if (spec.variant === 'ningshou-hall') {
    addSidePalaceHall(spec, append, detail);
  } else if (spec.variant === 'ningshou-rear-gate' || spec.variant === 'ningshou-rear-hall') {
    addNingshouRear(spec, append, detail);
    if (spec.variant === 'ningshou-rear-gate') addNingshouRearGround(spec, append, detail);
  } else if (spec.variant === 'ningshou-theatre') {
    addNingshouTheatre(spec, append, detail);
    if (spec.id === 'yueshi-tower') addNingshouTheatreCourt(spec, append, detail);
  } else if (spec.variant === 'ningshou-garden') {
    addNingshouGarden(spec, append, detail);
  } else if (spec.variant === 'xiqing-gate') {
    addNingshouSideGate(spec, append);
  } else if (spec.variant === 'ningshou-zhenshun') {
    addNingshouZhenshun(spec, append, detail);
  } else if (spec.variant === 'zhenfei-well') {
    addNingshouWell(append, detail);
  } else if (spec.variant === 'qianqing-plaza-gate') {
    addQianqingPlazaGate(spec, append, detail);
  } else if (spec.variant === 'twin-pavilion') {
    addTwinPavilion(spec, append, detail);
  } else if (spec.variant === 'imperial-garden-twin-pavilion') {
    addImperialGardenTwinPavilion(spec, append, detail);
  } else if (spec.variant === 'imperial-garden-north') {
    addImperialGardenNorth(spec, append, detail);
  } else if (spec.variant === 'garden-zhaixuan') {
    addGardenZhaiXuan(spec, append, detail);
  } else if (spec.variant === 'corner-tower') {
    addCornerTower(spec, append, detail);
  } else if (spec.variant === 'xianruo-hall') {
    addXianruoHall(spec, append, detail);
  } else if (spec.variant === 'linxi-pavilion') {
    addLinxiPavilion(spec, append, detail);
  } else if (spec.variant === 'lansheng-gate') {
    addLanshengGate(spec, append);
  } else if (spec.variant === 'donghua-gate' || spec.variant === 'xihua-gate') {
    addSideCityGate(spec, append, detail);
    if (spec.variant === 'donghua-gate') addDonghuaRamps(append, detail);
    else addXihuaApproach(append, detail);
  } else if (spec.variant === 'side-palace-gate') {
    addSidePalaceGate(spec, append, detail);
  } else if (spec.variant === 'side-palace') {
    addSidePalaceHall(spec, append, detail);
    if (spec.eastSix) addEastSixCourt(spec, append, detail);
    else addSidePalaceCourtyard(spec, append, detail);
    if (spec.westCourt) addWestSixCourt(spec, append, detail);
  } else if (spec.variant === 'qianqing-court-range') {
    addQianqingCourtRange(spec, append, detail);
  } else if (spec.variant === 'taihe-hall-side-gate') {
    addTaiheHallSideGate(spec, append);
  } else if (spec.variant === 'taihe-hall-partition') {
    box('wall', 0, h / 2, 0, w, h, d);
    box('stone', 0, 0.14, 0, w, 0.28, d + 0.12);
    box('wall', 0, h - 0.12, 0, w + 0.06, 0.24, d + 0.16);
    const coping = createPalaceRoofGeometry({
      width: w + 0.14,
      depth: d + 0.42,
      rise: 0.26,
      type: 'gable',
    });
    coping.translate(0, h, 0);
    append('roof', coping);
  } else if (id === 'zhendu-gate' || id === 'zhaode-gate') {
    addTaiheSideGate(spec, append);
  } else {
    if (spec.variant === 'wumen-wing') {
      addWumenWingBase(spec, append);
    } else if (gateBaseHeight) {
      const gw = spec.gateBaseWidth ?? w * 1.08;
      const gd = spec.gateBaseDepth ?? d * 0.95;
      const bayWidth = colWidth / bays;
      const openingWidth =
        spec.gateWidthBays === undefined ? Math.min(6, gw * 0.105) : bayWidth * spec.gateWidthBays;
      const spacing =
        spec.gateSpacingBays === undefined ? gw * 0.235 : bayWidth * spec.gateSpacingBays;
      const centers = Array.from(
        { length: gatePassages },
        (_, i) => (i - (gatePassages - 1) / 2) * spacing + (spec.gateOpeningOffset ?? 0),
      );
      let previous = -gw / 2;
      for (const [index, x] of centers.entries()) {
        const scale = index === (gatePassages - 1) / 2 ? (spec.gateMiddleScale ?? 1) : 1;
        const gap = openingWidth * scale;
        const left = x - gap / 2;
        box(
          'wall',
          (previous + left) / 2,
          gateBaseHeight / 2,
          0,
          left - previous,
          gateBaseHeight,
          gd,
        );
        const spring = gateBaseHeight * 0.42 * scale,
          radius = gap / 2;
        const arch = new THREE.Shape();
        arch.moveTo(-radius, spring);
        arch.lineTo(-radius, gateBaseHeight);
        arch.lineTo(radius, gateBaseHeight);
        arch.lineTo(radius, spring);
        for (let j = 0; j <= 20; j++) {
          const angle = (j / 20) * Math.PI;
          arch.lineTo(Math.cos(angle) * radius, spring + Math.sin(angle) * radius);
        }
        arch.closePath();
        // Wumen has a flat lintel on its south face and an arched north mouth.
        // The short front segment replaces the arch there, without a coplanar overlay.
        const frontDepth = spec.gateFrontRectangular ? 0.75 : 0;
        const geometry = new THREE.ExtrudeGeometry(arch, {
          depth: gd - frontDepth,
          bevelEnabled: false,
        });
        geometry.translate(x, 0, -gd / 2);
        append('wall', geometry);
        if (id === 'wumen') {
          for (const side of [-1, 1]) {
            const edge = x + side * radius;
            box('wumen-lining', edge, spring / 2, 0, 0.035, spring, gd - 0.12);
            box('platform-body', edge, 0.53, 0, 0.13, 1.06, gd);
            box('platform-trim', edge, 1.11, 0, 0.22, 0.12, gd);
            box('platform-relief', edge, 0.17, 0, 0.24, 0.26, gd);
            detail(() => {
              for (let row = 1; row < 15; row++)
                box('platform-relief', edge, 0.64, gd * (row / 15 - 0.5), 0.14, 0.76, 0.026);
            });
          }
        }
        if (frontDepth)
          box(
            'wall',
            x,
            (spring + gateBaseHeight) / 2,
            (gd - frontDepth) / 2,
            gap,
            gateBaseHeight - spring,
            frontDepth,
          );
        for (const sign of [-1, 1]) {
          box('stone', x - radius - 0.12, spring / 2, sign * (gd / 2 + 0.03), 0.22, spring, 0.15);
          box('stone', x + radius + 0.12, spring / 2, sign * (gd / 2 + 0.03), 0.22, spring, 0.15);
          if (sign === 1 && spec.gateFrontRectangular) {
            box('stone', x, spring + 0.11, gd / 2 + 0.03, gap + 0.44, 0.22, 0.15);
            continue;
          }
          const points = Array.from({ length: 21 }, (_, j) => {
            const angle = (j / 20) * Math.PI;
            return new THREE.Vector3(
              x + Math.cos(angle) * (radius + 0.12),
              spring + Math.sin(angle) * (radius + 0.12),
              sign * (gd / 2 + 0.1),
            );
          });
          tube('stone', points, 0.11);
        }
        previous = x + gap / 2;
      }
      box(
        'wall',
        (previous + gw / 2) / 2,
        gateBaseHeight / 2,
        0,
        gw / 2 - previous,
        gateBaseHeight,
        gd,
      );
      box('stone', 0, floor + 0.15, 0, gw, 0.3, gd);
      if (id === 'wumen') {
        for (const side of [-1, 1]) {
          const edge = side * gd / 2;
          box('stone', 0, floor + 0.81, edge, gw, 0.2, 0.3);
          for (let post = 0; post <= 48; post++)
            box('stone', gw * (post / 48 - 0.5), floor + 0.68, edge, 0.21, 0.94, 0.21);
          for (const [left, right] of [[openingWidth * 0.625, spacing - openingWidth / 2],
            [spacing + openingWidth / 2, gw / 2]]) {
            for (const sign of [-1, 1])
              box('platform-body', sign * (left + right) / 2, 0.58, edge, right - left, 1.16, 0.24);
          }
        }
      } else balustrade(floor + 0.3, gw * 0.97, gd * 0.97, w * 0.32);
    } else if (id === 'taihe-gate') {
      addTaiheGatePlatform(spec, append);
      addTaiheFurnishings(spec, append, detail);
    } else if (baseHeight) {
      const baseWidth = spec.baseWidth ?? w * 0.94;
      const baseDepth = spec.baseDepth ?? d * 0.9;
      box('stone', 0, baseHeight / 2, 0, baseWidth, baseHeight, baseDepth);
      if (spec.variant !== 'taihe-gallery') {
        stairs(baseDepth / 2, baseHeight, w * 0.24);
        if (baseHeight > 0.85) balustrade(baseHeight, baseWidth, baseDepth, w * 0.26);
      }
    }

    if (id === 'taihe-gate') {
      addTaiheGateUpper(spec, append, detail);
    } else {
      const radius = THREE.MathUtils.clamp(w / (bays * 22), 0.25, 0.48);
      const post = (x, z) => {
        column(x, z, floor, h, radius);
        // Layered dougong blocks spread the support beneath the eave beam.
        detail(() => addPostDetails(x, z, floor, h, radius));
      };
      for (let i = 0; i <= bays; i++)
        for (const sign of [-1, 1])
          post(-colWidth / 2 + (colWidth * i) / bays, (sign * colDepth) / 2);
      for (let i = 1; i < depthBays; i++)
        for (const sign of [-1, 1])
          post((sign * colWidth) / 2, -colDepth / 2 + (colDepth * i) / depthBays);

      function facade(width, depth, count, turn = false) {
        const bay = width / count;
        for (const sign of [-1, 1])
          for (let i = 0; i < count; i++) {
            const center = -width / 2 + bay * (i + 0.5);
            const gap =
              gatePassages &&
              !gateBaseHeight &&
              !turn &&
              Math.abs(i - Math.floor(count / 2)) <= (gatePassages - 1) / 2;
            if (gap) continue;
            const x = turn ? (sign * depth) / 2 : center;
            const z = turn ? center : (sign * depth) / 2;
            const put = (kind, dx, y, dz, bw, bh, bd) =>
              box(
                kind,
                x + (turn ? dz : dx),
                floor + y,
                z + (turn ? dx : dz),
                turn ? bd : bw,
                bh,
                turn ? bw : bd,
              );
            if (spec.variant === 'taihe-gallery') {
              put('wall', 0, h * 0.46, 0, bay, h * 0.92, 0.42);
              continue;
            }
            const door = !turn && i === entranceBay;
            put('wood', 0, h * 0.14, 0, bay * 0.97, h * 0.28, 0.22);
            put('screen', 0, h * 0.52, 0, bay * 0.95, h * 0.64, 0.15);
            detail(() => {
              for (let j = 0; j <= 4; j++) {
                put('wood', bay * (j / 4 - 0.5) * 0.94, h * 0.52, sign * 0.12, 0.1, h * 0.65, 0.1);
                if (j < 4) put('wood', 0, h * (0.22 + j * 0.19), sign * 0.12, bay * 0.95, 0.1, 0.1);
              }
            });
            if (door) {
              put('dark', 0, h * 0.49, sign * 0.15, bay * 0.48, h * 0.8, 0.08);
              put('wood', 0, h * 0.5, sign * 0.21, 0.12, h * 0.8, 0.08);
              for (const side of [-1, 1])
                put('trim', side * bay * 0.07, h * 0.38, sign * 0.25, 0.12, 0.22, 0.1);
            } else {
              const point = (dx, dy) =>
                new THREE.Vector3(
                  x + (turn ? sign * 0.19 : dx),
                  floor + h * 0.54 + dy,
                  z + (turn ? dx : sign * 0.19),
                );
              const diamond = [
                point(-bay * 0.22, 0),
                point(0, h * 0.15),
                point(bay * 0.22, 0),
                point(0, -h * 0.15),
              ];
              diamond.forEach((start, index) =>
                beam('wood', start, diamond[(index + 1) % 4], 0.085),
              );
            }
          }
      }
      const bodyDepth = spec.bodyDepth ?? d * 0.56;
      facade(colWidth, bodyDepth, bays);
      facade(bodyDepth, colWidth, depthBays, true);
      function beamBand(y, width, depth) {
        for (const sign of [-1, 1]) {
          box('paint', 0, y, (sign * depth) / 2, width, 0.8, 0.48);
          box('trim', 0, y - 0.29, sign * (depth / 2 + 0.25), width, 0.1, 0.07);
          box('paint', (sign * width) / 2, y, 0, 0.48, 0.8, depth);
        }
      }
      beamBand(floor + h - 0.25, colWidth + 1.2, colDepth + 1.2);
      // A small blue-green plaque sits above the central entrance.
      if (spec.plaque !== false) {
        box('paint', 0, floor + h * 0.88, d * 0.285, w * 0.1, h * 0.12, 0.16);
        box('trim', 0, floor + h * 0.88, d * 0.285 + 0.1, w * 0.07, 0.09, 0.05);
      }

      function roof(width, depth, rise, bottom, type, upper) {
        const geometry = createPalaceRoofGeometry({ width, depth, rise, type });
        const { hips, eaves: eaveLines } = geometry.userData.profile;
        const position = ([x, y, z]) => new THREE.Vector3(x, bottom + y + 0.1, z);
        detail(() => {
          if (id === 'wumen' || spec.variant === 'wumen-wing')
            addTileRolls(append, width, depth, width * 0.58, 0, rise, bottom);
          hips.forEach((line) => tube('trim', line.map(position), 0.11));
          eaveLines.forEach((line) => tube('trim', line.map(position), 0.12));
          for (const sign of [-1, 1]) {
            if (type !== 'pyramid') {
              const ridge =
                type === 'gable' ? width / 2 : type === 'gableHip' ? width * 0.36 : width * 0.29;
              box('trim', 0, bottom + rise + 0.18, 0, ridge * 2 + 0.4, 0.36, 0.42);
              if (type === 'gable') continue;
              tube(
                'trim',
                [
                  new THREE.Vector3(sign * ridge, bottom + rise, 0),
                  new THREE.Vector3(sign * (ridge + 0.35), bottom + rise + 0.6, 0),
                  new THREE.Vector3(sign * (ridge + 0.18), bottom + rise + 1.4, 0),
                ],
                0.3,
              );
            }
          }
          if (upper && type === 'pyramid') {
            const finial = new THREE.SphereGeometry(0.65, 12, 8);
            finial.translate(0, bottom + rise + 0.7, 0);
            append('trim', finial);
            const spire = new THREE.ConeGeometry(0.5, 1.5, 10);
            spire.translate(0, bottom + rise + 1.7, 0);
            append('trim', spire);
          }
        });
        geometry.translate(0, bottom, 0);
        append('roof', geometry);
      }
      const eaveY = floor + h;
      if (eaves === 2) {
        roof(w, d, roofRise * 0.5, eaveY, 'hip', false);
        const bandHeight = roofRise * 0.4;
        const bandY = eaveY + bandHeight / 2 + 0.25;
        box('wood', 0, bandY, 0, w * 0.73, bandHeight, d * 0.61);
        for (const sign of [-1, 1]) {
          box('screen', 0, bandY, sign * d * 0.308, w * 0.7, bandHeight * 0.65, 0.12);
          for (let i = 0; i <= bays * 2; i++)
            box(
              'wood',
              (i / (bays * 2) - 0.5) * w * 0.7,
              bandY,
              sign * d * 0.314,
              0.13,
              bandHeight * 0.7,
              0.1,
            );
        }
        beamBand(eaveY + bandHeight, w * 0.76, d * 0.65);
        roof(w * 0.89, d * 0.85, roofRise * 0.8, eaveY + bandHeight + 0.35, roofType, true);
      } else roof(w, d, roofRise, eaveY, roofType, true);
    }
  }

  const texture = tileTexture();
  const plaque = createSidePalacePlaqueTexture(
    spec.inscription,
    spec.variant === 'lansheng-gate' || spec.variant === 'xianruo-hall' ||
      spec.gate?.type === 'through-hall' || spec.gate?.plaque === 'horizontal',
  );
  const mural = id === 'nine-dragon-wall' && typeof document !== 'undefined'
    ? new THREE.TextureLoader().load(new URL('../assets/palace-photos/ningshou-dragon-relief.jpg', import.meta.url).href)
    : null;
  if (mural) {
    mural.colorSpace = THREE.SRGBColorSpace;
    mural.anisotropy = 4;
  }
  const resources = { texture, plaque, mural, geometries: [], materials: [] };
  const createMaterial = (kind) => {
    const iron = kind.startsWith('lingzhao-iron');
    const bronze = kind === 'qianqing-bronze' || kind === 'taihe-bronze' || kind === 'taihe-patina';
    const material = new THREE.MeshStandardMaterial({
      color:
        kind === 'roof'
          ? roofColor
          : kind === 'trim'
            ? (spec.trimColor ?? COLORS.trim)
            : COLORS[kind],
      roughness:
        kind === 'fubi-water' ? 0.29 :
          bronze ? 0.44 : iron ? 0.71 :
            kind === 'roof' || kind === 'shunzhen-roof' ? 0.69 : 0.9,
      metalness: bronze || iron ? 0.34 : 0,
    });
    if (kind === 'side-palace-plaque' && plaque) {
      material.color.set(0xffffff);
      material.map = plaque;
    }
    if (kind === 'ningshou-dragon-relief' && mural) {
      material.color.set(0xffffff);
      material.map = mural;
      material.roughness = 0.63;
      material.emissive.set(0xffffff);
      material.emissiveMap = mural;
      material.emissiveIntensity = 0.21;
    }
    if (
      kind === 'roof' ||
      kind === 'qianqing-coping' ||
      kind === 'shunzhen-roof' ||
      kind === 'xihua-guard-roof' ||
      kind === 'xihua-screen-roof' ||
      kind === 'fubi-glaze-green' ||
      kind === 'wenyuan-glaze' ||
      kind === 'wenyuan-monument-roof'
    ) {
      material.map = texture;
      material.bumpMap = texture;
      material.bumpScale = 0.06;
    }
    return material;
  };
  const flushParts = () => {
    for (const [kind, geometries] of parts) {
      if (!geometries.length) continue;
      const normalized = geometries.map((geometry) => {
        const unindexed = geometry.index ? geometry.toNonIndexed() : geometry;
        if (unindexed !== geometry) geometry.dispose();
        if (!unindexed.attributes.uv)
          unindexed.setAttribute(
            'uv',
            new THREE.Float32BufferAttribute(
              new Float32Array(unindexed.attributes.position.count * 2),
              2,
            ),
          );
        return unindexed;
      });
      const merged = mergeGeometries(normalized, false);
      normalized.forEach((geometry) => geometry.dispose());
      const material = createMaterial(kind);
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = `palace-architecture-${id}-${kind}`;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      resources.geometries.push(merged);
      resources.materials.push(material);
      parts.set(kind, []);
    }
  };
  flushParts();
  let detailsLoaded = fullDetail;
  const loadDetails = () => {
    if (detailsLoaded) return false;
    detailsLoaded = true;
    detailTasks.splice(0).forEach((task) => task());
    flushParts();
    group.userData.detailState = 'full';
    return true;
  };
  if (detailTasks.length) group.userData.loadDetails = loadDetails;
  group.userData.detailState = fullDetail ? 'full' : 'coarse';
  boxTemplate.dispose();
  columnTemplate.dispose();
  // Used only by the owner on model teardown; resources are never shared across buildings.
  group.userData.resources = resources;
  return group;
}

export function disposePalaceArchitecture(group) {
  const { geometries, materials, texture, plaque, mural } = group.userData.resources;
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  texture.dispose();
  plaque?.dispose();
  mural?.dispose();
  group.clear();
}
