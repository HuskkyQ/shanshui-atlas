let nextPanelId = 0;

export function mountExplorePanel(panel, { collapsed = false, label = '探索视角' } = {}) {
  const doc = panel.ownerDocument;
  const body = doc.createElement('div');
  body.className = 'exhibit-explore-body';
  body.id = `exhibit-explore-body-${++nextPanelId}`;
  body.append(...panel.childNodes);

  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.className = 'exhibit-explore-toggle';
  toggle.setAttribute('aria-controls', body.id);
  const title = doc.createElement('span');
  title.textContent = label;
  const rule = doc.createElement('i');
  rule.className = 'exhibit-explore-rule';
  const english = doc.createElement('span');
  english.textContent = 'EXPLORE';
  const chevron = doc.createElement('span');
  chevron.className = 'exhibit-explore-chevron';
  for (const ornament of [rule, english, chevron]) ornament.setAttribute('aria-hidden', 'true');
  toggle.append(title, rule, english, chevron);

  let scrollTop = 0;
  function setCollapsed(value) {
    if (value && !body.hidden) scrollTop = body.scrollTop;
    body.hidden = value;
    if (!value) body.scrollTop = scrollTop;
    toggle.setAttribute('aria-expanded', String(!value));
    toggle.setAttribute('aria-label', `${value ? '展开' : '收起'}${label}`);
    chevron.textContent = value ? '+' : '−';
  }

  function onClick() {
    setCollapsed(!body.hidden);
  }
  setCollapsed(collapsed);
  toggle.addEventListener('click', onClick);
  const hadClass = panel.classList.contains('exhibit-nav');
  panel.classList.add('exhibit-nav');
  panel.append(toggle, body);

  return () => {
    toggle.removeEventListener('click', onClick);
    toggle.remove();
    body.replaceWith(...body.childNodes);
    if (!hadClass) panel.classList.remove('exhibit-nav');
  };
}
