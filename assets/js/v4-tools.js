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

  // 3. Buyer Scenario Switcher Tabs (with Dinggao Sliding Capsule Indicator)
  document.querySelectorAll('[data-v4-tabs]').forEach((wrap) => {
    const tabList = wrap.querySelector('.v4-tabs') || wrap;
    const tabs = [...wrap.querySelectorAll('[role="tab"]')];
    const panels = [...wrap.querySelectorAll('[role="tabpanel"]')];
    if (!tabs.length) return;

    const pill = document.createElement('span');
    pill.className = 'v4-tab-pill-bg';
    pill.setAttribute('aria-hidden', 'true');
    tabList.classList.add('has-sliding-pill');
    tabList.prepend(pill);

    const movePill = (activeTab, instant = false) => {
      if (!activeTab) return;
      if (instant) pill.style.transition = 'none';
      pill.style.width = `${activeTab.offsetWidth}px`;
      pill.style.height = `${activeTab.offsetHeight}px`;
      pill.style.transform = `translate3d(${activeTab.offsetLeft}px, ${activeTab.offsetTop}px, 0)`;
      if (instant) {
        void pill.offsetWidth;
        pill.style.transition = '';
      }
    };

    const initialTab = tabs.find((t) => t.classList.contains('active')) || tabs[0];
    requestAnimationFrame(() => movePill(initialTab, true));
    window.addEventListener('resize', () => {
      const current = tabs.find((t) => t.classList.contains('active')) || tabs[0];
      movePill(current, true);
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.target;
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('active', on);
          t.setAttribute('aria-selected', String(on));
        });
        movePill(tab, false);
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
      if (countEl) {
        const lang = (document.documentElement.lang || 'en').slice(0, 2);
        const tpl = { de: `${shown} von ${cards.length} Plattformen`, es: `${shown} de ${cards.length} plataformas`, fr: `${shown} sur ${cards.length} plateformes` };
        countEl.textContent = tpl[lang] || `${shown} of ${cards.length} platforms`;
      }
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

  // 5. Product Gallery Thumbnails + Auto-Rotation + Variant Switcher
  document.querySelectorAll('[data-v4-gallery]').forEach((gal) => {
    const stage = gal.querySelector('.v4-gallery-stage');
    const mainImg = gal.querySelector('[data-gallery-main]');
    const thumbs = [...gal.querySelectorAll('[data-gallery-thumb]')];
    if (!mainImg || thumbs.length === 0) return;

    let currentIdx = Math.max(0, thumbs.findIndex((t) => t.classList.contains('active')));
    let timerId = null;
    let paused = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const showSlide = (idx, withFade = true) => {
      const targetIdx = ((idx % thumbs.length) + thumbs.length) % thumbs.length;
      const btn = thumbs[targetIdx];
      if (!btn || targetIdx === currentIdx && mainImg.src === btn.dataset.src) return;
      currentIdx = targetIdx;
      const applySwap = () => {
        mainImg.src = btn.dataset.src || mainImg.src;
        if (btn.dataset.alt) mainImg.alt = btn.dataset.alt;
        if (stage) stage.classList.toggle('is-cover', btn.dataset.fit === 'cover');
        thumbs.forEach((t, i) => t.classList.toggle('active', i === currentIdx));
        mainImg.classList.remove('is-fading');
      };
      if (withFade && !reducedMotion) {
        mainImg.classList.add('is-fading');
        window.setTimeout(applySwap, 160);
      } else {
        applySwap();
      }
    };

    const stopAuto = () => {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const startAuto = () => {
      stopAuto();
      if (thumbs.length <= 1 || reducedMotion || paused || document.hidden) return;
      timerId = window.setInterval(() => showSlide(currentIdx + 1, true), 4500);
    };

    if (stage && thumbs.length > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'v4-gallery-nav v4-gallery-prev';
      prevBtn.setAttribute('aria-label', 'Previous image');
      prevBtn.textContent = '‹';
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'v4-gallery-nav v4-gallery-next';
      nextBtn.setAttribute('aria-label', 'Next image');
      nextBtn.textContent = '›';
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showSlide(currentIdx - 1, true);
        startAuto();
      });
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showSlide(currentIdx + 1, true);
        startAuto();
      });
      stage.append(prevBtn, nextBtn);
    }

    thumbs.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        showSlide(idx, true);
        startAuto();
      });
    });

    gal.addEventListener('mouseenter', () => { paused = true; stopAuto(); });
    gal.addEventListener('mouseleave', () => { paused = false; startAuto(); });
    gal.addEventListener('focusin', () => { paused = true; stopAuto(); });
    gal.addEventListener('focusout', (e) => {
      if (!gal.contains(e.relatedTarget)) {
        paused = false;
        startAuto();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAuto();
      else startAuto();
    });

    startAuto();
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
    const cbmText = calc.querySelector('[data-calc-cbm]');
    const weightText = calc.querySelector('[data-calc-weight]');
    const alertBox = calc.querySelector('[data-calc-alert]');
    const quoteBtn = calc.querySelector('[data-calc-quote]');
    const copyBtn = calc.querySelector('[data-calc-copy]');
    const lines = [];
    const MAX_40HQ_CBM = 68.0;
    const MAX_40HQ_KG = 26000;

    const parseUnitCbm = (packingStr, qty40HQ) => {
      const s = String(packingStr || '');
      const dimMatch = s.match(/(\d+(?:\.\d+)?)\s*["”″]?\s*[×x*]\s*(\d+(?:\.\d+)?)\s*["”″]?\s*[×x*]\s*(\d+(?:\.\d+)?)/i);
      if (!dimMatch) return qty40HQ ? (MAX_40HQ_CBM / qty40HQ) : 0;
      const l = parseFloat(dimMatch[1]);
      const w = parseFloat(dimMatch[2]);
      const h = parseFloat(dimMatch[3]);
      const multMatch = s.match(/[×x*]\s*(\d+)\s*$/);
      const mult = multMatch ? parseInt(multMatch[1], 10) : 1;
      if (/\bcm\b/i.test(s)) {
        return (l * w * h * mult) / 1000000;
      }
      // 1 cubic inch = 0.000016387064 cubic meters
      return l * w * h * 0.000016387064 * mult;
    };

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
      let totalCbm = 0;
      if (tbody) {
        tbody.replaceChildren(...lines.map((line, idx) => {
          const share = (line.qty / line.qty40HQ) * 100;
          const lineCbm = line.qty * line.unitCbm;
          totalPct += share;
          totalUnits += line.qty;
          totalLbs += line.qty * line.grossLbs;
          totalCbm += lineCbm;
          const tr = document.createElement('tr');
          tr.innerHTML = `<td><strong>${line.code}</strong></td><td>${line.size}</td><td>${line.packing}</td><td><input type="number" min="1" step="1" value="${line.qty}" data-row-qty="${idx}" style="width:68px;padding:4px 6px;border:1px solid var(--v4-line,#cbd5e1);border-radius:6px;font-weight:600;"></td><td>${lineCbm.toFixed(2)} m³</td><td>${share.toFixed(1)}%</td><td><button type="button" class="v4-btn v4-btn-outline v4-btn-sm" data-rm="${idx}">Remove</button></td>`;
          return tr;
        }));
        tbody.querySelectorAll('[data-row-qty]').forEach((inp) => {
          inp.addEventListener('change', () => {
            const i = Number(inp.dataset.rowQty);
            lines[i].qty = Math.max(1, parseInt(inp.value || '1', 10) || 1);
            renderCalc();
          });
        });
        tbody.querySelectorAll('[data-rm]').forEach((b) => {
          b.addEventListener('click', () => {
            lines.splice(Number(b.dataset.rm), 1);
            renderCalc();
          });
        });
      }
      const totalKg = totalLbs * 0.453592;
      const cbmPct = (totalCbm / MAX_40HQ_CBM) * 100;
      const effectivePct = Math.max(totalPct, cbmPct);
      if (fillBar) {
        fillBar.style.width = `${Math.min(100, effectivePct).toFixed(1)}%`;
        fillBar.classList.toggle('over', effectivePct > 100 || totalKg > MAX_40HQ_KG);
      }
      if (fillText) fillText.textContent = `${totalPct.toFixed(1)}% ref. (${cbmPct.toFixed(1)}% vol.)`;
      if (unitsText) {
        const lang = (document.documentElement.lang || 'en').slice(0, 2);
        const uLabel = { de: 'Stk.', es: 'uds.', fr: 'unités' }[lang] || 'units';
        unitsText.textContent = `${totalUnits} ${uLabel}`;
      }
      if (cbmText) cbmText.textContent = `${totalCbm.toFixed(2)} / ${MAX_40HQ_CBM.toFixed(0)} CBM`;
      if (weightText) weightText.textContent = `${Math.round(totalLbs).toLocaleString()} lbs (${Math.round(totalKg).toLocaleString()} kg)`;

      if (alertBox) {
        const warnings = [];
        if (totalPct > 100 || totalCbm > MAX_40HQ_CBM) {
          warnings.push(`Exceeds 1×40HQ capacity (${totalCbm.toFixed(2)} CBM / ${totalPct.toFixed(1)}% ref.) — reduce quantities or split across multiple containers.`);
        }
        if (totalKg > MAX_40HQ_KG) {
          warnings.push(`Gross weight (${Math.round(totalKg).toLocaleString()} kg) exceeds 26,000 kg standard 40HQ ocean payload benchmark.`);
        }
        if (warnings.length) {
          alertBox.hidden = false;
          alertBox.textContent = `⚠ ${warnings.join(' ')}`;
        } else {
          alertBox.hidden = true;
          alertBox.textContent = '';
        }
      }

      const summary = lines.length
        ? lines.map((l) => `${l.code} ${l.size} x ${l.qty} pcs (${(l.qty * l.unitCbm).toFixed(2)} CBM, ${((l.qty / l.qty40HQ) * 100).toFixed(1)}% 40HQ)`).join('; ')
        : 'No models added yet';
      if (quoteBtn) {
        const hash = new URLSearchParams({
          category: 'Adjustable Bed Bases',
          product: lines.map((l) => l.code).filter((v, i, a) => a.indexOf(v) === i).join(', ') || '40HQ Mix Load',
          qty: `${totalUnits} pcs (${totalCbm.toFixed(2)} CBM / ${totalPct.toFixed(1)}% 40HQ)`,
          container: summary,
        }).toString();
        quoteBtn.href = `/contact/#${hash}`;
      }
      if (copyBtn) copyBtn.dataset.summary = `KFY SMART 40HQ Mix-Load Estimate (${totalCbm.toFixed(2)} CBM / ${totalPct.toFixed(1)}% ref., ${Math.round(totalKg).toLocaleString()} kg): ${summary}`;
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
        const existing = lines.find((l) => l.code === m.code && l.size === s.size);
        if (existing) {
          existing.qty += qty;
        } else {
          lines.push({
            code: m.code,
            size: s.size,
            packing: s.packing,
            grossLbs: s.grossLbs,
            qty40HQ: s.qty40HQ,
            unitCbm: parseUnitCbm(s.packing, s.qty40HQ),
            qty,
          });
        }
        renderCalc();
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = copyBtn.dataset.summary || '';
        if (text && navigator.clipboard) {
          await navigator.clipboard.writeText(text).catch(() => {});
          const lang = (document.documentElement.lang || 'en').slice(0, 2);
          const copiedLabel = { de: 'Kopiert!', es: '¡Copiado!', fr: 'Copié !' }[lang] || 'Copied!';
          const resetLabel = { de: 'Zusammenfassung kopieren', es: 'Copiar resumen', fr: 'Copier le résumé' }[lang] || 'Copy Mix Summary';
          copyBtn.style.minWidth = `${Math.ceil(copyBtn.getBoundingClientRect().width)}px`;
          copyBtn.classList.add('is-morphed');
          copyBtn.textContent = copiedLabel;
          setTimeout(() => {
            copyBtn.classList.remove('is-morphed');
            copyBtn.textContent = resetLabel;
          }, 1800);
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

  // 10. Language Dropdown Toggle (Desktop & Touch/Mobile)
  document.querySelectorAll('[data-lang-dropdown]').forEach((dd) => {
    const trigger = dd.querySelector('.v4-lang-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dd.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('click', (e) => {
      if (!dd.contains(e.target)) {
        dd.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        dd.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  });
})();
