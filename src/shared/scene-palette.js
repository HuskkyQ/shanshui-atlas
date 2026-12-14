import { Color, DataTexture, LinearFilter, SRGBColorSpace } from 'three';

const THEMES = {
  celadon: {
    paper: '#bdcec7',
    neutral: '#a6b3ae',
    daySky: '#bdcec7',
    duskSky: '#aec4bb',
    nightSky: '#a2b9b0',
    dayFog: '#afc1ba',
    nightFog: '#2d403c',
  },
  inkstone: {
    paper: '#4a484a',
    neutral: '#3a393b',
    daySky: '#4a484a',
    duskSky: '#5a514f',
    nightSky: '#38363a',
    dayFog: '#575356',
    nightFog: '#29282b',
  },
  'vice-sunset': {
    paper: '#f3a18b',
    neutral: '#ed7d74',
    daySky: '#ffb18c',
    duskSky: '#d95d86',
    nightSky: '#39224f',
    dayFog: '#e99a83',
    nightFog: '#4c3459',
    sunset: {
      horizon: '#ffc278',
      midSky: '#eb749e',
      zenith: '#7045a0',
      dayAmbient: new Color('#ffd2bb'),
      nightAmbient: new Color('#bc62a2'),
      dayGround: new Color('#4c9287'),
      nightGround: new Color('#235f68'),
      noonSun: new Color('#ffd597'),
      lowSun: new Color('#ff7861'),
      moon: '#ef70c6',
    },
  },
};

export function getSceneTheme() {
  const themeName =
    typeof document === 'undefined' ? 'celadon' : document.documentElement.dataset.atlasTheme;
  return Object.hasOwn(THEMES, themeName) ? THEMES[themeName] : THEMES.celadon;
}

// Getters keep existing scene code compatible while allowing a theme switch
// before a scene is mounted.
const sceneColors = {};
Object.keys(THEMES.celadon).forEach((key) => {
  Object.defineProperty(sceneColors, key, { enumerable: true, get: () => getSceneTheme()[key] });
});
export const SCENE_COLORS = Object.freeze(sceneColors);

function createSunsetSky({ horizon, midSky, zenith }) {
  const width = 48;
  const height = 128;
  const pixels = new Uint8Array(width * height * 4);
  const gold = new Color(horizon);
  const pink = new Color(midSky);
  const violet = new Color(zenith);
  const glow = new Color('#ffe29e');
  const band = new Color();
  const color = new Color();
  const rgb = { r: 0, g: 0, b: 0 };
  for (let y = 0; y < height; y++) {
    const altitude = y / (height - 1);
    band.copy(gold).lerp(pink, Math.min(1, altitude / 0.52));
    band.lerp(violet, Math.max(0, (altitude - 0.52) / 0.48));
    for (let x = 0; x < width; x++) {
      const horizontal = (x / (width - 1) - 0.67) / 0.34;
      const vertical = (altitude - 0.18) / 0.27;
      const strength = 0.45 * Math.exp(-(horizontal ** 2 + vertical ** 2));
      color.copy(band).lerp(glow, strength).getRGB(rgb, SRGBColorSpace);
      const i = (y * width + x) * 4;
      pixels[i] = Math.round(rgb.r * 255);
      pixels[i + 1] = Math.round(rgb.g * 255);
      pixels[i + 2] = Math.round(rgb.b * 255);
      pixels[i + 3] = 255;
    }
  }
  const sky = new DataTexture(pixels, width, height);
  sky.colorSpace = SRGBColorSpace;
  sky.minFilter = sky.magFilter = LinearFilter;
  sky.needsUpdate = true;
  return sky;
}

export function watchSceneTheme(scene, { sunsetFog, sunsetWater } = {}) {
  const background = scene.background;
  const fog = scene.fog;
  const waterColor = sunsetWater?.color.clone();
  const waterRoughness = sunsetWater?.roughness;
  let sunsetSky;
  const originalLights = new Map();
  scene.traverse((object) => {
    if (!object.isLight) return;
    originalLights.set(object, {
      color: object.color.clone(),
      groundColor: object.groundColor?.clone(),
      intensity: object.intensity,
      position: object.position.clone(),
    });
  });

  const sync = () => {
    const { paper, dayFog, sunset } = getSceneTheme();
    if (sunset) sunsetSky ??= createSunsetSky(sunset);
    scene.background = sunset ? sunsetSky : background.set(paper);
    scene.fog = sunset && sunsetFog ? sunsetFog : fog;
    scene.fog?.color.set(dayFog);
    if (sunsetWater) {
      if (sunset) sunsetWater.color.set('#289f98');
      else sunsetWater.color.copy(waterColor);
      sunsetWater.roughness = sunset ? 0.27 : waterRoughness;
    }
    originalLights.forEach((original, light) => {
      light.color.copy(original.color);
      if (original.groundColor) light.groundColor.copy(original.groundColor);
      light.intensity = original.intensity;
      light.position.copy(original.position);
      if (!sunset) return;
      if (light.isHemisphereLight) {
        light.color.set('#ffd5e8');
        light.groundColor.set('#368c89');
      } else if (light.isDirectionalLight) {
        light.color.set('#ffb26e');
        light.intensity *= 1.14;
        if (light.castShadow) {
          const target = light.target.position;
          const horizontal = Math.hypot(light.position.x - target.x, light.position.z - target.z);
          light.position.y = target.y + Math.min(light.position.y - target.y, horizontal * 0.4);
          light.shadow.needsUpdate = true;
        }
      } else if (light.isPointLight || light.isSpotLight) {
        light.color.set('#ff6a9d');
        light.intensity *= 1.16;
      }
    });
  };
  sync();
  window.addEventListener('atlas-theme-change', sync);
  return () => {
    window.removeEventListener('atlas-theme-change', sync);
    sunsetSky?.dispose();
  };
}
