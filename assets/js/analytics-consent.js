(function () {
  'use strict';

  var CONTAINER_ID = 'GTM-MXMDWLG2';
  var CLARITY_ID = 'y04gc4spmt';
  var PRODUCTION_HOSTS = ['www.kfysmart.com', 'kfysmart.com'];
  var STORAGE_KEY = 'kfy_analytics_consent';
  var COOKIE_NAME = 'kfy_analytics_consent';
  var ACCEPTED = 'accepted';
  var REJECTED = 'rejected';
  var banner;

  function queueGoogleCommand() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(arguments);
  }

  function consentState(analyticsState) {
    return {
      analytics_storage: analyticsState,
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    };
  }

  function setDefaultConsent() {
    queueGoogleCommand('consent', 'default', consentState('denied'));
  }

  function updateConsent(preference) {
    queueGoogleCommand(
      'consent',
      'update',
      consentState(preference === ACCEPTED ? 'granted' : 'denied')
    );
  }

  function updateClarityConsent(preference) {
    if (typeof window.clarity !== 'function') {
      return;
    }

    window.clarity('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: preference === ACCEPTED ? 'granted' : 'denied'
    });
  }

  function readPreference() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === ACCEPTED || stored === REJECTED) {
        return stored;
      }
    } catch (error) {
      // Fall back to the first-party preference cookie below.
    }

    var match = document.cookie.match(
      new RegExp('(?:^|; )' + COOKIE_NAME + '=([^;]*)')
    );
    var cookieValue = match ? decodeURIComponent(match[1]) : '';
    return cookieValue === ACCEPTED || cookieValue === REJECTED
      ? cookieValue
      : null;
  }

  function writePreference(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {
      // The cookie below preserves the choice if localStorage is unavailable.
    }

    document.cookie =
      COOKIE_NAME +
      '=' +
      encodeURIComponent(value) +
      '; Max-Age=31536000; Path=/; SameSite=Lax' +
      (window.location.protocol === 'https:' ? '; Secure' : '');
  }

  function isProductionHost() {
    return (
      PRODUCTION_HOSTS.indexOf(window.location.hostname.toLowerCase()) !== -1
    );
  }

  function isGtmLoaded() {
    return Boolean(
      window.__KFY_ANALYTICS_GTM_LOADED__ ||
        document.querySelector('script[data-kfy-gtm="' + CONTAINER_ID + '"]')
    );
  }

  function isClarityLoaded() {
    return Boolean(
      window.__KFY_ANALYTICS_CLARITY_LOADED__ ||
        document.querySelector('script[data-kfy-clarity="' + CLARITY_ID + '"]')
    );
  }

  function isGoogleAnalyticsCookie(name) {
    return (
      name === '_ga' ||
      name.indexOf('_ga_') === 0 ||
      name === '_gid' ||
      name.indexOf('_gid_') === 0 ||
      name === '_gat' ||
      name.indexOf('_gat_') === 0
    );
  }

  function cookiePaths() {
    var paths = ['/'];
    var segments = window.location.pathname.split('/').filter(Boolean);
    var currentPath = '';

    segments.forEach(function (segment) {
      currentPath += '/' + segment;
      paths.push(currentPath);
      paths.push(currentPath + '/');
    });

    return paths.filter(function (path, index, allPaths) {
      return allPaths.indexOf(path) === index;
    });
  }

  function cookieDomains() {
    var hostname = window.location.hostname;
    var domains = ['', hostname, '.' + hostname];

    if (hostname === 'kfysmart.com' || hostname.endsWith('.kfysmart.com')) {
      domains.push(
        'kfysmart.com',
        '.kfysmart.com',
        'www.kfysmart.com',
        '.www.kfysmart.com'
      );
    }

    return domains.filter(function (domain, index, allDomains) {
      return allDomains.indexOf(domain) === index;
    });
  }

  function deleteGoogleAnalyticsCookies() {
    var cookieNames = document.cookie
      .split(';')
      .map(function (cookie) {
        return cookie.split('=')[0].trim();
      })
      .filter(isGoogleAnalyticsCookie);
    var paths = cookiePaths();
    var domains = cookieDomains();

    cookieNames.forEach(function (name) {
      paths.forEach(function (path) {
        domains.forEach(function (domain) {
          document.cookie =
            name +
            '=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=' +
            path +
            (domain ? '; Domain=' + domain : '') +
            '; SameSite=Lax';
        });
      });
    });
  }

  function loadGtm() {
    if (
      !isProductionHost() ||
      readPreference() !== ACCEPTED ||
      isGtmLoaded()
    ) {
      return;
    }

    window.__KFY_ANALYTICS_GTM_LOADED__ = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      'gtm.start': new Date().getTime(),
      event: 'gtm.js'
    });

    var script = document.createElement('script');
    script.async = true;
    script.src =
      'https://www.googletagmanager.com/gtm.js?id=' +
      encodeURIComponent(CONTAINER_ID);
    script.dataset.kfyGtm = CONTAINER_ID;
    document.head.appendChild(script);
  }

  function loadClarity() {
    if (
      !isProductionHost() ||
      readPreference() !== ACCEPTED ||
      isClarityLoaded()
    ) {
      return;
    }

    window.__KFY_ANALYTICS_CLARITY_LOADED__ = true;

    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      updateClarityConsent(ACCEPTED);
      t = l.createElement(r);
      t.async = true;
      t.src = 'https://www.clarity.ms/tag/' + i;
      t.dataset.kfyClarity = i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  function hideBanner() {
    if (banner) {
      banner.hidden = true;
    }
  }

  function showBanner(shouldFocus) {
    if (!banner) {
      return;
    }

    banner.hidden = false;
    var primaryButton = shouldFocus
      ? banner.querySelector('[data-consent-accept]')
      : null;
    if (primaryButton && typeof primaryButton.focus === 'function') {
      window.requestAnimationFrame(function () {
        primaryButton.focus({ preventScroll: true });
      });
    }
  }

  function createBanner() {
    banner = document.createElement('section');
    banner.className = 'analytics-consent';
    banner.hidden = true;
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'analytics-consent-title');
    banner.innerHTML =
      '<div class="analytics-consent__copy">' +
      '<h2 id="analytics-consent-title">Analytics cookies</h2>' +
      '<p>We use analytics technologies, including Google Analytics and Microsoft Clarity, to understand how visitors use our website and improve our services. Learn more in our <a href="/privacy-policy/">Privacy Policy</a>.</p>' +
      '</div>' +
      '<div class="analytics-consent__actions">' +
      '<button class="analytics-consent__accept" type="button" data-consent-accept>Accept Analytics</button>' +
      '<button class="analytics-consent__reject" type="button" data-consent-reject>Reject</button>' +
      '</div>';

    banner
      .querySelector('[data-consent-accept]')
      .addEventListener('click', function () {
        updateConsent(ACCEPTED);
        writePreference(ACCEPTED);
        hideBanner();
        loadGtm();
        loadClarity();
      });

    banner
      .querySelector('[data-consent-reject]')
      .addEventListener('click', function () {
        var mustReload = isGtmLoaded() || isClarityLoaded();
        updateClarityConsent(REJECTED);
        updateConsent(REJECTED);
        deleteGoogleAnalyticsCookies();
        writePreference(REJECTED);
        hideBanner();
        if (mustReload) {
          window.location.reload();
        }
      });

    document.body.appendChild(banner);
  }

  function createFooterControl() {
    var footerLegal = document.querySelector(
      '.site-footer .copyright > span:first-child'
    );
    if (!footerLegal || footerLegal.querySelector('[data-cookie-settings]')) {
      return;
    }

    var separator = document.createTextNode(' | ');
    var button = document.createElement('button');
    button.className = 'cookie-settings-button';
    button.type = 'button';
    button.textContent = 'Cookie Settings';
    button.dataset.cookieSettings = '';
    button.addEventListener('click', function () {
      showBanner(true);
    });
    footerLegal.appendChild(separator);
    footerLegal.appendChild(button);
  }

  function mountConsentUi() {
    createBanner();
    createFooterControl();
    if (!readPreference()) {
      showBanner(false);
    }
  }

  setDefaultConsent();
  var storedPreference = readPreference();
  if (storedPreference === ACCEPTED) {
    updateConsent(ACCEPTED);
    loadGtm();
    loadClarity();
  } else if (storedPreference === REJECTED) {
    updateConsent(REJECTED);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountConsentUi, {
      once: true
    });
  } else {
    mountConsentUi();
  }
})();

// Consent-gated, first-party contact attribution. No customer fields or raw URLs.
(() => {
  'use strict';
  const hosts = new Set(['www.kfysmart.com', 'kfysmart.com']);
  if (location.protocol !== 'https:' || !hosts.has(location.host) || window.KFY_CONTACT_EVENTS) return;
  const key = 'kfy_site_visit_v1';
  const pref = 'kfy_analytics_consent';
  const lifetime = 30 * 60 * 1000;
  const aliases = new Map([
    ['chatgpt', 'chatgpt'], ['openai', 'chatgpt'], ['google', 'google'], ['bing', 'bing'],
    ['fb', 'facebook'], ['facebook', 'facebook'], ['ig', 'instagram'], ['instagram', 'instagram'],
    ['linkedin', 'linkedin'], ['perplexity', 'perplexity'], ['gemini', 'gemini'],
  ]);
  const sources = new Set([...aliases.values(), 'direct', 'other', 'internal_missing', 'unknown']);
  const domains = [
    ['chatgpt.com', 'chatgpt'], ['chat.openai.com', 'chatgpt'], ['gemini.google.com', 'gemini'],
    ['google.com', 'google'], ['bing.com', 'bing'], ['facebook.com', 'facebook'], ['fb.com', 'facebook'],
    ['linkedin.com', 'linkedin'], ['lnkd.in', 'linkedin'], ['perplexity.ai', 'perplexity'], ['instagram.com', 'instagram'],
  ];
  const safePath = p => typeof p === 'string' && /^\/[a-z0-9_./-]{0,139}$/i.test(p)
    && !/\/\/|\.\.|\d{7,}/.test(p);
  function pagePath() {
    // Only use static publisher-supplied canonical routes, never visitor URL parameters.
    const href = document.querySelector('link[rel="canonical"]')?.href;
    if (!href) return '/other';
    const url = new URL(href, location.origin);
    return hosts.has(url.host) && safePath(url.pathname) ? url.pathname : '/other';
  }
  function accepted() {
    try {
      const value = localStorage.getItem(pref);
      if (value === 'accepted' || value === 'rejected') return value === 'accepted';
    } catch { /* A first-party cookie is the existing site's fallback. */ }
    try { return /(?:^|;\s*)kfy_analytics_consent=accepted(?:;|$)/.test(document.cookie); }
    catch { return false; }
  }
  function classify(host) {
    for (const [name, source] of domains) {
      if (host === name || host.endsWith('.' + name)) return source;
    }
    if (/(^|\.)google\.(?:[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host)) return 'google';
    return 'other';
  }
  function entrySource() {
    const tag = new URLSearchParams(location.search).get('utm_source')?.trim().toLowerCase();
    if (tag) return aliases.get(tag) || classify(tag);
    if (!document.referrer) return 'direct';
    try {
      const u = new URL(document.referrer);
      if (!['https:', 'http:'].includes(u.protocol)) return 'unknown';
      return hosts.has(u.hostname) ? 'internal_missing' : classify(u.hostname);
    } catch { return 'unknown'; }
  }
  function randomHex(bytes) {
    return [...crypto.getRandomValues(new Uint8Array(bytes))]
      .map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  let current = null;
  let restored = false;
  function readVisit() {
    try { return JSON.parse(sessionStorage.getItem(key)); }
    catch { return null; }
  }
  function clear() {
    current = null;
    try { sessionStorage.removeItem(key); } catch { /* Private browser mode. */ }
  }
  function valid(v) {
    return !!v && Number.isFinite(v.seen) && Date.now() >= v.seen && Date.now() - v.seen < lifetime
      && /^[A-F0-9]{24}$/.test(v.visit) && sources.has(v.source) && safePath(v.landing);
  }
  function report(kind, ref) {
    const { visit, source, landing } = current;
    const langValue = document.documentElement.lang || '';
    const lang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/i.test(langValue) ? langValue : 'und';
    try {
      void fetch('/api/site-event', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'omit', referrerPolicy: 'origin', keepalive: true,
        body: JSON.stringify({ kind, ref, visit, source, landing, page: pagePath(), lang }),
      }).catch(() => {});
    } catch { /* Contact navigation and successful submissions do not depend on reporting. */ }
  }
  function session() {
    if (!accepted()) { clear(); return false; }
    let entry = false;
    if (restored && !valid(current)) {
      // A cached page retains its old referrer and navigation type. They cannot
      // prove another entry. Other pages may have kept this same visit active.
      const previous = readVisit();
      current = valid(previous) && previous.visit === current?.visit
        ? previous
        : { visit: randomHex(12), source: 'internal_missing', landing: pagePath() };
    } else if (!current) {
      const previous = readVisit();
      const source = entrySource();
      const nav = window.performance?.getEntriesByType?.('navigation')?.[0]?.type;
      const internal = source === 'internal_missing';
      if (valid(previous) && (internal || nav === 'reload' || nav === 'back_forward')) {
        current = previous;
      } else {
        current = { visit: randomHex(12), source, landing: pagePath() };
        entry = !internal && nav !== 'reload' && nav !== 'back_forward';
        if (!entry) current.source = 'internal_missing';
      }
    } else if (!valid(current)) {
      // Contact after an idle timeout cannot establish a fresh external visit.
      current = { visit: randomHex(12), source: 'internal_missing', landing: pagePath() };
    }
    current.seen = Date.now();
    try { sessionStorage.setItem(key, JSON.stringify(current)); } catch { /* In-memory fallback. */ }
    if (entry) report('entry', randomHex(6));
    return true;
  }
  function refresh() {
    try { session(); } catch { /* Ignore unsupported storage and browser features. */ }
  }

  // Change only the prefilled text/subject while the browser follows the original link.
  function linkWithRef(raw, key, ref) {
    const hash = raw.indexOf('#');
    const fragment = hash < 0 ? '' : raw.slice(hash);
    const base = hash < 0 ? raw : raw.slice(0, hash);
    const pos = base.indexOf('?');
    const path = pos < 0 ? base : base.slice(0, pos);
    const fields = pos < 0 ? [] : base.slice(pos + 1).split('&');
    const index = fields.findIndex(f => f.toLowerCase().startsWith(key + '='));
    const value = index < 0 ? '' : fields[index].slice(key.length + 1);
    // The original URI encoding (including mailto '+' recipients) is left intact.
    const clean = value.replace(/(?:%20|%0A|\+)?%5BRef%3A(?:%20|\+)[0-9A-F]{12}%5D$/i, '');
    const updated = key + '=' + clean + (clean ? '%20' : '') + encodeURIComponent('[Ref: ' + ref + ']');
    if (index === -1) fields.push(updated);
    else fields[index] = updated;
    return path + '?' + fields.join('&') + fragment;
  }
  const pending = new WeakMap();
  function click(event) {
    try {
      const target = event.target;
      if (target.closest?.('[data-consent-reject]')) { clear(); return; }
      if (target.closest?.('[data-consent-accept]')) { refresh(); return; }
      if (!event.isTrusted || event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
      const anchor = target.closest?.('a[href]');
      if (!anchor) return;
      const old = pending.get(anchor);
      const live = anchor.getAttribute('href');
      const raw = old && old.href === live ? old.raw : live;
      const u = new URL(raw, location.origin);
      const wa = u.protocol === 'https:' && ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(u.host);
      if (!wa && u.protocol !== 'mailto:') return;
      if (!session()) return;
      const ref = randomHex(6);
      const href = linkWithRef(raw, wa ? 'text' : 'subject', ref);
      anchor.setAttribute('href', href);
      pending.set(anchor, { raw, href });
      setTimeout(() => {
        if (pending.get(anchor)?.href !== href) return;
        if (anchor.getAttribute('href') === href) anchor.setAttribute('href', raw);
        pending.delete(anchor);
      }, 0);
      report((anchor.hasAttribute('data-kfy-form-out') ? 'form_' : '') + (wa ? 'whatsapp' : 'email'), ref);
    } catch { /* Never prevent navigation. */ }
  }
  window.KFY_CONTACT_EVENTS = {
    formSubmitted(id) {
      try {
        const compact = String(id).replace(/-/g, '').toUpperCase();
        if (/^[A-F0-9]{32}$/.test(compact) && session()) report('form_submit', compact.slice(0, 12));
      } catch { /* Preserve the original form response. */ }
    },
  };
  document.addEventListener('click', click);
  document.addEventListener('auxclick', click);
  window.addEventListener('storage', e => {
    if (!e.key || e.key === pref) {
      if (e.newValue === 'accepted') refresh();
      else clear();
    }
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted) { restored = true; refresh(); }
  });
  refresh();
})();
