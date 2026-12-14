function createFooterHint(document) {
  const hint = document.createElement('div');
  hint.className = 'scene-roam-hint';
  hint.innerHTML =
    '<span class="scene-roam-hint-icon" aria-hidden="true">↔</span><span class="scene-roam-hint-text">左键旋转 <b>·</b> Shift＋左键平移 <b>·</b> 滚轮缩放</span>';
  return hint;
}

/** Create the shared footer used by pages with a pre-existing roam button or clock. */
export function createExhibitFooter(
  root,
  { motion = null, clock = null, credit = 'THREE-DIMENSIONAL LANDSCAPE STUDY © 2026' } = {},
) {
  if (!root?.ownerDocument) throw new TypeError('Exhibit footer requires a root element');
  const document = root.ownerDocument;
  const footer = document.createElement('footer');
  footer.className = 'scene-roam-footer';
  const left = document.createElement('div');
  left.className = 'scene-roam-left';
  left.append(createFooterHint(document));
  if (motion) {
    motion.classList.add('scene-auto-roam');
    left.append(motion);
  }
  footer.append(left);
  if (clock) {
    clock.classList.add('scene-roam-center');
    footer.append(clock);
  }
  if (credit) {
    const creditNode = document.createElement('span');
    creditNode.className = 'scene-roam-credit';
    creditNode.textContent = credit;
    footer.append(creditNode);
  }
  root.append(footer);
  return {
    footer,
    dispose() {
      footer.remove();
      motion?.classList.remove('scene-auto-roam');
      clock?.classList.remove('scene-roam-center');
    },
  };
}

// Slow overview orbit, shared by the standalone scenic pages.
export function createAutoRoam({ controls, container, canRoam = () => true }) {
  const document = container.ownerDocument;
  const window = document.defaultView;
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'scene-auto-roam';
  const indicator = document.createElement('span');
  indicator.className = 'scene-roam-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.textContent = '自动漫游';
  const status = document.createElement('span');
  status.className = 'scene-roam-state';
  button.append(indicator, label, status);
  // Match the Huangshan / West Lake footer above the canvas stacking context.
  const footer = createExhibitFooter(container.parentElement || container, { motion: button });
  let enabled = true,
    interacting = false,
    lastTime,
    disposed = false;
  let lastState, lastAllowed, lastEnabled;
  controls.autoRotateSpeed = 0.3;

  function synchronize() {
    const allowed = canRoam();
    const state = preference?.matches
      ? 'reduced'
      : document.hidden
        ? 'hidden'
        : !allowed
          ? 'view'
          : !enabled
            ? 'paused'
            : interacting
              ? 'interaction'
              : 'running';
    controls.autoRotate = state === 'running';
    if (state === lastState && allowed === lastAllowed && enabled === lastEnabled) return;
    lastState = state;
    lastAllowed = allowed;
    lastEnabled = enabled;
    container.dataset.autoRoam = state;
    button.dataset.state = state;
    button.hidden = !allowed;
    button.disabled = !!preference?.matches;
    button.setAttribute('aria-pressed', String(enabled && !preference?.matches));
    status.textContent = enabled && !preference?.matches ? 'ON' : 'OFF';
    button.title = preference?.matches
      ? '已遵循系统减少动态效果设置'
      : enabled
        ? '暂停自动漫游'
        : '开启自动漫游';
  }
  function start() {
    interacting = true;
    synchronize();
  }
  // Huangshan / West Lake resume as soon as OrbitControls releases the gesture.
  function end() {
    interacting = false;
    synchronize();
  }
  function toggle() {
    enabled = !enabled;
    synchronize();
  }
  function visibilityChanged() {
    lastTime = undefined;
    synchronize();
  }
  function preferenceChanged() {
    synchronize();
  }
  controls.addEventListener('start', start);
  controls.addEventListener('end', end);
  button.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', visibilityChanged);
  preference?.addEventListener('change', preferenceChanged);
  synchronize();

  return {
    update(time) {
      if (disposed) return 0;
      const delta =
        lastTime === undefined ? 0 : Math.max(0, Math.min((time - lastTime) / 1000, 0.1));
      lastTime = time;
      synchronize();
      return delta;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      controls.autoRotate = false;
      controls.removeEventListener('start', start);
      controls.removeEventListener('end', end);
      button.removeEventListener('click', toggle);
      document.removeEventListener('visibilitychange', visibilityChanged);
      preference?.removeEventListener('change', preferenceChanged);
      footer.dispose();
      delete container.dataset.autoRoam;
    },
  };
}
