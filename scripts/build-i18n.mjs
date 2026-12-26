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
  const links = SUPPORTED_LOCALES.map((l) => {
    const meta = LOCALE_META[l];
    const target = isLocalized ? `${meta.prefix}${norm}` : (l === 'en' ? norm : `${meta.prefix}/`);
    const cur = l === currentLang ? ' aria-current="page"' : '';
    return `<a href="${esc(target)}" hreflang="${l}" lang="${l}"${cur}>${meta.label}</a>`;
  });
  return `<div class="v4-lang-switch" role="navigation" aria-label="Language">${links.join('')}</div>`;
}

export function buildLocalizedPages({
  ROOT,
  BRAND,
  ADJUSTABLE_BASES,
  SMART_BEDS,
  SMART_MATTRESSES,
  TODAY,
  DIMS,
  orgNode,
  writePage,
}) {
  const resolveAsset = (src) => {
    const webp = src.replace(/\.png$/i, '.webp');
    if (webp !== src && fs.existsSync(path.join(ROOT, webp.replace(/^\//, '')))) return webp;
    return src;
  };

  const imgTag = (rawSrc, alt, { cls = '', loading = 'lazy', fetchpriority = '', fallbackW = 1200, fallbackH = 750 } = {}) => {
    const src = resolveAsset(rawSrc);
    const d = DIMS[src] || DIMS[rawSrc] || { w: fallbackW, h: fallbackH };
    const cAttr = cls ? ` class="${esc(cls)}"` : '';
    const lAttr = loading ? ` loading="${loading}"` : '';
    const fpAttr = fetchpriority ? ` fetchpriority="${fetchpriority}"` : '';
    return `<img${cAttr} src="${esc(src)}" alt="${esc(alt)}" width="${d.w}" height="${d.h}"${lAttr}${fpAttr} decoding="async">`;
  };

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
        <li><a href="mailto:${BRAND.email}">${BRAND.email}</a></li>
        <li><a href="https://wa.me/8618656530921?text=Hello%20KFY%20SMART%2C%20I%20would%20like%20to%20discuss%20a%20B2B%20smart%20sleep%20program." target="_blank" rel="noopener">WhatsApp: ${BRAND.whatsapp}</a></li>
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
    <a href="https://wa.me/8618656530921?text=Hello%20KFY%20SMART%2C%20I%20am%20interested%20in%20your%20B2B%20smart%20sleep%20products." target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>
    <a href="mailto:${BRAND.email}" aria-label="Email">✉</a>
    <a href="https://www.linkedin.com/company/kfy-smart" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a>
  </div>
</div>`;
  };

  const faqHtml = (lang, title, faqs) => {
    const t = I18N_CONTENT[lang].ui.common;
    return `<section class="v4-section v4-section-white" id="faq">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">${esc(t.faqEyebrow)}</span>
      <h2>${esc(title)}</h2>
    </div>
    <div class="faq-list">
      ${faqs.map((f) => `<details><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join('\n      ')}
    </div>
  </div>
</section>`;
  };

  const renderPage = (lang, routePath, { title, description, ogImage, activeNav = '', pageType = 'WebPage', breadcrumbs, faqs = [], body, extraHead = '', extraScripts = '' }) => {
    const prefix = LOCALE_META[lang].prefix;
    const fullCanonical = `${BRAND.domain}${prefix}${routePath}`;
    const fullOg = `${BRAND.domain}${resolveAsset(ogImage)}`;
    const graph = [
      orgNode(),
      { '@type': 'WebSite', '@id': `${BRAND.domain}/#website`, url: `${BRAND.domain}/`, name: BRAND.name, inLanguage: lang, publisher: { '@id': `${BRAND.domain}/#organization` } },
      { '@type': pageType, '@id': `${fullCanonical}#webpage`, url: fullCanonical, name: title, description, inLanguage: lang, dateModified: TODAY, isPartOf: { '@id': `${BRAND.domain}/#website` } },
      { '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: `${BRAND.domain}${b.url}` })) },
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
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${esc(fullCanonical)}">
${renderHreflangTags(BRAND.domain, routePath)}
  <meta property="og:type" content="website">
${renderOgLocales(lang, routePath)}
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(fullCanonical)}">
  <meta property="og:image" content="${esc(fullOg)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0f172a">
  <link rel="icon" href="/assets/logo/favicon-32.png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/logo/favicon-180.png">
  <link rel="stylesheet" href="/assets/css/v4-redesign.css?v=20261226-1">
  ${extraHead}
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body>
${headerHtml(lang, activeNav, routePath)}
<main>
${body}
</main>
${footerHtml(lang)}
<script src="/assets/js/site-config.js" defer></script>
<script src="/assets/js/inquiry-context.js?v=20261014" defer></script>
<script src="/assets/js/v4-tools.js?v=20261211-1" defer></script>
${extraScripts}
</body>
</html>`;
    const outRel = `${lang}${routePath === '/' ? '/index.html' : `${routePath}index.html`}`.replace(/\/+/g, '/');
    writePage(outRel, html);
  };

  let count = 0;
  for (const lang of ['de', 'es', 'fr']) {
    const t = I18N_CONTENT[lang].ui;
    const P = I18N_CONTENT[lang].pages;
    const prefix = LOCALE_META[lang].prefix;

    const geoBrief = (q, a) => `<div class="geo-brief">
    <span class="geo-eyebrow">${esc(t.common.quickAnswerEyebrow)}</span>
    <h2>${esc(q)}</h2>
    <p>${esc(a)}</p>
    <div class="geo-meta"><span>${esc(t.common.moqBadge)}</span><span>${esc(t.common.leadBadge)}</span><span>${esc(t.common.factoriesBadge)}</span><span>${esc(t.common.certBadge)}</span></div>
  </div>`;

    const breadcrumbNav = (items) => `<nav class="v4-breadcrumb" aria-label="Breadcrumb">${items.map((it, i) => (i === items.length - 1 ? `<span aria-current="page">${esc(it.name)}</span>` : `<a href="${esc(it.url)}">${esc(it.name)}</a><span>›</span>`)).join('')}</nav>`;

    // 1. /{lang}/ (Home)
    const home = P['/'];
    renderPage(lang, '/', {
      title: home.title,
      description: home.description,
      ogImage: '/assets/images/products/adjustable-bed-bases/bf111/hero.webp',
      breadcrumbs: [{ name: t.home, url: `${prefix}/` }],
      faqs: home.faqs,
      body: `<section class="v4-hero" style="padding:62px 0;">
  <div class="v4-container v4-grid-2" style="align-items:center;">
    <div>
      <span class="v4-eyebrow">${esc(home.eyebrow)}</span>
      <h1>${esc(home.h1)}</h1>
      <p class="v4-hero-lead">${esc(home.lead)}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px;">
        <a class="v4-btn v4-btn-primary" href="${prefix}/products/">${esc(t.nav.products.replace(' ▾', ''))} →</a>
        <a class="v4-btn v4-btn-ghost-light" href="${prefix}/contact/">${esc(t.common.requestQuote)}</a>
      </div>
    </div>
    <div style="background:#fff;border-radius:18px;padding:18px;box-shadow:var(--v4-shadow);">
      ${imgTag('/assets/images/products/adjustable-bed-bases/bf111/hero.webp', 'KFY SMART BF111 OEM Adjustable Bed Base', { loading: 'eager', fetchpriority: 'high' })}
    </div>
  </div>
</section>
<div class="v4-container" style="margin-top:28px;">
  ${geoBrief(home.geoQ, home.geoA)}
</div>
<section class="v4-section">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">KFY SMART 4.0</span>
      <h2>${esc(home.pillarsTitle)}</h2>
    </div>
    <div class="v4-grid-3">
      ${home.pillars.map((pl, idx) => {
        const imgs = [
          '/assets/images/products/adjustable-bed-bases/bf105/hero.webp',
          '/assets/images/products/smart-beds/e1/e1-01-hero.webp',
          '/assets/images/products/smart-mattresses/w1/w1-01-hero.webp',
        ];
        return `<article class="v4-card">
        <div class="v4-card-img">${imgTag(imgs[idx], pl.title)}</div>
        <div class="v4-card-body">
          <h3>${esc(pl.title)}</h3>
          <p>${esc(pl.desc)}</p>
          <div class="v4-card-actions"><a class="v4-btn v4-btn-outline v4-btn-sm" href="${esc(pl.href)}">${esc(pl.cta)}</a></div>
        </div>
      </article>`;
      }).join('\n      ')}
    </div>
  </div>
</section>
${faqHtml(lang, home.title.split('|')[0].trim(), home.faqs)}`,
    });
    count++;

    // 2. /{lang}/products/
    const prod = P['/products/'];
    renderPage(lang, '/products/', {
      title: prod.title,
      description: prod.description,
      ogImage: '/assets/images/products/adjustable-bed-bases/bf111/hero.webp',
      activeNav: 'products',
      pageType: 'CollectionPage',
      breadcrumbs: [{ name: t.home, url: `${prefix}/` }, { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` }],
      faqs: prod.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(prod.eyebrow)}</span>
    <h1>${esc(prod.h1)}</h1>
    <p class="v4-hero-lead">${esc(prod.lead)}</p>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([{ name: t.home, url: `${prefix}/` }, { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` }])}
  ${geoBrief(prod.geoQ, prod.geoA)}
  <section class="v4-section" style="padding-top:18px;">
    <div class="v4-grid-3">
      ${home.pillars.map((pl, idx) => {
        const imgs = [
          '/assets/images/products/adjustable-bed-bases/bf111/hero.webp',
          '/assets/images/products/smart-beds/e1/e1-01-hero.webp',
          '/assets/images/products/smart-mattresses/w1/w1-01-hero.webp',
        ];
        return `<article class="v4-card">
        <div class="v4-card-img">${imgTag(imgs[idx], pl.title)}</div>
        <div class="v4-card-body">
          <h3>${esc(pl.title)}</h3>
          <p>${esc(pl.desc)}</p>
          <div class="v4-card-actions"><a class="v4-btn v4-btn-primary v4-btn-sm" href="${esc(pl.href)}">${esc(pl.cta)}</a></div>
        </div>
      </article>`;
      }).join('\n      ')}
    </div>
  </section>
</div>
${faqHtml(lang, prod.h1, prod.faqs)}`,
    });
    count++;

    // 3. /{lang}/products/adjustable-bed-bases/
    const basesPage = P['/products/adjustable-bed-bases/'];
    const featuredBases = ADJUSTABLE_BASES.slice(0, 9);
    renderPage(lang, '/products/adjustable-bed-bases/', {
      title: basesPage.title,
      description: basesPage.description,
      ogImage: '/assets/images/products/adjustable-bed-bases/bf111/hero.webp',
      activeNav: 'products',
      pageType: 'CollectionPage',
      breadcrumbs: [
        { name: t.home, url: `${prefix}/` },
        { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` },
        { name: t.nav.basesTitle, url: `${prefix}/products/adjustable-bed-bases/` },
      ],
      faqs: basesPage.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(basesPage.eyebrow)}</span>
    <h1>${esc(basesPage.h1)}</h1>
    <p class="v4-hero-lead">${esc(basesPage.lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;">
      <a class="v4-btn v4-btn-primary" href="${prefix}/contact/#category=adjustable-bed-bases">${esc(t.common.requestQuote)}</a>
      <a class="v4-btn v4-btn-ghost-light" href="/tools/container-calculator/">${esc(t.common.openCalc)}</a>
    </div>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([
    { name: t.home, url: `${prefix}/` },
    { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` },
    { name: t.nav.basesTitle, url: `${prefix}/products/adjustable-bed-bases/` },
  ])}
  ${geoBrief(basesPage.geoQ, basesPage.geoA)}
  <section class="v4-section" style="padding-top:16px;">
    <div class="v4-grid-3">
      ${featuredBases.map((b) => `<article class="v4-card">
        <div class="v4-card-img">${imgTag(b.heroImage, b.name)}</div>
        <div class="v4-card-body">
          <div class="v4-card-meta"><span class="v4-badge">${esc(b.code)}</span><span class="v4-badge">${b.motors}M</span>${b.upsReady ? '<span class="v4-badge">UPS Ready</span>' : ''}</div>
          <h3>${esc(b.name)}</h3>
          <p>${esc(b.tagline)} · ${esc(b.angles)}${b.max40HQ ? ` · ${b.max40HQ}/40HQ` : ''}</p>
          <div class="v4-card-actions">
            <a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/adjustable-bed-bases/${b.slug}/">${esc(t.common.viewSpecs)}</a>
            <a class="v4-btn v4-btn-primary v4-btn-sm" href="${prefix}/contact/#product=${encodeURIComponent(b.code)}">RFQ</a>
          </div>
        </div>
      </article>`).join('\n      ')}
    </div>
    <p style="margin-top:20px;text-align:center;"><a class="v4-btn v4-btn-outline" href="/products/adjustable-bed-bases/">${esc(t.common.viewSpecs)} (24/24 SKUs)</a></p>
  </section>
</div>
${faqHtml(lang, basesPage.h1, basesPage.faqs)}`,
    });
    count++;

    // 4. /{lang}/products/smart-beds/
    const bedsPage = P['/products/smart-beds/'];
    renderPage(lang, '/products/smart-beds/', {
      title: bedsPage.title,
      description: bedsPage.description,
      ogImage: '/assets/images/products/smart-beds/e1/e1-01-hero.webp',
      activeNav: 'products',
      pageType: 'CollectionPage',
      breadcrumbs: [
        { name: t.home, url: `${prefix}/` },
        { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` },
        { name: t.nav.bedsTitle, url: `${prefix}/products/smart-beds/` },
      ],
      faqs: bedsPage.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(bedsPage.eyebrow)}</span>
    <h1>${esc(bedsPage.h1)}</h1>
    <p class="v4-hero-lead">${esc(bedsPage.lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;">
      <a class="v4-btn v4-btn-primary" href="${prefix}/contact/#category=smart-beds">${esc(t.common.requestQuote)}</a>
      <a class="v4-btn v4-btn-ghost-light" href="/products/smart-beds/">${esc(t.common.viewSpecs)}</a>
    </div>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([
    { name: t.home, url: `${prefix}/` },
    { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` },
    { name: t.nav.bedsTitle, url: `${prefix}/products/smart-beds/` },
  ])}
  ${geoBrief(bedsPage.geoQ, bedsPage.geoA)}
  <section class="v4-section" style="padding-top:16px;">
    <div class="v4-grid-3">
      ${SMART_BEDS.map((b) => `<article class="v4-card">
        <div class="v4-card-img">${imgTag(b.heroImage, b.name)}</div>
        <div class="v4-card-body">
          <div class="v4-card-meta"><span class="v4-badge">${esc(b.code)}</span><span class="v4-badge">2mm Steel</span></div>
          <h3>${esc(b.name)}</h3>
          <p>${esc(b.tagline)}</p>
          <div class="v4-card-actions">
            <a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/smart-beds/${b.slug}/">${esc(t.common.viewSpecs)}</a>
            <a class="v4-btn v4-btn-primary v4-btn-sm" href="${prefix}/contact/#product=${encodeURIComponent(b.code)}">RFQ</a>
          </div>
        </div>
      </article>`).join('\n      ')}
    </div>
  </section>
</div>
${faqHtml(lang, bedsPage.h1, bedsPage.faqs)}`,
    });
    count++;

    // 5. /{lang}/products/smart-mattresses/
    const matPage = P['/products/smart-mattresses/'];
    renderPage(lang, '/products/smart-mattresses/', {
      title: matPage.title,
      description: matPage.description,
      ogImage: '/assets/images/products/smart-mattresses/w1/w1-01-hero.webp',
      activeNav: 'products',
      pageType: 'CollectionPage',
      breadcrumbs: [
        { name: t.home, url: `${prefix}/` },
        { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` },
        { name: t.nav.mattressesTitle, url: `${prefix}/products/smart-mattresses/` },
      ],
      faqs: matPage.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(matPage.eyebrow)}</span>
    <h1>${esc(matPage.h1)}</h1>
    <p class="v4-hero-lead">${esc(matPage.lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;">
      <a class="v4-btn v4-btn-primary" href="${prefix}/contact/#category=smart-mattresses">${esc(t.common.requestQuote)}</a>
      <a class="v4-btn v4-btn-ghost-light" href="/products/smart-mattresses/">${esc(t.common.viewSpecs)}</a>
    </div>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([
    { name: t.home, url: `${prefix}/` },
    { name: t.nav.products.replace(' ▾', ''), url: `${prefix}/products/` },
    { name: t.nav.mattressesTitle, url: `${prefix}/products/smart-mattresses/` },
  ])}
  ${geoBrief(matPage.geoQ, matPage.geoA)}
  <section class="v4-section" style="padding-top:16px;">
    <div class="v4-grid-3">
      ${SMART_MATTRESSES.map((m) => `<article class="v4-card">
        <div class="v4-card-img">${imgTag(m.heroImage, m.name)}</div>
        <div class="v4-card-body">
          <div class="v4-card-meta"><span class="v4-badge">${esc(m.code)}</span><span class="v4-badge">${esc(m.thickness)}</span></div>
          <h3>${esc(m.name)}</h3>
          <p>${esc(m.tagline)}</p>
          <div class="v4-card-actions">
            <a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/smart-mattresses/${m.slug}/">${esc(t.common.viewSpecs)}</a>
            <a class="v4-btn v4-btn-primary v4-btn-sm" href="${prefix}/contact/#product=${encodeURIComponent(m.code)}">RFQ</a>
          </div>
        </div>
      </article>`).join('\n      ')}
    </div>
  </section>
</div>
${faqHtml(lang, matPage.h1, matPage.faqs)}`,
    });
    count++;

    // 6. /{lang}/oem-odm/
    const oem = P['/oem-odm/'];
    renderPage(lang, '/oem-odm/', {
      title: oem.title,
      description: oem.description,
      ogImage: '/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp',
      activeNav: 'oem',
      breadcrumbs: [{ name: t.home, url: `${prefix}/` }, { name: t.nav.oem, url: `${prefix}/oem-odm/` }],
      faqs: oem.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(oem.eyebrow)}</span>
    <h1>${esc(oem.h1)}</h1>
    <p class="v4-hero-lead">${esc(oem.lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;">
      <a class="v4-btn v4-btn-primary" href="${prefix}/contact/#category=oem-odm">${esc(t.common.requestQuote)}</a>
      <a class="v4-btn v4-btn-ghost-light" href="/oem-odm/">${esc(t.common.viewSpecs)}</a>
    </div>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([{ name: t.home, url: `${prefix}/` }, { name: t.nav.oem, url: `${prefix}/oem-odm/` }])}
  ${geoBrief(oem.geoQ, oem.geoA)}
  <section class="v4-section" style="padding-top:16px;">
    <div class="v4-grid-2">
      <div class="v4-trust-item" style="background:#fff;border:1px solid var(--v4-line);">
        <strong style="color:#15803d;">✓ ${esc(oem.includedTitle)}</strong>
        <ul style="margin:10px 0 0;padding-left:18px;color:var(--v4-muted);line-height:1.65;">
          ${oem.included.map((x) => `<li>${esc(x)}</li>`).join('')}
        </ul>
      </div>
      <div class="v4-trust-item" style="background:#fff;border:1px solid var(--v4-line);">
        <strong style="color:#b42318;">✕ ${esc(oem.excludedTitle)}</strong>
        <ul style="margin:10px 0 0;padding-left:18px;color:var(--v4-muted);line-height:1.65;">
          ${oem.excluded.map((x) => `<li>${esc(x)}</li>`).join('')}
        </ul>
      </div>
    </div>
  </section>
</div>
${faqHtml(lang, oem.h1, oem.faqs)}`,
    });
    count++;

    // 7. /{lang}/solutions/
    const sol = P['/solutions/'];
    renderPage(lang, '/solutions/', {
      title: sol.title,
      description: sol.description,
      ogImage: '/assets/images/products/adjustable-bed-bases/bf105/hero.webp',
      activeNav: 'solutions',
      breadcrumbs: [{ name: t.home, url: `${prefix}/` }, { name: t.nav.solutions, url: `${prefix}/solutions/` }],
      faqs: sol.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(sol.eyebrow)}</span>
    <h1>${esc(sol.h1)}</h1>
    <p class="v4-hero-lead">${esc(sol.lead)}</p>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([{ name: t.home, url: `${prefix}/` }, { name: t.nav.solutions, url: `${prefix}/solutions/` }])}
  ${geoBrief(sol.geoQ, sol.geoA)}
  <section class="v4-section" style="padding-top:16px;">
    <div class="v4-grid-2">
      ${sol.channels.map((ch) => `<div class="v4-trust-item" style="background:#fff;border:1px solid var(--v4-line);">
        <span>${esc(ch.skus)}</span>
        <strong>${esc(ch.name)}</strong>
        <p style="margin-top:8px;color:var(--v4-muted);">${esc(ch.focus)}</p>
        <p style="margin-top:10px;"><a class="v4-btn v4-btn-outline v4-btn-sm" href="${prefix}/contact/">${esc(t.common.requestQuote)}</a></p>
      </div>`).join('\n      ')}
    </div>
  </section>
</div>
${faqHtml(lang, sol.h1, sol.faqs)}`,
    });
    count++;

    // 8. /{lang}/about/
    const about = P['/about/'];
    renderPage(lang, '/about/', {
      title: about.title,
      description: about.description,
      ogImage: '/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp',
      activeNav: 'about',
      pageType: 'AboutPage',
      breadcrumbs: [{ name: t.home, url: `${prefix}/` }, { name: t.nav.about, url: `${prefix}/about/` }],
      faqs: about.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container v4-grid-2" style="align-items:center;">
    <div>
      <span class="v4-eyebrow">${esc(about.eyebrow)}</span>
      <h1>${esc(about.h1)}</h1>
      <p class="v4-hero-lead">${esc(about.lead)}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;">
        <a class="v4-btn v4-btn-primary" href="${prefix}/contact/">${esc(t.common.requestQuote)}</a>
        <a class="v4-btn v4-btn-ghost-light" href="/about/">${esc(t.common.viewSpecs)}</a>
      </div>
    </div>
    <div style="border-radius:18px;overflow:hidden;">
      ${imgTag('/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp', 'KFY SMART Manufacturing & Sleep Systems')}
    </div>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([{ name: t.home, url: `${prefix}/` }, { name: t.nav.about, url: `${prefix}/about/` }])}
  ${geoBrief(about.geoQ, about.geoA)}
</div>
${faqHtml(lang, about.h1, about.faqs)}`,
    });
    count++;

    // 9. /{lang}/shipping-and-warranty/
    const sw = P['/shipping-and-warranty/'];
    renderPage(lang, '/shipping-and-warranty/', {
      title: sw.title,
      description: sw.description,
      ogImage: '/assets/images/products/adjustable-bed-bases/bf111/hero.webp',
      activeNav: 'about',
      breadcrumbs: [{ name: t.home, url: `${prefix}/` }, { name: t.footer.shippingLink, url: `${prefix}/shipping-and-warranty/` }],
      faqs: sw.faqs,
      body: `<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(sw.eyebrow)}</span>
    <h1>${esc(sw.h1)}</h1>
    <p class="v4-hero-lead">${esc(sw.lead)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;">
      <a class="v4-btn v4-btn-primary" href="/tools/container-calculator/">${esc(t.common.openCalc)}</a>
      <a class="v4-btn v4-btn-ghost-light" href="${prefix}/contact/">${esc(t.common.requestQuote)}</a>
    </div>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([{ name: t.home, url: `${prefix}/` }, { name: t.footer.shippingLink, url: `${prefix}/shipping-and-warranty/` }])}
  ${geoBrief(sw.geoQ, sw.geoA)}
  <section class="v4-section" style="padding-top:16px;">
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead><tr><th>SKU / Series</th><th>40HQ Benchmark</th><th>MOQ &amp; Lead Time</th></tr></thead>
        <tbody>
          <tr><th>BF111 / BC101 / BC201 (UPS Parcel)</th><td>650 Twin / 380–482 Queen / 454 King</td><td>MOQ 20+ · ~45d</td></tr>
          <tr><th>E1–E6 Smart Beds + HB01–CW014</th><td>Knock-down 2mm Steel · Co-loadable</td><td>MOQ 20+ · ~45d</td></tr>
          <tr><th>W1–W8 &amp; 25 cm Companion Mattresses</th><td>Compressed Roll-Pack / Palletized</td><td>MOQ 20+ · Up to 10-Yr Ref.</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</div>
${faqHtml(lang, sw.h1, sw.faqs)}`,
    });
    count++;

    // 10. /{lang}/contact/ (exact same form IDs, Turnstile, honeypot & contact-form.js!)
    const ct = P['/contact/'];
    const contactExtraHead = `<style>.contact-form-card{background:#fff;border:1px solid var(--v4-line);border-radius:18px;padding:30px;box-shadow:var(--v4-shadow);position:relative}.contact-grid{display:grid;grid-template-columns:1.55fr 0.95fr;gap:28px;align-items:start}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.form-grid label{display:block;font-weight:700;font-size:.9rem}.form-grid input,.form-grid select,.form-grid textarea{width:100%;margin-top:6px;padding:11px 13px;border:1px solid rgba(15,23,42,.2);border-radius:10px;background:#fff}.form-grid textarea{min-height:140px}.form-grid .full{grid-column:1/-1}.required-mark{color:#b42318}.field-error{display:block;min-height:1.2em;margin-top:4px;color:#b42318;font-size:.8rem;font-weight:650}.privacy-consent{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 10px;align-items:start}.privacy-consent input{width:18px;height:18px;margin-top:4px}.privacy-note{margin:-4px 0 0;color:var(--v4-muted);font-size:.86rem}.contact-honeypot{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;overflow:hidden!important}.turnstile-frame{min-height:65px}.form-submit-row{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.form-status.success{color:#15803d;font-weight:700}.form-status.error{color:#b42318;font-weight:700}.contact-form-card .inquiry-guidance{margin:0 0 18px;padding:14px 16px;border-left:3px solid var(--v4-accent);background:#eff6ff;color:#1e3a8a;font-weight:700}.contact-form-card .inquiry-guidance[hidden]{display:none}.contact-form-card .inquiry-message-help{display:block;margin-top:6px;color:var(--v4-muted);font-size:.86rem}.contact-card{background:#fff;border:1px solid var(--v4-line);border-radius:18px;padding:26px}.contact-method{display:flex;flex-direction:column;padding:14px 0;border-bottom:1px solid var(--v4-line)}.contact-method b{color:var(--v4-navy)}.contact-method span{color:var(--v4-muted)}@media(max-width:900px){.contact-grid,.form-grid{grid-template-columns:1fr}}</style>`;
    renderPage(lang, '/contact/', {
      title: ct.title,
      description: ct.description,
      ogImage: '/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp',
      activeNav: 'contact',
      pageType: 'ContactPage',
      extraHead: contactExtraHead,
      extraScripts: '<script src="/assets/js/contact-form.js?v=20261204" defer></script>',
      breadcrumbs: [{ name: t.home, url: `${prefix}/` }, { name: t.nav.contact, url: `${prefix}/contact/` }],
      body: `<section class="v4-hero" style="padding:44px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">${esc(ct.eyebrow)}</span>
    <h1>${esc(ct.h1)}</h1>
    <p class="v4-hero-lead">${esc(ct.lead)}</p>
  </div>
</section>
<div class="v4-container">
  ${breadcrumbNav([{ name: t.home, url: `${prefix}/` }, { name: t.nav.contact, url: `${prefix}/contact/` }])}
  <div class="contact-grid" style="margin-bottom:48px;">
    <div>
      <div style="margin:0 0 18px;padding:16px 20px;border-radius:14px;background:#0f172a;color:#fff;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;">
        <div>
          <strong style="display:block;font-size:0.98rem;">${esc(ct.fastTitle)}</strong>
          <span style="font-size:0.84rem;color:#cbd5e1;">${esc(ct.fastSub)}</span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a class="v4-btn v4-btn-primary v4-btn-sm" href="https://wa.me/8618656530921?text=Hello%20KFY%20SMART%2C%20please%20send%20the%202026%20B2B%20catalog%20and%2040HQ%20quote." target="_blank" rel="noopener">${esc(ct.fastWa)}</a>
          <a class="v4-btn v4-btn-ghost-light v4-btn-sm" href="mailto:${BRAND.email}?subject=KFY%20SMART%20B2B%20Catalog%20%26%20Quote%20Request">${esc(ct.fastMail)}</a>
        </div>
      </div>
      <form class="form-card contact-form-card" id="inquiry-form" data-contact-form novalidate>
        <p class="inquiry-guidance" data-inquiry-guidance hidden></p>
        <p style="margin:0 0 18px;color:var(--v4-muted);font-size:0.9rem;">${esc(ct.requiredNote)}</p>
        <div class="form-grid">
          <label for="name"><span class="form-label">${esc(ct.fields.name)} <span class="required-mark" aria-hidden="true">*</span></span><input id="name" name="name" autocomplete="name" minlength="2" maxlength="100" required aria-describedby="name-error"><span class="field-error" id="name-error"></span></label>
          <label for="businessEmail"><span class="form-label">${esc(ct.fields.email)} <span class="required-mark" aria-hidden="true">*</span></span><input id="businessEmail" type="email" name="businessEmail" autocomplete="email" maxlength="254" required aria-describedby="businessEmail-error"><span class="field-error" id="businessEmail-error"></span></label>
          <label for="companyName"><span class="form-label">${esc(ct.fields.company)} <span class="required-mark" aria-hidden="true">*</span></span><input id="companyName" name="companyName" autocomplete="organization" minlength="2" maxlength="150" required aria-describedby="companyName-error"><span class="field-error" id="companyName-error"></span></label>
          <label for="country"><span class="form-label">${esc(ct.fields.country)} <span class="required-mark" aria-hidden="true">*</span></span><input id="country" name="country" list="country-options" autocomplete="country-name" maxlength="100" required aria-describedby="country-error"><datalist id="country-options"></datalist><span class="field-error" id="country-error"></span></label>
          <label for="productInterest"><span class="form-label">${esc(ct.fields.interest)} <span class="required-mark" aria-hidden="true">*</span></span><select id="productInterest" name="productInterest" required aria-describedby="productInterest-error"><option value="">${esc(ct.fields.interestPlaceholder)}</option>${ct.fields.interests.map((opt) => `<option>${esc(opt)}</option>`).join('')}</select><span class="field-error" id="productInterest-error"></span></label>
          <label for="specificProduct"><span class="form-label">${esc(ct.fields.sku)}</span><input id="specificProduct" name="specificProduct" maxlength="100" aria-describedby="specificProduct-error"><span class="field-error" id="specificProduct-error"></span></label>
          <label for="estimatedQuantity"><span class="form-label">${esc(ct.fields.qty)}</span><input id="estimatedQuantity" name="estimatedQuantity" maxlength="100" placeholder="${esc(ct.fields.qtyPlaceholder)}" aria-describedby="estimatedQuantity-error"><span class="field-error" id="estimatedQuantity-error"></span></label>
          <label for="phone"><span class="form-label">${esc(ct.fields.phone)}</span><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="50" aria-describedby="phone-error"><span class="field-error" id="phone-error"></span></label>
          <label class="full" for="message"><span class="form-label" id="message-label">${esc(ct.fields.message)} <span class="required-mark" aria-hidden="true">*</span></span><textarea id="message" name="message" minlength="10" maxlength="2000" placeholder="${esc(ct.fields.messagePlaceholder)}" required aria-labelledby="message-label" aria-describedby="inquiry-message-help message-error"></textarea><span class="inquiry-message-help" id="inquiry-message-help" data-inquiry-message-help>${esc(ct.fields.messageHelp)}</span><span class="field-error" id="message-error"></span></label>
          <label class="full privacy-consent" for="privacyAgreement"><input id="privacyAgreement" type="checkbox" name="privacyAgreement" required aria-describedby="privacyAgreement-error privacy-note"><span>${esc(ct.fields.privacyPre)}<a style="color:var(--v4-accent);text-decoration:underline;" href="/privacy-policy/">${esc(ct.fields.privacyLink)}</a>${esc(ct.fields.privacyPost)}</span><span class="field-error" id="privacyAgreement-error"></span></label>
          <p class="full privacy-note" id="privacy-note">${esc(ct.fields.privacyNote)}</p>
          <label class="contact-honeypot" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
          <div class="full turnstile-frame" data-turnstile tabindex="-1" aria-label="Security verification"></div>
          <div class="full form-submit-row"><button class="v4-btn v4-btn-primary" type="submit">${esc(ct.fields.submit)}</button><p class="form-status" data-form-status role="status" aria-live="polite" tabindex="-1"></p></div>
        </div>
      </form>
    </div>
    <aside class="contact-card">
      <span class="v4-eyebrow">${esc(ct.deskTitle)}</span>
      <h2 style="margin:6px 0 8px;">KFY SMART</h2>
      <a class="contact-method" href="https://wa.me/8618656530921?text=Hello%20KFY%20SMART%2C%20I%20am%20interested%20in%20your%20B2B%20smart%20sleep%20products." target="_blank" rel="noopener"><b>WhatsApp</b><span>${BRAND.whatsapp}</span></a>
      <a class="contact-method" href="mailto:${BRAND.email}"><b>Email</b><span>${BRAND.email}</span></a>
      <a class="contact-method" href="https://www.linkedin.com/company/kfy-smart" target="_blank" rel="noopener noreferrer"><b>LinkedIn</b><span>KFY SMART</span></a>
      <div class="contact-method" style="border-bottom:0;"><b>${esc(BRAND.group)}</b><span>${esc(BRAND.legalName)} · ${esc(BRAND.location)}</span></div>
      <div style="margin-top:14px;padding:14px;border-radius:12px;background:#f8fafc;border:1px solid var(--v4-line);font-size:0.86rem;color:var(--v4-ink);">
        <strong style="display:block;margin-bottom:6px;color:var(--v4-navy);">${esc(ct.slaTitle)}</strong>
        <ol style="margin:0;padding-left:18px;color:var(--v4-muted);line-height:1.55;">
          ${ct.slaSteps.map((s) => `<li>${s}</li>`).join('')}
        </ol>
      </div>
    </aside>
  </div>
</div>`,
    });
    count++;
  }

  console.log(`Generated ${count} localized B2B pages (DE / ES / FR × 10 core routes).`);
}
