(() => {
  document.querySelectorAll('[data-pdp-config]').forEach((root) => {
    const dataEl = root.querySelector('[data-pdp-sizes]');
    let sizesMap = {};
    try {
      sizesMap = JSON.parse(dataEl?.textContent || '{}');
    } catch {
      sizesMap = {};
    }

    const sizeBtns = [...root.querySelectorAll('[data-pdp-size]')];
    const baseEl = root.querySelector('[data-spec-base]');
    const packEl = root.querySelector('[data-spec-packing]');
    const weightEl = root.querySelector('[data-spec-weight]');
    const qtyEl = root.querySelector('[data-spec-40hq]');
    const quoteBtn = root.querySelector('[data-pdp-quote]');
    const skuCode = root.dataset.pdpSku || '';
    const category = root.dataset.pdpCat || 'Adjustable Bed Bases';

    let currentSize = sizeBtns[0]?.dataset.pdpSize || '';

    function sync() {
      const s = sizesMap[currentSize];
      if (s) {
        if (baseEl && s.base) baseEl.textContent = s.base;
        if (packEl && s.packing) packEl.textContent = s.packing;
        if (weightEl && s.weight) weightEl.textContent = s.weight;
        if (qtyEl && s.qty40HQ) qtyEl.textContent = s.qty40HQ;
      }
      if (quoteBtn && skuCode) {
        const specText = s
          ? `Size: ${currentSize} (${s.packing || s.base || ''}${s.qty40HQ ? `, ${s.qty40HQ}/40HQ` : ''})`
          : '';
        const hash = new URLSearchParams({
          product: skuCode,
          category,
          ...(specText ? { spec: specText } : {}),
        }).toString();
        quoteBtn.href = `/contact/#${hash}`;
      }
    }

    sizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentSize = btn.dataset.pdpSize;
        sizeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        sync();
      });
    });

    sync();
  });

  document.querySelectorAll('[data-scene-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[data-scene-tab]')];
    const panes = [...root.querySelectorAll('[data-scene-pane]')];

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.sceneTab;
        tabs.forEach((btn) => {
          const isMatch = btn === tab;
          btn.classList.toggle('active', isMatch);
          btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        panes.forEach((pane) => {
          const isMatch = pane.dataset.scenePane === key;
          pane.classList.toggle('active', isMatch);
          pane.hidden = !isMatch;
        });
      });
    });
  });
})();
