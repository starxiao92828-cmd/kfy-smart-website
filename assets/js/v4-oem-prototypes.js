(() => {
  const CATALOG = {
    'Adjustable Bed Bases': {
      badge: '24 Platforms · Up to 650/40HQ',
      img: '/assets/images/products/adjustable-bed-bases/bf111/hero.png',
      tiers: [
        {
          id: '2-Motor Foldable (UPS / High 40HQ)',
          badge: 'Up to 650 / 40HQ',
          models: 'BF111 · BC101 · BC201 · GF105',
          img: '/assets/images/products/adjustable-bed-bases/bf111/hero.png',
          note: '4.3"–6.9" foldable & detachable cartons optimized for UPS parcel & 40HQ fill rate.',
        },
        {
          id: 'Zero-Clearance / Head-Split',
          badge: 'Platform Fit',
          models: 'BF105 · BF109 · BF501',
          img: '/assets/images/products/adjustable-bed-bases/bf105/hero.png',
          note: 'Flush-mount inside existing wood/storage bed surrounds or independent split-head elevation.',
        },
        {
          id: '3–4 Motor Lumbar & Neck Flagship',
          badge: 'Lumbar + Neck',
          models: 'LS301 · BF301 · D702C',
          img: '/assets/images/products/adjustable-bed-bases/ls301/hero.png',
          note: 'Independent lumbar lift & pillow-tilt motors for step-up retail showrooms.',
        },
        {
          id: 'Hi-Low Vertical Lift (39–69 cm)',
          badge: 'Hi-Low Care',
          models: 'HS101 · HS301 · D704',
          img: '/assets/images/products/adjustable-bed-bases/hs101/hero.png',
          note: 'Motorized vertical height travel for aging-in-place and residential care comfort.',
        },
        {
          id: 'D-Series US/EU & Electric Storage',
          badge: 'US & EU Sizing',
          models: 'D702 · D703 · D801 · D802',
          img: '/assets/images/products/adjustable-bed-bases/d-series/d702-product-r4.png',
          note: '5-tier modular D-series platforms across US & EU dimensions and underbed storage builds.',
        },
      ],
    },
    'Smart Beds': {
      badge: 'E1–E6 + Headboards & Remotes',
      img: '/assets/images/products/smart-beds/e5/hero.png',
      tiers: [
        {
          id: 'E5 Integral Frame + Headboard',
          badge: 'Turnkey Suite',
          models: 'E5 · HB01–CW014 Headboards',
          img: '/assets/images/products/smart-beds/e5/hero.png',
          note: '2 mm cold-drawn steel core integrated with upholstered headboard & smart nightstand.',
        },
        {
          id: 'E6 Sliding Elevating Rail',
          badge: 'Flagship Bed',
          models: 'E6 · App / Voice / Anti-Snore',
          img: '/assets/images/products/smart-beds/e6/hero.png',
          note: 'Elevated side-rail architecture with zero-gap wall glide and full smart ecosystem.',
        },
        {
          id: 'D801 Electric Storage Smart Bed',
          badge: 'Hospitality',
          models: 'D801 · Powered Underbed Lift',
          img: '/assets/images/products/adjustable-bed-bases/d-series/d801-product-r3.png',
          note: 'Dual-function adjustable sleeping deck with motorized lift-up storage compartment.',
        },
        {
          id: 'E1–E4 Regional Smart Bed Frames',
          badge: 'UK / US / Foldable',
          models: 'E1 · E2 · E3 · E4',
          img: '/assets/images/products/adjustable-bed-bases/d-series/d702-product-r4.png',
          note: 'British slatted, American flat-deck, foldable, and sliding wall-hugger variants.',
        },
      ],
    },
    'Smart Mattresses': {
      badge: 'W1–W8 + 25cm Companion',
      img: '/assets/images/products/smart-mattresses/w6/hero.png',
      tiers: [
        {
          id: 'W6 13" Flagship Dual-Layer',
          badge: 'Retail Flagship',
          models: 'W6 · 13-Inch Modular Topper',
          img: '/assets/images/products/smart-mattresses/w6/hero.png',
          note: 'Premium 13-inch smart mattress with replaceable comfort topper & multi-zone support.',
        },
        {
          id: 'W2 10" Medium Massage Mattress',
          badge: 'Medium Spec',
          models: 'W2 · Zero-G + Massage',
          img: '/assets/images/products/smart-mattresses/w2/hero-v4.png',
          note: 'Calibrated Medium firmness with integrated vibration massage and breathable knit cover.',
        },
        {
          id: 'W5 11" Cooling Hybrid Mattress',
          badge: 'DTC / Retail',
          models: 'W5 · Cooling Fabric + 25cm Series',
          img: '/assets/images/products/smart-mattresses/w5/hero.png',
          note: 'Phase-change cooling cover paired optionally with 25 cm herringbone pocket-spring cores.',
        },
        {
          id: 'W7 / W8 Assisted Sit-Up & Call',
          badge: 'Assisted Living',
          models: 'W7 (8") · W8 (10" One-Touch)',
          img: '/assets/images/products/smart-mattresses/w7/hero.png',
          note: 'Gentle assisted backrest elevation and large-button handset options for home care.',
        },
      ],
    },
  };

  const ICONS = {
    remote: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="8" r="2"/><path d="M10 14h4M10 17h4"/></svg>',
    usb: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v14"/><path d="M12 2l-3 3h6l-3-3z"/><circle cx="12" cy="19" r="2.5"/><path d="M12 11l5-3v-2"/><path d="M12 14l-5-3v-2"/></svg>',
    led: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.3 1 2.3h6c0-1 .3-1.7 1-2.3A7 7 0 0 0 12 2z"/></svg>',
    massage: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M2 7c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/></svg>',
    app: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="19" r="1"/></svg>',
    snore: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>',
    mattress: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-5 9 5-9 5-9-5z"/><path d="M3 14l9 5 9-5"/><path d="M3 18l9 5 9-5"/></svg>',
    headboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v11M21 7v11M3 12h18M5 7h14a2 2 0 0 1 2 2v3H3V9a2 2 0 0 1 2-2z"/></svg>',
  };

  const ADDONS = [
    { val: 'Wireless ZG / TV / Anti-Snore', label: 'Wireless ZG & TV', icon: 'remote' },
    { val: 'Dual USB (A+C / A+A)', label: 'Dual USB A+C', icon: 'usb' },
    { val: 'LED Underbed Light', label: 'Underbed LED', icon: 'led' },
    { val: 'Vibration Massage', label: 'Dual Massage', icon: 'massage' },
    { val: 'App / Voice / Sleep Monitoring', label: 'App & Sleep Data', icon: 'app' },
    { val: 'Offline Anti-Snore + Voice', label: 'Offline Anti-Snore', icon: 'snore' },
    { val: '25cm Companion Mattress Bundle', label: '25cm Companion', icon: 'mattress' },
    { val: 'Custom Headboard & Private Label', label: 'Headboard & OEM', icon: 'headboard' },
  ];

  function initVisualBuilder(root) {
    const mode = root.dataset.v4VisualOem; // 'scheme1' | 'scheme2'
    const state = {
      line: 'Adjustable Bed Bases',
      tierObj: CATALOG['Adjustable Bed Bases'].tiers[0],
      size: 'US Sizes (Twin XL / Full / Queen / King, 38–76 × 80 in)',
      addons: new Set(['Wireless ZG / TV / Anti-Snore', 'Dual USB (A+C / A+A)']),
    };

    const pillarBtns = [...root.querySelectorAll('[data-vb-line]')];
    const tierMount = root.querySelector('[data-vb-tiers]');
    const sizeBtns = [...root.querySelectorAll('[data-vb-size]')];
    const addonBtns = [...root.querySelectorAll('[data-vb-addon]')];

    const previewImg = root.querySelector('[data-vb-preview-img]');
    const previewTag = root.querySelector('[data-vb-preview-tag]');
    const previewSize = root.querySelector('[data-vb-preview-size]');
    const previewTitle = root.querySelector('[data-vb-preview-title]');
    const previewNote = root.querySelector('[data-vb-preview-note]');
    const previewPills = root.querySelector('[data-vb-preview-pills]');
    const specLine = root.querySelector('[data-vb-spec-line]');
    const specTier = root.querySelector('[data-vb-spec-tier]');
    const specSize = root.querySelector('[data-vb-spec-size]');
    const quoteLink = root.querySelector('[data-vb-quote]');
    const copyBtn = root.querySelector('[data-vb-copy]');
    const bottomThumb = root.querySelector('[data-vb-bottom-thumb]');
    const bottomSummary = root.querySelector('[data-vb-bottom-summary]');

    function renderTiers() {
      if (!tierMount) return;
      const tiers = CATALOG[state.line].tiers;
      const isScheme2 = mode === 'scheme2';
      tierMount.innerHTML = tiers
        .map((t, idx) => {
          const active = t.id === state.tierObj.id;
          if (isScheme2) {
            return `<button type="button" class="oem2-tier-card${active ? ' active' : ''}" data-vb-tier-idx="${idx}">
              <div class="oem-pillar-thumb"><img src="${t.img}" alt="${t.id}" loading="eager"></div>
              <span class="oem-tier-badge">${t.badge}</span>
              <strong>${t.id}</strong>
              <small>${t.models}</small>
            </button>`;
          }
          return `<button type="button" class="oem-tier-card${active ? ' active' : ''}" data-vb-tier-idx="${idx}">
            <div class="oem-tier-thumb"><img src="${t.img}" alt="${t.id}" loading="eager"></div>
            <div>
              <span class="oem-tier-badge">${t.badge}</span>
              <strong>${t.id}</strong>
              <small>${t.models}</small>
            </div>
          </button>`;
        })
        .join('');

      tierMount.querySelectorAll('[data-vb-tier-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.vbTierIdx);
          state.tierObj = CATALOG[state.line].tiers[idx];
          renderTiers();
          updateSummary();
        });
      });
    }

    function updateSummary() {
      const t = state.tierObj;
      if (previewImg) {
        previewImg.src = t.img;
        previewImg.alt = `${state.line} — ${t.id}`;
      }
      if (previewTag) previewTag.textContent = `${state.line} · ${t.badge}`;
      if (previewSize) previewSize.textContent = state.size.split('(')[0].trim();
      if (previewTitle) previewTitle.textContent = t.id;
      if (previewNote) previewNote.textContent = t.note;
      if (specLine) specLine.textContent = state.line;
      if (specTier) specTier.textContent = t.models;
      if (specSize) specSize.textContent = state.size;

      if (previewPills) {
        const list = [...state.addons];
        previewPills.innerHTML = list.length
          ? list
              .map((val) => {
                const found = ADDONS.find((a) => a.val === val) || { label: val, icon: 'remote' };
                return `<span class="oem1-addon-pill">${ICONS[found.icon] || ''}${found.label}</span>`;
              })
              .join('')
          : '<span class="oem1-addon-pill">Standard Base Configuration</span>';
      }

      if (bottomThumb) bottomThumb.src = t.img;
      if (bottomSummary) {
        bottomSummary.textContent = `${t.id} · ${state.size.split('(')[0].trim()} · ${state.addons.size} OEM upgrades`;
      }

      if (quoteLink) {
        const addonList = state.addons.size ? [...state.addons].join(', ') : 'Standard configuration';
        const hash = new URLSearchParams({
          category: state.line,
          product: `${t.id} (${t.models})`,
          spec: `${t.id} | ${state.size} | Options: ${addonList}`,
        }).toString();
        quoteLink.href = `/contact/#${hash}`;
      }
    }

    pillarBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const line = btn.dataset.vbLine;
        if (!CATALOG[line]) return;
        state.line = line;
        state.tierObj = CATALOG[line].tiers[0];
        pillarBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderTiers();
        updateSummary();
      });
    });

    sizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.size = btn.dataset.vbSize;
        sizeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateSummary();
      });
    });

    addonBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.vbAddon;
        if (state.addons.has(val)) state.addons.delete(val);
        else state.addons.add(val);
        btn.classList.toggle('active', state.addons.has(val));
        updateSummary();
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const addonList = state.addons.size ? [...state.addons].join(', ') : 'Standard configuration';
        const txt = `KFY SMART OEM Brief\nPillar: ${state.line}\nPlatform: ${state.tierObj.id} (${state.tierObj.models})\nSizing: ${state.size}\nUpgrades: ${addonList}`;
        navigator.clipboard?.writeText(txt);
        const old = copyBtn.textContent;
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => { copyBtn.textContent = old; }, 1600);
      });
    }

    renderTiers();
    updateSummary();
  }

  document.querySelectorAll('[data-v4-visual-oem]').forEach(initVisualBuilder);
})();
