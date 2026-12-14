import palaceLayout, { planPoint } from './layout.js';
import { addApproachPaving } from './xiehe-approach.js';
import { xihePlan } from './xiehe-gate.js';
import { xihePlatform } from './xiehe-platform.js';

// 熙和门局部坐标：+X 向南，+Z 向西。路径从西侧坡脚沿内金水河南岸
// 向西北，接入武英门中央桥的南桥脚；数值均由导览图平面坐标换算而来。
const [left, top, right, bottom] = xihePlan.rect;
const gateCenter = planPoint((left + right) / 2, (top + bottom) / 2);
const centralBridge = palaceLayout.wuyingBridges[1];
const local = (x, z) => [z - gateCenter.z, gateCenter.x - x];

const bridgeSouthFoot = {
  x: centralBridge.center.x,
  z: centralBridge.center.z + centralBridge.depth / 2,
};

export const xiheApproach = {
  points: [
    [0, xihePlatform.deckFront + xihePlatform.rampRun],
    local(-155, 64),
    local(-174, 61.5),
    local(-194, 59),
    local(-208.5, 57.6),
    local(-220.5, 56.9),
    local(bridgeSouthFoot.x, bridgeSouthFoot.z),
  ],
  width: 5.6,
  height: 0.053,
  plazaStart: -31,
};

export function addXiheApproach(append, detail) {
  addApproachPaving(xiheApproach, append, detail);
}
