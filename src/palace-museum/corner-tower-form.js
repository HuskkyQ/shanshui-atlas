export const cornerTowerCore = 8.73;
export const cornerTowerHeight = 27.5;
export const shortPorchDepth = 1.60;
export const deepPorchDepth = 3.98;

// In this local frame +Z and +X face the palace. Rotate the building to fit
// the selected corner so the two deep porches always turn inward.
export const cornerTowerDirections = [0, 1, 2, 3].map((quarter) => ({
  yaw: quarter * Math.PI / 2,
  porchDepth: quarter < 2 ? deepPorchDepth : shortPorchDepth,
}));

const roofSpan = cornerTowerCore + shortPorchDepth + deepPorchDepth + 3.3;
export const cornerTowerForm = {
  variant: 'corner-tower',
  roofWidth: roofSpan,
  roofDepth: roofSpan,
  wallHeight: 10.8,
  roofRise: 5.3,
  roofType: 'gableHip',
  roofColor: '#c28e43',
  trimColor: '#d8ab62',
  eaves: 3,
  bays: 3,
  depthBays: 3,
  baseHeight: 11.4,
};
