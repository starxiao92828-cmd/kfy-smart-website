(() => {
  // 1. Mobile Navigation Toggle
  const menuBtn = document.querySelector('[data-v4-menu-toggle]');
  const navLinks = document.querySelector('[data-v4-nav-links]');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
    });
  }

  // 2. Floating Contact Toggle
  const floatBox = document.querySelector('.floating-contact');
  const floatBtn = document.querySelector('.floating-toggle');
  if (floatBox && floatBtn) {
    floatBtn.addEventListener('click', () => {
      const open = floatBox.classList.toggle('open');
      floatBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // 3. Buyer Scenario Switcher Tabs
  document.querySelectorAll('[data-v4-tabs]').forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll('[role="tab"]')];
    const panels = [...wrap.querySelectorAll('[role="tabpanel"]')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.target;
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('active', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach((p) => {
          p.hidden = p.id !== target;
        });
      });
    });
  });

  // 4. Adjustable Bed Base Multi-Facet Filter
  const filterRoot = document.querySelector('[data-v4-base-filter]');
  if (filterRoot) {
    const cards = [...document.querySelectorAll('[data-base-card]')];
    const pills = [...filterRoot.querySelectorAll('[data-filter-tag]')];
    const searchInput = filterRoot.querySelector('[data-filter-search]');
    const countEl = filterRoot.querySelector('[data-filter-count]');
    let activeTag = 'all';

    const applyFilter = () => {
      const q = (searchInput?.value || '').trim().toLowerCase();
      let shown = 0;
      cards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(',');
        const hay = (card.dataset.search || '').toLowerCase();
        const tagOk = activeTag === 'all' || tags.includes(activeTag);
        const qOk = !q || hay.includes(q);
        const vis = tagOk && qOk;
        card.hidden = !vis;
        if (vis) shown += 1;
      });
      if (countEl) countEl.textContent = `${shown} of ${cards.length} platforms`;
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeTag = pill.dataset.filterTag || 'all';
        pills.forEach((p) => p.classList.toggle('active', p === pill));
        applyFilter();
      });
    });
    if (searchInput) searchInput.addEventListener('input', applyFilter);
  }

  // 5. Product Gallery Thumbnails + Variant Switcher
  document.querySelectorAll('[data-v4-gallery]').forEach((gal) => {
    const mainImg = gal.querySelector('[data-gallery-main]');
    const thumbs = [...gal.querySelectorAll('[data-gallery-thumb]')];
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!mainImg) return;
        mainImg.src = btn.dataset.src || mainImg.src;
        if (btn.dataset.alt) mainImg.alt = btn.dataset.alt;
        thumbs.forEach((t) => t.classList.toggle('active', t === btn));
      });
    });
  });

  document.querySelectorAll('[data-v4-variants]').forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll('[data-variant-tab]')];
    const panels = [...wrap.querySelectorAll('[data-variant-panel]')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const code = tab.dataset.variantTab;
        tabs.forEach((t) => t.classList.toggle('active', t === tab));
        panels.forEach((p) => { p.hidden = p.dataset.variantPanel !== code; });
      });
    });
  });

  // 6. Interactive OEM Spec Builder
  const builder = document.querySelector('[data-v4-oem-builder]');
  if (builder) {
    const state = {
      line: 'Adjustable Bed Bases',
      tier: '2-Motor Foldable (UPS / High 40HQ)',
      size: 'US Sizes (Twin XL / Full / Queen / King)',
      addons: new Set(['Wireless ZG / TV / Anti-Snore']),
    };
    const preview = builder.querySelector('[data-builder-output]');
    const quoteLink = builder.querySelector('[data-builder-quote]');

    const renderBuilder = () => {
      const addonList = state.addons.size ? [...state.addons].join(', ') : 'Standard configuration';
      const brief = [
        `Product Pillar: ${state.line}`,
        `Platform Tier: ${state.tier}`,
        `Target Sizing: ${state.size}`,
        `Requested Options: ${addonList}`,
        `Program Benchmarks: Confirm MOQ, ~45-day production lead time, destination compliance & private label packaging`,
      ].join('\n');
      if (preview) preview.textContent = brief;
      if (quoteLink) {
        const hash = new URLSearchParams({
          category: state.line,
          product: state.tier,
          spec: `${state.tier} | ${state.size} | Options: ${addonList}`,
        }).toString();
        quoteLink.href = `/contact/#${hash}`;
      }
    };

    builder.querySelectorAll('[data-builder-group]').forEach((group) => {
      const key = group.dataset.builderGroup;
      const multi = group.dataset.multi === 'true';
      group.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.val;
          if (multi) {
            if (state.addons.has(val)) state.addons.delete(val);
            else state.addons.add(val);
            btn.classList.toggle('active', state.addons.has(val));
          } else {
            state[key] = val;
            group.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
          }
          renderBuilder();
        });
      });
    });
    renderBuilder();
  }

  // 7. 40HQ Container Loading & Mix-Load Calculator
  const calc = document.querySelector('[data-v4-calculator]');
  const dataScript = document.getElementById('v4-container-dataset');
  if (calc && dataScript) {
    let dataset = [];
    try { dataset = JSON.parse(dataScript.textContent || '[]'); } catch { dataset = []; }
    const modelSel = calc.querySelector('[data-calc-model]');
    const sizeSel = calc.querySelector('[data-calc-size]');
    const qtyInput = calc.querySelector('[data-calc-qty]');
    const addBtn = calc.querySelector('[data-calc-add]');
    const tbody = calc.querySelector('[data-calc-rows]');
    const fillBar = calc.querySelector('[data-calc-meter]');
    const fillText = calc.querySelector('[data-calc-pct]');
    const unitsText = calc.querySelector('[data-calc-units]');
    const weightText = calc.querySelector('[data-calc-weight]');
    const quoteBtn = calc.querySelector('[data-calc-quote]');
    const copyBtn = calc.querySelector('[data-calc-copy]');
    const lines = [];

    const populateSizes = () => {
      const m = dataset.find((x) => x.code === modelSel.value);
      if (!m || !sizeSel) return;
      sizeSel.replaceChildren(...m.sizes.map((s) => {
        const opt = document.createElement('option');
        opt.value = s.size;
        opt.textContent = `${s.size} (${s.qty40HQ} / 40HQ · ${s.grossLbs} lbs)`;
        return opt;
      }));
    };

    const renderCalc = () => {
      let totalPct = 0;
      let totalUnits = 0;
      let totalLbs = 0;
      if (tbody) {
        tbody.replaceChildren(...lines.map((line, idx) => {
          const share = (line.qty / line.qty40HQ) * 100;
          totalPct += share;
          totalUnits += line.qty;
          totalLbs += line.qty * line.grossLbs;
          const tr = document.createElement('tr');
          tr.innerHTML = `<td><strong>${line.code}</strong></td><td>${line.size}</td><td>${line.packing}</td><td>${line.qty}</td><td>${share.toFixed(1)}%</td><td><button type="button" class="v4-btn v4-btn-outline v4-btn-sm" data-rm="${idx}">Remove</button></td>`;
          return tr;
        }));
        tbody.querySelectorAll('[data-rm]').forEach((b) => {
          b.addEventListener('click', () => {
            lines.splice(Number(b.dataset.rm), 1);
            renderCalc();
          });
        });
      }
      const totalKg = totalLbs * 0.453592;
      if (fillBar) {
        fillBar.style.width = `${Math.min(100, totalPct).toFixed(1)}%`;
        fillBar.classList.toggle('over', totalPct > 100);
      }
      if (fillText) fillText.textContent = `${totalPct.toFixed(1)}% of 40HQ`;
      if (unitsText) unitsText.textContent = `${totalUnits} units`;
      if (weightText) weightText.textContent = `${Math.round(totalLbs).toLocaleString()} lbs (${Math.round(totalKg).toLocaleString()} kg)`;

      const summary = lines.length
        ? lines.map((l) => `${l.code} ${l.size} x ${l.qty} pcs (${((l.qty / l.qty40HQ) * 100).toFixed(1)}% 40HQ)`).join('; ')
        : 'No models added yet';
      if (quoteBtn) {
        const hash = new URLSearchParams({
          category: 'Adjustable Bed Bases',
          product: lines.map((l) => l.code).filter((v, i, a) => a.indexOf(v) === i).join(', ') || '40HQ Mix Load',
          qty: `${totalUnits} pcs (${totalPct.toFixed(1)}% 40HQ)`,
          container: summary,
        }).toString();
        quoteBtn.href = `/contact/#${hash}`;
      }
      if (copyBtn) copyBtn.dataset.summary = `KFY SMART 40HQ Mix-Load Estimate (${totalPct.toFixed(1)}%): ${summary}`;
    };

    if (modelSel && dataset.length) {
      modelSel.replaceChildren(...dataset.map((m) => {
        const opt = document.createElement('option');
        opt.value = m.code;
        opt.textContent = `${m.code} — ${m.tagline}`;
        return opt;
      }));
      modelSel.addEventListener('change', populateSizes);
      populateSizes();
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const m = dataset.find((x) => x.code === modelSel.value);
        const s = m?.sizes.find((x) => x.size === sizeSel.value);
        const qty = Math.max(1, parseInt(qtyInput?.value || '20', 10) || 20);
        if (!m || !s) return;
        lines.push({ code: m.code, size: s.size, packing: s.packing, grossLbs: s.grossLbs, qty40HQ: s.qty40HQ, qty });
        renderCalc();
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = copyBtn.dataset.summary || '';
        if (text && navigator.clipboard) {
          await navigator.clipboard.writeText(text).catch(() => {});
          copyBtn.textContent = 'Copied!';
          setTimeout(() => { copyBtn.textContent = 'Copy Mix Summary'; }, 1600);
        }
      });
    }
    renderCalc();
  }

  // 8. Homepage Flagship Models Horizontal Auto Carousel
  document.querySelectorAll('[data-v4-carousel]').forEach((wrap) => {
    const track = wrap.querySelector('[data-carousel-track]');
    const prevBtn = wrap.querySelector('[data-carousel-prev]');
    const nextBtn = wrap.querySelector('[data-carousel-next]');
    const dotsWrap = wrap.querySelector('[data-carousel-dots]');
    const items = track ? [...track.querySelectorAll('.v4-carousel-item')] : [];
    if (!track || !items.length) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = null;

    const getStep = () => {
      const first = items[0];
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap || '20') || 20;
      return (first ? first.getBoundingClientRect().width : 300) + gap;
    };

    const getVisibleCount = () => {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 1100) return 2;
      return 4;
    };

    const getMaxIndex = () => Math.max(1, items.length - getVisibleCount());

    if (dotsWrap) {
      dotsWrap.replaceChildren(...items.map((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'v4-carousel-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Show model ${idx + 1}`);
        dot.addEventListener('click', () => {
          track.scrollTo({ left: idx * getStep(), behavior: 'smooth' });
        });
        return dot;
      }));
    }

    const syncDots = () => {
      if (!dotsWrap) return;
      const step = getStep();
      const activeIdx = Math.min(items.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));
      dotsWrap.querySelectorAll('.v4-carousel-dot').forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    };

    const go = (dir) => {
      const step = getStep();
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (dir > 0) {
        if (track.scrollLeft >= maxScroll - 8) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          track.scrollBy({ left: step, behavior: 'smooth' });
        }
      } else if (track.scrollLeft <= 8) {
        track.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -step, behavior: 'smooth' });
      }
    };

    if (prevBtn) prevBtn.addEventListener('click', () => go(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(1));
    track.addEventListener('scroll', syncDots, { passive: true });
    window.addEventListener('resize', () => {
      if (getMaxIndex() >= 0) syncDots();
    });

    const stopAuto = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    const startAuto = () => {
      if (prefersReducedMotion || timer) return;
      timer = setInterval(() => go(1), 3800);
    };

    wrap.addEventListener('mouseenter', stopAuto);
    wrap.addEventListener('mouseleave', startAuto);
    wrap.addEventListener('focusin', stopAuto);
    wrap.addEventListener('focusout', startAuto);
    wrap.addEventListener('touchstart', stopAuto, { passive: true });

    startAuto();
  });

  // 9. Click-to-Load YouTube Video Facade (About Page Proof)
  document.querySelectorAll('[data-v4-video]').forEach((stage) => {
    const btn = stage.querySelector('[data-video-play]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const id = stage.dataset.v4Video;
      const title = stage.dataset.videoTitle || 'KFY SMART Video';
      if (!id) return;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      stage.replaceChildren(iframe);
    });
  });
})();
