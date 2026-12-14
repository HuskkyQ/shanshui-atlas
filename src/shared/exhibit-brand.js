export function prepareExhibitHeader(root) {
  const header = root.querySelector('header');
  const brand = header.querySelector('a');
  root.dataset.exhibitLayout ||= 'true';
  header.classList.add('exhibit-header');
  brand.classList.add('exhibit-brand');
  renderExhibitBrand(brand, brand.querySelector('span')?.textContent || '山');

  let toolbar = header.querySelector('.exhibit-controls');
  if (!toolbar) {
    toolbar = root.ownerDocument.createElement('div');
    toolbar.className = 'exhibit-controls';
    header.append(toolbar);
  }
  return toolbar;
}

export function renderExhibitBrand(link, mark) {
  const doc = link.ownerDocument;
  const fields = [
    ['exhibit-mark', mark, true],
    ['exhibit-brand-name', '山水志', false],
    ['exhibit-brand-divider', '', true],
    ['exhibit-brand-subtitle', '← 返回首页', true],
  ];
  link.replaceChildren(
    ...fields.map(([className, label, decorative]) => {
      const field = doc.createElement('span');
      field.className = className;
      field.textContent = label;
      if (decorative) field.setAttribute('aria-hidden', 'true');
      return field;
    }),
  );
}
