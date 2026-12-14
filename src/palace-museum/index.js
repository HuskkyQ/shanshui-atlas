import { createScene } from './scene.js';
import { palaceBuildingViews } from './landmarks.js';
import { eastSixPlans } from './east-six-plan.js';
import { imperialGardenNorthBuildings } from './imperial-garden-north-plan.js';
import { imperialGardenTwinPavilions } from './imperial-garden-twin-pavilions-plan.js';
import { gardenZhaiXuanBuildings } from './garden-zhaixuan-layout.js';
import { createPOIPhoto } from '../shared/poi-photo.js';
import { palacePhotos } from './photos.js';
import { donghuaWalkLabel } from './donghua-walk.js';
import { northeastWallWalkLabel } from './northeast-wall-walk.js';
import { xihuaWalkLabel } from './xihua-walk.js';
import { ciningGardenWalkLabel } from './cining-garden-walk.js';

const doc = document;
const win = window;
const app = doc.querySelector('#palace-app');
const canvas = doc.querySelector('#palace-canvas');
const nav = doc.querySelector('#palace-hotspots');
const loading = doc.querySelector('#palace-loading');
const error = doc.querySelector('#palace-error');
const enterImmersive = doc.querySelector('#palace-immersive');
const exitImmersive = doc.querySelector('#palace-exit-immersive');
const walkExit = doc.querySelector('#palace-walk-exit');
const walkHud = doc.querySelector('#palace-walk-hud');
const exhibitMain = doc.querySelector('.palace-main');
const exhibitHeader = doc.querySelector('.palace-header');
const detail = doc.querySelector('#palace-detail');
const detailToggle = doc.querySelector('#palace-detail-toggle');
const detailToggleIcon = detailToggle.querySelector('.palace-detail-toggle-icon');
const detailToggleText = detailToggle.querySelector('.palace-detail-toggle-text');
const detailBody = doc.querySelector('#palace-detail-body');
const detailName = doc.querySelector('#palace-detail-name');
const detailDescription = doc.querySelector('#palace-detail-description');
const photoContainer = doc.querySelector('#palace-detail-photo');
const walkEntry = doc.querySelector('#palace-kunning-walk');
const showPhoto = createPOIPhoto(photoContainer, palacePhotos);
const yangxinWalkLabel = '经遵义门步行到养心殿前';
const wumenWalkLabel = '穿午门过内金水桥到太和门前';
const walkEntries = {
  wumen: wumenWalkLabel,
  'wumen-north': wumenWalkLabel,
  jinshui: wumenWalkLabel,
  'southeast-corner-tower': donghuaWalkLabel,
  'southeast-wall-outlook': donghuaWalkLabel,
  donghuamen: donghuaWalkLabel,
  'donghua-inner': donghuaWalkLabel,
  'donghua-ramp': donghuaWalkLabel,
  'donghua-north-wall': northeastWallWalkLabel,
  'northeast-corner-tower': northeastWallWalkLabel,
  'northeast-corner-inner': northeastWallWalkLabel,
  'northeast-moat-outlook': northeastWallWalkLabel,
  xihuamen: xihuaWalkLabel,
  'xihua-inner': xihuaWalkLabel,
  'xihua-guard-room': xihuaWalkLabel,
  'cining-garden': ciningGardenWalkLabel,
  lanshengmen: ciningGardenWalkLabel,
  linxiting: ciningGardenWalkLabel,
  'linxi-bridge': ciningGardenWalkLabel,
  xianruoguan: ciningGardenWalkLabel,
  taihemen: '从广场经协和门去文华门',
  xiehemen: '穿过协和门去文华门',
  xihemen: '穿过熙和门去武英门',
  kunninggong: '进入坤宁宫步行观察',
  'imperial-garden-south': '穿过天一门去钦安殿',
  qinandian: '穿过天一门去钦安殿',
  duixiushan: '沿园路登堆秀山',
  fubiting: '从堆秀山脚步行到浮碧亭',
  'qinan-rear': '经顺贞门走到神武门前',
  shunzhenmen: '经顺贞门走到神武门前',
  'shunzhen-court': '经顺贞门走到神武门前',
  zunyimen: yangxinWalkLabel,
  'yangxin-court': yangxinWalkLabel,
  yangxinmen: yangxinWalkLabel,
  'yangxin-screen': yangxinWalkLabel,
  yangxindian: yangxinWalkLabel,
  jiulongbi: '从九龙壁步行到宁寿门前',
  huangjimen: '从九龙壁步行到宁寿门前',
  ningshoumen: '从宁寿门步行到宁寿宫',
  huangjidian: '从宁寿门步行到宁寿宫',
  ningshougong: '从宁寿门步行到宁寿宫',
  yangxingmen: '从养性门步行到颐和轩',
  yangxingdian: '从养性门步行到颐和轩',
  leshoutang: '从养性门步行到颐和轩',
  yihexuan: '从养性门步行到颐和轩',
  changyinge: '走到畅音阁戏台前',
  yueshilou: '走到畅音阁戏台前',
  jingyunmen: '穿过景运门走到乾清门广场',
  ...Object.fromEntries(eastSixPlans.flatMap(({ hall, gate }) => [
    [hall.viewId, `穿过${gate.name}走到正殿前`],
    [gate.viewId, `穿过${gate.name}走到正殿前`],
  ])),
  zhujingdian: '步行去文渊阁',
  wenyuange: '步行看文渊阁池桥',
};

const qinanViews = [
  {
    id: 'qinan-east',
    name: '钦安殿东南侧',
    description: '斜看两层檐口、汉白玉须弥座、月台栏杆和东侧踏跺。',
  },
  {
    id: 'qinan-rear',
    name: '钦安殿北侧',
    description: '由北侧观察后檐、盝顶、宝顶和殿后石栏。',
  },
  {
    id: 'qinan-eaves',
    name: '钦安殿檐下',
    description: '近看南檐匾额、门窗和檐下梁枋。',
  },
];

const shunzhenViews = [
  {
    id: 'shunzhen-oblique',
    name: '顺贞门西北侧',
    description: '从北横街斜看三座门楼、石慢道和相连的御花园北墙。',
  },
  {
    id: 'shunzhen-court',
    name: '顺贞门内院',
    description: '从院内看顺贞门背面和东西侧门。承光门闭合，步行从延和门进入。',
  },
  {
    id: 'shunzhen-eaves',
    name: '顺贞门檐下',
    description: '从中门慢道前近看门额、黄绿琉璃构件、檐口和门扇。',
  },
];

const yangxinViews = [
  {
    id: 'yangxin-court',
    name: '养心殿值房院',
    description: '从遵义门内沿砖地向西，查看沿墙低矮的值房，以及北侧通往正殿的养心门。',
  },
  {
    id: 'yangxin-screen',
    name: '养心门内木照壁',
    description: '绕过门内的木照壁，前院才展开，可见养心殿南侧的两间卷棚抱厦。',
  },
];

const views = [
  { id: 'overview', name: '宫城总览', description: '从端门到神武门，查看宫墙、中轴与东西两翼。' },
  { id: 'top', name: '北向俯看', description: '以北向上、东向右的视角核对官方导览图的宫城布局。' },
  {
    id: 'jinshui',
    name: '内金水桥',
    description: '五座白石拱桥横跨内金水河，近观分格石栏、雕饰望柱与中轴石板。',
  },
  ...yangxinViews,
  { id: 'wumen-north', name: '午门北面', description: '从内金水桥北侧回望午门，辨认一字排开的五道券洞，以及左右马道。' },
  { id: 'taihe-lion', name: '太和门铜狮', description: '西狮护幼，东狮踏球。台阶上方另有四座铜鼎。' },
  { id: 'taihe-crane', name: '太和殿月台东侧', description: '东望月台的铜鼎、龟鹤与日晷。十八座铜鼎分列御路两旁和月台两翼。' },
  { id: 'taihe-measure', name: '太和殿月台西侧', description: '月台西侧的石亭内陈设嘉量，与东侧的日晷相对。' },
  {
    id: 'northwest-moat-outlook',
    name: '护城河望西北角楼',
    description: '从筒子河转角外岸隔水望向西北角楼，近处可见石驳岸和灰瓦廊房。',
  },
  {
    id: 'southeast-wall-outlook',
    name: '沿城墙看东南角楼',
    description: '从午门一侧沿南城墙向东看，城墙步道在东南角楼台基下转向东华门。',
  },
  {
    id: 'donghua-inner',
    name: '东华门内侧与马道',
    description: '从宫内看三座圆拱券口、南北折返马道和城楼西侧的墙顶步道。',
  },
  {
    id: 'donghua-ramp',
    name: '东华门南马道',
    description: '从宫内上方看南马道。两段砖坡在南端缓台折返，上段接城台。',
  },
  {
    id: 'donghua-north-wall',
    name: '东华门北城墙',
    description: '从东华门北侧沿墙顶向北，走到东北角楼南檐台阶前。',
  },
  {
    id: 'northeast-corner-inner',
    name: '东北角楼城内侧',
    description: '从宫城内向东北看南、西抱厦和两座石阶，辨认深抱厦与角楼城台的进退关系。',
  },
  {
    id: 'northeast-moat-outlook',
    name: '护城河望东北角楼',
    description: '从外岸隔水看东北角楼、灰瓦廊房和护城河的直角转折。',
  },
  {
    id: 'xihua-inner',
    name: '西华门内侧',
    description: '从宫内向西回看三座圆拱券口、白石栏杆及城门两侧的屏风楼。',
  },
  {
    id: 'xihua-guard-room',
    name: '西华门内北值房',
    description: '从内侧铺地看北值房的灰瓦屋面、五开间柱廊和红色槛窗。',
  },
  {
    id: 'southwest-corner-inner',
    name: '西南角楼城内侧',
    description: '从宫内看东、北两面深抱厦、白石栏杆和石阶。',
  },
  {
    id: 'southwest-moat-outlook',
    name: '护城河望西南角楼',
    description: '从西南岸隔水看角楼、城墙交接和两向石驳岸。',
  },
  {
    id: 'cining-garden',
    name: '慈宁宫花园',
    description: '俯看东墙揽胜门、南部池桥和北部咸若馆，辨认园中轴线和沿池小径。',
  },
  {
    id: 'linxi-bridge',
    name: '临溪亭池桥',
    description: '从东侧靠水观察亭下单孔券洞、白石池栏和绿色琉璃窗下花砖。',
  },
  ...palaceBuildingViews.flatMap(({ viewId, name, description }) => [
    { id: viewId, name, description },
    ...(viewId === 'qinandian' ? qinanViews : []),
    ...(viewId === 'duixiushan'
      ? [
          {
            id: 'duixiu-summit',
            name: '御景亭',
            description: '从山顶白石栏边向西南回望钦安殿和御花园，近看御景亭的翠绿琉璃瓦和金色剪边。',
          },
        ]
      : []),
    ...(viewId === 'fubiting'
      ? [
          {
            id: 'fubi-bridge',
            name: '浮碧亭石桥',
            description: '从池西侧看亭下的单券洞、石雕栏板和水面莲叶。',
          },
          {
            id: 'fubi-outlook',
            name: '浮碧亭池南',
            description: '从池南隔水望向堆秀山与御景亭。',
          },
        ]
      : []),
    ...(viewId === 'shunzhenmen' ? shunzhenViews : []),
    ...(viewId === 'kunningmen'
      ? [
          {
            id: 'imperial-garden-south',
            name: '御花园',
            description:
              '从坤宁门北阶沿中轴园路到天一门，查看花坛、古树、青铜香炉和成对的鎏金獬豸。',
          },
        ]
      : viewId === 'shenwumen'
        ? [
            {
              id: 'shenwumen-south',
              name: '神武门南侧',
              description: '从顺贞门外的广场北望，查看三个拱券、城台石脚和重檐城楼。',
            },
          ]
        : viewId === 'xiehemen'
          ? [
              {
                id: 'xiehemen-east',
                name: '协和门东侧',
                description: '从文华殿一侧回望蓝地金字门额、朱红宫门与礓磋慢道。红墙和树间甬路通向文华门。',
              },
            ]
          : viewId === 'xihemen'
            ? [
                {
                  id: 'xihemen-west',
                  name: '熙和门西侧',
                  description: '从武英殿一侧回望熙和门的蓝底金字门额、朱门和横砖礓磋。',
                },
              ]
            : []),
  ]),
  {
    id: 'kunningmen-south',
    name: '坤宁门南侧',
    description: '从坤宁宫北院看坤宁门的方格槛窗、退入门廊的朱漆宫门和两侧接入的庑房。',
  },
  {
    id: 'kunning-rear',
    name: '坤宁宫北侧',
    description: '从北侧后庭回望坤宁宫后檐、北向台基和两侧穿堂的后出口。',
  },
  {
    id: 'qianqing-rear',
    name: '乾清门北侧',
    description: '从乾清宫前的中轴甬道南望，乾清门两侧接黄瓦连庑。院内东庑设日精门，西庑设月华门。',
  },
  { id: 'inner', name: '内廷与御花园', description: '沿乾清门、后三宫和御花园，看到北端神武门。' },
  { id: 'west', name: '宫城西翼', description: '查看西六宫、养心殿和慈宁宫一带的院落层次。' },
  { id: 'east', name: '宫城东翼', description: '查看东六宫、奉先殿和宁寿宫一带的院落层次。' },
  {
    id: 'duanmen',
    name: '端门前庭',
    description: '从端门望向午门，查看两侧灰瓦廊房与中部侧门殿的连接。',
  },
];

const viewsById = new Map(views.map((view) => [view.id, view]));
const regions = [
  ['outer-axis', '外朝中轴', [
    'duanmen-building', 'duanmen', 'wumen', 'wumen-north', 'jinshui', 'taihemen', 'taihe-lion',
    'tiren-pavilion', 'hongyi-pavilion', 'taihedian', 'taihe-crane', 'taihe-measure', 'zhonghedian', 'baohedian',
    'southeast-wall-outlook', 'southeast-corner-tower',
  ]],
  ['outer-west', '外朝西路', [
    'xihemen', 'xihemen-west', 'wuyingmen', 'wuyingdian', 'wuying-jingsi',
    'xihuamen', 'xihua-inner', 'xihua-guard-room',
    'southwest-corner-tower', 'southwest-corner-inner', 'southwest-moat-outlook',
  ]],
  ['outer-east', '外朝东路', [
    'xiehemen', 'xiehemen-east', 'wenhuamen', 'wenhuadian', 'benrendian', 'jiyidian', 'zhujingdian', 'wenyuange',
    'donghuamen', 'donghua-inner', 'donghua-ramp', 'donghua-north-wall',
  ]],
  ['inner-axis', '内廷中轴', [
    'qianqingmen', 'jingyunmen', 'longzongmen', 'qianqing-rear', 'qianqinggong', 'jiaotaidian', 'kunninggong', 'kunning-rear', 'kunningmen', 'kunningmen-south',
  ]],
  ['inner-west', '西翼宫苑', [
    'west', 'zunyimen', 'yangxin-court', 'yangxinmen', 'yangxin-screen', 'yangxindian', 'tishuntang', 'jixiangmen',
    'ciningmen', 'cininggong', 'shoukangmen', 'shoukanggong',
    'cining-garden', 'lanshengmen', 'linxiting', 'linxi-bridge', 'xianruoguan',
  ]],
  ['west-six', '西六宫', [
    'yongshou-gate', 'yongshou-palace', 'taiji-gate', 'taiji-hall', 'tiyuandian', 'changchungong',
    'yikunmen', 'yikungong', 'tihedian', 'chuxiugong', 'lijing-xuan', 'xianfu-gate', 'xianfu-palace', 'tongdao-hall',
  ]],
  ['inner-east', '东翼宫苑', ['east', 'zhaigongmen', 'zhaigong', 'chengsudian', 'fengxiandian']],
  ['east-six', '东六宫', ['yanximen', 'yanxigong', ...eastSixPlans.flatMap(({ hall, gate }) => [gate.viewId, hall.viewId])]],
  ['ningshou', '宁寿宫区', [
    'xiqingmen', 'jiulongbi', 'huangjimen', 'ningshoumen', 'huangjidian', 'ningshougong',
    'yangxingmen', 'yangxingdian', 'leshoutang', 'yihexuan',
    'changyinge', 'yueshilou', 'guhuaxuan', 'xishangting', 'zhenfeijing', 'zhenshunmen',
  ]],
  ['north-garden', '御花园与神武门', [
    'inner', 'imperial-garden-south', 'qinandian', 'qinan-east', 'qinan-rear', 'qinan-eaves',
    ...gardenZhaiXuanBuildings.map(({ viewId }) => viewId),
    ...imperialGardenTwinPavilions.map(({ viewId }) => viewId),
    ...imperialGardenNorthBuildings.map(({ viewId }) => viewId),
    'duixiushan', 'duixiu-summit', 'fubiting', 'fubi-bridge', 'fubi-outlook', 'shunzhenmen',
    'shunzhen-oblique', 'shunzhen-court', 'shunzhen-eaves', 'shenwumen', 'shenwumen-south',
    'northwest-corner-tower', 'northwest-moat-outlook',
    'northeast-corner-tower', 'northeast-corner-inner', 'northeast-moat-outlook',
  ]],
];

const buttons = new Map();
const viewRegions = new Map();
function addViewButton(parent, id) {
  const { name } = viewsById.get(id);
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'palace-hotspot-item';
  button.dataset.hotspot = id;
  button.setAttribute('aria-pressed', 'false');
  const label = doc.createElement('span');
  label.textContent = name;
  const arrow = doc.createElement('small');
  arrow.textContent = '↗';
  arrow.setAttribute('aria-hidden', 'true');
  button.append(label, arrow);
  parent.append(button);
  buttons.set(id, button);
}

const overviewActions = doc.createElement('div');
overviewActions.className = 'palace-overview-actions';
addViewButton(overviewActions, 'overview');
addViewButton(overviewActions, 'top');
nav.append(overviewActions);

const regionPanels = regions.map(([key, name, ids]) => {
  const section = doc.createElement('div');
  section.className = 'palace-region';
  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.className = 'palace-region-toggle';
  toggle.id = `palace-region-toggle-${key}`;
  toggle.textContent = name;
  toggle.setAttribute('aria-expanded', 'false');
  const body = doc.createElement('div');
  body.className = 'palace-region-views';
  body.id = `palace-region-${key}`;
  body.hidden = true;
  body.setAttribute('role', 'group');
  body.setAttribute('aria-labelledby', toggle.id);
  toggle.setAttribute('aria-controls', body.id);
  const panel = { toggle, body };
  for (const id of ids) {
    addViewButton(body, id);
    viewRegions.set(id, panel);
  }
  section.append(toggle, body);
  nav.append(section);
  return panel;
});

let scene;
let immersive = false;
let selected = null;
let disposed = false;
let walking = false;
const listeners = [];
const listen = (element, event, handler) => {
  element.addEventListener(event, handler);
  listeners.push(() => element.removeEventListener(event, handler));
};

function renderDetail(id) {
  selected = viewsById.get(id) ?? null;
  app.classList.toggle('has-detail', Boolean(selected));
  detailName.textContent = selected?.name || '故宫 · 紫禁城全图';
  detailDescription.textContent =
    selected?.description || '沿宫城中轴，近观主要殿宇的屋顶、柱廊和门台。';
  detail.hidden = !selected;
  const walkLabel = walkEntries[selected?.id];
  walkEntry.hidden = !walkLabel || walking;
  if (walkLabel) walkEntry.textContent = walkLabel;
  const photo = palacePhotos[id];
  photoContainer.hidden = !photo || !selected;
  if (photo && selected) {
    showPhoto(id, selected.name);
    const media = photoContainer.querySelector('.poi-photo-media');
    const link = doc.createElement('a');
    link.className = 'palace-photo-link';
    link.href = photo.sourceUrl;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.setAttribute('aria-label', `查看${selected.name}实景照片来源`);
    media.replaceWith(link);
    link.append(media);
  } else {
    photoContainer.replaceChildren();
  }
  buttons.forEach((button, viewId) => {
    const active = viewId === (selected?.id ?? 'overview');
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function openRegion(active) {
  for (const { toggle, body } of regionPanels) {
    const expanded = body === active?.body;
    toggle.setAttribute('aria-expanded', String(expanded));
    body.hidden = !expanded;
  }
}

function showView(id) {
  renderDetail(id);
  const region = viewRegions.get(id);
  openRegion(region);
  for (const panel of regionPanels) {
    panel.toggle.classList.toggle('has-active-view', panel === region);
  }
  const active = buttons.get(id ?? 'overview');
  active?.scrollIntoView({ block: 'nearest' });
}

function setDetailCollapsed(collapsed) {
  detail.classList.toggle('is-collapsed', collapsed);
  detailBody.hidden = collapsed;
  detailToggle.setAttribute('aria-expanded', String(!collapsed));
  detailToggle.setAttribute('aria-label', collapsed ? '展开建筑资料' : '收起建筑资料');
  detailToggleIcon.textContent = collapsed ? '+' : '−';
  detailToggleText.textContent = collapsed ? '展开' : '收起';
}

function setImmersive(value) {
  immersive = value;
  app.classList.toggle('is-immersive', value);
  enterImmersive.hidden = value;
  exitImmersive.hidden = !value;
  scene?.setImmersive(value);
  if (!value) renderDetail(selected?.id);
  (value ? exitImmersive : enterImmersive).focus({ preventScroll: true });
}

async function start() {
  if (disposed) return false;
  loading.hidden = false;
  error.hidden = true;
  try {
    scene?.dispose();
    scene = createScene({
      container: canvas,
      onHotspot: showView,
      onWalk: ({ walking: active }) => {
        walking = active;
        app.classList.toggle('is-walking', active);
        exhibitMain.inert = active;
        exhibitHeader.inert = active;
        walkHud.hidden = !active;
        walkEntry.hidden = active || !walkEntries[selected?.id];
        const focusTarget = active ? walkExit : walkEntry;
        win.requestAnimationFrame(() => {
          if (!disposed && walking === active) focusTarget.focus({ preventScroll: true });
        });
      },
    });
    scene.mount();
    scene.setImmersive(immersive);
    await scene.reveal();
    loading.hidden = true;
    return true;
  } catch (cause) {
    console.error('Failed to open Palace Museum scene', cause);
    scene?.dispose();
    scene = null;
    loading.hidden = true;
    error.hidden = false;
    return false;
  }
}

buttons.forEach((button) =>
  listen(button, 'click', () => scene?.selectView(button.dataset.hotspot)),
);
for (const panel of regionPanels) {
  listen(panel.toggle, 'click', () => {
    openRegion(panel.body.hidden ? panel : null);
    if (!panel.body.hidden) {
      panel.body.firstElementChild.scrollIntoView({ block: 'nearest' });
    }
  });
}
listen(enterImmersive, 'click', () => setImmersive(true));
listen(exitImmersive, 'click', () => setImmersive(false));
listen(detailToggle, 'click', () =>
  setDetailCollapsed(detailToggle.getAttribute('aria-expanded') === 'true'),
);
listen(walkEntry, 'click', () => scene?.enterWalk());
listen(walkExit, 'click', () => scene?.exitWalk());
for (const button of app.querySelectorAll('[data-walk-direction]')) {
  const direction = button.dataset.walkDirection;
  listen(button, 'pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    scene?.setWalkDirection(direction, true);
  });
  listen(button, 'lostpointercapture', () => scene?.setWalkDirection(direction, false));
}
listen(doc.querySelector('#palace-reset'), 'click', () => {
  if (!scene?.resetView()) showView(null);
  (immersive ? exitImmersive : doc.querySelector('#palace-title')).focus({ preventScroll: true });
});
listen(doc.querySelector('#palace-retry'), 'click', start);
listen(doc, 'keydown', (event) => {
  if (event.key === 'Escape' && walking) {
    event.preventDefault();
    scene?.exitWalk();
  } else if (event.key === 'Escape' && immersive) {
    event.preventDefault();
    setImmersive(false);
  }
});
listen(win, 'pagehide', (event) => {
  if (event.persisted) return;
  disposed = true;
  scene?.dispose();
  listeners.forEach((remove) => remove());
});

renderDetail(null);
doc.title = '故宫 · 紫禁城全图 · 山水志';
await start();
