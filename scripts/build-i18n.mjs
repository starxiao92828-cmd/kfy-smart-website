import fs from 'node:fs';
import path from 'node:path';
import { LOCALIZED_ROUTES, SUPPORTED_LOCALES, LOCALE_META, I18N_CONTENT } from '../data/i18n-locales.mjs';

export { LOCALIZED_ROUTES, SUPPORTED_LOCALES, LOCALE_META };

function esc(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeHtml(s = '') {
  return String(s)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

export function normalizeRoutePath(routePath = '/') {
  if (!routePath) return '/';
  let p = routePath.replace(/^https?:\/\/[^/]+/i, '');
  if (!p.startsWith('/')) p = '/' + p;
  if (!p.endsWith('/') && !p.endsWith('.html')) p += '/';
  return p;
}

export function localizedUrl(domain, lang, routePath) {
  const norm = normalizeRoutePath(routePath);
  const meta = LOCALE_META[lang] || LOCALE_META.en;
  return `${domain}${meta.prefix}${norm}`;
}

export function renderHreflangTags(domain, routePath) {
  const norm = normalizeRoutePath(routePath);
  if (!LOCALIZED_ROUTES.includes(norm)) return '';
  const tags = SUPPORTED_LOCALES.map(
    (l) => `  <link rel="alternate" hreflang="${l}" href="${esc(localizedUrl(domain, l, norm))}">`
  );
  tags.push(`  <link rel="alternate" hreflang="x-default" href="${esc(localizedUrl(domain, 'en', norm))}">`);
  return tags.join('\n');
}

export function renderOgLocales(currentLang, routePath) {
  const norm = normalizeRoutePath(routePath);
  const curMeta = LOCALE_META[currentLang] || LOCALE_META.en;
  const lines = [`  <meta property="og:locale" content="${curMeta.ogLocale}">`];
  if (LOCALIZED_ROUTES.includes(norm)) {
    for (const l of SUPPORTED_LOCALES) {
      if (l !== currentLang) {
        lines.push(`  <meta property="og:locale:alternate" content="${LOCALE_META[l].ogLocale}">`);
      }
    }
  }
  return lines.join('\n');
}

export function renderLangSwitcher(currentLang = 'en', routePath = '/') {
  const norm = normalizeRoutePath(routePath);
  const isLocalized = LOCALIZED_ROUTES.includes(norm);
  const curMeta = LOCALE_META[currentLang] || LOCALE_META.en;
  const items = SUPPORTED_LOCALES.map((l) => {
    const meta = LOCALE_META[l];
    const target = isLocalized ? `${meta.prefix}${norm}` : (l === 'en' ? norm : `${meta.prefix}/`);
    const cur = l === currentLang ? ' aria-current="page"' : '';
    return `<a role="menuitem" href="${esc(target)}" hreflang="${l}" lang="${l}"${cur}>${esc(meta.nameNative)} <span>${meta.label}</span></a>`;
  });
  return `<div class="v4-lang-dropdown" data-lang-dropdown>
    <button class="v4-lang-trigger" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Language">
      <span aria-hidden="true">🌐</span><span>${curMeta.label}</span><span aria-hidden="true">▾</span>
    </button>
    <div class="v4-lang-menu" role="menu">
      ${items.join('\n      ')}
    </div>
  </div>`;
}

function translateTagAttributes(tag, lang, dict) {
  const prefix = LOCALE_META[lang].prefix;
  let out = tag.replace(/\bplaceholder="([^"]+)"/gi, (m, val) => {
    const decoded = decodeHtml(val).replace(/\s+/g, ' ').trim();
    const tr = dict[decoded];
    return tr ? `placeholder="${esc(tr)}"` : m;
  });
  out = out.replace(/\bhref="(\/[^"]*)"/gi, (m, rawHref) => {
    const [baseAndQuery, hashPart] = rawHref.split('#');
    const norm = baseAndQuery.endsWith('/') ? baseAndQuery : `${baseAndQuery}/`;
    if (LOCALIZED_ROUTES.includes(norm)) {
      const next = `${prefix}${norm}${hashPart !== undefined ? '#' + hashPart : ''}`;
      return `href="${next}"`;
    }
    return m;
  });
  return out;
}

function translateMainHtml(mainHtml, lang, dict) {
  // Split into <script>...</script>, <style>...</style>, <tag ...>, or text segments
  const tokenRegex = /(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<[^>]+>|[^<]+)/gi;
  const parts = [];
  let match;
  while ((match = tokenRegex.exec(mainHtml)) !== null) {
    const tok = match[0];
    if (/^<(script|style)\b/i.test(tok)) {
      parts.push(tok);
    } else if (tok.startsWith('<')) {
      parts.push(translateTagAttributes(tok, lang, dict));
    } else {
      const lead = (tok.match(/^\s*/) || [''])[0];
      const trail = (tok.match(/\s*$/) || [''])[0];
      const trimmed = tok.trim();
      if (!trimmed) {
        parts.push(tok);
      } else {
        const key = decodeHtml(trimmed).replace(/\s+/g, ' ').trim();
        const tr = dict[key];
        if (tr) {
          parts.push(`${lead}${esc(tr)}${trail}`);
        } else {
          parts.push(tok);
        }
      }
    }
  }
  return parts.join('');
}

function extractFaqsFromMain(translatedMain) {
  const faqs = [];
  for (const m of translatedMain.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*<div>([\s\S]*?)<\/div>\s*<\/details>/gi)) {
    const q = decodeHtml(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    const a = decodeHtml(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (q && a) faqs.push({ q, a });
  }
  return faqs;
}

export function buildLocalizedPages({
  ROOT,
  BRAND,
  TODAY,
  orgNode,
  writePage,
}) {
  const dicts = {};
  for (const lang of ['de', 'es', 'fr']) {
    dicts[lang] = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `i18n-dict-${lang}.json`), 'utf8'));
  }

  const headerHtml = (lang, activeSection, routePath) => {
    const t = I18N_CONTENT[lang].ui;
    const prefix = LOCALE_META[lang].prefix;
    const act = (k) => (activeSection === k ? ' active' : '');
    return `<header class="v4-header" data-site-header>
  <nav class="v4-nav v4-container" aria-label="Main navigation">
    <a class="v4-brand" href="${prefix}/" aria-label="KFY SMART ${esc(t.home)}">
      <img src="/assets/logo/kfy-logo-icon-white.png" alt="KFY SMART" width="34" height="34">
      <span>KFY SMART</span>
    </a>
    <button class="v4-mobile-btn" data-v4-menu-toggle aria-expanded="false" aria-controls="v4-primary-menu" aria-label="Menu">☰</button>
    <div class="v4-nav-links" id="v4-primary-menu" data-v4-nav-links>
      <div class="v4-nav-item">
        <a class="v4-nav-link${act('products')}" href="${prefix}/products/">${esc(t.nav.products)}</a>
        <div class="v4-mega" role="region" aria-label="${esc(t.nav.products)}">
          <a class="v4-mega-card" href="${prefix}/products/adjustable-bed-bases/">
            <strong>${esc(t.nav.basesTitle)}</strong>
            <span>${esc(t.nav.basesSub)}</span>
          </a>
          <a class="v4-mega-card" href="${prefix}/products/smart-beds/">
            <strong>${esc(t.nav.bedsTitle)}</strong>
            <span>${esc(t.nav.bedsSub)}</span>
          </a>
          <a class="v4-mega-card" href="${prefix}/products/smart-mattresses/">
            <strong>${esc(t.nav.mattressesTitle)}</strong>
            <span>${esc(t.nav.mattressesSub)}</span>
          </a>
          <a class="v4-mega-card" href="/tools/container-calculator/">
            <strong>${esc(t.nav.calcTitle)}</strong>
            <span>${esc(t.nav.calcSub)}</span>
          </a>
        </div>
      </div>
      <a class="v4-nav-link${act('oem')}" href="${prefix}/oem-odm/">${esc(t.nav.oem)}</a>
      <a class="v4-nav-link${act('solutions')}" href="${prefix}/solutions/">${esc(t.nav.solutions)}</a>
      <div class="v4-nav-item">
        <a class="v4-nav-link${act('resources')}" href="/news/">${esc(t.nav.resources)}</a>
        <div class="v4-mega" role="region" aria-label="${esc(t.nav.resources)}">
          <a class="v4-mega-card" href="/news/">
            <strong>${esc(t.nav.guidesTitle)}</strong>
            <span>${esc(t.nav.guidesSub)}</span>
          </a>
          <a class="v4-mega-card" href="/tools/container-calculator/">
            <strong>${esc(t.nav.calcTitle)}</strong>
            <span>${esc(t.nav.calcSub)}</span>
          </a>
          <a class="v4-mega-card" href="/compliance/">
            <strong>${esc(t.nav.complianceTitle)}</strong>
            <span>${esc(t.nav.complianceSub)}</span>
          </a>
          <a class="v4-mega-card" href="${prefix}/about/">
            <strong>${esc(t.nav.aboutTitle)}</strong>
            <span>${esc(t.nav.aboutSub)}</span>
          </a>
        </div>
      </div>
      <a class="v4-nav-link" href="/compliance/">${esc(t.nav.quality)}</a>
      <a class="v4-nav-link${act('about')}" href="${prefix}/about/">${esc(t.nav.about)}</a>
      <a class="v4-nav-link${act('contact')}" href="${prefix}/contact/">${esc(t.nav.contact)}</a>
    </div>
    <div class="v4-nav-actions">
      ${renderLangSwitcher(lang, routePath)}
      <a class="v4-btn v4-btn-primary v4-btn-sm" href="${prefix}/contact/">${esc(t.nav.quoteBtn)}</a>
    </div>
  </nav>
</header>`;
  };

  const footerHtml = (lang) => {
    const t = I18N_CONTENT[lang].ui;
    const prefix = LOCALE_META[lang].prefix;
    return `<footer class="v4-footer">
  <div class="v4-container v4-footer-grid">
    <div>
      <a class="v4-brand" href="${prefix}/"><img src="/assets/logo/kfy-logo-icon-white.png" alt="KFY SMART" width="34" height="34"><span>KFY SMART</span></a>
      <p style="margin-top:14px;font-size:0.9rem;line-height:1.6;">${esc(t.footer.summary)}</p>
      <p style="font-size:0.82rem;color:#94a3b8;margin-top:10px;">${esc(BRAND.legalName)}<br>${esc(BRAND.group)} · ${esc(BRAND.location)}</p>
    </div>
    <div>
      <h2>${esc(t.footer.pillarsHead)}</h2>
      <ul>
        <li><a href="${prefix}/products/">${esc(t.nav.products.replace(' ▾', ''))}</a></li>
        <li><a href="${prefix}/products/adjustable-bed-bases/">${esc(t.nav.basesTitle)}</a></li>
        <li><a href="${prefix}/products/smart-beds/">${esc(t.nav.bedsTitle)}</a></li>
        <li><a href="${prefix}/products/smart-mattresses/">${esc(t.nav.mattressesTitle)}</a></li>
        <li><a href="/tools/container-calculator/">${esc(t.nav.calcTitle)}</a></li>
      </ul>
    </div>
    <div>
      <h2>${esc(t.footer.programsHead)}</h2>
      <ul>
        <li><a href="${prefix}/oem-odm/">${esc(t.nav.oem)}</a></li>
        <li><a href="${prefix}/solutions/">${esc(t.nav.solutions)}</a></li>
        <li><a href="${prefix}/shipping-and-warranty/">${esc(t.footer.shippingLink)}</a></li>
        <li><a href="/compliance/">${esc(t.nav.complianceTitle)}</a></li>
        <li><a href="${prefix}/about/">${esc(t.nav.about)}</a></li>
      </ul>
    </div>
    <div>
      <h2>${esc(t.footer.contactHead)}</h2>
      <ul>
        <li><a href="mailto:${BRAND.email}?cc=${BRAND.ccEmail}">${BRAND.email}</a></li>
        <li><a href="${BRAND.whatsappUrl}?text=Hello%20KFY%20SMART%2C%20I%20would%20like%20to%20discuss%20a%20B2B%20smart%20sleep%20program." target="_blank" rel="noopener">WhatsApp: ${BRAND.whatsapp}</a></li>
        <li><a href="${prefix}/contact/">${esc(t.footer.inquiryLink)}</a></li>
        <li><a href="https://www.linkedin.com/company/kfy-smart" target="_blank" rel="noopener noreferrer">LinkedIn</a> · <a href="https://www.youtube.com/@KFYSMART" target="_blank" rel="noopener noreferrer">YouTube</a></li>
      </ul>
    </div>
  </div>
  <div class="v4-container v4-footer-bottom">
    <span><a href="/privacy-policy/">${esc(t.footer.privacy)}</a> · <a href="/terms-of-use/">${esc(t.footer.terms)}</a></span>
    <span>© 2026 KFY SMART. All Rights Reserved.</span>
  </div>
</footer>
<div class="floating-contact" data-floating-contact>
  <button class="floating-toggle" data-contact-toggle aria-expanded="false" aria-label="Contact options">＋</button>
  <div class="floating-links">
    <a href="${BRAND.whatsappUrl}?text=Hello%20KFY%20SMART%2C%20I%20am%20interested%20in%20your%20B2B%20smart%20sleep%20products." target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>
    <a href="mailto:${BRAND.email}?cc=${BRAND.ccEmail}" aria-label="Email">✉</a>
    <a href="https://www.linkedin.com/company/kfy-smart" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a>
  </div>
</div>`;
  };

  const activeMap = {
    '/': '',
    '/products/': 'products',
    '/products/adjustable-bed-bases/': 'products',
    '/products/smart-beds/': 'products',
    '/products/smart-mattresses/': 'products',
    '/oem-odm/': 'oem',
    '/solutions/': 'solutions',
    '/about/': 'about',
    '/shipping-and-warranty/': 'about',
    '/contact/': 'contact',
  };

  const pageTypeMap = {
    '/': 'WebPage',
    '/products/': 'CollectionPage',
    '/products/adjustable-bed-bases/': 'CollectionPage',
    '/products/smart-beds/': 'CollectionPage',
    '/products/smart-mattresses/': 'CollectionPage',
    '/oem-odm/': 'WebPage',
    '/solutions/': 'WebPage',
    '/about/': 'AboutPage',
    '/shipping-and-warranty/': 'WebPage',
    '/contact/': 'ContactPage',
  };

  let count = 0;
  for (const routePath of LOCALIZED_ROUTES) {
    const enFile = path.join(ROOT, routePath === '/' ? 'index.html' : `${routePath.slice(1)}index.html`);
    const enHtml = fs.readFileSync(enFile, 'utf8');
    const enMain = (enHtml.match(/<main>([\s\S]*?)<\/main>/i) || ['', ''])[1];
    const enOgImage = (enHtml.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i) || [, `${BRAND.domain}/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp`])[1];
    const extraPreloads = [...enHtml.matchAll(/<link\s+rel="preload"[^>]*>/gi)].map((m) => m[0]).join('\n  ');
    const extraCss = [...enHtml.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/gi)]
      .map((m) => m[0])
      .filter((t) => !t.includes('analytics-consent.css') && !t.includes('v4-redesign.css'))
      .join('\n  ');
    const inlineStyles = [...enHtml.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].map((m) => m[0]).join('\n  ');
    const extraHead = [extraPreloads, extraCss, inlineStyles].filter(Boolean).join('\n  ');
    const extraScripts = [...enHtml.matchAll(/<script[^>]+src="[^"]+"[^>]*><\/script>/gi)]
      .map((m) => m[0])
      .filter((t) => !t.includes('analytics-consent.js') && !t.includes('site-config.js') && !t.includes('inquiry-context.js') && !t.includes('v4-tools.js'))
      .join('\n');

    for (const lang of ['de', 'es', 'fr']) {
      const t = I18N_CONTENT[lang].ui;
      const pMeta = I18N_CONTENT[lang].pages[routePath];
      const prefix = LOCALE_META[lang].prefix;
      const fullCanonical = `${BRAND.domain}${prefix}${routePath}`;
      const translatedMain = translateMainHtml(enMain, lang, dicts[lang]);
      const faqs = extractFaqsFromMain(translatedMain);

      const crumbs = [{ name: t.home, url: `${prefix}/` }];
      if (routePath.startsWith('/products/') && routePath !== '/products/') {
        crumbs.push({ name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` });
      }
      if (routePath !== '/') {
        const lastLabel = pMeta.h1.split('|')[0].trim();
        crumbs.push({ name: lastLabel, url: `${prefix}${routePath}` });
      }

      const graph = [
        orgNode(),
        { '@type': 'WebSite', '@id': `${BRAND.domain}/#website`, url: `${BRAND.domain}/`, name: BRAND.name, inLanguage: lang, publisher: { '@id': `${BRAND.domain}/#organization` } },
        { '@type': pageTypeMap[routePath] || 'WebPage', '@id': `${fullCanonical}#webpage`, url: fullCanonical, name: pMeta.title, description: pMeta.description, inLanguage: lang, dateModified: TODAY, isPartOf: { '@id': `${BRAND.domain}/#website` } },
        { '@type': 'BreadcrumbList', itemListElement: crumbs.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: `${BRAND.domain}${b.url}` })) },
      ];
      if (faqs.length) {
        graph.push({
          '@type': 'FAQPage',
          inLanguage: lang,
          mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        });
      }

      const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
      const html = `<!doctype html>
<html lang="${lang}">
<head>
  <link rel="stylesheet" href="/assets/css/analytics-consent.css?v=3d6fb00">
  <script src="/assets/js/analytics-consent.js?v=20260811-production-hosts" defer></script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(pMeta.title)}</title>
  <meta name="description" content="${esc(pMeta.description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${esc(fullCanonical)}">
${renderHreflangTags(BRAND.domain, routePath)}
  <meta property="og:type" content="website">
${renderOgLocales(lang, routePath)}
  <meta property="og:title" content="${esc(pMeta.title)}">
  <meta property="og:description" content="${esc(pMeta.description)}">
  <meta property="og:url" content="${esc(fullCanonical)}">
  <meta property="og:image" content="${esc(enOgImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0f172a">
  <link rel="icon" href="/assets/logo/favicon-32.png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/logo/favicon-180.png">
  <link rel="stylesheet" href="/assets/css/v4-redesign.css?v=20261230-1">
  ${extraHead}
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body>
${headerHtml(lang, activeMap[routePath] || '', routePath)}
<main>
${translatedMain}
</main>
${footerHtml(lang)}
<script src="/assets/js/site-config.js" defer></script>
<script src="/assets/js/inquiry-context.js?v=20261014" defer></script>
<script src="/assets/js/v4-tools.js?v=20261230-1" defer></script>
${extraScripts}
</body>
</html>`;
      const outRel = `${lang}${routePath === '/' ? '/index.html' : `${routePath}index.html`}`.replace(/\/+/g, '/');
      writePage(outRel, html);
      count++;
    }
  }

  console.log(`Generated ${count} 1:1 full-parity localized B2B pages (DE / ES / FR × 10 core routes).`);
}
