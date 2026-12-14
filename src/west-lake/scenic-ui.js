import { getScenicScene } from './scenic-scenes.js';
import { createPOIPhoto } from '../shared/poi-photo.js';
import scenicPhotos from '../content/scenic-photos.json' with { type: 'json' };
import { createScenicHistory } from './scenic-history.js';
import { mountExplorePanel } from '../shared/explore-panel.js';

export function createScenicUI({ session, container, entryButton, window = globalThis.window }) {
  const app = document.querySelector('#app');
  const panel = document.querySelector('#scenic-ui');
  const back = document.querySelector('#scenic-back');
  const reset = document.querySelector('#scenic-reset');
  const immersiveButton = document.querySelector('#scenic-immersive');
  const retry = document.querySelector('#scenic-retry');
  const loading = document.querySelector('#scenic-loading');
  const status = document.querySelector('#scenic-status');
  const card = document.querySelector('#scenic-content');
  const explore = document.querySelector('#scenic-explore');
  const navigation = document.querySelector('#scenic-hotspots');
  navigation.classList.add('exhibit-hotspots');
  const source = document.querySelector('#scenic-source');
  const showPhoto = createPOIPhoto(document.querySelector('#scenic-photo'), scenicPhotos);
  const worldPanels = [...document.querySelectorAll('.site-header, main, .site-footer')];
  const disposeExplorePanel = mountExplorePanel(explore, {
    collapsed: window?.matchMedia?.('(max-width: 650px)').matches ?? false,
    label: '景点信息',
  });
  let savedInert = [], revision = 0, isOpen = false, sceneId = null, returning = false, immersive = false;
  let content = null, hotspotButtons = [];

  function setContent(definition) {
    content = definition.content;
    document.querySelector('#scenic-title').textContent = content.name;
    document.querySelector('#scenic-note').textContent = content.modelNote;
    navigation.setAttribute('aria-label', `${content.name}探索点`);
    hotspotButtons = content.hotspots.map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'exhibit-nav-item';
      const number = document.createElement('span');
      number.className = 'exhibit-nav-number';
      number.textContent = String(index + 1).padStart(2, '0');
      const name = document.createElement('span');
      name.textContent = item.name;
      const arrow = document.createElement('span');
      arrow.className = 'exhibit-nav-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      button.append(number, name, arrow);
      button.dataset.scenicHotspot = item.id;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => session.activeScene?.selectHotspot(item.id));
      return button;
    });
    navigation.replaceChildren(...hotspotButtons);
    showHotspot(null);
  }

  function showHotspot(id) {
    const item = content.hotspots.find((hotspot) => hotspot.id === id);
    showPhoto(item ? `${content.id}:${item.id}` : content.id, item?.name || content.name);
    document.querySelector('#scenic-kicker').textContent = item ? '湖山与人文 · EXPLORE' : content.englishName;
    document.querySelector('#scenic-hotspot-name').textContent = item?.name || content.name;
    document.querySelector('#scenic-description').textContent = item?.description || content.description;
    source.hidden = !item?.source;
    if (item?.source) { source.href = item.source.url; source.textContent = `${item.source.name} ↗`; }
    else { source.removeAttribute('href'); source.textContent = ''; }
    hotspotButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.scenicHotspot === id)));
  }

  function setImmersive(value, { focus = true } = {}) {
    immersive = value;
    if (value) app.classList.add('is-scenic-immersive');
    else app.classList.remove('is-scenic-immersive');
    immersiveButton.setAttribute('aria-pressed', String(value));
    immersiveButton.textContent = value ? '退出沉浸' : '沉浸式体验';
    immersiveButton.hidden = !isOpen;
    back.inert = value;
    reset.inert = value;
    card.inert = value;
    explore.inert = value;
    if (focus) immersiveButton.focus({ preventScroll: true });
  }

  async function enter(id, { fromHistory = false } = {}) {
    if (!id || session.state.status === 'loading' || returning) return;
    const definition = getScenicScene(id);
    if (!definition?.enabled || !definition.content) return;
    if (!fromHistory) scenicHistory.enter(id);
    const token = ++revision;
    sceneId = id;
    setContent(definition);
    if (!isOpen) {
      savedInert = worldPanels.map((element) => element.inert);
      worldPanels.forEach((element) => { element.inert = true; });
      isOpen = true;
    }
    app.classList.add('is-scenic', 'is-entering-scenic');
    setImmersive(false, { focus: false });
    container.inert = true;
    panel.hidden = false;
    loading.hidden = false;
    card.hidden = true;
    explore.hidden = true;
    reset.hidden = true;
    retry.hidden = true;
    status.textContent = `正在飞向${content.name}…`;
    back.focus();
    try {
      const entered = await session.enter(id, { container, onHotspot: (hotspotId) => {
        if (token === revision) showHotspot(hotspotId);
      } });
      if (token !== revision) return;
      if (!entered) { exit(); return; }
      app.classList.remove('is-entering-scenic');
      container.inert = false;
      loading.hidden = true;
      card.hidden = false;
      explore.hidden = false;
      reset.hidden = false;
      showHotspot(null);
    } catch (error) {
      if (token !== revision) return;
      app.classList.remove('is-entering-scenic');
      container.inert = false;
      console.error('Failed to enter scenic scene', error);
      status.textContent = '景点暂时无法打开，可以重试或返回西湖。';
      retry.hidden = false;
    }
  }

  function finishExit() {
    if (!isOpen) return;
    isOpen = false;
    setImmersive(false, { focus: false });
    panel.hidden = true;
    app.classList.remove('is-scenic', 'is-entering-scenic', 'is-leaving-scenic');
    container.inert = false;
    card.inert = false;
    back.disabled = false;
    reset.disabled = false;
    worldPanels.forEach((element, index) => { element.inert = savedInert[index]; });
    entryButton.focus();
    scenicHistory.clear();
  }

  function exit({ fromHistory = false } = {}) {
    if (!fromHistory && scenicHistory.shouldGoBack()) { scenicHistory.back(); return; }
    if (returning) return;
    revision += 1;
    if (session.state.status !== 'scenic') {
      session.exit();
      finishExit();
      return;
    }
    returning = true;
    const token = revision;
    app.classList.add('is-leaving-scenic');
    container.inert = true;
    card.inert = true;
    back.disabled = true;
    reset.disabled = true;
    Promise.resolve(session.exit({ animate: true })).catch((error) => {
      console.error('Failed to animate scenic return', error);
    }).finally(() => {
      if (token !== revision) return;
      returning = false;
      finishExit();
    });
  }

  const onEntry = () => enter(entryButton.dataset.sceneId);
  const onRetry = () => enter(sceneId, { fromHistory: true });
  const onReset = () => session.activeScene?.resetView();
  const onKey = (event) => {
    if (isOpen && event.key === 'Escape') {
      event.preventDefault();
      if (immersive) setImmersive(false);
      else exit();
    }
  };
  entryButton.addEventListener('click', onEntry);
  back.addEventListener('click', exit);
  retry.addEventListener('click', onRetry);
  reset.addEventListener('click', onReset);
  const onImmersive = () => setImmersive(!immersive);
  immersiveButton.addEventListener('click', onImmersive);
  document.addEventListener('keydown', onKey);
  const scenicHistory = createScenicHistory({ window, onEnter: (id, options) => enter(id, options), onExit: (options) => exit(options) });
  scenicHistory.syncInitial();

  return {
    get isOpen() { return isOpen; },
    dispose() {
      revision += 1;
      session.exit();
      returning = false;
      finishExit();
      entryButton.removeEventListener('click', onEntry);
      back.removeEventListener('click', exit);
      retry.removeEventListener('click', onRetry);
      reset.removeEventListener('click', onReset);
      immersiveButton.removeEventListener('click', onImmersive);
      document.removeEventListener('keydown', onKey);
      disposeExplorePanel();
      scenicHistory.dispose();
    },
  };
}
