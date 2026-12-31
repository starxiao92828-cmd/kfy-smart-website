import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import {
  BRAND,
  ADJUSTABLE_BASES,
  SMART_BEDS,
  HEADBOARDS,
  REMOTES,
  SMART_MATTRESSES,
  COMPANION_MATTRESSES,
  MODULAR_ADDONS,
} from '../data/v4-catalog.mjs';
import {
  LOCALIZED_ROUTES,
  SUPPORTED_LOCALES,
  localizedUrl,
  normalizeRoutePath,
  renderHreflangTags,
  renderOgLocales,
  renderLangSwitcher,
  buildLocalizedPages,
} from './build-i18n.mjs';

const ROOT = process.cwd();
const TODAY = '2026-12-26';
const DIMS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/image-dimensions.json'), 'utf8').replace(/^\uFEFF/, ''));

function esc(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function imgTag(src, alt, { cls = '', loading = 'lazy', fetchpriority = '', fallbackW = 1200, fallbackH = 750 } = {}) {
  const d = DIMS[src] || { w: fallbackW, h: fallbackH };
  const cAttr = cls ? ` class="${esc(cls)}"` : '';
  const lAttr = loading ? ` loading="${loading}"` : '';
  const fpAttr = fetchpriority ? ` fetchpriority="${esc(fetchpriority)}"` : '';
  return `<img src="${esc(src)}" alt="${esc(alt)}" width="${d.w}" height="${d.h}"${cAttr}${lAttr}${fpAttr} decoding="async">`;
}

function writePage(relPath, html) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html.replace(/[ \t]+$/gm, ''), 'utf8');
}

function orgNode() {
  return {
    '@type': 'Organization',
    '@id': `${BRAND.domain}/#organization`,
    name: BRAND.name,
    alternateName: ['KFYSMART', 'KFY Smart Sleep', 'Anhui Care For You Network Technology', '凯福佑智能'],
    legalName: BRAND.legalName,
    parentOrganization: {
      '@type': 'Organization',
      name: BRAND.group,
      alternateName: ['凯福佑集团', 'KFY'],
      subOrganization: [
        { '@type': 'Organization', name: 'KFY Freight', url: 'https://www.kfyfreight.com/' },
      ],
    },
    url: `${BRAND.domain}/`,
    logo: `${BRAND.domain}/assets/logo/favicon-512.png`,
    description: `${BRAND.summary} Backed by partner manufacturing heritage since 2001 across four specialized equity-backed factories.`,
    email: BRAND.email,
    telephone: BRAND.whatsapp,
    address: { '@type': 'PostalAddress', ...BRAND.address },
    areaServed: ['United States', 'Canada', 'United Kingdom', 'European Union', 'Global'],
    knowsAbout: [
      'Adjustable Bed Base OEM/ODM',
      'Smart Bed Manufacturing',
      'Adjustable Smart Mattresses',
      '40HQ Container Mixed-SKU Export',
      'CertiPUR-US & OEKO-TEX 100 Material Compliance',
    ],
    employee: {
      '@type': 'Person',
      name: 'Xing Xiao',
      alternateName: ['Chris Xiao'],
      jobTitle: 'Market Operations Director',
      worksFor: { '@id': `${BRAND.domain}/#organization` },
      sameAs: 'https://www.linkedin.com/in/chris-xiao-kfysmart/',
    },
    sameAs: BRAND.sameAs,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: BRAND.email,
      telephone: BRAND.whatsapp,
      availableLanguage: ['English', 'Chinese'],
    },
  };
}

function webSiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${BRAND.domain}/#website`,
    name: BRAND.name,
    url: `${BRAND.domain}/`,
    publisher: { '@id': `${BRAND.domain}/#organization` },
  };
}

function breadcrumbNode(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.url.startsWith('http') ? it.url : `${BRAND.domain}${it.url}`,
    })),
  };
}

function faqNode(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function headerHtml(activeSection = '', routePath = '/') {
  const act = (k) => (activeSection === k ? ' active' : '');
  return `<header class="v4-header" data-site-header>
  <nav class="v4-nav v4-container" aria-label="Main navigation">
    <a class="v4-brand" href="/" aria-label="KFY SMART home">
      <img src="/assets/logo/kfy-logo-icon-white.png" alt="KFY SMART" width="34" height="34">
      <span>KFY SMART</span>
    </a>
    <button class="v4-mobile-btn" data-v4-menu-toggle aria-expanded="false" aria-controls="v4-primary-menu" aria-label="Toggle navigation">☰</button>
    <div class="v4-nav-links" id="v4-primary-menu" data-v4-nav-links>
      <div class="v4-nav-item">
        <a class="v4-nav-link${act('products')}" href="/products/">Products ▾</a>
        <div class="v4-mega" role="region" aria-label="Product categories">
          <a class="v4-mega-card" href="/products/adjustable-bed-bases/">
            <strong>Adjustable Bed Bases (24 Platforms)</strong>
            <span>GF/BF/BC/LS/HS/SS &amp; D-Series · 1–4 Motors · UPS &amp; 40HQ</span>
          </a>
          <a class="v4-mega-card" href="/products/smart-beds/">
            <strong>Smart Beds (E1–E6 + Headboards)</strong>
            <span>Motorized 2mm Steel Frame + Regular Mattress &amp; Headboards</span>
          </a>
          <a class="v4-mega-card" href="/products/smart-mattresses/">
            <strong>Smart Mattresses (W1–W8 + Companion)</strong>
            <span>Built-In Motor Mattresses (W1–W8) &amp; 25cm Base Mattresses</span>
          </a>
          <a class="v4-mega-card" href="/tools/container-calculator/">
            <strong>40HQ Container Mix-Load Calculator</strong>
            <span>Calculate 40HQ fill %, cartons &amp; gross weight by SKU</span>
          </a>
        </div>
      </div>
      <a class="v4-nav-link${act('oem')}" href="/oem-odm/">OEM / ODM</a>
      <a class="v4-nav-link${act('solutions')}" href="/solutions/">Solutions</a>
      <div class="v4-nav-item">
        <a class="v4-nav-link${act('resources')}" href="/news/">Resources ▾</a>
        <div class="v4-mega" role="region" aria-label="B2B Resources">
          <a class="v4-mega-card" href="/news/">
            <strong>B2B Buying Guides &amp; Insights</strong>
            <span>30+ engineering, RFQ, compatibility &amp; packaging guides</span>
          </a>
          <a class="v4-mega-card" href="/tools/container-calculator/">
            <strong>40HQ Container Estimator</strong>
            <span>Verified carton &amp; 40HQ load calculator for importers</span>
          </a>
          <a class="v4-mega-card" href="/compliance/">
            <strong>Quality &amp; Compliance Hub</strong>
            <span>6-stage QC workflow &amp; market documentation support</span>
          </a>
          <a class="v4-mega-card" href="/about/">
            <strong>About KFY SMART</strong>
            <span>4 equity-backed partner factories &amp; KFY Group export support</span>
          </a>
        </div>
      </div>
      <a class="v4-nav-link${act('compliance')}" href="/compliance/">Quality</a>
      <a class="v4-nav-link${act('about')}" href="/about/">About</a>
      <a class="v4-nav-link${act('contact')}" href="/contact/">Contact</a>
    </div>
    <div class="v4-nav-actions">
      ${renderLangSwitcher('en', routePath)}
      <a class="v4-btn v4-btn-primary v4-btn-sm" href="/contact/">Get a Quote</a>
    </div>
  </nav>
</header>`;
}

function footerHtml() {
  return `<footer class="v4-footer">
  <div class="v4-container v4-footer-grid">
    <div>
      <a class="v4-brand" href="/"><img src="/assets/logo/kfy-logo-icon-white.png" alt="KFY SMART" width="34" height="34"><span>KFY SMART</span></a>
      <p style="margin-top:14px;font-size:0.9rem;line-height:1.6;">Integrated B2B smart-sleep supplier with equity interests in four partner factories, coordinating OEM/ODM hardware, quality control, and KFY Group international delivery.</p>
      <p style="font-size:0.82rem;color:#94a3b8;margin-top:10px;">Operated by ${esc(BRAND.legalName)}<br>${esc(BRAND.group)} · ${esc(BRAND.location)}</p>
    </div>
    <div>
      <h2>Product Pillars</h2>
      <ul>
        <li><a href="/products/">All Smart Sleep Platforms</a></li>
        <li><a href="/products/adjustable-bed-bases/">Adjustable Bed Bases (24)</a></li>
        <li><a href="/products/smart-beds/">Smart Beds (E1–E6)</a></li>
        <li><a href="/products/smart-mattresses/">Smart Mattresses (W1–W8)</a></li>
        <li><a href="/tools/container-calculator/">40HQ Container Calculator</a></li>
      </ul>
    </div>
    <div>
      <h2>B2B Programs</h2>
      <ul>
        <li><a href="/oem-odm/">OEM / ODM &amp; Private Label</a></li>
        <li><a href="/solutions/">Buyer Solutions</a></li>
        <li><a href="/compliance/">Quality &amp; Compliance</a></li>
        <li><a href="/news/">B2B Buying Guides</a></li>
        <li><a href="/about/">About KFY SMART</a></li>
      </ul>
    </div>
    <div>
      <h2>Direct B2B Contact</h2>
      <ul>
        <li><a href="mailto:${BRAND.email}?cc=${BRAND.ccEmail}">${BRAND.email}</a></li>
        <li><a href="${BRAND.whatsappUrl}?text=Hello%20KFY%20SMART%2C%20I%20would%20like%20to%20discuss%20a%20B2B%20smart%20sleep%20program." target="_blank" rel="noopener">WhatsApp: ${BRAND.whatsapp}</a></li>
        <li><a href="/contact/">Submit OEM/ODM Inquiry</a></li>
        <li><a href="https://www.linkedin.com/company/kfy-smart" target="_blank" rel="noopener noreferrer">LinkedIn</a> · <a href="https://www.youtube.com/@KFYSMART" target="_blank" rel="noopener noreferrer">YouTube</a></li>
      </ul>
    </div>
  </div>
  <div class="v4-container v4-footer-bottom">
    <span><a href="/privacy-policy/">Privacy Policy</a> · <a href="/terms-of-use/">Terms of Use</a></span>
    <span>© 2026 KFY SMART. All Rights Reserved.</span>
  </div>
</footer>
<div class="floating-contact" data-floating-contact>
  <button class="floating-toggle" data-contact-toggle aria-expanded="false" aria-label="Open contact options">＋</button>
  <div class="floating-links">
    <a href="${BRAND.whatsappUrl}?text=Hello%20KFY%20SMART%2C%20I%20am%20interested%20in%20your%20B2B%20smart%20sleep%20products." target="_blank" rel="noopener" aria-label="Contact on WhatsApp">WA</a>
    <a href="mailto:${BRAND.email}?cc=${BRAND.ccEmail}" aria-label="Send email">✉</a>
    <a href="https://www.linkedin.com/company/kfy-smart" target="_blank" rel="noopener noreferrer" aria-label="KFY SMART on LinkedIn">in</a>
  </div>
</div>`;
}

function renderShell({ title, description, canonical, ogImage, activeNav = '', robots = 'index, follow', graph = [], body, extraHead = '', extraScripts = '' }) {
  const fullCanonical = canonical.startsWith('http') ? canonical : `${BRAND.domain}${canonical}`;
  const fullOg = ogImage.startsWith('http') ? ogImage : `${BRAND.domain}${ogImage}`;
  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': [orgNode(), webSiteNode(), ...graph] });
  return `<!doctype html>
<html lang="en">
<head>
  <link rel="stylesheet" href="/assets/css/analytics-consent.css?v=3d6fb00">
  <script src="/assets/js/analytics-consent.js?v=20260811-production-hosts" defer></script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${esc(robots)}">
  <link rel="canonical" href="${esc(fullCanonical)}">
${renderHreflangTags(BRAND.domain, canonical)}
  <meta property="og:type" content="website">
${renderOgLocales('en', canonical)}
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(fullCanonical)}">
  <meta property="og:image" content="${esc(fullOg)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0f172a">
  <link rel="icon" href="/assets/logo/favicon-32.png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/logo/favicon-180.png">
  <link rel="stylesheet" href="/assets/css/v4-redesign.css?v=20261230-1">
  ${extraHead}
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body>
${headerHtml(activeNav, canonical)}
<main>
${body}
</main>
${footerHtml()}
<script src="/assets/js/site-config.js" defer></script>
<script src="/assets/js/inquiry-context.js?v=20261014" defer></script>
<script src="/assets/js/v4-tools.js?v=20261230-1" defer></script>
${extraScripts}
</body>
</html>`;
}

function renderFaqSection(title, faqs) {
  return `<section class="v4-section v4-section-white" id="faq">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Procurement FAQ</span>
      <h2>${esc(title)}</h2>
    </div>
    <div class="faq-list">
      ${faqs.map((f) => `<details><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

function renderOemSharedStep1Html() {
  return `<div class="oem-step-block">
  <div class="oem-step-head"><h3>1. Select Product Pillar</h3><span>Choose your core category</span></div>
  <div class="oem-pillar-grid">
    <button type="button" class="oem-pillar-card active" data-vb-line="Adjustable Bed Bases">
      <div class="oem-pillar-thumb">${imgTag('/assets/images/products/adjustable-bed-bases/bf111/hero.webp', 'Adjustable Bed Bases', { loading: 'lazy' })}</div>
      <strong>Adjustable Bed Bases</strong>
      <small>24 Platforms · Up to 650/40HQ</small>
    </button>
    <button type="button" class="oem-pillar-card" data-vb-line="Smart Beds">
      <div class="oem-pillar-thumb">${imgTag('/assets/images/products/smart-beds/e5/hero.png', 'Smart Beds E1 to E6', { loading: 'lazy' })}</div>
      <strong>Smart Beds</strong>
      <small>E1–E6 + Headboards &amp; Remotes</small>
    </button>
    <button type="button" class="oem-pillar-card" data-vb-line="Smart Mattresses">
      <div class="oem-pillar-thumb">${imgTag('/assets/images/products/smart-mattresses/w6/hero.webp', 'Smart Mattresses W1 to W8', { loading: 'lazy' })}</div>
      <strong>Smart Mattresses</strong>
      <small>W1–W8 + 25cm Companion</small>
    </button>
  </div>
</div>`;
}

function renderOemSharedStep3Html() {
  return `<div class="oem-step-block">
  <div class="oem-step-head"><h3>3. Target Market Sizing</h3><span>Select regional bed dimensions (inches)</span></div>
  <div class="oem-size-grid">
    <button type="button" class="oem-size-card active" data-vb-size="US Sizes (Twin XL / Full / Queen / King, 38–76 × 80 in)">
      <span class="oem-icon-box" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="12" y1="5" x2="12" y2="19"/></svg></span>
      <div><strong>US Sizing</strong><small>TXL · Full · Queen · King (38–76 × 80 in)</small></div>
    </button>
    <button type="button" class="oem-size-card" data-vb-size="EU / UK Sizes (35.4 / 47.2 / 59.1 / 70.9 × 78.7 in)">
      <span class="oem-icon-box" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16"/></svg></span>
      <div><strong>EU / UK Sizing</strong><small>35.4 · 47.2 · 59.1 · 70.9 × 78.7 in</small></div>
    </button>
    <button type="button" class="oem-size-card" data-vb-size="Custom Width (35.4–53.1 × 78.7 in)">
      <span class="oem-icon-box" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12h18M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg></span>
      <div><strong>Custom Width</strong><small>35.4–53.1 × 78.7 in Project</small></div>
    </button>
  </div>
</div>`;
}

function renderOemSharedStep4Html() {
  const addons = [
    { val: 'Wireless ZG / TV / Anti-Snore', label: 'Wireless ZG & TV', svg: '<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="8" r="2"/><path d="M10 14h4M10 17h4"/>' },
    { val: 'Dual USB (A+C / A+A)', label: 'Dual USB A+C', svg: '<path d="M12 2v14M12 2l-3 3h6l-3-3z"/><circle cx="12" cy="19" r="2.5"/><path d="M12 11l5-3v-2M12 14l-5-3v-2"/>' },
    { val: 'LED Underbed Light', label: 'Underbed LED', svg: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.3 1 2.3h6c0-1 .3-1.7 1-2.3A7 7 0 0 0 12 2z"/>' },
    { val: 'Vibration Massage', label: 'Dual Massage', svg: '<path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 7c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>' },
    { val: 'App / Voice / Sleep Monitoring', label: 'App & Sleep Data', svg: '<path d="M5 12.55a11 11 0 0 1 14.08 0M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="19" r="1"/>' },
    { val: 'Offline Anti-Snore + Voice', label: 'Offline Anti-Snore', svg: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>' },
    { val: '25cm Companion Mattress Bundle', label: '25cm Companion', svg: '<path d="M3 10l9-5 9 5-9 5-9-5zM3 14l9 5 9-5M3 18l9 5 9-5"/>' },
    { val: 'Custom Headboard & Private Label', label: 'Headboard & OEM', svg: '<path d="M3 7v11M21 7v11M3 12h18M5 7h14a2 2 0 0 1 2 2v3H3V9a2 2 0 0 1 2-2z"/>' },
  ];
  return `<div class="oem-step-block" style="margin-bottom:0;">
  <div class="oem-step-head"><h3>4. Modular OEM/ODM Upgrades</h3><span>Multi-select (confirmed per BOM)</span></div>
  <div class="oem-addon-grid">
    ${addons.map((a, idx) => `<button type="button" class="oem-addon-card${idx < 2 ? ' active' : ''}" data-vb-addon="${esc(a.val)}">
      <span class="oem-addon-check" aria-hidden="true">✓</span>
      <span class="oem-icon-box" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${a.svg}</svg></span>
      <strong>${esc(a.label)}</strong>
    </button>`).join('\n    ')}
  </div>
</div>`;
}

function renderOemBuilderSection(idPrefix = 'home') {
  void idPrefix;
  return `<section class="v4-section" id="oem-spec-builder">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Interactive OEM Configurator</span>
      <h2>Configure Your B2B Sleep Program in 4 Steps</h2>
      <p>Select a product pillar, linked platform tier, inch sizing, and modular hardware icons to preview your OEM specification live.</p>
    </div>
    <div class="oem1-shell" data-v4-visual-oem="scheme1">
      <div>
        ${renderOemSharedStep1Html()}
        <div class="oem-step-block">
          <div class="oem-step-head"><h3>2. Choose Platform Tier</h3><span>Filtered live by selected pillar</span></div>
          <div class="oem-tier-grid" data-vb-tiers></div>
        </div>
        ${renderOemSharedStep3Html()}
        ${renderOemSharedStep4Html()}
      </div>
      <aside class="oem1-preview" aria-label="Live visual product specification preview">
        <div>
          <span class="v4-eyebrow">Live Visual Build Preview</span>
          <h3 style="margin:4px 0 2px;font-size:1.25rem;color:#fff;" data-vb-preview-title>2-Motor Foldable (UPS / High 40HQ)</h3>
          <p style="margin:0;font-size:0.82rem;color:#cbd5e1;" data-vb-preview-note></p>
        </div>
        <div class="oem1-stage">
          <span class="oem1-stage-tag" data-vb-preview-tag>Adjustable Bed Bases · Up to 650 / 40HQ</span>
          ${imgTag('/assets/images/products/adjustable-bed-bases/bf111/hero.webp', 'Selected KFY SMART platform preview', { loading: 'lazy', cls: 'oem1-stage-img' })}
          <span class="oem1-stage-size" data-vb-preview-size>US Sizes</span>
        </div>
        <div>
          <span style="display:block;font-size:0.72rem;color:#94a3b8;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px;">Selected OEM Upgrades</span>
          <div class="oem1-addon-pills" data-vb-preview-pills></div>
        </div>
        <div class="oem1-spec-rows">
          <div class="oem1-spec-row"><span>Product Pillar</span><strong data-vb-spec-line>Adjustable Bed Bases</strong></div>
          <div class="oem1-spec-row"><span>Reference Models</span><strong data-vb-spec-tier>BF111 · BC101 · BC201 · GF105</strong></div>
          <div class="oem1-spec-row"><span>Target Sizing</span><strong data-vb-spec-size>US Sizes (Twin XL / Full / Queen / King, 38–76 × 80 in)</strong></div>
          <div class="oem1-spec-row"><span>Benchmarks</span><strong>MOQ 20+ pcs (50 OKIN) · ~45d Ref.</strong></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <a class="v4-btn v4-btn-primary" style="flex:1;" data-vb-quote href="/contact/#category=Adjustable%20Bed%20Bases">Send Spec to Quote →</a>
          <button type="button" class="v4-btn v4-btn-ghost-light v4-btn-sm" data-vb-copy>Copy Brief</button>
          <a class="v4-btn v4-btn-ghost-light v4-btn-sm" href="/tools/container-calculator/">40HQ Load</a>
        </div>
      </aside>
    </div>
  </div>
</section>`.replace('class="oem1-stage-img"', 'data-vb-preview-img');
}

// Container calculator dataset (15 industrial models + D-Series variants with verified packing & weight)
const INDUSTRIAL_CALC_MODELS = ADJUSTABLE_BASES.filter((b) => b.seriesGroup === 'industrial').map((b) => ({
  code: b.code,
  tagline: b.tagline,
  sizes: b.sizes.map((s) => ({
    size: s.size,
    packing: s.packing,
    grossLbs: s.grossLbs,
    qty40HQ: s.qty40HQ,
  })),
}));

const DSERIES_CALC_MODELS = ADJUSTABLE_BASES.filter((b) => b.seriesGroup !== 'industrial').flatMap((b) =>
  (b.variants || []).map((v) => {
    const validRows = (v.rows || []).filter((r) => {
      const m = String(r.packingCm || '').match(/^(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)$/i);
      return m && typeof r.grossKg === 'number' && r.grossKg > 0;
    });
    if (!validRows.length) return null;
    return {
      code: v.code,
      tagline: `${v.label} · D-Series`,
      sizes: validRows.map((r) => {
        const m = String(r.packingCm).match(/^(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)$/i);
        const unitCbm = (parseFloat(m[1]) * parseFloat(m[2]) * parseFloat(m[3])) / 1000000;
        return {
          size: r.sizeIn || r.sku,
          packing: `${r.packingCm} cm`,
          grossLbs: Math.round(r.grossKg * 2.20462),
          qty40HQ: Math.max(1, Math.floor(68 / unitCbm)),
        };
      }),
    };
  }).filter(Boolean)
);

const CONTAINER_DATASET = [...INDUSTRIAL_CALC_MODELS, ...DSERIES_CALC_MODELS];

function renderContainerCalculatorWidget(heading = 'Interactive 40HQ Container Mix-Load Estimator') {
  return `<div class="v4-calc-grid" data-v4-calculator>
  <div class="v4-calc-card">
    <span class="v4-eyebrow">Verified Carton &amp; Container Data</span>
    <h2 style="margin:6px 0 8px;font-size:1.5rem;">${esc(heading)}</h2>
    <p style="margin:0 0 18px;color:var(--v4-muted);font-size:0.92rem;">Combine models and sizes to estimate 40HQ container utilization, total unit count, and reference gross cargo weight before requesting a freight-ready quotation.</p>
    <div class="v4-calc-controls">
      <label>Model<select data-calc-model></select></label>
      <label>Size<select data-calc-size></select></label>
      <label>Qty (pcs)<input type="number" min="1" step="10" value="40" data-calc-qty></label>
      <button type="button" class="v4-btn v4-btn-primary" data-calc-add>+ Add</button>
    </div>
    <div class="geo-table-wrap" style="margin-top:18px;">
      <table class="geo-table" style="min-width:540px;">
        <thead><tr><th>Model</th><th>Size</th><th>Packing</th><th>Qty</th><th>CBM</th><th>40HQ %</th><th></th></tr></thead>
        <tbody data-calc-rows></tbody>
      </table>
    </div>
  </div>
  <div class="v4-brief-box">
    <div>
      <span class="v4-eyebrow">40HQ Load Summary</span>
      <h3 style="margin:6px 0 4px;color:#fff;font-size:1.45rem;" data-calc-pct>0.0% of 40HQ</h3>
      <div class="v4-meter"><div class="v4-meter-fill" data-calc-meter></div></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
      <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.08);">
        <span style="font-size:0.74rem;color:#94a3b8;display:block;">Total Units</span>
        <strong style="font-size:1.05rem;color:#fff;" data-calc-units>0 units</strong>
      </div>
      <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.08);">
        <span style="font-size:0.74rem;color:#94a3b8;display:block;">Est. Volume</span>
        <strong style="font-size:1.02rem;color:#fff;" data-calc-cbm>0.0 / 68.0 CBM</strong>
      </div>
      <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.08);">
        <span style="font-size:0.74rem;color:#94a3b8;display:block;">Est. Gross Weight</span>
        <strong style="font-size:1.02rem;color:#fff;" data-calc-weight>0 lbs (0 kg)</strong>
      </div>
    </div>
    <div data-calc-alert hidden style="padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.18);border:1px solid rgba(248,113,113,0.45);color:#fecaca;font-size:0.84rem;line-height:1.45;"></div>
    <p style="margin:0;font-size:0.84rem;color:#cbd5e1;">Reference estimates only. Exact palletization, mixed-SKU stacking rules, and companion mattress compression are confirmed per final order BOM. Backed by KFY Group export coordination.</p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;">
      <a class="v4-btn v4-btn-primary" data-calc-quote href="/contact/">Quote This Load Plan →</a>
      <button type="button" class="v4-btn v4-btn-ghost-light" data-calc-copy>Copy Mix Summary</button>
    </div>
  </div>
</div>
<script type="application/json" id="v4-container-dataset">${JSON.stringify(CONTAINER_DATASET)}</script>`;
}

// 1. BUILD HOMEPAGE (Upgraded 2.5D/3D Scheme A Motion Bed Simulator + Auto-Demo)
function renderHeroA() {
  return `<section class="hero-a" data-hero-a>
  <div class="hero-a-wrap">
    <div>
      <span class="hero-a-eyebrow"><span class="hero-a-dot" aria-hidden="true"></span>OEM / ODM Smart Sleep Engineering · 4 Equity Factories</span>
      <h1 class="hero-a-title">Engineered Motion.<span>Built for Global Brands.</span></h1>
      <p class="hero-a-lead">Interactive hardware sourcing across 24 adjustable bed bases, E1–E6 smart beds, and W1–W8 smart mattresses—coordinated from OEM spec freeze to 40HQ container delivery.</p>
      <div class="hero-a-ctas">
        <a class="v4-btn hero-btn-ivory" href="#oem-spec-builder">Launch OEM Spec Builder →</a>
        <a class="v4-btn hero-btn-hairline" href="/tools/container-calculator/">40HQ Load Calculator</a>
      </div>
      <div class="hero-a-metrics">
        <div class="hero-a-metric"><strong>24 Bases · 650/40HQ</strong><span>UPS 4.3" &amp; Heavy-Duty Steel</span></div>
        <div class="hero-a-metric"><strong>E1–E6 Smart Beds</strong><span>2mm Frame + Headboards</span></div>
        <div class="hero-a-metric"><strong>W1–W8 Mattresses</strong><span>8"–13" &amp; 25cm Companion</span></div>
      </div>
    </div>

    <div class="hero-a-stage is-led-on is-auto-demo" data-hero-a-stage>
      <div class="hero-a-hud">
        <div class="hero-a-telemetry">
          <span class="hud-stat">HEAD <strong data-hud-head>32°</strong></span>
          <span class="hud-stat">FOOT <strong data-hud-foot>34°</strong></span>
          <span class="hud-stat">HEIGHT <strong data-hud-lift>39 cm</strong></span>
          <span class="hud-ref" data-hud-ref>BF111 / D702 · Zero-Gravity</span>
        </div>
        <div class="hero-a-modes">
          <button type="button" class="hero-a-mode-btn" data-toggle-xray aria-pressed="false">Chassis X-Ray</button>
          <button type="button" class="hero-a-mode-btn" data-toggle-led aria-pressed="true">Underbed LED</button>
          <button type="button" class="hero-a-mode-btn" data-toggle-massage aria-pressed="false">Massage Pulse</button>
        </div>
      </div>

      <div class="hero-a-demo-bar">
        <span class="hero-a-demo-status">
          <span class="hero-a-demo-dot" aria-hidden="true"></span>
          <span data-demo-msg>Auto Showcase · Click any mode or drag sliders to take over</span>
        </span>
        <button type="button" class="hero-a-demo-toggle" data-demo-toggle aria-pressed="true">⏸ Pause Demo</button>
      </div>

      <div class="hero-a-canvas-box">
        <svg class="hero-a-svg" viewBox="0 16 860 392" role="img" aria-label="Interactive 3D KFY SMART articulated adjustable bed base simulator" data-hero-a-svg>
          <defs>
            <filter id="haLedBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8"/>
            </filter>
            <linearGradient id="haLedGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e8c284" stop-opacity="0.42"/>
              <stop offset="100%" stop-color="#e8c284" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="haSteelFront" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#1e293b"/>
              <stop offset="45%" stop-color="#334155"/>
              <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <linearGradient id="haSteelTop" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#475569"/>
              <stop offset="50%" stop-color="#94a3b8"/>
              <stop offset="100%" stop-color="#475569"/>
            </linearGradient>
            <linearGradient id="haMattBase" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#334155"/>
              <stop offset="100%" stop-color="#182234"/>
            </linearGradient>
            <linearGradient id="haMattFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f1f5f9"/>
              <stop offset="100%" stop-color="#cbd5e1"/>
            </linearGradient>
            <linearGradient id="haMattTopPlane" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="58%" stop-color="#eef2f6"/>
              <stop offset="100%" stop-color="#dbe3ee"/>
            </linearGradient>
            <linearGradient id="haPillowTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#dbe4ef"/>
            </linearGradient>
          </defs>

          <!-- Architectural Floor & Ambient Shadows -->
          <line x1="48" y1="382" x2="816" y2="382" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
          <ellipse id="ha-floor-shadow" cx="445" cy="378" rx="312" ry="18" fill="rgba(0,0,0,0.68)"/>
          <polygon id="ha-led-cone" class="led-cone" points="160,334 670,334 744,382 98,382" fill="url(#haLedGrad)" filter="url(#haLedBlur)"/>

          <!-- Far-Side 3D Chassis -->
          <g opacity="0.62">
            <line id="ha-far-scissor-a" x1="367" y1="356" x2="537" y2="306" stroke="rgba(100,116,139,0.5)" stroke-width="3.5" stroke-linecap="round"/>
            <line id="ha-far-scissor-b" x1="537" y1="356" x2="367" y2="306" stroke="rgba(100,116,139,0.5)" stroke-width="3.5" stroke-linecap="round"/>
            <line id="ha-far-leg-left-outer" x1="242" y1="358" x2="242" y2="328" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
            <line id="ha-far-leg-left-inner" x1="242" y1="334" x2="242" y2="304" stroke="#64748b" stroke-width="6.5" stroke-linecap="round"/>
            <line id="ha-far-leg-right-outer" x1="662" y1="358" x2="662" y2="328" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
            <line id="ha-far-leg-right-inner" x1="662" y1="334" x2="662" y2="304" stroke="#64748b" stroke-width="6.5" stroke-linecap="round"/>
            <line id="ha-far-subframe" x1="176" y1="304" x2="728" y2="304" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
            <line id="ha-far-deck-neck" x1="124" y1="294" x2="180" y2="294" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
            <line id="ha-far-deck-back" x1="180" y1="294" x2="352" y2="294" stroke="#64748b" stroke-width="6.5" stroke-linecap="round"/>
            <line id="ha-far-deck-seat" x1="352" y1="294" x2="486" y2="294" stroke="#64748b" stroke-width="6.5" stroke-linecap="round"/>
            <line id="ha-far-deck-thigh" x1="486" y1="294" x2="614" y2="294" stroke="#64748b" stroke-width="6.5" stroke-linecap="round"/>
            <line id="ha-far-deck-calf" x1="614" y1="294" x2="746" y2="294" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          </g>

          <!-- 3D Steel Cross-Slats Bridging Front & Far Deck -->
          <g class="xray-internals">
            <line data-slat="0" x1="120" y1="318" x2="162" y2="294" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
            <line data-slat="1" x1="200" y1="318" x2="242" y2="294" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
            <line data-slat="2" x1="270" y1="318" x2="312" y2="294" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
            <line data-slat="3" x1="377" y1="318" x2="419" y2="294" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
            <line data-slat="4" x1="500" y1="318" x2="542" y2="294" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
            <line data-slat="5" x1="560" y1="318" x2="602" y2="294" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
            <line data-slat="6" x1="650" y1="318" x2="692" y2="294" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
          </g>

          <!-- Center Dual 3D Actuators & Motor Housings -->
          <g>
            <rect id="ha-motor-box-back" x="363" y="312" width="32" height="18" rx="4" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>
            <line id="ha-act-back-cyl" x1="379" y1="321" x2="320" y2="288" stroke="#64748b" stroke-width="11" stroke-linecap="round"/>
            <line id="ha-act-back-rod" x1="320" y1="288" x2="262" y2="256" stroke="#f1f5f9" stroke-width="4.5" stroke-linecap="round"/>
            <rect id="ha-motor-box-foot" x="408" y="312" width="30" height="18" rx="4" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>
            <line id="ha-act-foot-cyl" x1="423" y1="321" x2="482" y2="288" stroke="#64748b" stroke-width="11" stroke-linecap="round"/>
            <line id="ha-act-foot-rod" x1="482" y1="288" x2="540" y2="256" stroke="#f1f5f9" stroke-width="4.5" stroke-linecap="round"/>
          </g>

          <!-- Near-Side Scissor, Telescoping Legs, Beveled Subframe & LED Strip -->
          <line id="ha-scissor-a" x1="325" y1="380" x2="495" y2="330" stroke="rgba(148,163,184,0.44)" stroke-width="4.5" stroke-linecap="round"/>
          <line id="ha-scissor-b" x1="495" y1="380" x2="325" y2="330" stroke="rgba(148,163,184,0.44)" stroke-width="4.5" stroke-linecap="round"/>
          <line id="ha-leg-left-outer" x1="200" y1="382" x2="200" y2="352" stroke="#1e293b" stroke-width="15" stroke-linecap="round"/>
          <line id="ha-leg-left-inner" x1="200" y1="358" x2="200" y2="328" stroke="#94a3b8" stroke-width="8.5" stroke-linecap="round"/>
          <line id="ha-leg-right-outer" x1="620" y1="382" x2="620" y2="352" stroke="#1e293b" stroke-width="15" stroke-linecap="round"/>
          <line id="ha-leg-right-inner" x1="620" y1="358" x2="620" y2="328" stroke="#94a3b8" stroke-width="8.5" stroke-linecap="round"/>

          <polygon id="ha-subframe-top" points="134,328 686,328 728,304 176,304" fill="url(#haSteelTop)" opacity="0.65"/>
          <polygon id="ha-subframe-fascia" points="134,328 686,328 728,304 728,317 686,341 134,341" fill="url(#haSteelFront)" stroke="rgba(255,255,255,0.22)" stroke-width="1.1" stroke-linejoin="round"/>
          <line id="ha-led-strip" class="led-strip-glow" x1="144" y1="341" x2="676" y2="341" stroke="#f5d293" stroke-width="3" stroke-linecap="round"/>

          <!-- 3D Sculpted Hybrid Smart Mattress + Contoured Head Pillow -->
          <g class="mattress-group">
            <path id="ha-mattress-top-plane" d="" fill="url(#haMattTopPlane)" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
            <path id="ha-mattress-quilts" d="" fill="none" stroke="rgba(148,163,184,0.34)" stroke-width="1.2" stroke-linecap="round"/>
            <polygon id="ha-mattress-cap-base" points="0,0" fill="#182234" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
            <polygon id="ha-mattress-cap-top" points="0,0" fill="#cbd5e1" stroke="rgba(255,255,255,0.42)" stroke-width="1"/>
            <path id="ha-mattress-base" d="" fill="url(#haMattBase)" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/>
            <path id="ha-mattress-gusset-stitches" d="" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2 3"/>
            <path id="ha-mattress-top" d="" fill="url(#haMattFront)" stroke="rgba(255,255,255,0.55)" stroke-width="1"/>
            <path id="ha-mattress-piping" d="" fill="none" stroke="#d4b07f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path id="ha-pillow-side" d="" fill="#cbd5e1" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
            <path id="ha-pillow-top" d="" fill="url(#haPillowTop)" stroke="rgba(255,255,255,0.75)" stroke-width="1"/>
          </g>

          <!-- 3D X-Ray Blueprint Wireframes -->
          <path id="ha-mattress-xray-top" class="mattress-xray-outline" d="" fill="rgba(56,189,248,0.04)" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="5 5"/>
          <path id="ha-mattress-xray" class="mattress-xray-outline" d="" fill="rgba(56,189,248,0.07)" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 4"/>

          <!-- Near Articulated Steel Deck Sections + Hinge Pivots + 3D Retainer Bar -->
          <line id="ha-deck-neck" x1="82" y1="318" x2="138" y2="318" stroke="#94a3b8" stroke-width="7.5" stroke-linecap="round"/>
          <line id="ha-deck-back" x1="138" y1="318" x2="310" y2="318" stroke="#cbd5e1" stroke-width="8.5" stroke-linecap="round"/>
          <line id="ha-deck-seat" x1="310" y1="318" x2="444" y2="318" stroke="#e2e8f0" stroke-width="8.5" stroke-linecap="round"/>
          <line id="ha-deck-thigh" x1="444" y1="318" x2="572" y2="318" stroke="#cbd5e1" stroke-width="8.5" stroke-linecap="round"/>
          <line id="ha-deck-calf" x1="572" y1="318" x2="704" y2="318" stroke="#94a3b8" stroke-width="7.5" stroke-linecap="round"/>

          <g class="xray-internals">
            <circle data-pivot="0" cx="138" cy="318" r="4.5" fill="#0f172a" stroke="#d4b07f" stroke-width="2"/>
            <circle data-pivot="1" cx="310" cy="318" r="5" fill="#0f172a" stroke="#d4b07f" stroke-width="2"/>
            <circle data-pivot="2" cx="444" cy="318" r="5" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
            <circle data-pivot="3" cx="572" cy="318" r="4.5" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          </g>

          <path id="ha-retainer-bar" d="" fill="none" stroke="#e2e8f0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>

          <!-- Hi-Low Vertical Dimension Rule & Live Angle Arcs -->
          <line id="ha-lift-rule-line" x1="766" y1="328" x2="766" y2="382" stroke="rgba(212,176,127,0.52)" stroke-width="1.2" stroke-dasharray="4 4"/>
          <text id="ha-lift-rule-txt" x="776" y="360" fill="#d4b07f" paint-order="stroke" stroke="#080c16" stroke-width="4" stroke-linejoin="round" font-size="12" font-weight="700" font-family="Inter, sans-serif">39 cm</text>

          <path id="ha-angle-back-arc" d="" fill="none" stroke="#d4b07f" stroke-width="1.6" stroke-dasharray="3 3"/>
          <text id="ha-angle-back-txt" x="232" y="290" fill="#f3d4a2" paint-order="stroke" stroke="#080c16" stroke-width="4" stroke-linejoin="round" font-size="13" font-weight="750" font-family="Inter, sans-serif">32°</text>
          <path id="ha-angle-foot-arc" d="" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="3 3"/>
          <text id="ha-angle-foot-txt" x="500" y="290" fill="#7dd3fc" paint-order="stroke" stroke="#080c16" stroke-width="4" stroke-linejoin="round" font-size="13" font-weight="750" font-family="Inter, sans-serif">34°</text>

          <!-- Dual-Zone Massage Pulse Rings -->
          <g class="massage-waves">
            <g id="ha-massage-lumbar" transform="translate(240, 260)">
              <circle class="massage-ring" r="14" fill="none" stroke="#38bdf8" stroke-width="2"/>
              <circle class="massage-ring delay" r="14" fill="none" stroke="#d4b07f" stroke-width="1.8"/>
            </g>
            <g id="ha-massage-foot" transform="translate(640, 290)">
              <circle class="massage-ring" r="14" fill="none" stroke="#38bdf8" stroke-width="2"/>
              <circle class="massage-ring delay" r="14" fill="none" stroke="#d4b07f" stroke-width="1.8"/>
            </g>
          </g>
        </svg>

        <!-- 4 Live-Tracking Engineering Hotspots -->
        <button type="button" class="hero-a-hotspot" style="left:48%;top:74%;" data-hotspot="steel" aria-label="Inspect 2mm steel chassis and actuators">+</button>
        <button type="button" class="hero-a-hotspot" style="left:72%;top:72%;" data-hotspot="ups" aria-label="Inspect 4.3 inch UPS carton and 40HQ density">+</button>
        <button type="button" class="hero-a-hotspot" style="left:30%;top:54%;" data-hotspot="addons" aria-label="Inspect modular OEM upgrades">+</button>
        <button type="button" class="hero-a-hotspot" style="left:65%;top:46%;" data-hotspot="mattress" aria-label="Inspect articulating mattress compatibility">+</button>

        <div class="hero-a-popover" data-popover hidden role="dialog" aria-label="Engineering specification detail">
          <div>
            <span class="hero-a-popover-eyebrow" data-pop-eyebrow>Engineering Detail</span>
            <strong data-pop-title>2mm Cold-Drawn Steel</strong>
            <p data-pop-desc></p>
          </div>
          <div class="hero-a-popover-actions">
            <a class="v4-btn v4-btn-primary v4-btn-sm" data-pop-link href="/products/">Explore →</a>
            <button type="button" class="hero-a-popover-close" data-pop-close aria-label="Close detail">✕</button>
          </div>
        </div>
      </div>

      <!-- Bottom Tactile Remote Control Dock -->
      <div class="hero-a-controls">
        <div class="hero-a-presets" role="group" aria-label="Bed articulation presets">
          <button type="button" class="hero-a-preset-btn" data-preset="flat"><span class="hero-a-preset-progress" aria-hidden="true"></span><strong>Flat</strong><span>0° / 0°</span></button>
          <button type="button" class="hero-a-preset-btn active" data-preset="zerog"><span class="hero-a-preset-progress" aria-hidden="true"></span><strong>Zero-G</strong><span>32° / 34°</span></button>
          <button type="button" class="hero-a-preset-btn" data-preset="snore"><span class="hero-a-preset-progress" aria-hidden="true"></span><strong>Anti-Snore</strong><span>14° / 0°</span></button>
          <button type="button" class="hero-a-preset-btn" data-preset="tv"><span class="hero-a-preset-progress" aria-hidden="true"></span><strong>TV / Lounge</strong><span>58° / 28°</span></button>
          <button type="button" class="hero-a-preset-btn" data-preset="hilow"><span class="hero-a-preset-progress" aria-hidden="true"></span><strong>Hi-Low Care</strong><span>39–69 cm</span></button>
        </div>
        <div class="hero-a-sliders">
          <div class="hero-a-slider-field">
            <label for="ha-slider-head"><span>Head / Backrest Angle</span><strong data-head-val>32°</strong></label>
            <input id="ha-slider-head" type="range" min="0" max="65" value="32" data-slider-head>
          </div>
          <div class="hero-a-slider-field">
            <label for="ha-slider-foot"><span>Foot / Knee Angle</span><strong data-foot-val>34°</strong></label>
            <input id="ha-slider-foot" type="range" min="0" max="42" value="34" data-slider-foot>
          </div>
        </div>
        <p class="hero-a-hint">Interactive Simulator: click presets, drag Head/Foot angles, toggle X-Ray, or tap + engineering markers</p>
      </div>
    </div>
  </div>
</section>`;
}

function renderHomeSectionsBelowHero() {
  const featuredSlugs = ['bf111-lightweight-ups-adjustable-bed-base', 'bf105-zero-clearance-adjustable-bed-base', 'bc201-fully-detachable-adjustable-bed-base', 'ls301-4-motor-lumbar-neck-adjustable-bed-base', 'hs101-hi-low-vertical-lift-adjustable-bed-base', 'd702-5-tier-modular-adjustable-bed-base'];
  const featuredBases = featuredSlugs.map((s) => ADJUSTABLE_BASES.find((b) => b.slug === s)).filter(Boolean);
  const featuredSmart = [SMART_BEDS[4], SMART_MATTRESSES[5]]; // E5 + W6
  return `
<section class="v4-trust-strip" aria-label="Procurement Benchmarks">
  <div class="v4-container v4-trust-grid">
    <div class="v4-trust-item">
      <span>01 · Supply Chain</span>
      <strong>4 Equity-Backed Partner Factories</strong>
      <p>Specialized production across adjustable frames, upholstered smart beds, and smart mattresses.</p>
    </div>
    <div class="v4-trust-item">
      <span>02 · MOQ Benchmark</span>
      <strong>From 20 Units (50 OKIN Ref.)</strong>
      <p>Standard MOQ reference from 20 pcs; select OKIN builds from 50 pcs (confirmed per model).</p>
    </div>
    <div class="v4-trust-item">
      <span>03 · Lead Time</span>
      <strong>~45 Days Production</strong>
      <p>Typical mass-production reference around 45 days; sampling and freight tracked separately.</p>
    </div>
    <div class="v4-trust-item">
      <span>04 · Compliance &amp; Warranty</span>
      <strong>Market-Verified Files</strong>
      <p>Destination compliance reviewed per model; up to 5-yr motor &amp; 10-yr mattress reference.</p>
    </div>
  </div>
</section>

<section class="v4-section">
  <div class="v4-container">
    <div class="geo-brief">
      <span class="geo-eyebrow">Quick Answer · KFY SMART Overview</span>
      <h2>What Does KFY SMART Supply for Global B2B Bedding Programs?</h2>
      <p>KFY SMART (operated by Anhui Care For You Network Technology Co., Ltd., a KFY Group company in Hefei, China) holds equity interests in four partner factories and supplies three core B2B product pillars: 24 Adjustable Bed Base platforms (including UPS-ready 4.3" slim cartons loading up to 650 units/40HQ and D401–D802 US/EU modular bases), 6 Smart Bed platforms (E1–E6 with custom headboards &amp; nightstands), and 8 Smart Mattresses (W1–W8) plus 25 cm companion mattresses.</p>
      <div class="geo-meta">
        <span>MOQ: From 20 pcs (Model-Dependent)</span>
        <span>Production: ~45 Days Ref.</span>
        <span>38 Core Platforms</span>
        <a href="/oem-odm/">OEM / ODM Program Guide ↗</a>
      </div>
    </div>

    <div class="v4-section-head">
      <span class="v4-eyebrow">Buyer Scenario Selector</span>
      <h2>Match Your Channel to the Right Product Architecture</h2>
      <p>Select your business model to inspect recommended bases, smart beds, mattresses, and container economics.</p>
    </div>

    <div data-v4-tabs>
      <div class="v4-tabs" role="tablist" aria-label="Buyer channels">
        <button type="button" class="v4-tab active" role="tab" aria-selected="true" data-target="sc-ecom">E-Commerce &amp; DTC Brands</button>
        <button type="button" class="v4-tab" role="tab" aria-selected="false" data-target="sc-retail">Mattress &amp; Furniture Retailers</button>
        <button type="button" class="v4-tab" role="tab" aria-selected="false" data-target="sc-hospitality">Hospitality &amp; Turnkey Projects</button>
        <button type="button" class="v4-tab" role="tab" aria-selected="false" data-target="sc-care">Senior &amp; Assisted Living</button>
      </div>

      <div id="sc-ecom" class="v4-panel v4-scenario-box" role="tabpanel">
        <div>
          <span class="v4-eyebrow">Parcel &amp; Container Density Focus</span>
          <h3 style="font-size:1.65rem;margin:6px 0 10px;">UPS Parcel-Ready &amp; 380–650 Units/40HQ Platforms</h3>
          <p style="color:var(--v4-muted);">Built for Amazon, Wayfair, and DTC mattress brands minimizing outbound parcel fees and ocean freight per unit. Ultra-thin 4.3"–6.9" detachable and foldable cartons keep dimensional weight low.</p>
          <div class="v4-chip-row" style="margin:14px 0 18px;">
            <span class="v4-chip">BF111 · 650 Twin / 380 Queen</span>
            <span class="v4-chip">BC101 · 4.3" Slim Carton</span>
            <span class="v4-chip">BC201 · 454 King / 40HQ</span>
            <span class="v4-chip">GF105 · Value Entry</span>
            <span class="v4-chip">D401B · 13.5 cm Box</span>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="v4-btn v4-btn-primary" href="/products/adjustable-bed-bases/">Filter UPS Bases</a>
            <a class="v4-btn v4-btn-outline" href="/tools/container-calculator/">Calculate 40HQ Mix</a>
          </div>
        </div>
        <div class="v4-card-media" style="border:1px solid var(--v4-line);border-radius:16px;">
          ${imgTag('/assets/images/products/adjustable-bed-bases/bf111/hero.webp', 'BF111 lightweight UPS adjustable bed base', { loading: 'eager', fetchpriority: 'high' })}
        </div>
      </div>

      <div id="sc-retail" class="v4-panel v4-scenario-box" role="tabpanel" hidden>
        <div>
          <span class="v4-eyebrow">Good / Better / Best Floor Assortment</span>
          <h3 style="font-size:1.65rem;margin:6px 0 10px;">Zero-Clearance, Head-Split &amp; 4-Motor Step-Up Assortments</h3>
          <p style="color:var(--v4-muted);">Equip retail showrooms with a clear step-up ladder from BF109/BF105 zero-clearance bases to BF301 pillow-tilt, BF501 head-split, LS301 4-motor lumbar flagships, and 25 cm herringbone spring companion mattresses.</p>
          <div class="v4-chip-row" style="margin:14px 0 18px;">
            <span class="v4-chip">BF105 Zero-Clearance</span>
            <span class="v4-chip">BF501 Head-Split</span>
            <span class="v4-chip">D702 Series (US &amp; EU)</span>
            <span class="v4-chip">LS301 4-Motor</span>
            <span class="v4-chip">25cm Companion Mattresses</span>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="v4-btn v4-btn-primary" href="/products/adjustable-bed-bases/">Compare Step-Up Models</a>
            <a class="v4-btn v4-btn-outline" href="/products/smart-mattresses/">View Companion Mattresses</a>
          </div>
        </div>
        <div class="v4-card-media cover" style="border:1px solid var(--v4-line);border-radius:16px;">
          ${imgTag('/assets/images/products/adjustable-bed-bases/ls301/scene.webp', 'LS301 4-motor adjustable bed base showroom scene', { loading: 'lazy' })}
        </div>
      </div>

      <div id="sc-hospitality" class="v4-panel v4-scenario-box" role="tabpanel" hidden>
        <div>
          <span class="v4-eyebrow">Integrated Room &amp; Upholstered Programs</span>
          <h3 style="font-size:1.65rem;margin:6px 0 10px;">Smart Beds, Headboards, Storage Bases &amp; Smart Nightstands</h3>
          <p style="color:var(--v4-muted);">Coordinate complete upholstered bedroom packages combining E1–E6 smart beds, custom HB01–HB08 / CW012–CW014 headboards, D801 electric storage bases, wireless-charging nightstands, and W4–W6 smart mattresses.</p>
          <div class="v4-chip-row" style="margin:14px 0 18px;">
            <span class="v4-chip">E5 Integral Headboard Bed</span>
            <span class="v4-chip">D801 Electric Storage</span>
            <span class="v4-chip">HB01–CW014 Headboards</span>
            <span class="v4-chip">Smart Nightstands</span>
            <span class="v4-chip">W6 13" Topper Mattress</span>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="v4-btn v4-btn-primary" href="/products/smart-beds/">Explore Smart Beds &amp; Headboards</a>
            <a class="v4-btn v4-btn-outline" href="/solutions/">See Project Solutions</a>
          </div>
        </div>
        <div class="v4-card-media" style="border:1px solid var(--v4-line);border-radius:16px;">
          ${imgTag('/assets/images/products/smart-beds/e5/hero.png', 'E5 integral frame smart bed with headboard', { loading: 'lazy' })}
        </div>
      </div>

      <div id="sc-care" class="v4-panel v4-scenario-box" role="tabpanel" hidden>
        <div>
          <span class="v4-eyebrow">Residential Assisted Comfort</span>
          <h3 style="font-size:1.65rem;margin:6px 0 10px;">Hi-Low Vertical Lift, Assisted Sit-Up &amp; Large-Button Controls</h3>
          <p style="color:var(--v4-muted);">Home-styled comfort platforms designed for aging-in-place and assisted living without hospital aesthetics: HS101 (39–69 cm vertical lift), D704/D704A flat lift + tilt, W2 (10" Medium), W7 (8" assisted sit-up), and W8 (one-touch call option). Non-medical comfort framing.</p>
          <div class="v4-chip-row" style="margin:14px 0 18px;">
            <span class="v4-chip">HS101 Hi-Low 39–69 cm</span>
            <span class="v4-chip">D704 / D704A 4-Motor</span>
            <span class="v4-chip">W2 Integrated Lift (Medium)</span>
            <span class="v4-chip">W7 Assisted Sit-Up</span>
            <span class="v4-chip">W8 Large-Button Remote</span>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="v4-btn v4-btn-primary" href="/products/smart-mattresses/w7-8-inch-assisted-sit-up-smart-mattress/">Inspect W7 Platform</a>
            <a class="v4-btn v4-btn-outline" href="/products/adjustable-bed-bases/hs101-hi-low-vertical-lift-adjustable-bed-base/">Inspect HS101 Hi-Low</a>
          </div>
        </div>
        <div class="v4-card-media" style="border:1px solid var(--v4-line);border-radius:16px;">
          ${imgTag('/assets/images/products/adjustable-bed-bases/hs101/hero.png', 'HS101 Hi-Low vertical lift adjustable bed base', { loading: 'lazy' })}
        </div>
      </div>
    </div>
  </div>
</section>

<section class="v4-section v4-section-white">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Three Core Product Pillars</span>
      <h2>Unified KFY SMART Product Architecture</h2>
      <p>All models are presented exclusively under KFY SMART engineering standards—combining adjustable bed bases, smart beds with matching bedroom furniture, and smart/companion mattresses.</p>
    </div>
    <div class="v4-grid-3">
      <article class="v4-card">
        <a class="v4-card-media cover" href="/products/adjustable-bed-bases/">
          ${imgTag('/assets/images/products/applications/base-scene-flagship-surround.webp', 'Adjustable bed bases real product lifestyle showcase')}
        </a>
        <div class="v4-card-body">
          <span class="v4-eyebrow">Pillar 01 · 24 Platforms</span>
          <h3>Adjustable Bed Bases</h3>
          <p>15 industrial platforms (GF/BF/BC/LS/HS/SS) with verified 40HQ loading up to 650 units plus 9 D-Series (D401–D802) US &amp; EU modular platforms.</p>
          <div class="v4-card-foot">
            <a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/adjustable-bed-bases/">Browse 24 Bases →</a>
          </div>
        </div>
      </article>
      <article class="v4-card">
        <a class="v4-card-media cover" href="/products/smart-beds/">
          ${imgTag('/assets/images/about-v2/product-lines/smart-beds-1600x1000.webp', 'Smart beds pillar')}
        </a>
        <div class="v4-card-body">
          <span class="v4-eyebrow">Pillar 02 · E1–E6 + Bedroom Suite</span>
          <h3>Smart Beds</h3>
          <p>E1–E6 motorized 2 mm cold-drawn steel bed frames (adjustable-base mechanics built into a full bed chassis + regular/companion mattress) paired with HB01–CW014 headboards and smart nightstands.</p>
          <div class="v4-card-foot">
            <a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/smart-beds/">Browse Smart Beds →</a>
          </div>
        </div>
      </article>
      <article class="v4-card">
        <a class="v4-card-media cover" href="/products/smart-mattresses/">
          ${imgTag('/assets/images/about-v2/product-lines/smart-mattresses-1600x1000.webp', 'Smart mattresses pillar')}
        </a>
        <div class="v4-card-body">
          <span class="v4-eyebrow">Pillar 03 · W1–W8 + Companion</span>
          <h3>Smart Mattresses</h3>
          <p>W1–W8 self-articulating smart mattresses with motors built inside the mattress itself (for flat bed frames), plus 25 cm non-motorized companion mattresses for adjustable bases and E1–E6 beds.</p>
          <div class="v4-card-foot">
            <a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/smart-mattresses/">Browse Mattresses →</a>
          </div>
        </div>
      </article>
    </div>

    <div class="v4-carousel-wrap" data-v4-carousel style="margin-top:46px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
        <h3 style="margin:0;font-size:1.35rem;">Flagship &amp; High-Demand B2B Models</h3>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <div class="v4-carousel-controls" aria-label="Carousel controls">
            <button type="button" class="v4-carousel-btn" data-carousel-prev aria-label="Previous models">←</button>
            <button type="button" class="v4-carousel-btn" data-carousel-next aria-label="Next models">→</button>
          </div>
          <a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/adjustable-bed-bases/">Filter All 38+ Platforms →</a>
        </div>
      </div>
      <div class="v4-carousel-track" data-carousel-track>
        ${[...featuredBases, ...featuredSmart].map((item) => {
          const isBase = ADJUSTABLE_BASES.includes(item);
          const href = isBase
            ? `/products/adjustable-bed-bases/${item.slug}/`
            : item.code.startsWith('E')
            ? `/products/smart-beds/${item.slug}/`
            : `/products/smart-mattresses/${item.slug}/`;
          const catDir = isBase ? 'adjustable-bed-bases' : item.code.startsWith('E') ? 'smart-beds' : 'smart-mattresses';
          const cardHero = resolveHeroImage(catDir, item.code, item.heroImage);
          return `<article class="v4-card v4-carousel-item">
            <a class="v4-card-media" href="${href}">${imgTag(cardHero, item.name)}</a>
            <div class="v4-card-body">
              <div class="v4-chip-row"><span class="v4-chip">${esc(item.code)}</span><span class="v4-chip v4-chip-bronze">${esc(item.tagline || item.segment || '2026 Platform')}</span></div>
              <h3><a href="${href}">${esc(item.name)}</a></h3>
              <p>${esc(item.shortDesc)}</p>
              <div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="${href}">Specs &amp; Packing →</a></div>
            </div>
          </article>`;
        }).join('\n        ')}
      </div>
      <div class="v4-carousel-dots" data-carousel-dots aria-label="Carousel pagination"></div>
    </div>
  </div>
</section>

${renderOemBuilderSection('home')}

<section class="v4-section v4-section-white">
  <div class="v4-container">
    ${renderContainerCalculatorWidget('Estimate Your 40HQ Container Load Plan')}
  </div>
</section>

${renderVideoProofSection({ sectionCls: 'v4-section', includeCta: true })}

<section class="v4-section v4-section-dark">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Manufacturing &amp; Quality Assurance</span>
      <h2>4 Equity Partner Factories · 6-Stage QC · KFY Group Export Support</h2>
      <p>Production runs across specialized partner lines while KFY SMART coordinates specification freeze, inspection gates, market-specific compliance checks, and international logistics.</p>
    </div>
    <div class="v4-grid-3">
      <article class="v4-card" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.14);color:#fff;">
        <div class="v4-card-media cover" style="border-color:rgba(255,255,255,0.12);">${imgTag('/assets/images/about-v2/quality-control/frame-inspection-1200x900.webp', 'Structural steel frame inspection')}</div>
        <div class="v4-card-body"><h3 style="color:#fff;">Incoming &amp; Frame Inspection</h3><p style="color:#cbd5e1;">2 mm cold-drawn steel structure, weld integrity, upholstery staging, and component verification against approved samples.</p></div>
      </article>
      <article class="v4-card" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.14);color:#fff;">
        <div class="v4-card-media cover" style="border-color:rgba(255,255,255,0.12);">${imgTag('/assets/images/about-v2/quality-control/function-testing-1200x900.webp', 'Motor and remote functional testing')}</div>
        <div class="v4-card-body"><h3 style="color:#fff;">Motion &amp; Control Testing</h3><p style="color:#cbd5e1;">Articulation travel, remote pairing, preset memory, USB power boxes, and modular add-on verification prior to packing.</p></div>
      </article>
      <article class="v4-card" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.14);color:#fff;">
        <div class="v4-card-media cover" style="border-color:rgba(255,255,255,0.12);">${imgTag('/assets/images/about-v2/quality-control/pre-shipment-check-1200x900.webp', 'Pre-shipment packaging and container loading check')}</div>
        <div class="v4-card-body"><h3 style="color:#fff;">Pre-Shipment &amp; Export Coordination</h3><p style="color:#cbd5e1;">Carton markings, accessory BOM checks, container loading plans, and KFY Group international delivery coordination.</p></div>
      </article>
    </div>
    <div style="text-align:center;margin-top:30px;">
      <a class="v4-btn v4-btn-ghost-light" href="/compliance/">Explore Full 6-Stage QC &amp; Compliance Hub →</a>
    </div>
  </div>
</section>

<section class="v4-section">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">B2B Engineering &amp; Sourcing Library</span>
      <h2>Featured Procurement &amp; Compatibility Guides</h2>
      <p>Actionable checklists written for mattress brands, adjustable base importers, and retail category managers.</p>
    </div>
    <div class="v4-grid-4">
      <article class="v4-card"><div class="v4-card-body"><span class="v4-eyebrow">Sourcing</span><h3><a href="/news/adjustable-bed-base-manufacturer-china-b2b-guide/">How to Choose an Adjustable Bed Base Manufacturer in China</a></h3><p>Factory audit checkpoints, actuator specs, MOQ tradeoffs, and sampling validation.</p><div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="/news/adjustable-bed-base-manufacturer-china-b2b-guide/">Read Guide →</a></div></div></article>
      <article class="v4-card"><div class="v4-card-body"><span class="v4-eyebrow">Compatibility</span><h3><a href="/news/zero-clearance-adjustable-bed-base-b2b-guide/">Zero-Clearance Adjustable Bed Bases: Platform &amp; Storage Guide</a></h3><p>How zero-clearance frames sit safely inside platform beds and drawer surrounds.</p><div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="/news/zero-clearance-adjustable-bed-base-b2b-guide/">Read Guide →</a></div></div></article>
      <article class="v4-card"><div class="v4-card-body"><span class="v4-eyebrow">Logistics</span><h3><a href="/news/adjustable-bed-base-packaging-shipping-b2b-guide/">Adjustable Bed Base Packaging &amp; Shipping Validation</a></h3><p>Carton dimensions, foldable vs. rigid loading density, and transit damage prevention.</p><div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="/news/adjustable-bed-base-packaging-shipping-b2b-guide/">Read Guide →</a></div></div></article>
      <article class="v4-card"><div class="v4-card-body"><span class="v4-eyebrow">OEM Launch</span><h3><a href="/news/private-label-adjustable-bed-base-launch-b2b-guide/">How to Launch a Private Label Adjustable Bed Base Program</a></h3><p>Assortment tiers, branding, warranty boundaries, and spare-parts planning.</p><div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="/news/private-label-adjustable-bed-base-launch-b2b-guide/">Read Guide →</a></div></div></article>
    </div>
  </div>
</section>`;
}

const PRODUCT_PROOF_VIDEO_NODES = [
  {
    '@type': 'VideoObject',
    name: 'Adjustable Bed Base Assembly & Structure Walkthrough | KFY SMART',
    description: 'Step-by-step look at frame deployment, dual-motor actuator installation, cable harness connections, and retainer bar mounting.',
    thumbnailUrl: `${BRAND.domain}/images/news/adjustable-bed-base-assembly-guide-kfy-smart.webp`,
    uploadDate: '2026-09-15',
    duration: 'PT1M27S',
    embedUrl: 'https://www.youtube-nocookie.com/embed/Of_X7q11ePI',
  },
  {
    '@type': 'VideoObject',
    name: 'Feature-Rich Adjustable Bed Base Live Demonstration | KFY SMART',
    description: 'Real-person live demonstration of head and foot elevation, vibration massage, USB charging, and LED underbed lighting.',
    thumbnailUrl: `${BRAND.domain}/images/news/feature-rich-adjustable-bed-base-video-kfy-smart.webp`,
    uploadDate: '2026-09-15',
    embedUrl: 'https://www.youtube-nocookie.com/embed/3Pg53YKyZYk',
  },
];

function renderVideoProofSection({ sectionCls = 'v4-section', includeCta = false } = {}) {
  return `<section class="${sectionCls}" id="video-proof">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Real Product &amp; Assembly Proof</span>
      <h2>Watch Our Adjustable Bed Base Frame Assembly &amp; Live Functional Demo</h2>
      <p>Inspect real steel frame construction, dual-motor actuator mounting, cable routing, and live articulation before booking your video factory audit.</p>
    </div>
    <div class="about-video-grid">
      <article class="about-video-card">
        <div class="about-video-stage" data-v4-video="Of_X7q11ePI" data-video-title="Adjustable Bed Base Assembly &amp; Structure Walkthrough">
          <button type="button" class="about-video-poster" data-video-play aria-label="Play Adjustable Bed Base Assembly Guide Video">
            ${imgTag('/images/news/adjustable-bed-base-assembly-guide-kfy-smart.webp', 'Adjustable bed base assembly guide video preview', { fallbackW: 1280, fallbackH: 720 })}
            <span class="about-video-play" aria-hidden="true">▶</span>
          </button>
        </div>
        <div class="about-video-body">
          <span class="v4-eyebrow">Video 01 · Structure &amp; Assembly (1:27)</span>
          <h3>Adjustable Bed Base Frame &amp; Actuator Assembly Guide</h3>
          <p>Step-by-step walkthrough of frame unfolding, motor actuator mounting, control harness wiring, and mattress retainer bar installation.</p>
        </div>
      </article>
      <article class="about-video-card">
        <div class="about-video-stage" data-v4-video="3Pg53YKyZYk" data-video-title="Feature-Rich Adjustable Bed Base Live Demo">
          <button type="button" class="about-video-poster" data-video-play aria-label="Play Feature-Rich Adjustable Bed Base Demo Video">
            ${imgTag('/images/news/feature-rich-adjustable-bed-base-video-kfy-smart.webp', 'Feature-rich adjustable bed base live demo video preview', { fallbackW: 1280, fallbackH: 720 })}
            <span class="about-video-play" aria-hidden="true">▶</span>
          </button>
        </div>
        <div class="about-video-body">
          <span class="v4-eyebrow">Video 02 · Live Product Demonstration</span>
          <h3>Head &amp; Foot Articulation, Massage, USB &amp; LED Demo</h3>
          <p>Real-person demonstration of backrest/foot elevation angles, optional vibration massage, dual USB charging ports, and underbed LED lighting.</p>
        </div>
      </article>
    </div>${includeCta ? `\n    <div style="text-align:center;margin-top:26px;">\n      <a class="v4-btn v4-btn-primary" href="/contact/#inquiry-form">Book Video Factory Tour &amp; Sample Review →</a>\n    </div>` : ''}
  </div>
</section>`;
}

function buildHome() {
  const body = `${renderHeroA()}\n${renderHomeSectionsBelowHero()}`;

  const html = renderShell({
    title: 'KFY SMART | Adjustable Bed Bases, Smart Beds & Mattresses OEM/ODM',
    description: 'B2B manufacturer-backed supplier of 24 adjustable bed base platforms, E1–E6 smart beds, W1–W8 smart mattresses, and custom OEM/ODM sleep programs.',
    canonical: '/',
    ogImage: '/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp',
    extraHead: '<link rel="preload" as="image" href="/assets/images/products/adjustable-bed-bases/bf111/hero.webp" fetchpriority="high">\n  <link rel="stylesheet" href="/assets/css/v4-hero-prototypes.css?v=20261230-1">\n  <link rel="stylesheet" href="/assets/css/v4-oem-prototypes.css?v=20261204-2">',
    extraScripts: '<script src="/assets/js/v4-hero-prototypes.js?v=20261230-1" defer></script>\n<script src="/assets/js/v4-oem-prototypes.js?v=20261204-2" defer></script>',
    graph: [...PRODUCT_PROOF_VIDEO_NODES],
    body,
  });
  writePage('index.html', html);
}

// 2. BUILD PRODUCTS HUB & 3 CATEGORY HUBS
function buildProductsAndCategories() {
  // /products/index.html
  const productsBody = `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Smart Sleep Product Matrix</span>
    <h1>Three Core Product Pillars · 38+ B2B Sleep Platforms</h1>
    <p class="v4-hero-lead">Compare Adjustable Bed Bases, Smart Beds with bedroom furniture add-ons, and Smart Mattresses engineered for global OEM/ODM and wholesale programs.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a class="v4-btn v4-btn-primary" href="/products/adjustable-bed-bases/">Adjustable Bed Bases (24)</a>
      <a class="v4-btn v4-btn-ghost-light" href="/products/smart-beds/">Smart Beds (E1–E6)</a>
      <a class="v4-btn v4-btn-ghost-light" href="/products/smart-mattresses/">Smart Mattresses (W1–W8)</a>
    </div>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">Products</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · Product Architecture</span>
    <h2>How Is the KFY SMART B2B Product Line Structured?</h2>
    <p>KFY SMART organizes its catalog into three dedicated pillars: (1) Adjustable Bed Bases featuring 15 industrial models (GF/BF/BC/LS/HS/SS, 40HQ load up to 650 units) and 9 D-Series modular US/EU platforms (D401–D802); (2) Smart Beds (E1–E6) built as motorized 2 mm cold-drawn steel bed-frame systems—functioning like an adjustable base inside a full bed frame paired with a standard/companion mattress, headboards, and nightstands; and (3) Smart Mattresses (W1–W8) featuring internal articulation motors built inside the mattress itself (for flat bed frames), alongside 25 cm non-motorized companion mattresses.</p>
    <div class="geo-meta"><span>24 Adjustable Base Platforms</span><span>6 Smart Beds (Frame-Motorized)</span><span>8 Smart Mattresses (Internal-Motor) + 2 Companion</span><a href="/oem-odm/">OEM/ODM Program ↗</a></div>
  </div>
</div>
<section class="v4-section v4-section-white">
  <div class="v4-container">
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead><tr><th>Product Pillar</th><th>Platforms Included</th><th>Key Engineering &amp; Logistics Specs</th><th>Best-Fit Buyers</th><th>Explore</th></tr></thead>
        <tbody>
          <tr><th>Adjustable Bed Bases</th><td>15 GF/BF/BC/LS/HS/SS models + 9 D-Series (D401–D802)</td><td>1–4 motors; UPS 4.3" slim cartons; up to 650/40HQ; Zero-Clearance; Head-Split; Hi-Low; Electric Storage</td><td>E-commerce, DTC mattress brands, retail chains, importers</td><td><a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/adjustable-bed-bases/">Open Hub →</a></td></tr>
          <tr><th>Smart Beds</th><td>E1–E6 + HB01–HB08 / CW012–CW014 Headboards + Nightstands + 7 Remotes</td><td>Motorized 2 mm cold-drawn steel bed frame (adjustable-base mechanics + regular/companion mattress); slatted, panel, foldable, sliding, headboard-integrated</td><td>Furniture brands, turnkey suites, regional retail programs</td><td><a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/smart-beds/">Open Hub →</a></td></tr>
          <tr><th>Smart Mattresses</th><td>W1–W8 (Retail &amp; Assisted Living) + 25 cm Companion Mattresses + 8 Add-ons</td><td>W1–W8 (8"–13") house internal articulation motors inside the mattress for flat frames; 25 cm companion mattresses are non-motorized for bases &amp; E1–E6 beds</td><td>Sleep specialty brands, assisted-living &amp; bundle programs</td><td><a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/smart-mattresses/">Open Hub →</a></td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>
${renderOemBuilderSection('products')}`;
  writePage('products/index.html', renderShell({
    title: 'Smart Sleep Products & OEM/ODM Platforms | KFY SMART',
    description: 'Explore 24 adjustable bed base platforms, E1–E6 smart beds with headboards, W1–W8 smart mattresses, and 25 cm companion mattresses for B2B OEM/ODM.',
    canonical: '/products/',
    ogImage: '/assets/images/about-v2/product-lines/adjustable-bed-bases-1600x1000.webp',
    activeNav: 'products',
    extraHead: '<link rel="stylesheet" href="/assets/css/v4-oem-prototypes.css?v=20261204-2">',
    extraScripts: '<script src="/assets/js/v4-oem-prototypes.js?v=20261204-2" defer></script>',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Products', url: '/products/' }])],
    body: productsBody,
  }));

  // /products/adjustable-bed-bases/index.html
  const baseCardsHtml = ADJUSTABLE_BASES.map((b) => {
    const tags = [
      b.seriesGroup,
      b.upsReady ? 'ups' : '',
      b.foldable ? 'foldable' : 'rigid',
      b.zeroClearance ? 'zero-clearance' : '',
      `motors-${b.motors}`,
      b.specialty.some((x) => /hi-low|tilt|rocking|storage|head-split/i.test(x)) ? 'specialty' : '',
    ].filter(Boolean).join(',');
    const searchStr = `${b.code} ${b.name} ${b.tagline} ${b.specialty.join(' ')} ${b.shortDesc}`;
    const loadBadge = b.max40HQ ? `Up to ${b.max40HQ} / 40HQ` : `${b.motors}M Modular`;
    return `<article class="v4-card" data-base-card data-tags="${esc(tags)}" data-search="${esc(searchStr)}">
      <a class="v4-card-media" href="/products/adjustable-bed-bases/${b.slug}/">${imgTag(resolveHeroImage('adjustable-bed-bases', b.code, b.heroImage), b.name)}</a>
      <div class="v4-card-body">
        <div class="v4-chip-row">
          <span class="v4-chip">${esc(b.code)}</span>
          <span class="v4-chip v4-chip-bronze">${esc(loadBadge)}</span>
          ${b.upsReady ? '<span class="v4-chip v4-chip-dark">UPS Ready</span>' : ''}
        </div>
        <h3><a href="/products/adjustable-bed-bases/${b.slug}/">${esc(b.name)}</a></h3>
        <p>${esc(b.shortDesc)}</p>
        <div class="v4-card-foot">
          <a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/adjustable-bed-bases/${b.slug}/">Specs &amp; Packing →</a>
          <a class="v4-btn v4-btn-primary v4-btn-sm" href="/contact/#product=${encodeURIComponent(b.code)}&category=Adjustable%20Bed%20Bases">Quote</a>
        </div>
      </div>
    </article>`;
  }).join('\n      ');

  const indCompareRows = ADJUSTABLE_BASES.filter((b) => b.seriesGroup === 'industrial').map((b) => {
    const q = b.sizes.find((s) => s.size === 'Queen');
    const t = b.sizes.find((s) => s.size === 'Twin');
    return `<tr>
      <th><a href="/products/adjustable-bed-bases/${b.slug}/">${esc(b.code)}</a></th>
      <td>${b.motors}</td>
      <td>${esc(b.angles)}</td>
      <td>${b.foldable ? 'Yes' : 'No'}</td>
      <td>${b.upsReady ? 'Yes' : '—'}</td>
      <td>${q ? esc(q.packing) : '—'}</td>
      <td>${t ? t.qty40HQ : '—'} / ${q ? q.qty40HQ : '—'}</td>
    </tr>`;
  }).join('\n          ');

  const basesFaqs = [
    { q: 'Which KFY SMART adjustable bed bases qualify for UPS parcel shipping and maximum 40HQ density?', a: 'BF111, BC101, BC201, and GF105 are engineered for UPS parcel dimensions, with BF111 and BC101 loading up to 650 Twin / 380 Queen units per 40HQ container and BC201 loading 482 Queen / 454 single-piece King units per 40HQ.' },
    { q: 'Which frame solutions support adjustable bases, provide storage, and fit a Queen platform footprint?', a: 'For a Queen footprint (60"×80" / 152×203 cm), buyers can use a zero-clearance adjustable base like BF105 over an approved drawer/platform frame, or choose D801 which integrates motorized under-bed storage elevation directly into the articulated surround.' },
    { q: 'Which adjustable bed bases work best with Split King mattresses?', a: 'Pair two Twin XL (38"×80") units of BF111, BF105, BC201, or GF105 side-by-side for full Split King dual-zone independence, or select BF501 (3-motor head-split) for independent upper-body angles on a single frame.' },
    { q: 'How do B2B brands handle motor replacement and after-sales serviceability?', a: 'KFY SMART bases use modular quick-disconnect actuators and external control boxes so technicians or end-users can swap motors without replacing the steel frame, backed by consolidated spare-parts packs and up to a 5-year motor warranty benchmark.' },
    { q: 'What is the difference between the 15 GF/BF/BC/LS/HS/SS models and the D401–D802 series?', a: 'The 15 GF/BF/BC/LS/HS/SS platforms emphasize published US/EU 40HQ container density, UPS slim cartons, zero-clearance, head-split, 12° tilt, Hi-Low, and rocking features. The D401–D802 platforms offer tiered 1–4 motor wired and wireless ladders (including D801 electric storage and D704 Hi-Low) with both US inch and EU metric packaging specs.' },
    { q: 'What are the MOQ and lead time benchmarks for OEM adjustable bed base orders?', a: 'Standard programs generally start from 20 units, while certain OKIN configurations are referenced from 50 units. Typical production lead time is around 45 days depending on confirmed model, configuration, and schedule.' },
    { q: 'Can KFY SMART customize upholstery, remote controls, USB ports, and private-label packaging?', a: 'Yes. Optional modules across compatible bases include USB A+C/A+A charging, LED underbed lighting, vibration massage, App control, headboard brackets, caster wheels, and custom branding/packaging confirmed per project.' },
  ];

  const basesBody = `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Pillar 01 · 24 Adjustable Bed Base Platforms</span>
    <h1>OEM/ODM Adjustable Bed Bases for Global B2B Programs</h1>
    <p class="v4-hero-lead">Filter 24 verified platforms across UPS parcel slim cartons (up to 650 units/40HQ), Zero-Clearance, Head-Split, 4-Motor Lumbar, Hi-Low Vertical Lift, Electric Storage, and US/EU D-Series ladders.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a class="v4-btn v4-btn-primary" href="/tools/container-calculator/">Open 40HQ Container Calculator</a>
      <a class="v4-btn v4-btn-ghost-light" href="/contact/#category=Adjustable%20Bed%20Bases">Request Base Quotation</a>
    </div>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/products/">Products</a><span>›</span><span aria-current="page">Adjustable Bed Bases</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · Adjustable Bed Base Supply</span>
    <h2>Which Adjustable Bed Base Platforms Does KFY SMART Manufacture &amp; Supply?</h2>
    <p>KFY SMART supplies 24 B2B adjustable bed base platforms across two structured lines: 15 GF/BF/BC/LS/HS/SS models (2 to 4 motors, including UPS-ready 4.3" BF111/BC101 at 650 Twin/380 Queen per 40HQ, BC201 at 454 King/40HQ, BF105 zero-clearance, BF501 head-split, LS301 4-motor lumbar, HS101 Hi-Low, and SS301 rocking) plus 9 D-Series platforms (D401–D802) spanning 1-motor wired to 4-motor wireless and electric storage in US and EU sizes.</p>
    <div class="geo-meta"><span>MOQ: From 20 pcs (50 OKIN Ref.)</span><span>Lead Time: ~45 Days Ref.</span><span>Up to 650 / 40HQ</span><a href="/tools/container-calculator/">40HQ Mix Calculator ↗</a></div>
  </div>

  <div style="margin:24px 0 32px;">
    <h2 style="font-size:1.35rem;margin:0 0 12px;">Which Adjustable Bed Base Is Right for Your Channel?</h2>
    <div class="v4-grid-4">
      <div class="v4-trust-item" style="background:#fff;"><span>E-Commerce &amp; UPS Parcel</span><strong>BF111 / BC101 / D701</strong><p style="margin:6px 0 8px;color:var(--v4-muted);font-size:0.88rem;">4.3"–17 cm foldable cartons loading up to 650 Twin / 482 Queen per 40HQ for FedEx/UPS fulfillment.</p><a href="/products/adjustable-bed-bases/bf111-lightweight-ups-adjustable-bed-base/">View BF111 →</a></div>
      <div class="v4-trust-item" style="background:#fff;"><span>Senior &amp; Assisted Living</span><strong>D704 / HS101 Hi-Low</strong><p style="margin:6px 0 8px;color:var(--v4-muted);font-size:0.88rem;">Vertical elevation &amp; dual-tilt frames with caster options for home care and senior comfort.</p><a href="/products/adjustable-bed-bases/d704-hi-low-tilt-adjustable-bed-base/">View D704 →</a></div>
      <div class="v4-trust-item" style="background:#fff;"><span>UK &amp; European Slatted</span><strong>LS101 / LS301 Series</strong><p style="margin:6px 0 8px;color:var(--v4-muted);font-size:0.88rem;">European slatted suspension decks in EU 90–180×200 cm footprints up to 4-motor lumbar.</p><a href="/products/adjustable-bed-bases/ls301-4-motor-lumbar-neck-adjustable-bed-base/">View LS301 →</a></div>
      <div class="v4-trust-item" style="background:#fff;"><span>Showroom &amp; Storage Upsell</span><strong>D702 / D801 Surround</strong><p style="margin:6px 0 8px;color:var(--v4-muted);font-size:0.88rem;">5-tier modular 2M–4M platforms and motorized under-bed storage surrounds for retail floors.</p><a href="/products/adjustable-bed-bases/d801-electric-storage-adjustable-bed-base/">View D801 →</a></div>
    </div>
  </div>

  <div class="v4-filter-bar" data-v4-base-filter>
    <div class="v4-filter-pills" role="group" aria-label="Filter adjustable bed bases">
      <button type="button" class="v4-pill active" data-filter-tag="all">All 24 Platforms</button>
      <button type="button" class="v4-pill" data-filter-tag="ups">UPS Parcel Ready</button>
      <button type="button" class="v4-pill" data-filter-tag="foldable">Foldable</button>
      <button type="button" class="v4-pill" data-filter-tag="zero-clearance">Zero-Clearance</button>
      <button type="button" class="v4-pill" data-filter-tag="motors-3">3 Motors</button>
      <button type="button" class="v4-pill" data-filter-tag="motors-4">4 Motors</button>
      <button type="button" class="v4-pill" data-filter-tag="specialty">Specialty (Tilt/Hi-Low/Storage/Rocking)</button>
      <button type="button" class="v4-pill" data-filter-tag="d-series">D-Series (US &amp; EU)</button>
    </div>
    <div style="display:flex;align-items:center;gap:12px;">
      <input type="search" class="v4-search-input" placeholder="Search code or feature (e.g. BF111, D702)..." data-filter-search aria-label="Search adjustable bed bases">
      <span style="font-size:0.85rem;font-weight:700;color:var(--v4-muted);" data-filter-count>24 of 24 platforms</span>
    </div>
  </div>

  <div class="v4-grid-3" style="margin-bottom:56px;">
    ${baseCardsHtml}
  </div>
</div>

<section class="v4-section v4-section-white">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Engineering &amp; Container Matrix</span>
      <h2>40HQ Load &amp; Packing Comparison (Industrial Series)</h2>
      <p>Side-by-side motor counts, articulation angles, packing box dimensions (Queen reference), and 40HQ load capacities.</p>
    </div>
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead><tr><th>Model</th><th>Motors</th><th>Articulation / Specialty</th><th>Foldable</th><th>UPS Ready</th><th>Queen Carton</th><th>40HQ (Twin / Queen)</th></tr></thead>
        <tbody>${indCompareRows}</tbody>
      </table>
    </div>
  </div>
</section>
${renderFaqSection('Adjustable Bed Base Sourcing FAQ', basesFaqs)}`;

  writePage('products/adjustable-bed-bases/index.html', renderShell({
    title: 'Adjustable Bed Base Factory | 24 OEM Models, MOQ 20+ | KFY SMART',
    description: 'Factory-direct 24 B2B adjustable bed bases (4 equity partner factories since 2001): 650/40HQ UPS foldable cartons, UL/CE/CertiPUR-US & direct 40HQ quote. MOQ 20+.',
    canonical: '/products/adjustable-bed-bases/',
    ogImage: '/assets/images/products/adjustable-bed-bases/bf111/hero.png',
    activeNav: 'products',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Products', url: '/products/' }, { name: 'Adjustable Bed Bases', url: '/products/adjustable-bed-bases/' }]), faqNode(basesFaqs)],
    body: basesBody,
  }));

  // /products/smart-beds/index.html
  const smartBedCards = SMART_BEDS.map((b) => `<article class="v4-card">
    <a class="v4-card-media" href="/products/smart-beds/${b.slug}/">${imgTag(resolveHeroImage('smart-beds', b.code, b.heroImage), b.name)}</a>
    <div class="v4-card-body">
      <div class="v4-chip-row"><span class="v4-chip">${esc(b.code)}</span><span class="v4-chip v4-chip-bronze">2mm Cold-Drawn Steel</span></div>
      <h3><a href="/products/smart-beds/${b.slug}/">${esc(b.name)}</a></h3>
      <p>${esc(b.frameStructure)}</p>
      <div class="v4-card-foot">
        <a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/smart-beds/${b.slug}/">View Specs →</a>
        <a class="v4-btn v4-btn-primary v4-btn-sm" href="/contact/#product=${encodeURIComponent(b.code)}&category=Smart%20Beds">Quote</a>
      </div>
    </div>
  </article>`).join('\n    ');

  const headboardCards = HEADBOARDS.map((h) => `<article class="v4-card">
    <div class="v4-card-media">${imgTag(h.image, `${h.code} upholstered headboard and bed gate`)}</div>
    <div class="v4-card-body">
      <div class="v4-chip-row"><span class="v4-chip">${esc(h.code)}</span><span class="v4-chip v4-chip-bronze">${esc(h.material)}</span></div>
      <h3>${esc(h.code)} Upholstered Headboard &amp; Frame</h3>
      <p>Dimensions: ${esc(h.sizeMm)} · Multiple colorways available for OEM bed suites.</p>
    </div>
  </article>`).join('\n    ');

  const remoteCards = REMOTES.map((r) => `<article class="v4-card">
    <div class="v4-card-media">${imgTag(r.image, r.code)}</div>
    <div class="v4-card-body">
      <div class="v4-chip-row"><span class="v4-chip">${esc(r.code)}</span></div>
      <h3>${esc(r.type)}</h3>
      <p>${esc(r.features)}</p>
    </div>
  </article>`).join('\n    ');

  const sbFaqs = [
    { q: 'How do KFY SMART E1–E6 Smart Beds differ from Adjustable Bed Bases and W1–W8 Smart Mattresses?', a: 'Structurally, E1–E6 Smart Beds operate like an adjustable bed base built into a 2 mm cold-drawn steel bed chassis (often with upholstered surround frames, headboards, and nightstands) and are designed to pair with a standard or 25 cm non-motorized companion mattress—the motors are inside the bed frame. By contrast, KFY SMART W1–W8 Smart Mattresses house the articulation motors inside the mattress itself for use on flat bed frames.' },
    { q: 'What is included in the KFY SMART E1–E6 Smart Beds catalog?', a: 'E1–E6 cover six 2 mm cold-drawn steel smart bed platforms aligned with our 2026 catalog: E1 British-style slatted, E2 American-style panel, E3 foldable, E4 sliding-style, E5 integral frame with headboard, and E6 sliding-style with elevating support and side rails.' },
    { q: 'Are headboards (HB01–HB08, CW012–CW014) and smart nightstands sold with Smart Beds?', a: 'Yes, OEM/ODM projects can pair adjustable frames with 10 custom upholstered headboard & bed-gate profiles (fleece or PU leather) plus matching smart nightstands featuring wireless charging, LED lighting, USB, and Bluetooth audio. Exact BOM inclusions are confirmed per quote.' },
    { q: 'Are mattresses included with E1–E6 Smart Beds, or can buyers source or bundle them separately?', a: 'Mattresses are configured separately as an optional project item rather than included in the base frame BOM by default. Buyers enjoy full sourcing flexibility: you may pair E1–E6 directly with your own locally sourced standard flexible mattress, or have KFY SMART supply and co-load matching 25 cm companion mattresses inside the same 40HQ container under a consolidated turnkey quote.' },
    { q: 'Can KFY SMART customize remote control handsets for private-label programs?', a: 'Yes. We offer 7 wired and wireless handset families (RC199, BWR132, MLSK, MLSK100B, MLSK57, MLSK30, MLSK8) with project-confirmed button layouts and private-label branding.' },
  ];

  const smartBedsBody = `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Pillar 02 · Smart Beds &amp; Upholstered Bedroom Systems</span>
    <h1>OEM/ODM Smart Beds (E1–E6) &amp; Custom Bedroom Suite Options</h1>
    <p class="v4-hero-lead">Motorized 2 mm cold-drawn steel bed systems (adjustable-base mechanics built into a full bed frame + regular/companion mattress) paired with HB01–CW014 headboards, smart nightstands, and 7 remote handset families.</p>
    <a class="v4-btn v4-btn-primary" href="/contact/#category=Smart%20Beds">Request Smart Bed Program Quote</a>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/products/">Products</a><span>›</span><span aria-current="page">Smart Beds</span></nav>
  <div class="geo-brief" style="border-left:4px solid var(--v4-bronze,#b45309);">
    <span class="geo-eyebrow">Category Architecture Declaration · Smart Beds vs. Smart Mattresses</span>
    <h2>What Is a KFY SMART E1–E6 Smart Bed (vs. W1–W8 Smart Mattresses)?</h2>
    <p><strong>Important B2B Distinction:</strong> KFY SMART <strong>E1–E6 Smart Beds</strong> are <strong>motorized bed-frame systems</strong>—structurally equivalent to an <a href="/products/adjustable-bed-bases/">adjustable bed base</a> integrated into a 2 mm cold-drawn steel bed chassis (with optional upholstered surrounds, headboards, and nightstands). The lifting actuators sit inside the bed frame, while mattresses are configured separately: buyers can either pair their own locally sourced standard flexible mattress or bundle KFY SMART's <a href="/products/smart-mattresses/#companion-mattresses">25 cm non-motorized companion mattresses</a> as an optional co-loaded line item. If you are looking for an <strong>all-in-one mattress with motors built inside the mattress core</strong> (for standard flat bed frames), see our <a href="/products/smart-mattresses/">W1–W8 Smart Mattresses</a>.</p>
    <div class="geo-meta"><span>E1–E6: Motors in Bed Frame</span><span>Mattress Configured Separately (Own or 25cm Bundle)</span><span>2mm Cold-Drawn Steel</span><a href="/products/smart-mattresses/">Compare W1–W8 Internal-Motor Mattresses ↗</a></div>
  </div>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · Smart Beds Portfolio</span>
    <h2>What Are the Differences Across KFY SMART E1–E6 Smart Beds?</h2>
    <p>All six KFY SMART E-Series smart beds share a 2 mm cold-drawn steel structure supporting standard backrest, leg, and synchronized articulation, with customizable App/voice/massage/preset upgrades. They differentiate by chassis geometry: E1 open slatted, E2 American segmented panel, E3 foldable, E4 sliding-style surround, E5 integral frame with headboard, and E6 sliding-style with elevating base and side rails.</p>
    <div class="geo-meta"><span>E1–E6 2026 Catalog</span><span>2mm Cold-Drawn Steel</span><span>10 Headboard Profiles</span><a href="/oem-odm/">Explore OEM Options ↗</a></div>
  </div>
  <h2 style="font-size:1.75rem;margin-bottom:18px;">E1–E6 Smart Bed Platforms</h2>
  <div class="v4-grid-3">${smartBedCards}</div>
</div>

<section class="v4-section v4-section-white" id="headboards">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Bedroom Suite Integration</span>
      <h2>Custom Headboards, Bed Gates &amp; Smart Nightstands</h2>
      <p>Available in fleece and PU leather with multiple colorways to pair with upholstered smart beds and surround-frame adjustable bases.</p>
    </div>
    <div class="v4-grid-4">
      ${headboardCards}
      <article class="v4-card">
        <div class="v4-card-media">${imgTag('/assets/images/products/smart-beds/accessories/smart-nightstand.png', 'KFY SMART wireless charging nightstand')}</div>
        <div class="v4-card-body">
          <div class="v4-chip-row"><span class="v4-chip">Smart Nightstand</span><span class="v4-chip v4-chip-bronze">PU Leather</span></div>
          <h3>Wireless-Charging Smart Nightstand</h3>
          <p>Integrated wireless charging pad, smart LED light, USB charging port, Bluetooth speaker, and large-capacity drawer.</p>
        </div>
      </article>
    </div>
  </div>
</section>

<section class="v4-section" id="remotes">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Control Hardware Matrix</span>
      <h2>Wireless &amp; Wired Remote Handset Options</h2>
      <p>Choose from ergonomic wireless remotes with flashlight and memory presets or durable wired wands for entry and care programs.</p>
    </div>
    <div class="v4-grid-4">${remoteCards}</div>
  </div>
</section>
${renderFaqSection('Smart Beds & Bedroom Suite FAQ', sbFaqs)}`;

  writePage('products/smart-beds/index.html', renderShell({
    title: 'Smart Bed Frame OEM Factory (E1–E6) | MOQ 20+ | KFY SMART',
    description: 'OEM/ODM E1–E6 smart bed frames in 2mm cold-drawn steel with custom headboards & nightstands. Pair with any mattress. MOQ 20+ · direct factory quote.',
    canonical: '/products/smart-beds/',
    ogImage: '/assets/images/products/smart-beds/e5/hero.png',
    activeNav: 'products',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Products', url: '/products/' }, { name: 'Smart Beds', url: '/products/smart-beds/' }]), faqNode(sbFaqs)],
    body: smartBedsBody,
  }));

  // /products/smart-mattresses/index.html
  const renderMattressGrid = (items) => items.map((m) => `<article class="v4-card">
    <a class="v4-card-media" href="/products/smart-mattresses/${m.slug}/">${imgTag(resolveHeroImage('smart-mattresses', m.code, m.heroImage), m.name)}</a>
    <div class="v4-card-body">
      <div class="v4-chip-row"><span class="v4-chip">${esc(m.code)} · ${esc(m.thickness)}</span><span class="v4-chip v4-chip-bronze">${esc(m.firmness)}</span></div>
      <h3><a href="/products/smart-mattresses/${m.slug}/">${esc(m.name)}</a></h3>
      <p>${esc(m.shortDesc)}</p>
      <div class="v4-card-foot">
        <a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/smart-mattresses/${m.slug}/">Full Specs →</a>
        <a class="v4-btn v4-btn-primary v4-btn-sm" href="/contact/#product=${encodeURIComponent(m.code)}&category=Smart%20Mattresses">Quote</a>
      </div>
    </div>
  </article>`).join('\n    ');

  const smFaqs = [
    { q: 'How do W1–W8 Smart Mattresses differ from Adjustable Bed Bases, E1–E6 Smart Beds, and 25 cm Companion Mattresses?', a: 'W1–W8 Smart Mattresses have articulation motors and lifting mechanisms built inside the mattress itself, so they articulate directly on standard flat platform or slatted bed frames without an external adjustable base. By contrast, Adjustable Bed Bases and E1–E6 Smart Beds house motors inside the bed frame and pair with non-motorized mattresses such as our 25 cm companion mattresses.' },
    { q: 'Are adjustable bases compatible with most mattress brands, and which non-motorized mattresses flex best?', a: 'Yes—most modern foam, latex, and flexible pocket-spring mattresses (8"–13") work on adjustable bases, while rigid bonnell/connected coils or stiff borders do not bend cleanly. For Adjustable Bed Bases and E1–E6 Smart Beds, our 25 cm herringbone pocket-spring and memory foam companion mattresses use CertiPUR-US flexible foams and OEKO-TEX 100 knitted covers engineered for 0–65° / 0–42° articulation.' },
    { q: 'What is the firmness rating of the W2 Integrated Lift Smart Mattress?', a: 'Per our finalized 2026 specification, W2 is standardized at Medium firmness with a 10-inch profile, 300 gsm air-layer knit cover, linen border, and non-slip bottom.' },
    { q: 'How are W1–W8 divided between Retail Smart Sleep and Assisted Living?', a: 'W1, W3, W4, W5, and W6 target retail and specialty sleep programs from 10" Medium to 13" Super Soft latex/topper builds. W2 (vertical overall lift), W7 (8" assisted sit-up), and W8 (10" large-button call option) focus on residential assisted comfort without medical-device claims.' },
    { q: 'Does KFY SMART supply regular non-motorized mattresses engineered to flex on adjustable bed bases?', a: 'Yes. We supply two dedicated 25 cm non-motorized companion mattresses—a 25 cm Herringbone Pocket Spring model and a 25 cm Memory Foam model—available in 90×200, 150×200, 180×200, and 193×203 cm.' },
    { q: 'Are Voice Control and Sleep Monitoring standard on every W-series mattress?', a: 'No. Voice Control, English Sleep Monitoring Interface, Offline Anti-Snore, USB ports, and underbed lighting are modular add-ons confirmed per selected model, market, and final quotation BOM.' },
  ];

  const smartMattressesBody = `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Pillar 03 · Built-In Motor Smart Mattresses &amp; Companion Mattresses</span>
    <h1>OEM/ODM Smart Mattresses (W1–W8) &amp; Adjustable-Base Companion Mattresses</h1>
    <p class="v4-hero-lead">Self-articulating smart mattresses (W1–W8) with internal motors built inside the mattress for flat bed frames, paired with non-motorized 25 cm companion mattresses for adjustable bases and E1–E6 smart beds.</p>
    <a class="v4-btn v4-btn-primary" href="/contact/#category=Smart%20Mattresses">Request Smart Mattress Quote</a>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/products/">Products</a><span>›</span><span aria-current="page">Smart Mattresses</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · Built-In Motor vs. Companion Mattresses</span>
    <h2>Which Smart Mattresses Does KFY SMART Offer in Its 2026 Program?</h2>
    <p>KFY SMART supplies eight W-Series self-articulating smart mattresses (W1–W8, 8"–13", with W2 locked at Medium firmness) that integrate the adjustment motors inside the mattress structure itself—allowing effortless elevation on standard flat bed frames without an adjustable base. Alongside W1–W8, we also supply two non-motorized 25 cm companion mattresses (Herringbone Pocket Spring and Memory Foam) engineered specifically to sit on Adjustable Bed Bases and E1–E6 Smart Beds.</p>
    <div class="geo-meta"><span>W1–W8: Motors Inside Mattress</span><span>25cm Companion: Non-Motorized for Bases</span><span>W2 Firmness: Medium</span><a href="/news/can-any-mattress-be-used-on-adjustable-bed-base/">Compatibility Guide ↗</a></div>
  </div>

  <h2 style="font-size:1.7rem;margin-bottom:16px;">Retail Smart Sleep Line (W1, W3, W4, W5, W6)</h2>
  <div class="v4-grid-3" style="margin-bottom:46px;">${renderMattressGrid(SMART_MATTRESSES.filter((m) => m.segment === 'Retail Smart Sleep'))}</div>

  <h2 style="font-size:1.7rem;margin-bottom:16px;">Assisted Living &amp; Home-Care Comfort Line (W2, W7, W8)</h2>
  <p style="color:var(--v4-muted);margin-top:-6px;margin-bottom:18px;">Designed for residential comfort and easier daily posture transitions; not marketed or certified as medical devices.</p>
  <div class="v4-grid-3" style="margin-bottom:46px;">${renderMattressGrid(SMART_MATTRESSES.filter((m) => m.segment === 'Assisted Living & Home Care'))}</div>
</div>

<section class="v4-section v4-section-white" id="companion-mattresses">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Bundle &amp; Co-Load Ready</span>
      <h2>25 cm Companion Mattresses for Adjustable Bed Bases</h2>
      <p>Boost average order value by bundling adjustable bed bases with articulation-tested 25 cm pocket spring or all-foam mattresses.</p>
    </div>
    <div class="v4-grid-2">
      ${COMPANION_MATTRESSES.map((c) => `<article class="v4-card">
        <div class="v4-card-media cover">${imgTag(c.image, c.name)}</div>
        <div class="v4-card-body">
          <div class="v4-chip-row"><span class="v4-chip">${esc(c.code)}</span><span class="v4-chip v4-chip-bronze">${esc(c.thickness)}</span></div>
          <h3>${esc(c.name)}</h3>
          <p><strong>Construction:</strong> ${esc(c.construction)}</p>
          <p><strong>Available Sizes:</strong> ${esc(c.sizes)}</p>
          <div class="v4-card-foot"><a class="v4-btn v4-btn-primary v4-btn-sm" href="/contact/#product=${encodeURIComponent(c.code)}&category=Smart%20Mattresses">Request Bundle Quote →</a></div>
        </div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="v4-section" id="modular-addons">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Optional Program Upgrades</span>
      <h2>8 Modular Smart Sleep &amp; Hardware Add-Ons</h2>
      <p>Available as project-configured options across compatible smart mattresses and bases (quoted per selected configuration).</p>
    </div>
    <div class="v4-grid-4">
      ${MODULAR_ADDONS.map((a, idx) => `<div class="v4-trust-item" style="background:#fff;">
        <span>Option 0${idx + 1}</span>
        <strong>${esc(a.name)}</strong>
        <p>${esc(a.note)}</p>
      </div>`).join('\n      ')}
    </div>
  </div>
</section>
${renderFaqSection('Smart Mattress & Companion Program FAQ', smFaqs)}`;

  writePage('products/smart-mattresses/index.html', renderShell({
    title: 'Smart Mattresses OEM (W1–W8) | Built-In Motors | KFY SMART',
    description: 'Source W1–W8 smart mattresses with built-in articulation motors (8"–13") & 25cm companion mattresses. CertiPUR-US, OEKO-TEX 100 & GRS 4.0 certified.',
    canonical: '/products/smart-mattresses/',
    ogImage: '/assets/images/products/smart-mattresses/w6/hero.png',
    activeNav: 'products',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Products', url: '/products/' }, { name: 'Smart Mattresses', url: '/products/smart-mattresses/' }]), faqNode(smFaqs)],
    body: smartMattressesBody,
  }));
}

// 3. BUILD ALL 38 PRODUCT DETAIL PAGES
const PDP_EXTRA_HEAD = '<link rel="stylesheet" href="/assets/css/v4-pdp-prototypes.css?v=20261230-1">';
const PDP_EXTRA_SCRIPTS = '<script src="/assets/js/v4-pdp-prototypes.js?v=20261207-2" defer></script>';

function resolveHeroImage(categoryDir, code, fallbackHero) {
  const codeLower = code.toLowerCase();
  for (const ext of ['webp', 'png']) {
    const rel = `/assets/images/products/${categoryDir}/${codeLower}/${codeLower}-01-hero.${ext}`;
    if (fs.existsSync(path.join(ROOT, rel.slice(1)))) return rel;
  }
  return fallbackHero;
}

function resolveSkuMedia(categoryDir, code, fallbackHero, fallbackFeature, fallbackHuman, fallbackDetail) {
  const codeLower = code.toLowerCase();
  const findSlot = (suffix) => {
    for (const ext of ['webp', 'png']) {
      const rel = `/assets/images/products/${categoryDir}/${codeLower}/${codeLower}-${suffix}.${ext}`;
      if (fs.existsSync(path.join(ROOT, rel.slice(1)))) return rel;
    }
    return null;
  };
  const s1 = findSlot('01-hero');
  const s2 = findSlot('02-lifestyle');
  const s3 = findSlot('03-feature');
  const s4 = findSlot('04-human');
  const s5 = findSlot('05-detail');
  const heroImg = s1 || fallbackHero;
  const featureImg = s3 || fallbackFeature;
  const humanImg = s4 || fallbackHuman;
  const detailImg = s5 || fallbackDetail;
  const hasNewGallery = Boolean(s2 || s3 || s4);
  const thumbs = hasNewGallery
    ? [
        { src: heroImg, alt: `${code} studio product view` },
        ...(s2 ? [{ src: s2, alt: `${code} bedroom lifestyle view` }] : []),
        ...(s3 ? [{ src: s3, alt: `${code} engineering feature view` }] : []),
        ...(s4 ? [{ src: s4, alt: `${code} lifestyle interaction view` }] : []),
      ]
    : [];
  return { heroImg, featureImg, humanImg, detailImg, thumbs, hasNewGallery };
}

function renderPdpGallery(mainImg, mainAlt, thumbs) {
  if (!thumbs || thumbs.length <= 1) {
    return `<div data-v4-gallery>
  <div class="v4-gallery-stage">${imgTag(mainImg, mainAlt, { cls: 'active', loading: 'eager' }).replace('<img ', '<img data-gallery-main ')}</div>
</div>`;
  }
  const thumbCls = thumbs.length <= 3 ? 'pdp-gallery-thumbs-3' : 'pdp-gallery-thumbs-5';
  return `<div data-v4-gallery>
  <div class="v4-gallery-stage">${imgTag(mainImg, mainAlt, { cls: 'active', loading: 'eager' }).replace('<img ', '<img data-gallery-main ')}</div>
  <div class="${thumbCls}">
    ${thumbs.map((t, idx) => `<button type="button" class="v4-thumb${idx === 0 ? ' active' : ' is-cover'}" data-gallery-thumb data-fit="${idx === 0 ? 'contain' : 'cover'}" data-src="${esc(t.src)}" data-alt="${esc(t.alt)}">${imgTag(t.src, t.alt, { loading: 'eager' })}</button>`).join('\n    ')}
  </div>
</div>`;
}

function renderPdpSizeSelector(sizeList, sizesMap, labels = { a: 'Base Dimension', b: 'Packing Carton', c: 'Net / Gross Weight', d: '40HQ Load Capacity' }) {
  const firstKey = sizeList[0]?.key || '';
  const first = sizesMap[firstKey] || {};
  return `<div>
  <span style="display:block;font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#94a3b8;">Select Market Size / Variant (Live Spec Update)</span>
  <div class="pdp-size-bar">
    ${sizeList.map((s, idx) => `<button type="button" class="pdp-size-btn${idx === 0 ? ' active' : ''}" data-pdp-size="${esc(s.key)}">${esc(s.label)}</button>`).join('\n    ')}
  </div>
  <div class="pdp-live-spec-box">
    <div class="pdp-live-spec-item"><span>${esc(labels.a)}</span><strong data-spec-base>${esc(first.base || '—')}</strong></div>
    <div class="pdp-live-spec-item"><span>${esc(labels.b)}</span><strong data-spec-packing>${esc(first.packing || '—')}</strong></div>
    <div class="pdp-live-spec-item"><span>${esc(labels.c)}</span><strong data-spec-weight>${esc(first.weight || '—')}</strong></div>
    <div class="pdp-live-spec-item"><span>${esc(labels.d)}</span><strong data-spec-40hq>${esc(first.qty40HQ || '—')}</strong></div>
  </div>
  <script type="application/json" data-pdp-sizes>${JSON.stringify(sizesMap)}</script>
</div>`;
}

function renderPdpDecisionFit({ sku, chooseBullets, switchText, switchHref, switchLabel }) {
  return `<div class="v4-grid-2" style="margin:0 0 28px;">
  <div class="v4-trust-item" style="background:#f0fdf4;border:1px solid #bbf7d0;">
    <span style="color:#15803d;">Choose ${esc(sku)} if you want</span>
    <strong>Best Channel &amp; Spec Fit</strong>
    <ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-ink);font-size:0.92rem;line-height:1.55;">
      ${chooseBullets.map((x) => `<li>${esc(x)}</li>`).join('\n      ')}
    </ul>
  </div>
  <div class="v4-trust-item" style="background:#fff7ed;border:1px solid #fed7aa;">
    <span style="color:#b45309;">Choose another platform if you want</span>
    <strong>Recommended Alternative</strong>
    <p style="margin:8px 0 10px;color:var(--v4-ink);font-size:0.92rem;line-height:1.55;">${esc(switchText)}</p>
    <a class="v4-btn v4-btn-outline v4-btn-sm" href="${esc(switchHref)}">${esc(switchLabel)} →</a>
  </div>
</div>`;
}

function buildBaseDecisionFit(b) {
  if (/D704|HS101/i.test(b.code)) {
    return {
      sku: b.code,
      chooseBullets: [
        'Hi-Low vertical elevation or dual-tilt assisted-living ergonomics',
        'Heavy-duty steel frame with residential upholstery or care casters',
        'MOQ 20+ mixed-container sourcing backed by 4 partner factories since 2001',
      ],
      switchText: 'Need ultra-compact UPS/FedEx parcel cartons (up to 650 Twin / 40HQ) for e-commerce rather than Hi-Low elevation? Switch to BF111.',
      switchHref: '/products/adjustable-bed-bases/bf111-lightweight-ups-adjustable-bed-base/',
      switchLabel: 'Compare BF111 UPS Base',
    };
  }
  if (/^LS/i.test(b.code)) {
    return {
      sku: b.code,
      chooseBullets: [
        'European slatted deck suspension for UK & EU mattress programs',
        `${b.motors}-motor articulation (${b.angles}) in European footprints`,
        'Custom private-label upholstery and container-mix flexibility',
      ],
      switchText: 'Need a 5-tier US/EU foldable platform with 4.3" slim parcel shipping instead of European slats? Compare D702 or BF111.',
      switchHref: '/products/adjustable-bed-bases/d702-5-tier-modular-adjustable-bed-base/',
      switchLabel: 'Compare D702 Modular Base',
    };
  }
  if (b.upsReady) {
    return {
      sku: b.code,
      chooseBullets: [
        `Parcel-ready foldable carton engineering${b.max40HQ ? ` (up to ${b.max40HQ} units per 40HQ)` : ''}`,
        `${b.motors}-motor articulation (${b.angles}) for high-velocity DTC/retail programs`,
        'Low MOQ (20+ units) with CertiPUR-US / OEKO-TEX / CCC supply-chain compliance',
      ],
      switchText: 'Want a full-length upholstered surround frame or motorized under-bed storage lift for showroom upsells instead of a slim parcel base? See D801.',
      switchHref: '/products/adjustable-bed-bases/d801-electric-storage-adjustable-bed-base/',
      switchLabel: 'Compare D801 Storage Base',
    };
  }
  return {
    sku: b.code,
    chooseBullets: [
      `${b.motors}-motor ${b.tier} configuration (${b.angles})`,
      'Modular BOM options (Bluetooth, massage, USB, LED, zero-clearance) for retail differentiation',
      'MOQ 20+ trial flexibility with ~45-day production lead time',
    ],
    switchText: 'Prioritizing maximum 40HQ container density and UPS/FedEx small-parcel eligibility (650 Twin / 40HQ)? Compare BF111 Foldable Base.',
    switchHref: '/products/adjustable-bed-bases/bf111-lightweight-ups-adjustable-bed-base/',
    switchLabel: 'Compare BF111 UPS Base',
  };
}

function buildProductGroupNode({ urlPath, name, sku, category, images, description, additionalProperty, variantList }) {
  return {
    '@type': 'ProductGroup',
    '@id': `${BRAND.domain}${urlPath}#product`,
    name,
    productGroupID: sku,
    category,
    brand: { '@type': 'Brand', name: BRAND.name },
    manufacturer: { '@id': `${BRAND.domain}/#organization` },
    image: images,
    description,
    url: `${BRAND.domain}${urlPath}`,
    variesBy: ['https://schema.org/size'],
    additionalProperty,
    hasVariant: variantList.map((v) => ({
      '@type': 'Product',
      name: `${name} (${v.label})`,
      sku: `${sku}-${String(v.key).replace(/[^a-zA-Z0-9]+/g, '-').toUpperCase()}`,
      size: v.label,
      image: images[0],
      description: `${name} — ${v.label}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${BRAND.domain}/contact/#product=${encodeURIComponent(sku)}`,
        seller: { '@id': `${BRAND.domain}/#organization` },
      },
    })),
  };
}

const PDP_REMOTES = [
  { src: '/assets/images/products/smart-beds/accessories/remote-mlsk.png', label: 'MLSK Wireless Remote' },
  { src: '/assets/images/products/smart-beds/accessories/remote-mlsk100b.png', label: 'MLSK100B Backlit Remote' },
  { src: '/assets/images/products/smart-beds/accessories/remote-mlsk30.png', label: 'MLSK30 Memory Handset' },
  { src: '/assets/images/products/smart-beds/accessories/remote-mlsk57.png', label: 'MLSK57 Multi-Zone Remote' },
  { src: '/assets/images/products/smart-beds/accessories/remote-bwr132.png', label: 'BWR132 Wireless Remote' },
  { src: '/assets/images/products/smart-beds/accessories/remote-rc199.png', label: 'RC199 Ergonomic Remote' },
];

const PDP_HEADBOARDS = [
  { src: '/assets/images/products/smart-beds/accessories/hb01.png', label: 'HB01 Upholstered Headboard' },
  { src: '/assets/images/products/smart-beds/accessories/hb02.png', label: 'HB02 Tufted Headboard' },
  { src: '/assets/images/products/smart-beds/accessories/hb03.png', label: 'HB03 Wingback Headboard' },
  { src: '/assets/images/products/smart-beds/accessories/hb05.png', label: 'HB05 Channel-Stitched Headboard' },
  { src: '/assets/images/products/smart-beds/accessories/cw012.png', label: 'CW012 Contemporary Headboard' },
  { src: '/assets/images/products/smart-beds/accessories/cw014.png', label: 'CW014 Hospitality Headboard' },
];

const PDP_FACTORY_QC = [
  { src: '/assets/images/about-v2/oem-odm/06-loading-dispatch.webp', alt: '40HQ container loading & export dispatch' },
  { src: '/assets/images/about-v2/oem-odm/02-welding-fabrication.webp', alt: 'Robotic steel frame welding & fabrication' },
  { src: '/assets/images/about-v2/quality-control/frame-inspection-1200x900.webp', alt: 'Structural frame load & weld inspection' },
  { src: '/assets/images/about-v2/quality-control/function-testing-1200x900.webp', alt: 'Actuator & electronics cycle testing' },
  { src: '/assets/images/about-v2/oem-odm/05-automated-packaging.webp', alt: 'Export carton & drop-test packaging' },
  { src: '/assets/images/about-v2/quality-control/pre-shipment-check-1200x900.webp', alt: 'Pre-shipment AQL quality audit' },
];

function renderPdpScenesShowcase(opts) {
  const { code, category, idx = 0, primaryScene, upsReady, motors = 2, segment = '' } = opts;
  const isCare = /HS101|HS301|D704|W4|W7|W8/i.test(code) || /care|assisted/i.test(segment);

  const card1Title = category === 'Smart Beds'
    ? `${code} Upholstered Smart Suite`
    : category === 'Smart Mattresses'
      ? `${code} Contour-Flex Profile`
      : upsReady
        ? `${code} Parcel-Ready Home Setup`
        : `${code} Bedroom & Frame Fit`;

  const card1Body = category === 'Smart Beds'
    ? `2 mm cold-drawn steel core paired with tailored upholstery and headboard options for turnkey retail and hospitality programs.`
    : category === 'Smart Mattresses'
      ? `Calibrated multi-layer comfort engineered to flex smoothly across 0–65° backrest and 0–42° leg articulation without bunching.`
      : upsReady
        ? `Compact foldable chassis engineered for lower UPS/FedEx dimensional shipping costs and fast tool-free bedroom assembly.`
        : `${motors}-motor articulation engineered for smooth, whisper-quiet elevation across residential and commercial sleep programs.`;

  const channelPools = {
    'Adjustable Bed Bases': [
      { img: '/assets/images/products/applications/scene-ecommerce.png', tag: 'E-Commerce & DTC', title: 'Parcel-Ready Home Delivery', desc: 'Clean modern apartment fit with courier-friendly carton geometry built for Amazon, Wayfair, and DTC brands.' },
      { img: '/assets/images/products/applications/scene-showroom.png', tag: 'Mattress Showrooms', title: 'Zero-Gravity Floor Merchandising', desc: 'Pairs effortlessly with foam, hybrid, and pocket-spring mattresses for Good / Better / Best step-up floors.' },
      { img: '/assets/images/about-v2/product-lines/adjustable-bed-bases-1600x1000.webp', tag: 'Platform & Retail', title: 'Zero-Clearance & Frame Integration', desc: 'Clean under-bed silhouette fits standard wooden platform surrounds or stands independently with adjustable legs.' },
      { img: '/assets/images/products/applications/scene-hospitality.png', tag: 'Hospitality Suites', title: 'Boutique Hotel & Serviced Living', desc: 'Coordinates with upholstered HB01–CW014 headboards and quiet actuators for elevated guest sleep comfort.' },
      { img: '/assets/images/products/adjustable-bed-bases/hs101/scene.png', tag: 'Aging-in-Place', title: 'Warm Residential Ergonomics', desc: 'Intuitive backlit presets support reading, TV, anti-snore, and comfortable daily elevation without clinical aesthetics.' },
      { img: '/assets/images/home/hero/desktop/kfy-smart-home-hero-slide-1-1600x750.webp', tag: 'Global OEM/ODM', title: 'Private-Label Sleep Collections', desc: 'Full branding, custom remotes, and region-specific US/EU/UK sizing backed by ~45-day factory lead times.' },
    ],
    'Smart Beds': [
      { img: '/assets/images/products/applications/scene-hospitality.png', tag: 'Turnkey Hospitality', title: 'Boutique Hotel & Resort Suites', desc: 'Integrated upholstered frame, headboard, and smart nightstand ecosystem built for premium guest rooms.' },
      { img: '/assets/images/about-v2/product-lines/smart-beds-1600x1000.webp', tag: 'Furniture Retailers', title: 'Complete Upholstered Bed Programs', desc: '2 mm cold-drawn steel stability inside customizable linen, velvet, or performance-fabric surrounds.' },
      { img: '/assets/images/products/applications/scene-showroom.png', tag: 'Showroom Anchors', title: 'High-Margin Step-Up Displays', desc: 'Demonstrates synchronized back/leg elevation, underbed lighting, and App/voice smart-home upgrades.' },
      { img: '/assets/images/home/hero/desktop/kfy-smart-home-hero-slide-2-1600x750.webp', tag: 'Master Bedrooms', title: 'Contemporary Residential Suites', desc: 'Combines modern headboard styling with motorized ergonomic comfort for urban residences.' },
    ],
    'Smart Mattresses': [
      { img: '/assets/images/about-v2/product-lines/smart-mattresses-1600x1000.webp', tag: 'Adjustable Pairing', title: 'Zero-G & Anti-Snore Flex Core', desc: 'Built specifically to articulate cleanly on KFY adjustable bases without sidewall buckling or premature wear.' },
      { img: '/assets/images/products/applications/scene-showroom.png', tag: 'Sleep Galleries', title: 'Multi-Firmness Floor Lineup', desc: 'Position across Plush, Medium, and Firm tiers with optional vibration massage, cooling knit, or smart modules.' },
      { img: '/assets/images/products/applications/scene-ecommerce.png', tag: 'DTC & Compressed Roll', title: 'Export-Ready Carton Logistics', desc: 'Available in rolled/compressed or flat-pack configurations to optimize 40HQ container density and last-mile delivery.' },
      { img: '/assets/images/home/hero/desktop/kfy-smart-home-hero-slide-3-1600x750.webp', tag: 'Premium Bedrooms', title: 'Luxury Smart Sleep Suites', desc: 'Pairs with upholstered smart beds and wireless remotes for cohesive private-label sleep collections.' },
    ],
  };

  const pool = channelPools[category] || channelPools['Adjustable Bed Bases'];
  const picked = [];
  if (isCare && category !== 'Adjustable Bed Bases') {
    picked.push({ img: '/assets/images/products/adjustable-bed-bases/hs101/scene.png', tag: 'Assisted Comfort', title: 'Home Care & Senior Living', desc: 'Supportive elevation, call-ready or low-effort presets, and warm residential styling without hospital aesthetics.' });
  }
  for (let k = 0; picked.length < 3 && k < pool.length; k++) {
    const item = pool[(idx + k) % pool.length];
    if (item.img !== primaryScene && !picked.some((p) => p.img === item.img)) {
      picked.push(item);
    }
  }

  return `<section class="v4-section v4-section-white" id="scenes-applications">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Lifestyle Scenes &amp; Channel Applications</span>
      <h2>Where Global B2B Buyers Deploy ${esc(code)}</h2>
      <p>Product-matched bedroom environments and commercial channel setups engineered under unified KFY SMART quality standards.</p>
    </div>
    <div class="pdp-scenes-grid">
      <article class="pdp-scene-card">
        <div class="pdp-scene-media">${imgTag(primaryScene, `${code} featured bedroom & product scene`)}</div>
        <div class="pdp-scene-body">
          <span class="v4-eyebrow">01 · ${esc(code)} Signature Setup</span>
          <strong>${esc(card1Title)}</strong>
          <p>${esc(card1Body)}</p>
        </div>
      </article>
      ${picked.map((c, j) => `<article class="pdp-scene-card">
        <div class="pdp-scene-media">${imgTag(c.img, `${code} ${c.title}`)}</div>
        <div class="pdp-scene-body">
          <span class="v4-eyebrow">0${j + 2} · ${esc(c.tag)}</span>
          <strong>${esc(c.title)}</strong>
          <p>${esc(c.desc)}</p>
        </div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

function renderPdpSceneSpotlight({ code, sceneImg, sceneAlt, badge, scenarios }) {
  return `<section class="v4-section v4-section-white" id="scenes-applications">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Lifestyle Scene &amp; Channel Applications</span>
      <h2>Real-World Deployment Scenarios for ${esc(code)}</h2>
      <p>One signature human-in-room lifestyle environment paired with verified B2B commercial and residential application profiles.</p>
    </div>
    <div class="pdp-scene-spotlight">
      <div class="pdp-scene-spotlight-media">
        ${imgTag(sceneImg, sceneAlt)}
        ${badge ? `<div class="pdp-scene-spotlight-badge">${esc(badge)}</div>` : ''}
      </div>
      <div class="pdp-scene-tabs-panel" data-scene-tabs>
        <div class="pdp-scene-tab-list" role="tablist" aria-label="${esc(code)} Application Scenarios">
          ${scenarios.map((s, idx) => `<button type="button" class="pdp-scene-tab-btn${idx === 0 ? ' active' : ''}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-scene-tab="${esc(s.id)}">${esc(s.tabLabel)}</button>`).join('\n          ')}
        </div>
        ${scenarios.map((s, idx) => `<div class="pdp-scene-tab-pane${idx === 0 ? ' active' : ''}" role="tabpanel" data-scene-pane="${esc(s.id)}"${idx === 0 ? '' : ' hidden'}>
          <span class="v4-eyebrow">${esc(s.eyebrow)}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.desc)}</p>
          <ul class="pdp-bullets">
            ${s.bullets.map((pt) => `<li>${esc(pt)}</li>`).join('\n            ')}
          </ul>
          <div class="pdp-scene-meta-tags">
            ${s.tags.map((tg) => `<span>${esc(tg)}</span>`).join('')}
          </div>
        </div>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>`;
}

function buildBaseSpotlightConfig(b) {
  const BASE_SCENE_MAP = {
    BF111: '/assets/images/products/adjustable-bed-bases/bf111/scene-remote-human.png',
    BC101: '/assets/images/products/adjustable-bed-bases/bf111/scene-remote-human.png',
    BC201: '/assets/images/products/adjustable-bed-bases/bf111/scene-remote-human.png',
    GF105: '/assets/images/products/applications/base-scene-foldable-ups.png',
    D401: '/assets/images/products/applications/base-scene-foldable-ups.png',
    D402: '/assets/images/products/applications/base-scene-foldable-ups.png',
    D701: '/assets/images/products/applications/base-scene-foldable-ups.png',
    GF202: '/assets/images/products/applications/base-scene-european-slatted.png',
    BF201: '/assets/images/products/applications/base-scene-european-slatted.png',
    D705: '/assets/images/products/applications/base-scene-european-slatted.png',
    BF105: '/assets/images/products/applications/base-scene-zero-clearance.png',
    BF109: '/assets/images/products/applications/base-scene-zero-clearance.png',
    BF301: '/assets/images/products/applications/base-scene-couples-split.png',
    BF501: '/assets/images/products/applications/base-scene-couples-split.png',
    HS101: '/assets/images/products/adjustable-bed-bases/hs101/scene.png',
    HS301: '/assets/images/products/adjustable-bed-bases/hs101/scene.png',
    D704: '/assets/images/products/adjustable-bed-bases/hs101/scene.png',
    LS201: '/assets/images/products/applications/base-scene-flagship-surround.png',
    LS301: '/assets/images/products/applications/base-scene-flagship-surround.png',
    D702: '/assets/images/products/applications/base-scene-flagship-surround.png',
    D703: '/assets/images/products/applications/base-scene-flagship-surround.png',
    D801: '/assets/images/products/applications/base-scene-flagship-surround.png',
    D802: '/assets/images/products/applications/base-scene-flagship-surround.png',
    SS301: '/assets/images/products/applications/base-scene-flagship-surround.png',
  };

  const sceneImg = BASE_SCENE_MAP[b.code] || '/assets/images/products/adjustable-bed-bases/bf111/scene-remote-human.png';
  const isCare = /HS101|HS301|D704/i.test(b.code);
  const isSplit = /BF501/i.test(b.code);
  const isStorage = /D801/i.test(b.code);
  const isIndustrial = b.seriesGroup === 'industrial';

  const txl = isIndustrial ? (b.sizes.find((s) => s.size === 'Twin XL') || b.sizes[0]) : null;
  const queen = isIndustrial ? (b.sizes.find((s) => s.size === 'Queen') || b.sizes[b.sizes.length - 1]) : null;
  const variantCount = !isIndustrial && Array.isArray(b.variants) ? b.variants.length : 0;
  const firstVariant = variantCount ? b.variants[0] : null;
  const topVariant = variantCount ? b.variants[variantCount - 1] : null;

  const loadBullet = isIndustrial && txl && queen
    ? `${txl.size}: ${txl.packing} (${txl.qty40HQ} pcs/40HQ) · ${queen.size}: ${queen.packing} (${queen.qty40HQ} pcs/40HQ)`
    : `${variantCount} configurable sub-tiers from ${firstVariant?.code || b.code} (${firstVariant?.motorSpec || b.angles}) up to ${topVariant?.code || b.code}`;

  const tab1 = b.upsReady
    ? {
        id: 'channel-primary',
        tabLabel: '01 · E-Commerce & DTC',
        eyebrow: 'Channel Fit · Parcel Shipping',
        title: `Courier-Ready Carton Logistics for ${b.code}`,
        desc: `Engineered for Amazon, Wayfair, and DTC sleep brands seeking compact carton geometry and lower outbound parcel surcharges.`,
        bullets: [
          loadBullet,
          b.foldable ? 'Foldable steel structure sets up quickly in apartment bedrooms without heavy tools' : 'Structured deck engineered for straightforward two-person home assembly',
          `Pairs cleanly with rolled 25 cm or 10"–12" adjustable-ready mattresses`,
        ],
        tags: ['UPS / FedEx Ready', b.max40HQ ? `Up to ${b.max40HQ} / 40HQ` : `${b.motors}-Motor Series`, 'DTC Unboxing'],
      }
    : isCare
      ? {
          id: 'channel-primary',
          tabLabel: '01 · Aging-in-Place & Care',
          eyebrow: 'Channel Fit · Residential Care Comfort',
          title: `Warm Non-Clinical Assisted Comfort with ${b.code}`,
          desc: `Designed for senior living, home-care furniture dealers, and residential mobility upgrades without harsh hospital aesthetics.`,
          bullets: [
            loadBullet,
            `${b.motors}-motor actuation supporting ${b.angles} for easier getting in, out, and caregiving reach`,
            'Available with hand rails, casters, backup battery options, and intuitive handset presets',
          ],
          tags: ['Home Comfort Spec', `${b.motors}-Motor Lift`, 'Non-Clinical Aesthetic'],
        }
      : {
          id: 'channel-primary',
          tabLabel: '01 · Retail & Flagship Suites',
          eyebrow: 'Channel Fit · Brick-and-Mortar & Turnkey',
          title: `${b.tier} Display Program`,
          desc: `Built for furniture chains, specialty mattress galleries, and boutique hospitality suites seeking ${b.motors}-motor performance and high retail margins.`,
          bullets: [
            loadBullet,
            `Articulation profile: ${b.angles} with quiet actuator operation`,
            'Supports private-label carton artwork, embroidered decks, and custom handset branding',
          ],
          tags: [b.tier, `${b.motors}-Motor`, 'Private-Label OEM'],
        };

  const tab2 = {
    id: 'mattress-pairing',
    tabLabel: '02 · Mattress & Frame Fit',
    eyebrow: 'System Compatibility · Mattress + Base',
    title: 'Pairs with Standard Foam, Hybrid & Pocket-Spring Mattresses',
    desc: `Place an ordinary flexible mattress directly atop the ${b.code} deck and use the wireless remote to turn any bedroom setup into a responsive smart bed.`,
    bullets: [
      b.zeroClearance
        ? 'Zero-clearance chassis sits flush atop existing wooden platform frames without under-bed interference'
        : isStorage
          ? 'Electric storage lift raises the full articulated platform for full under-bed storage access'
          : 'Foot mattress retainer bar keeps 8"–13" foam and hybrid mattresses anchored at every angle',
      'Matches KFY SMART W1–W8 smart mattresses and 25 cm companion cores in 40HQ mixed loads',
      'Optional HB01–HB08 / CW012–CW014 headboard brackets and multi-height legs',
    ],
    tags: [b.zeroClearance ? 'Zero-Clearance' : 'Retainer Bar Included', '8"–13" Mattress Fit', 'Headboard Brackets'],
  };

  const tab3 = {
    id: 'apartments-hospitality',
    tabLabel: isCare ? '03 · Home Bedroom Integration' : isSplit ? '03 · Couples & Master Suites' : '03 · Apartments & Suites',
    eyebrow: isSplit ? 'Channel Fit · Independent Dual Zones' : 'Channel Fit · Bedroom & Logistics',
    title: isSplit
      ? 'Independent Left & Right Head Control for Couples'
      : isStorage
        ? 'Space-Saving Storage + Articulation for Urban Homes'
        : `${b.foldable ? 'Foldable Access for Urban Apartments & Stairs' : 'Rigid Perimeter Stability for Primary Suites'}`,
    desc: isSplit
      ? `Allows one partner to elevate up to 60° for reading or anti-snore relief while the other rests flat—ideal for step-up couple retail floors.`
      : `Combines clean bedroom proportions with practical delivery and installation across residential apartments, furnished rentals, and suites.`,
    bullets: [
      b.foldable ? 'Foldable chassis passes easily through narrow hallways, elevators, and staircases' : 'Continuous surround/perimeter chassis reinforces deck stability across full-width sleeping',
      `Standard highlights: ${(b.standardFeatures || (firstVariant ? firstVariant.features : [])).slice(0, 3).join(', ')}`,
      `Configurable upgrades: ${(b.optionalFeatures || ['USB (A+C / A+A)', 'LED Underbed Light', 'App / Bluetooth']).slice(0, 3).join(', ')}`,
    ],
    tags: [b.foldable ? 'Foldable Frame' : 'Surround Chassis', 'MOQ 20+ Units', '~45-Day Lead Time'],
  };

  const tab4 = {
    id: 'remote-control',
    tabLabel: '04 · Wireless Remote & Comfort',
    eyebrow: 'End-User Experience · Daily Operation',
    title: 'One-Touch Remote Control for Head, Foot & Preset Relief',
    desc: `Simply lie back on the mattress and tap the handheld wireless remote to smoothly adjust ${b.angles}, Zero-Gravity, TV, or Flat positions.`,
    bullets: [
      `${b.motors}-motor synchronized and independent lifting without loud mechanical vibration`,
      'Zero-Gravity, Anti-Snore, TV/Lounge, and One-Touch Flat presets (per confirmed remote BOM)',
      '6-stage factory QC functional cycle check before KFY Group international dispatch',
    ],
    tags: ['Wireless Remote Control', b.angles, '6-Stage QC Checked'],
  };

  return {
    code: b.code,
    sceneImg,
    sceneAlt: `Person relaxing on a standard white mattress atop the ${b.code} freestanding adjustable bed base using a wireless remote control`,
    badge: `${b.code} Freestanding Base + Standard Mattress · ${b.motors}-Motor (${b.angles})`,
    scenarios: [tab1, tab2, tab3, tab4],
  };
}

function buildSmartBedSpotlightConfig(b) {
  const BED_SCENE_MAP = {
    E5: '/assets/images/products/smart-beds/e5/scene-human.png',
    E6: '/assets/images/products/applications/base-scene-flagship-surround.png',
  };
  const sceneImg = BED_SCENE_MAP[b.code] || b.gallery[2] || b.gallery[1] || '/assets/images/products/smart-beds/e5/scene-human.png';
  const hasIntegralHeadboard = /E5/i.test(b.code);
  const firstPack = b.packingRef[0] || { size: 'US & EU Sizing', carton: 'Confirmed per BOM' };
  const lastPack = b.packingRef[b.packingRef.length - 1] || firstPack;

  return {
    code: b.code,
    sceneImg,
    sceneAlt: `${b.code} upholstered smart bed bedroom deployment scene`,
    badge: `${b.code} 2mm Cold-Drawn Steel Smart Bed · Customizable Headboard & Smart Modules`,
    scenarios: [
      {
        id: 'retail',
        tabLabel: '01 · Furniture Retail & Showrooms',
        eyebrow: 'Channel Fit · Showroom Displays',
        title: `Turnkey Upholstered Smart Bed Program (${b.code})`,
        desc: `Engineered around a 2 mm cold-drawn steel frame enclosed in tailored fabric upholstery, allowing mattress and furniture galleries to sell a complete smart bedroom suite.`,
        bullets: [
          b.frameStructure,
          `Core standard functions: ${b.basicFunctions.join(', ')}`,
          hasIntegralHeadboard ? 'Includes integral headboard design paired with upholstered bed surround' : 'Pairs with 10 tailored HB01–HB08 / CW012–CW014 headboard styles',
        ],
        tags: ['2mm Cold-Drawn Steel', 'Showroom Ready', 'Tailored Upholstery'],
      },
      {
        id: 'hospitality',
        tabLabel: '02 · Hospitality & Turnkey Suites',
        eyebrow: 'Channel Fit · Boutique Hotels',
        title: 'Elevated Guest Room Comfort & Aesthetic Match',
        desc: `Ideal for upscale hotel suites, serviced apartments, and design-led hospitality projects seeking quiet electric back/leg articulation inside unified fabric finishes.`,
        bullets: [
          'Synchronized backrest and leg lifting with clean concealed steel undercarriage',
          'Coordinates seamlessly with smart nightstands (wireless charging + ambient light)',
          'Private-label fabric swatches and flame/compliance file review per market',
        ],
        tags: ['Hospitality Suites', 'Matching Nightstands', 'Private-Label OEM'],
      },
      {
        id: 'modules',
        tabLabel: '03 · Smart-Home & OEM Modules',
        eyebrow: 'Customizable BOM · Electronics',
        title: 'Expandable App, Voice & Wellness Controls',
        desc: `Keep the core mechanical frame standardized across SKUs while specifying market-tier electronics, remotes, and comfort add-ons per order BOM.`,
        bullets: [
          `Optional modules: ${b.customizableOptions.slice(0, 4).join(', ')}`,
          `Additional options: ${b.customizableOptions.slice(4).join(', ') || 'Anti-snore & custom handset finishes'}`,
          '7 wireless/backlit remote families available with custom OEM logo printing',
        ],
        tags: ['App & Voice Optional', '7 Remote Series', 'Custom OEM BOM'],
      },
      {
        id: 'packing',
        tabLabel: '04 · Custom Sizing & Packing',
        eyebrow: 'Export Logistics · 40HQ Coordination',
        title: 'Multi-Market US & EU Footprints',
        desc: `Supports standard EU and US dimensions with structured multi-carton export packing and mixed-SKU 40HQ loading coordination via KFY Group.`,
        bullets: [
          `${firstPack.size}: ${firstPack.carton}`,
          `${lastPack.size}: ${lastPack.carton}`,
          'MOQ typically from 20 units (~45-day production lead time subject to BOM freeze)',
        ],
        tags: [`${b.packingRef.length} Reference Sizes`, 'MOQ 20+ Units', '~45-Day Lead Time'],
      },
    ],
  };
}

function buildSmartMattressSpotlightConfig(m) {
  const MATTRESS_SCENE_MAP = {
    W1: '/assets/images/products/applications/base-scene-foldable-ups.png',
    W2: '/assets/images/products/applications/base-scene-european-slatted.png',
    W3: '/assets/images/products/applications/base-scene-zero-clearance.png',
    W4: '/assets/images/products/applications/base-scene-couples-split.png',
    W5: '/assets/images/products/adjustable-bed-bases/bf111/scene-remote-human.png',
    W6: '/assets/images/products/applications/base-scene-flagship-surround.png',
    W7: '/assets/images/products/adjustable-bed-bases/hs101/scene.png',
    W8: '/assets/images/products/smart-beds/e5/scene-human.png',
  };
  const sceneImg = MATTRESS_SCENE_MAP[m.code] || '/assets/images/products/applications/base-scene-flagship-surround.png';
  const isCare = /care|assisted/i.test(m.segment) || /W4|W7|W8/i.test(m.code);
  const firstPack = m.packingRef[0] || { size: 'Twin / Queen', carton: 'Rolled/compressed or flat-pack per BOM' };

  return {
    code: m.code,
    sceneImg,
    sceneAlt: `${m.code} smart mattress flexing smoothly on an adjustable bed base in a modern bedroom`,
    badge: `${m.code} (${m.thickness} · ${m.firmness}) · Adjustable-Base Contour-Flex Smart Mattress`,
    scenarios: [
      {
        id: 'base-pairing',
        tabLabel: '01 · Adjustable Base Pairing',
        eyebrow: 'Articulation Engineering · Zero Bunching',
        title: `Calibrated for 0–65° / 0–42° Electric Elevation`,
        desc: `${m.code} (${m.thickness}, ${m.firmness}) is structured around flexible foam/spring geometry (${m.materials}) so it tracks backrest and knee angles cleanly.`,
        bullets: [
          `Verified catalog spec: ${m.thickness} thickness · ${m.firmness} comfort feel`,
          `Core composition: ${m.materials}`,
          'Eliminates stiff sidewall buckling on foldable, zero-clearance, and surround bases',
        ],
        tags: [m.thickness, m.firmness, 'Adjustable-Base Matched'],
      },
      {
        id: 'channel',
        tabLabel: isCare ? '02 · Assisted Home Comfort' : '02 · Retail & Sleep Galleries',
        eyebrow: isCare ? 'Channel Fit · Residential Care' : 'Channel Fit · Merchandising',
        title: isCare ? 'Warm Residential Comfort Without Clinical Look' : `${m.segment} Floor & Bundle Assortment`,
        desc: isCare
          ? `Positioned for residential home comfort and assisted-living furniture channels without medical-device or clinical diagnosis claims.`
          : `Gives retail mattress showrooms and DTC sleep brands a dedicated articulated mattress SKU to boost adjustable-base attach rates.`,
        bullets: [
          isCare ? 'Non-medical home-living convenience paired cleanly with Hi-Low & split bases' : 'Step-up Good / Better / Best assortment across W1–W8 thicknesses (8"–13")',
          'Available for private-label knitted covers, custom border colors, and logo embroidery',
          'Up to 10-year selected smart mattress warranty benchmark (confirmed per project)',
        ],
        tags: [m.segment, isCare ? 'Non-Medical Framing' : 'Bundle Attach Driver', 'Up to 10-Yr Ref.'],
      },
      {
        id: 'modules',
        tabLabel: '03 · Smart Function Modules',
        eyebrow: '2026 Modular Add-Ons · BOM Confirmed',
        title: `Catalog Feature Clues & Configurable Smart Options`,
        desc: `Start from the pure mechanical flex core or layer on integrated electronics such as massage, cooling fabrics, sleep monitoring, or call alerts per project BOM.`,
        bullets: [
          ...m.listedFeatures.slice(0, 3),
          'All electronics, Voice/App apps, and destination electrical files finalized per order BOM',
        ],
        tags: ['Modular Electronics', 'Private-Label Cover', '8 Add-On Family'],
      },
      {
        id: 'packing',
        tabLabel: '04 · Export Packing & MOQ',
        eyebrow: 'Container Logistics · 40HQ Coordination',
        title: 'Rolled/Compressed & Flat-Pack Export Supply',
        desc: `Ship ${m.code} standalone in compressed/rolled export cartons or mix with adjustable bases and 25 cm companion cores in unified 40HQ container plans.`,
        bullets: [
          `Reference sizing: ${firstPack.size} — ${firstPack.carton}`,
          'MOQ typically starts from 20 pcs with ~45-day standard production lead time',
          'Supports US (Twin–Split King) & EU sizing with destination compliance file review',
        ],
        tags: ['Compressed / Rolled', 'MOQ 20+ Units', '40HQ Mixed Load'],
      },
    ],
  };
}

function renderPdpEcosystem(category = 'Adjustable Bed Bases', idx = 0) {
  const remote = PDP_REMOTES[idx % PDP_REMOTES.length];
  const hb = PDP_HEADBOARDS[idx % PDP_HEADBOARDS.length];
  const mat = SMART_MATTRESSES[idx % SMART_MATTRESSES.length];
  const base = ADJUSTABLE_BASES[idx % ADJUSTABLE_BASES.length];

  const card3 = category === 'Smart Mattresses'
    ? `<article class="pdp-eco-card"><div class="pdp-eco-media">${imgTag(resolveHeroImage('adjustable-bed-bases', base.code, base.heroImage), base.name)}</div><div class="pdp-eco-body"><strong>${esc(base.code)} Adjustable Base</strong><span>Contour-matched 0–65° / 0–42° elevation</span></div></article>`
    : `<article class="pdp-eco-card"><div class="pdp-eco-media">${imgTag(resolveHeroImage('smart-mattresses', mat.code, mat.heroImage), mat.name)}</div><div class="pdp-eco-body"><strong>${esc(mat.code)} Smart Mattress</strong><span>${esc(mat.thickness)} · ${esc(mat.firmness)} contour core</span></div></article>`;

  return `<div class="pdp-eco-grid">
  <article class="pdp-eco-card"><div class="pdp-eco-media">${imgTag(remote.src, remote.label)}</div><div class="pdp-eco-body"><strong>${esc(remote.label)}</strong><span>Zero-G, TV, Anti-Snore &amp; custom OEM branding</span></div></article>
  <article class="pdp-eco-card"><div class="pdp-eco-media">${imgTag(hb.src, hb.label)}</div><div class="pdp-eco-body"><strong>${esc(hb.label)}</strong><span>10 tailored headboard styles for retail bundles</span></div></article>
  ${card3}
  <article class="pdp-eco-card"><div class="pdp-eco-media">${imgTag('/assets/images/products/smart-beds/accessories/smart-nightstand-v2.png', 'Smart bedside nightstand with wireless charging')}</div><div class="pdp-eco-body"><strong>Smart Nightstands</strong><span>Wireless charging &amp; ambient lighting match</span></div></article>
</div>`;
}

function buildProductDetailPages() {
  // Clean deprecated product directories replaced by 301 redirects
  for (const oldDir of [
    'products/adjustable-bed-bases/e1-british-style-slatted-bed-base',
    'products/adjustable-bed-bases/e2-american-style-adjustable-bed-base',
    'products/adjustable-bed-bases/e3-foldable-adjustable-bed-base',
    'products/adjustable-bed-bases/e4-sliding-style-adjustable-bed-base',
    'products/smart-beds/s1-g-upholstered-side-rail-smart-bed',
    'products/smart-beds/s1-iron-mesh-smart-bed',
    'products/smart-beds/s2-wooden-bed-board-smart-bed',
    'products/smart-beds/s3-smart-bed-main-model',
    'products/smart-beds/s4-smart-bed-with-border',
  ]) {
    const p = path.join(ROOT, oldDir);
    if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
  }

  // A. 24 Adjustable Bed Bases (Unified Scheme 3 Apple Story + Scenes & Applications)
  for (let i = 0; i < ADJUSTABLE_BASES.length; i++) {
    const b = ADJUSTABLE_BASES[i];
    const urlPath = `/products/adjustable-bed-bases/${b.slug}/`;
    const related = [ADJUSTABLE_BASES[(i + 1) % ADJUSTABLE_BASES.length], ADJUSTABLE_BASES[(i + 2) % ADJUSTABLE_BASES.length], ADJUSTABLE_BASES[(i + 3) % ADJUSTABLE_BASES.length]];
    const faqs = [
      { q: `What is the MOQ and typical production lead time for the ${b.code}?`, a: `Standard KFY SMART adjustable bed base programs generally start from 20 units (certain OKIN configurations from 50 units), with typical production lead time around 45 days subject to confirmed configuration and schedule.` },
      { q: `What motor and articulation configuration does ${b.code} offer?`, a: `${b.code} is built around ${b.motors}-motor articulation (${b.angles}). Exact actuator specs, remote handset family, and optional upgrades (USB, LED, massage, App) are finalized per project BOM.` },
      { q: `Does ${b.code} support private-label packaging and destination market compliance?`, a: `Yes. KFY SMART coordinates OEM branding, carton artwork, manuals, and market-specific electrical/material compliance documentation review for US, CA, UK, EU, and other target regions.` },
      { q: `Can ${b.code} be bundled with companion mattresses in a 40HQ container?`, a: `Yes. You can pair ${b.code} with our 25 cm Herringbone Spring or 25 cm Memory Foam companion mattresses; use the 40HQ Container Calculator or request a mixed-SKU loading plan.` },
    ];

    const isIndustrial = b.seriesGroup === 'industrial';
    const sizesMap = {};
    const sizeList = [];
    if (isIndustrial) {
      for (const s of b.sizes) {
        sizesMap[s.size] = {
          base: s.base,
          packing: s.packing,
          weight: `${s.netLbs} / ${s.grossLbs} lbs`,
          qty40HQ: `${s.qty40HQ} pcs`,
        };
        sizeList.push({ key: s.size, label: `${s.size} · ${s.qty40HQ}/40HQ` });
      }
    } else {
      for (const v of b.variants) {
        const r = v.rows[0] || {};
        sizesMap[v.code] = {
          base: r.sizeIn || r.sizeCm || 'US & EU Sizing',
          packing: r.packingCm ? `${r.packingCm} cm` : 'Confirmed per BOM',
          weight: r.grossKg ? `${r.grossKg} kg gross` : 'Confirmed per project',
          qty40HQ: `${b.motors}-Motor Spec`,
        };
        sizeList.push({ key: v.code, label: v.label });
      }
    }

    const remotePick = PDP_REMOTES[i % PDP_REMOTES.length];
    const hbPick = PDP_HEADBOARDS[i % PDP_HEADBOARDS.length];
    const qcPick = PDP_FACTORY_QC[i % PDP_FACTORY_QC.length];
    const ch3Img = PDP_FACTORY_QC[(i + 1) % PDP_FACTORY_QC.length];
    const baseSpotlight = buildBaseSpotlightConfig(b);
    const skuMedia = resolveSkuMedia('adjustable-bed-bases', b.code, b.heroImage, b.sceneImage, baseSpotlight.sceneImg, ch3Img.src);
    const thumbs = skuMedia.thumbs;

    const maxBarQty = isIndustrial ? Math.max(...b.sizes.map((s) => s.qty40HQ), 1) : 1;
    const chapterDarkHtml = isIndustrial
      ? `<section class="v4-section v4-section-dark">
        <div class="v4-container v4-grid-2" style="align-items:center;">
          <div>
            <span class="v4-eyebrow">Chapter 03 · Container Economics</span>
            <h2 style="color:#fff;font-size:2rem;margin:8px 0 12px;">${esc(b.code)} 40HQ Loading Capacity by Size</h2>
            <p style="color:#cbd5e1;">Verified carton packing and 40HQ container counts across every supported market size.</p>
            <div class="pdp3-load-bars">
              ${b.sizes.map((s) => `<div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>${esc(s.size)} (${esc(s.packing)})</span><span>${s.qty40HQ} pcs</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:${Math.round((s.qty40HQ / maxBarQty) * 100)}%;"></div></div></div>`).join('\n              ')}
            </div>
          </div>
          <div class="v4-card-media cover" style="aspect-ratio:16/9;border-radius:18px;overflow:hidden;">${imgTag(skuMedia.detailImg, `${b.code} ${ch3Img.alt}`)}</div>
        </div>
      </section>`
      : `<section class="v4-section v4-section-dark">
        <div class="v4-container v4-grid-2" style="align-items:center;">
          <div>
            <span class="v4-eyebrow">Chapter 03 · Modular OEM Engineering</span>
            <h2 style="color:#fff;font-size:2rem;margin:8px 0 12px;">${esc(b.code)} Multi-Tier Variant Architecture</h2>
            <p style="color:#cbd5e1;">Configure ${b.variants.length} sub-configurations across US &amp; EU sizing, remote families, and modular electronics.</p>
            <div class="pdp3-load-bars">
              ${b.variants.slice(0, 4).map((v, idx) => `<div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>${esc(v.code)} · ${esc(v.motorSpec)}</span><span>${esc(v.remoteSpec)}</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:${Math.min(100, 55 + idx * 15)}%;"></div></div></div>`).join('\n              ')}
            </div>
          </div>
          <div class="v4-card-media cover" style="aspect-ratio:16/9;border-radius:18px;overflow:hidden;">${imgTag(skuMedia.detailImg, `${b.code} ${ch3Img.alt}`)}</div>
        </div>
      </section>`;

    let specTablesHtml = '';
    if (isIndustrial) {
      specTablesHtml = `
      <div class="geo-table-wrap" style="margin-top:32px;">
        <table class="geo-table">
          <thead><tr><th>Size</th><th>Base Dimension</th><th>With Legs</th><th>Packing Carton</th><th>Net / Gross Weight</th><th>40HQ Load Qty</th></tr></thead>
          <tbody>
            ${b.sizes.map((s) => `<tr><th>${esc(s.size)}</th><td>${esc(s.base)}</td><td>${esc(s.withLeg)}</td><td>${esc(s.packing)}</td><td>${s.netLbs} / ${s.grossLbs} lbs</td><td><strong>${s.qty40HQ} pcs</strong></td></tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
      <div class="v4-grid-2" style="margin-top:24px;">
        <div class="v4-trust-item" style="background:#fff;"><span>Standard Included</span><strong>Core Factory Features</strong><ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-muted);">${b.standardFeatures.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
        <div class="v4-trust-item" style="background:#fff;"><span>Optional OEM/ODM</span><strong>Configurable Upgrades</strong><ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-muted);">${b.optionalFeatures.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      </div>`;
    } else {
      specTablesHtml = `
      <div data-v4-variants style="margin-top:32px;">
        <h3>Modular Configuration Ladder (${esc(b.code)} Variants)</h3>
        <div class="v4-tabs" style="justify-content:flex-start;">
          ${b.variants.map((v, idx) => `<button type="button" class="v4-tab${idx === 0 ? ' active' : ''}" data-variant-tab="${esc(v.code)}">${esc(v.label)}</button>`).join('')}
        </div>
        ${b.variants.map((v, idx) => `<div data-variant-panel="${esc(v.code)}"${idx === 0 ? '' : ' hidden'}>
          <div class="v4-grid-2" style="margin-bottom:20px;align-items:center;">
            <div class="v4-trust-item" style="background:#fff;">
              <span>${esc(v.code)} Configuration</span>
              <strong>${esc(v.motorSpec)}</strong>
              <p style="margin:6px 0;"><strong>Remote:</strong> ${esc(v.remoteSpec)}</p>
              <ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-muted);">${v.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
            </div>
            <div style="display:grid;grid-template-columns:1.2fr 0.8fr;gap:12px;">
              <div class="v4-gallery-stage" style="aspect-ratio:4/3;">${imgTag(v.image, `${v.code} bed frame`, { loading: 'eager' })}</div>
              <div class="v4-gallery-stage" style="aspect-ratio:4/3;">${imgTag(v.remoteImg, `${v.code} remote control`, { loading: 'eager' })}</div>
            </div>
          </div>
          <div class="geo-table-wrap">
            <table class="geo-table">
              <thead><tr><th>SKU Code</th><th>Market Size (in)</th><th>Dimension (cm)</th><th>Packing Carton (cm)</th><th>Gross / Net Weight (kg)</th></tr></thead>
              <tbody>
                ${v.rows.map((r) => `<tr><th>${esc(r.sku)}</th><td>${esc(r.sizeIn || 'EU Standard')}</td><td>${esc(r.sizeCm)}</td><td>${esc(r.packingCm)}</td><td>${r.grossKg ? `${r.grossKg} kg` : 'Confirmed per project'}${r.netKg ? ` / ${r.netKg} kg` : ''}</td></tr>`).join('\n                ')}
              </tbody>
            </table>
          </div>
        </div>`).join('\n        ')}
      </div>`;
    }

    const body = `
<section class="pdp3-hero-dark" data-pdp-config data-pdp-sku="${esc(b.code)}" data-pdp-cat="Adjustable Bed Bases">
  <div class="v4-container">
    <nav class="v4-breadcrumb" style="color:#94a3b8;padding-top:0;" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/products/">Products</a><span>›</span><a href="/products/adjustable-bed-bases/">Adjustable Bed Bases</a><span>›</span><span aria-current="page">${esc(b.code)}</span></nav>
    <div class="v4-pd-hero" style="padding-bottom:16px;">
      ${renderPdpGallery(skuMedia.heroImg, b.name, thumbs)}
      <div>
        <div class="v4-chip-row" style="margin-bottom:10px;"><span class="v4-chip">${esc(b.code)}</span><span class="v4-chip v4-chip-bronze">${esc(b.tier)}</span>${b.upsReady ? '<span class="v4-chip v4-chip-dark">UPS Parcel Ready</span>' : ''}</div>
        <h1 style="font-size:clamp(2rem,3.1vw,2.85rem);line-height:1.08;margin:0 0 12px;color:#fff;">${esc(b.name)}</h1>
        <p style="color:#cbd5e1;margin:0 0 16px;">${esc(b.shortDesc)}</p>
        ${renderPdpSizeSelector(sizeList, sizesMap, isIndustrial ? { a: 'Base Dimension', b: 'Packing Carton', c: 'Net / Gross Weight', d: '40HQ Load Capacity' } : { a: 'Market Size', b: 'Packing Carton', c: 'Gross Weight', d: 'Drive Tier' })}
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="v4-btn v4-btn-primary" data-pdp-quote href="/contact/#product=${encodeURIComponent(b.code)}&category=Adjustable%20Bed%20Bases">Request ${esc(b.code)} Quote →</a>
          <a class="v4-btn v4-btn-ghost-light" href="/tools/container-calculator/">40HQ Mix Calculator</a>
        </div>
      </div>
    </div>
    <div class="pdp3-kpi-row">
      <div class="pdp3-kpi-card"><strong>${b.max40HQ ? `Up to ${b.max40HQ} / 40HQ` : 'US & EU Modular'}</strong><span>${b.foldable ? 'Foldable space-saving carton architecture' : 'Heavy-duty rigid surround platform'}</span></div>
      <div class="pdp3-kpi-card"><strong>${b.motors}-Motor Drive</strong><span>${esc(b.angles)} smooth quiet articulation</span></div>
      <div class="pdp3-kpi-card"><strong>MOQ 20+ Units</strong><span>~45-day production · Private label &amp; OEM BOM ready</span></div>
    </div>
  </div>
</section>
<div class="v4-container">
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · ${esc(b.code)}</span>
    <h2>Who Should Source the KFY SMART ${esc(b.code)}?</h2>
    <p>${esc(b.quickAnswer)}</p>
    <div class="geo-meta"><span>Brand: KFY SMART</span><span>${b.motors}-Motor Platform</span><span>${b.foldable ? 'Foldable' : 'Non-Folding Surround'}</span><a href="/products/adjustable-bed-bases/">Compare All 24 Bases ↗</a></div>
  </div>
  ${renderPdpDecisionFit(buildBaseDecisionFit(b))}
</div>
<section class="v4-section">
  <div class="v4-container">
    <div class="pdp-zigzag-row">
      <div class="pdp-zigzag-media cover">${imgTag(skuMedia.featureImg, `${b.code} bedroom installation`)}</div>
      <div class="pdp-zigzag-copy">
        <span class="v4-eyebrow">Chapter 01 · Bedroom Architecture</span>
        <h3>Engineered for Seamless Mattress &amp; Frame Integration</h3>
        <p>Pair ${esc(b.code)} with flexible 8"–13" foam/hybrid mattresses or KFY SMART 25 cm companion pocket-spring &amp; memory foam mattresses for a turnkey retail or DTC assortment.</p>
        <ul class="pdp-bullets">
          <li>${esc(b.motors)}-motor architecture (${esc(b.angles)})</li>
          <li>Compatible with HB01–CW014 upholstered headboards &amp; 7 remote series</li>
          <li>6-stage QC inspection and KFY Group international export support</li>
        </ul>
      </div>
    </div>
  </div>
</section>
${renderPdpSceneSpotlight({ ...baseSpotlight, sceneImg: skuMedia.humanImg })}
${chapterDarkHtml}
<section class="v4-section v4-section-white">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Chapter 04 · Ecosystem &amp; Technical Matrix</span>
      <h2>Compatible Accessories &amp; Complete ${esc(b.code)} Specifications</h2>
    </div>
    ${renderPdpEcosystem('Adjustable Bed Bases', i)}
    ${specTablesHtml}
    <div style="margin-top:36px;">
      <h3 style="margin:0 0 12px;">Compare ${esc(b.code)} with Sibling Adjustable Bed Bases</h3>
      <div class="geo-table-wrap">
        <table class="geo-table">
          <thead><tr><th>Model</th><th>Motors</th><th>Foldable</th><th>UPS Ready</th><th>Key Positioning</th><th>Action</th></tr></thead>
          <tbody>
            ${[b, ...related].map((r, idx) => `<tr><th>${esc(r.code)}${idx === 0 ? ' (Current)' : ''}</th><td>${r.motors}M</td><td>${r.foldable ? 'Yes' : 'No'}</td><td>${r.upsReady ? 'Yes' : 'Project Confirmed'}</td><td>${esc(r.tagline)}</td><td>${idx === 0 ? 'Selected' : `<a href="/products/adjustable-bed-bases/${r.slug}/">View ${esc(r.code)} →</a>`}</td></tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>
${renderFaqSection(`${b.code} Procurement FAQ`, faqs)}
<section class="v4-section">
  <div class="v4-container">
    <h2 style="margin-bottom:20px;">Related Adjustable Bed Base Platforms</h2>
    <div class="v4-grid-3">
      ${related.map((r) => `<article class="v4-card"><a class="v4-card-media" href="/products/adjustable-bed-bases/${r.slug}/">${imgTag(resolveHeroImage('adjustable-bed-bases', r.code, r.heroImage), r.name)}</a><div class="v4-card-body"><span class="v4-chip">${esc(r.code)}</span><h3><a href="/products/adjustable-bed-bases/${r.slug}/">${esc(r.name)}</a></h3><div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/adjustable-bed-bases/${r.slug}/">View Platform →</a></div></div></article>`).join('')}
    </div>
  </div>
</section>`;

    const productNode = buildProductGroupNode({
      urlPath,
      name: b.name,
      sku: b.code,
      category: 'Adjustable Bed Bases',
      images: [`${BRAND.domain}${b.heroImage}`, `${BRAND.domain}${b.sceneImage}`],
      description: b.shortDesc,
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Motors', value: `${b.motors}` },
        { '@type': 'PropertyValue', name: 'Articulation', value: b.angles },
        { '@type': 'PropertyValue', name: 'Foldable Structure', value: b.foldable ? 'Yes' : 'No' },
        { '@type': 'PropertyValue', name: 'UPS Parcel Eligible', value: b.upsReady ? 'Yes' : 'Project Confirmed' },
      ],
      variantList: sizeList,
    });

    const html = renderShell({
      title: `${b.code} ${b.tagline.split('·')[0].trim()} Adjustable Base | KFY SMART`,
      description: `${b.shortDesc}`.slice(0, 156),
      canonical: urlPath,
      ogImage: b.heroImage,
      activeNav: 'products',
      extraHead: PDP_EXTRA_HEAD,
      extraScripts: PDP_EXTRA_SCRIPTS,
      graph: [
        breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Products', url: '/products/' }, { name: 'Adjustable Bed Bases', url: '/products/adjustable-bed-bases/' }, { name: b.code, url: urlPath }]),
        productNode,
        faqNode(faqs),
      ],
      body,
    });
    writePage(`products/adjustable-bed-bases/${b.slug}/index.html`, html);
  }

  // B. 6 Smart Beds (E1–E6) — Unified Scheme 3 Apple Story + Scenes & Applications
  for (let i = 0; i < SMART_BEDS.length; i++) {
    const b = SMART_BEDS[i];
    const urlPath = `/products/smart-beds/${b.slug}/`;
    const relatedBeds = [SMART_BEDS[(i + 1) % SMART_BEDS.length], SMART_BEDS[(i + 2) % SMART_BEDS.length], SMART_BEDS[(i + 3) % SMART_BEDS.length]];
    const faqs = [
      { q: `How does the ${b.code} Smart Bed differ from an Adjustable Bed Base or a W1–W8 Smart Mattress?`, a: `${b.code} is a motorized 2 mm cold-drawn steel bed frame system—functionally similar to an adjustable bed base built into a bed frame—and pairs with a standard or 25 cm non-motorized companion mattress. Unlike W1–W8 Smart Mattresses (where motors sit inside the mattress), ${b.code} houses the articulation mechanism in the bed frame.` },
      { q: `What are the standard vs. customizable functions on the ${b.code}?`, a: `Standard basic functions cover backrest lifting, leg lifting, and synchronized back/leg lifting on a 2 mm cold-drawn steel frame. App control, voice control, sleep monitoring, vibration massage, wake-up light, memory presets, child lock, and anti-snore modes are project-confirmed customizable options.` },
      { q: `Does ${b.code} include headboards or mattresses by default, or can they be bundled?`, a: `Mattresses and optional accessories are configured separately per project BOM rather than bundled into the base frame unit by default. Buyers can pair ${b.code} with their own locally sourced standard flexible mattress, or add KFY SMART 25 cm companion mattresses and HB01–HB08 / CW012–CW014 headboards to a single consolidated 40HQ quotation (E5 includes an integral headboard frame).` },
      { q: `What is the MOQ and lead time for OEM ${b.code} orders?`, a: `Standard programs generally start from 20 units (certain OKIN configurations from 50 units), with typical production lead time around 45 days depending on confirmed sizing and upholstery.` },
      { q: `Can dimensions and upholstery fabrics be customized on ${b.code}?`, a: `Yes. Custom dimensions, upholstery fabrics, colorways, private-label branding, and destination electrical/compliance documentation are confirmed during specification freeze.` },
    ];

    const bedQc = PDP_FACTORY_QC[(i + 2) % PDP_FACTORY_QC.length];
    const bedSpotlight = buildSmartBedSpotlightConfig(b);
    const bedMedia = resolveSkuMedia('smart-beds', b.code, b.heroImage, b.gallery[1] || '/assets/images/products/applications/scene-hospitality.png', bedSpotlight.sceneImg, bedQc.src);
    const bedThumbs = bedMedia.thumbs;

    const bedSizesMap = {};
    const bedSizeList = [];
    for (const r of b.packingRef) {
      bedSizesMap[r.size] = {
        base: r.size,
        packing: r.carton,
        weight: 'Confirmed per BOM',
        qty40HQ: '2mm Steel Core',
      };
      bedSizeList.push({ key: r.size, label: r.size });
    }

    const body = `
<section class="pdp3-hero-dark" data-pdp-config data-pdp-sku="${esc(b.code)}" data-pdp-cat="Smart Beds">
  <div class="v4-container">
    <nav class="v4-breadcrumb" style="color:#94a3b8;padding-top:0;" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/products/">Products</a><span>›</span><a href="/products/smart-beds/">Smart Beds</a><span>›</span><span aria-current="page">${esc(b.code)}</span></nav>
    <div class="v4-pd-hero" style="padding-bottom:16px;">
      ${renderPdpGallery(bedMedia.heroImg, b.name, bedThumbs)}
      <div>
        <div class="v4-chip-row" style="margin-bottom:10px;"><span class="v4-chip">${esc(b.code)}</span><span class="v4-chip v4-chip-bronze">2mm Cold-Drawn Steel</span><span class="v4-chip v4-chip-dark">2026 Smart Bed</span></div>
        <h1 style="font-size:clamp(2rem,3.1vw,2.85rem);line-height:1.08;margin:0 0 12px;color:#fff;">${esc(b.name)}</h1>
        <p style="color:#cbd5e1;margin:0 0 16px;">${esc(b.frameStructure)}</p>
        ${renderPdpSizeSelector(bedSizeList, bedSizesMap, { a: 'Market Size', b: 'Packing / Dimension', c: 'Gross Weight', d: 'Frame Spec' })}
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="v4-btn v4-btn-primary" data-pdp-quote href="/contact/#product=${encodeURIComponent(b.code)}&category=Smart%20Beds">Request ${esc(b.code)} Quote →</a>
          <a class="v4-btn v4-btn-ghost-light" href="/products/smart-beds/#headboards">Pair with Headboards</a>
        </div>
      </div>
    </div>
    <div class="pdp3-kpi-row">
      <div class="pdp3-kpi-card"><strong>2mm Cold-Drawn Steel</strong><span>Precision structural frame built for long-term stability</span></div>
      <div class="pdp3-kpi-card"><strong>Sync Back &amp; Leg Lift</strong><span>Expandable with App, Voice, Massage &amp; Anti-Snore</span></div>
      <div class="pdp3-kpi-card"><strong>MOQ 20+ Units</strong><span>~45-day production · Custom fabric &amp; headboard options</span></div>
    </div>
  </div>
</section>
<div class="v4-container">
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · ${esc(b.code)}</span>
    <h2>What Does the KFY SMART ${esc(b.code)} Smart Bed Offer?</h2>
    <p>${esc(b.quickAnswer)}</p>
    <div class="geo-meta"><span>2026 Smart Bed Catalog</span><span>2mm Cold-Drawn Steel</span><span>OEM/ODM Configurable</span><a href="/products/smart-beds/">All Smart Beds ↗</a></div>
  </div>
  ${renderPdpDecisionFit({
    sku: b.code,
    chooseBullets: [
      'A motorized 2 mm cold-drawn steel bed chassis paired with any standard or 25 cm companion mattress',
      'Optional upholstered surrounds, HB01–CW014 headboards, and matching smart nightstands',
      'MOQ 20+ turnkey bedroom suite OEM/ODM backed by 4 equity partner factories',
    ],
    switchText: 'Need an all-in-one mattress with motors built inside the mattress core so it works on a flat non-motorized bed frame? Switch to W1–W8 Smart Mattresses.',
    switchHref: '/products/smart-mattresses/',
    switchLabel: 'Compare W1–W8 Smart Mattresses',
  })}
</div>
<section class="v4-section">
  <div class="v4-container">
    <div class="pdp-zigzag-row">
      <div class="pdp-zigzag-media cover">${imgTag(bedMedia.featureImg, `${b.code} upholstered smart bed suite`)}</div>
      <div class="pdp-zigzag-copy">
        <span class="v4-eyebrow">Chapter 01 · Motorized Bed Frame · Flexible Mattress Pairing</span>
        <h3>Adjustable-Base Frame Mechanics Inside a Complete Bed Suite</h3>
        <p>${esc(b.code)} operates on a 2 mm cold-drawn steel motorized frame tailored for retail showrooms, hospitality projects, and private-label sleep brands. Mattresses are configured separately—pair your own standard flexible mattress locally, or bundle our 25 cm companion mattresses as an optional 40HQ co-load item.</p>
        <ul class="pdp-bullets">
          <li>Standard functions: ${esc(b.basicFunctions.join(', '))}</li>
          <li>Optional modules: ${esc(b.customizableOptions.slice(0, 4).join(', '))}</li>
          <li>Matches HB01–HB08 / CW012–CW014 headboards &amp; 7 remote series</li>
        </ul>
      </div>
    </div>
  </div>
</section>
${renderPdpSceneSpotlight({ ...bedSpotlight, sceneImg: bedMedia.humanImg })}
<section class="v4-section v4-section-dark">
  <div class="v4-container v4-grid-2" style="align-items:center;">
    <div>
      <span class="v4-eyebrow">Chapter 03 · OEM Engineering &amp; Logistics</span>
      <h2 style="color:#fff;font-size:2rem;margin:8px 0 12px;">${esc(b.code)} Configurable Smart Functions</h2>
      <p style="color:#cbd5e1;">Standardize your core BOM or layer on smart-home electronics, upholstery swatches, and private-label packaging.</p>
      <div class="pdp3-load-bars">
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>2 mm Cold-Drawn Steel Chassis</span><span>Standard</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:100%;"></div></div></div>
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>Backrest / Leg / Sync Elevation</span><span>Standard</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:88%;"></div></div></div>
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>App / Voice / Sleep Monitoring</span><span>Optional BOM</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:76%;"></div></div></div>
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>HB01–CW014 Headboard &amp; Nightstand</span><span>Optional Suite</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:70%;"></div></div></div>
      </div>
    </div>
    <div class="v4-card-media cover" style="aspect-ratio:16/9;border-radius:18px;overflow:hidden;">${imgTag(bedMedia.detailImg, `${b.code} ${bedQc.alt}`)}</div>
  </div>
</section>
<section class="v4-section v4-section-white">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Chapter 04 · Ecosystem &amp; Technical Matrix</span>
      <h2>Compatible Accessories &amp; ${esc(b.code)} Specifications</h2>
    </div>
    ${renderPdpEcosystem('Smart Beds', i)}
    <div class="v4-grid-2" style="margin-top:32px;margin-bottom:24px;">
      <div class="v4-trust-item" style="background:#fff;"><span>Basic Functions</span><strong>Core Articulation</strong><ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-muted);">${b.basicFunctions.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div class="v4-trust-item" style="background:#fff;"><span>Customizable Services</span><strong>Project-Confirmed Options</strong><ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-muted);">${b.customizableOptions.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
    </div>
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead><tr><th>Size Specification</th><th>Packing / Dimension Reference</th></tr></thead>
        <tbody>${b.packingRef.map((r) => `<tr><th>${esc(r.size)}</th><td>${esc(r.carton)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <div style="margin-top:36px;">
      <h3 style="margin:0 0 12px;">Compare ${esc(b.code)} with Sibling Smart Bed Platforms</h3>
      <div class="geo-table-wrap">
        <table class="geo-table">
          <thead><tr><th>Model</th><th>Frame Structure</th><th>Standard Lift</th><th>Action</th></tr></thead>
          <tbody>
            ${[b, ...relatedBeds].map((r, idx) => `<tr><th>${esc(r.code)}${idx === 0 ? ' (Current)' : ''}</th><td>${esc(r.frameStructure)}</td><td>${esc(r.basicFunctions.join(', '))}</td><td>${idx === 0 ? 'Selected' : `<a href="/products/smart-beds/${r.slug}/">View ${esc(r.code)} →</a>`}</td></tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>
${renderFaqSection(`${b.code} Smart Bed FAQ`, faqs)}
<section class="v4-section">
  <div class="v4-container">
    <h2 style="margin-bottom:20px;">Related Smart Bed Platforms</h2>
    <div class="v4-grid-3">
      ${relatedBeds.map((r) => `<article class="v4-card"><a class="v4-card-media" href="/products/smart-beds/${r.slug}/">${imgTag(resolveHeroImage('smart-beds', r.code, r.heroImage), r.name)}</a><div class="v4-card-body"><span class="v4-chip">${esc(r.code)}</span><h3><a href="/products/smart-beds/${r.slug}/">${esc(r.name)}</a></h3><div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/smart-beds/${r.slug}/">View Smart Bed →</a></div></div></article>`).join('')}
    </div>
  </div>
</section>`;

    const productNode = buildProductGroupNode({
      urlPath,
      name: b.name,
      sku: b.code,
      category: 'Smart Beds',
      images: b.gallery.map((g) => `${BRAND.domain}${g}`),
      description: b.frameStructure,
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Frame Material', value: 'Cold-drawn steel, 2 mm wall thickness' },
        { '@type': 'PropertyValue', name: 'Standard Lift', value: b.basicFunctions.join(', ') },
      ],
      variantList: bedSizeList,
    });

    writePage(`products/smart-beds/${b.slug}/index.html`, renderShell({
      title: `${b.code} Smart Bed OEM/ODM | 2mm Steel Frame | KFY SMART`,
      description: `${b.frameStructure} Standard back/leg sync lift plus customizable OEM/ODM smart controls and upholstery.`,
      canonical: urlPath,
      ogImage: b.heroImage,
      activeNav: 'products',
      extraHead: PDP_EXTRA_HEAD,
      extraScripts: PDP_EXTRA_SCRIPTS,
      graph: [
        breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Products', url: '/products/' }, { name: 'Smart Beds', url: '/products/smart-beds/' }, { name: b.code, url: urlPath }]),
        productNode,
        faqNode(faqs),
      ],
      body,
    }));
  }

  // C. 8 Smart Mattresses (W1–W8) — Unified Scheme 3 Apple Story + Scenes & Applications
  for (let i = 0; i < SMART_MATTRESSES.length; i++) {
    const m = SMART_MATTRESSES[i];
    const urlPath = `/products/smart-mattresses/${m.slug}/`;
    const relatedMat = [SMART_MATTRESSES[(i + 1) % SMART_MATTRESSES.length], SMART_MATTRESSES[(i + 2) % SMART_MATTRESSES.length], SMART_MATTRESSES[(i + 3) % SMART_MATTRESSES.length]];
    const faqs = [
      { q: `Are the adjustment motors built inside ${m.code}, or does it require an adjustable bed base?`, a: `${m.code} integrates its motorized articulation mechanism directly inside the mattress structure itself, so it can operate on a standard flat platform or slatted bed frame without needing an external adjustable bed base underneath. (For motorized bed frames paired with a regular mattress, see our Adjustable Bed Bases or E1–E6 Smart Beds.)` },
      { q: `What are the thickness and firmness specifications for ${m.code}?`, a: `${m.code} is specified in our 2026 catalog at ${m.thickness} thickness with ${m.firmness} comfort/firmness (${m.materials}).` },
      { q: `Are all listed feature icons standard on ${m.code}?`, a: `Catalogue icons indicate supported design functions for the ${m.code} series. Final included features—such as Voice Control, Sleep Monitoring, USB ports, or call receivers—are confirmed per order BOM.` },
      { q: `Does ${m.code} carry medical-device certification?`, a: `No. ${m.code} is positioned for residential sleep comfort and assisted living convenience without medical diagnosis, treatment, or clinical monitoring claims.` },
      { q: `What warranty benchmark applies to KFY SMART smart mattresses?`, a: `Selected smart mattress programs reference up to a 10-year mattress warranty, with component-level terms (fabric, foam, motors, electronics) confirmed in writing per project.` },
    ];

    const matQc = PDP_FACTORY_QC[(i + 3) % PDP_FACTORY_QC.length];
    const matSpotlight = buildSmartMattressSpotlightConfig(m);
    const matMedia = resolveSkuMedia('smart-mattresses', m.code, m.heroImage, m.sceneImage, matSpotlight.sceneImg, matQc.src);
    const matThumbs = matMedia.thumbs;

    const matSizesMap = {};
    const matSizeList = [];
    for (const r of m.packingRef) {
      matSizesMap[r.size] = {
        base: `${m.thickness} · ${m.firmness}`,
        packing: r.carton,
        weight: m.segment,
        qty40HQ: 'Up to 10-Yr Ref.',
      };
      matSizeList.push({ key: r.size, label: r.size });
    }

    const body = `
<section class="pdp3-hero-dark" data-pdp-config data-pdp-sku="${esc(m.code)}" data-pdp-cat="Smart Mattresses">
  <div class="v4-container">
    <nav class="v4-breadcrumb" style="color:#94a3b8;padding-top:0;" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/products/">Products</a><span>›</span><a href="/products/smart-mattresses/">Smart Mattresses</a><span>›</span><span aria-current="page">${esc(m.code)}</span></nav>
    <div class="v4-pd-hero" style="padding-bottom:16px;">
      ${renderPdpGallery(matMedia.heroImg, m.name, matThumbs)}
      <div>
        <div class="v4-chip-row" style="margin-bottom:10px;"><span class="v4-chip">${esc(m.code)} · ${esc(m.thickness)}</span><span class="v4-chip v4-chip-bronze">${esc(m.firmness)}</span><span class="v4-chip v4-chip-dark">${esc(m.segment)}</span></div>
        <h1 style="font-size:clamp(2rem,3.1vw,2.85rem);line-height:1.08;margin:0 0 12px;color:#fff;">${esc(m.name)}</h1>
        <p style="color:#cbd5e1;margin:0 0 16px;">${esc(m.shortDesc)}</p>
        ${renderPdpSizeSelector(matSizeList, matSizesMap, { a: 'Profile & Feel', b: 'Packing / Spec', c: 'Channel Segment', d: 'Warranty Ref.' })}
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="v4-btn v4-btn-primary" data-pdp-quote href="/contact/#product=${encodeURIComponent(m.code)}&category=Smart%20Mattresses">Request ${esc(m.code)} Quote →</a>
          <a class="v4-btn v4-btn-ghost-light" href="/products/smart-mattresses/#modular-addons">View 8 Modular Add-Ons</a>
        </div>
      </div>
    </div>
    <div class="pdp3-kpi-row">
      <div class="pdp3-kpi-card"><strong>${esc(m.thickness)} · ${esc(m.firmness)}</strong><span>Calibrated multi-zone comfort &amp; flex articulation</span></div>
      <div class="pdp3-kpi-card"><strong>${esc(m.segment)}</strong><span>Residential smart sleep &amp; assisted comfort engineering</span></div>
      <div class="pdp3-kpi-card"><strong>Up to 10-Yr Ref.</strong><span>MOQ 20+ · ~45d production · Private label ready</span></div>
    </div>
  </div>
</section>
<div class="v4-container">
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · ${esc(m.code)}</span>
    <h2>What Are the Verified Specifications of KFY SMART ${esc(m.code)}?</h2>
    <p>${esc(m.quickAnswer)}</p>
    <div class="geo-meta"><span>Thickness: ${esc(m.thickness)}</span><span>Firmness: ${esc(m.firmness)}</span><span>Segment: ${esc(m.segment)}</span><a href="/products/smart-mattresses/">Compare W1–W8 ↗</a></div>
  </div>
  ${renderPdpDecisionFit({
    sku: m.code,
    chooseBullets: [
      `Built-in internal articulation motors (${m.thickness} · ${m.firmness}) for flat bed frames`,
      `${m.segment} positioning with CertiPUR-US® / OEKO-TEX® 100 / GRS 4.0 material standards`,
      'MOQ 20+ private-label readiness with up to 10-year selected warranty reference',
    ],
    switchText: 'Prefer an external motorized steel adjustable base where customers can swap or upgrade standard mattresses independently? Switch to Adjustable Bed Bases or E1–E6 Smart Beds.',
    switchHref: '/products/adjustable-bed-bases/',
    switchLabel: 'Compare 24 Adjustable Bases',
  })}
</div>
<section class="v4-section">
  <div class="v4-container">
    <div class="pdp-zigzag-row">
      <div class="pdp-zigzag-media ${matMedia.hasNewGallery ? 'cover' : 'contain'}">${imgTag(matMedia.featureImg, `${m.code} construction detail`)}</div>
      <div class="pdp-zigzag-copy">
        <span class="v4-eyebrow">Chapter 01 · Built-In Internal Motor Architecture</span>
        <h3>Self-Articulating Motors Built Inside the Mattress</h3>
        <p>${esc(m.materials)} — housing internal lifting motors inside the mattress core so it articulates cleanly on standard flat bed frames without an external adjustable base.</p>
        <ul class="pdp-bullets">
          ${m.listedFeatures.slice(0, 4).map((f) => `<li>${esc(f)}</li>`).join('\n          ')}
        </ul>
      </div>
    </div>
  </div>
</section>
${renderPdpSceneSpotlight({ ...matSpotlight, sceneImg: matMedia.humanImg })}
<section class="v4-section v4-section-dark">
  <div class="v4-container v4-grid-2" style="align-items:center;">
    <div>
      <span class="v4-eyebrow">Chapter 03 · OEM Customization &amp; Supply</span>
      <h2 style="color:#fff;font-size:2rem;margin:8px 0 12px;">${esc(m.code)} Modular Function Matrix</h2>
      <p style="color:#cbd5e1;">Confirm knit fabrics, comfort firmness, internal actuator modules, and export packaging per project.</p>
      <div class="pdp3-load-bars">
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>Core Comfort Layer (${esc(m.thickness)})</span><span>${esc(m.firmness)}</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:100%;"></div></div></div>
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>Built-In Internal Motor Articulation</span><span>Self-Articulating</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:90%;"></div></div></div>
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>Optional Electronics &amp; Smart Modules</span><span>8 Add-Ons</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:80%;"></div></div></div>
        <div class="pdp3-bar-row"><div class="pdp3-bar-head"><span>25cm Companion Bundle Compatibility</span><span>40HQ Mix</span></div><div class="pdp3-bar-track"><div class="pdp3-bar-fill" style="width:74%;"></div></div></div>
      </div>
    </div>
    <div class="v4-card-media cover" style="aspect-ratio:16/9;border-radius:18px;overflow:hidden;">${imgTag(matMedia.detailImg, `${m.code} ${matQc.alt}`)}</div>
  </div>
</section>
<section class="v4-section v4-section-white">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Chapter 04 · Ecosystem &amp; Technical Matrix</span>
      <h2>Compatible Bases, Remotes &amp; ${esc(m.code)} Specifications</h2>
    </div>
    ${renderPdpEcosystem('Smart Mattresses', i)}
    <div class="v4-grid-2" style="margin-top:32px;margin-bottom:24px;">
      <div class="v4-trust-item" style="background:#fff;"><span>2026 Catalog Functions</span><strong>Listed Feature Clues</strong><ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-muted);">${m.listedFeatures.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
      <div class="v4-trust-item" style="background:#fff;"><span>Commercial Boundaries</span><strong>Verification Scope</strong><p style="margin-top:8px;">Standard MOQ from 20 pcs; typical production ~45 days; up to 10-yr selected mattress warranty reference. Final electronics, Voice/AI software, and compliance files confirmed per destination market.</p></div>
    </div>
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead><tr><th>Size</th><th>Packing / Supply Reference</th></tr></thead>
        <tbody>${m.packingRef.map((r) => `<tr><th>${esc(r.size)}</th><td>${esc(r.carton)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <div style="margin-top:36px;">
      <h3 style="margin:0 0 12px;">Compare ${esc(m.code)} with Sibling Smart Mattresses</h3>
      <div class="geo-table-wrap">
        <table class="geo-table">
          <thead><tr><th>Model</th><th>Thickness</th><th>Firmness</th><th>Target Segment</th><th>Action</th></tr></thead>
          <tbody>
            ${[m, ...relatedMat].map((r, idx) => `<tr><th>${esc(r.code)}${idx === 0 ? ' (Current)' : ''}</th><td>${esc(r.thickness)}</td><td>${esc(r.firmness)}</td><td>${esc(r.segment)}</td><td>${idx === 0 ? 'Selected' : `<a href="/products/smart-mattresses/${r.slug}/">View ${esc(r.code)} →</a>`}</td></tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>
${renderFaqSection(`${m.code} Smart Mattress FAQ`, faqs)}
<section class="v4-section">
  <div class="v4-container">
    <h2 style="margin-bottom:20px;">Related Smart Mattress Platforms</h2>
    <div class="v4-grid-3">
      ${relatedMat.map((r) => `<article class="v4-card"><a class="v4-card-media" href="/products/smart-mattresses/${r.slug}/">${imgTag(resolveHeroImage('smart-mattresses', r.code, r.heroImage), r.name)}</a><div class="v4-card-body"><span class="v4-chip">${esc(r.code)}</span><h3><a href="/products/smart-mattresses/${r.slug}/">${esc(r.name)}</a></h3><div class="v4-card-foot"><a class="v4-btn v4-btn-outline v4-btn-sm" href="/products/smart-mattresses/${r.slug}/">View Mattress →</a></div></div></article>`).join('')}
    </div>
  </div>
</section>`;

    const productNode = buildProductGroupNode({
      urlPath,
      name: m.name,
      sku: m.code,
      category: 'Smart Mattresses',
      images: [`${BRAND.domain}${m.heroImage}`, `${BRAND.domain}${m.sceneImage}`],
      description: m.shortDesc,
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Thickness', value: m.thickness },
        { '@type': 'PropertyValue', name: 'Firmness', value: m.firmness },
        { '@type': 'PropertyValue', name: 'Materials', value: m.materials },
      ],
      variantList: matSizeList,
    });

    writePage(`products/smart-mattresses/${m.slug}/index.html`, renderShell({
      title: `${m.code} ${m.thickness} ${m.firmness} Smart Mattress OEM | KFY SMART`,
      description: `${m.shortDesc}`.slice(0, 156),
      canonical: urlPath,
      ogImage: m.heroImage,
      activeNav: 'products',
      extraHead: PDP_EXTRA_HEAD,
      extraScripts: PDP_EXTRA_SCRIPTS,
      graph: [
        breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Products', url: '/products/' }, { name: 'Smart Mattresses', url: '/products/smart-mattresses/' }, { name: m.code, url: urlPath }]),
        productNode,
        faqNode(faqs),
      ],
      body,
    }));
  }
}

// 4. BUILD 4 NEW COMMERCIAL / TOOL PAGES + ABOUT + CONTACT + 404
function buildCommercialAndCorePages() {
  // /oem-odm/index.html
  const oemFaqs = [
    { q: 'What is KFY SMART’s manufacturing structure for OEM/ODM programs?', a: 'KFY SMART operates with equity interests in four specialized partner factories and coordinates product development, tooling, quality inspection, private-label packaging, compliance review, and KFY Group export delivery.' },
    { q: 'What customization options are available across bases, smart beds, and mattresses?', a: 'Buyers can customize dimensions (US & EU standards or custom widths), upholstery fabrics/colors, HB01–HB08/CW012–CW014 headboards, remote control layouts, USB A+C/A+A, LED strips, massage, App/voice modules, and carton packaging.' },
    { q: 'What are the MOQ and lead time benchmarks for private-label production?', a: 'Standard programs generally start from 20 units, with certain OKIN configurations starting from 50 units. Typical production lead time is around 45 days depending on confirmed configuration and schedule.' },
    { q: 'How are regional certifications and electrical requirements handled?', a: 'Voltage, plug type, and target market compliance documentation (such as UL, FCC, CE, UKCA, or material reports where applicable) are reviewed and confirmed by selected model and destination country prior to production.' },
  ];

  writePage('oem-odm/index.html', renderShell({
    title: 'OEM / ODM & Private Label Smart Sleep Programs | KFY SMART',
    description: 'Configure OEM/ODM adjustable bed bases, smart beds, and smart mattresses with KFY SMART across 4 equity-backed partner factories.',
    canonical: '/oem-odm/',
    ogImage: '/assets/images/about-v2/oem-odm/04-upholstery-preparation.webp',
    activeNav: 'oem',
    extraHead: '<link rel="stylesheet" href="/assets/css/v4-oem-prototypes.css?v=20261204-2">',
    extraScripts: '<script src="/assets/js/v4-oem-prototypes.js?v=20261204-2" defer></script>',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'OEM / ODM', url: '/oem-odm/' }]), faqNode(oemFaqs)],
    body: `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">OEM / ODM &amp; Private Label Architecture</span>
    <h1>Build Your Private-Label Smart Sleep Line Across 4 Equity Partner Factories</h1>
    <p class="v4-hero-lead">One coordinated B2B engineering desk covering adjustable bases, upholstered smart beds, smart mattresses, modular add-ons, and KFY Group export logistics.</p>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">OEM / ODM</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · OEM/ODM Collaboration</span>
    <h2>How Does KFY SMART Execute B2B OEM/ODM Smart Sleep Programs?</h2>
    <p>KFY SMART holds equity interests in four specialized partner factories and manages every B2B milestone from specification confirmation, sample sign-off, private-label fabric/carton branding, and 6-stage quality checks through export shipping. Standard reference MOQ starts from 20 units (50 units for select OKIN builds) with typical ~45-day production lead times.</p>
    <div class="geo-meta"><span>MOQ: From 20 pcs Ref.</span><span>Lead Time: ~45 Days Ref.</span><span>8 Modular Upgrades</span><a href="/compliance/">Quality &amp; Compliance ↗</a></div>
  </div>
</div>
${renderOemBuilderSection('oem')}
<section class="v4-section v4-section-white" id="modular-options">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">7-Step Workflow &amp; Modular Matrix</span>
      <h2>From Specification Freeze to Container Dispatch</h2>
    </div>
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead><tr><th>Stage</th><th>Deliverable &amp; Verification Gate</th><th>Owner</th></tr></thead>
        <tbody>
          <tr><th>1. Program Scoping</th><td>Target market, sales channel, model tier, US/EU sizing, and annual/trial volume</td><td>Buyer + KFY SMART</td></tr>
          <tr><th>2. Spec &amp; Sample Freeze</th><td>Motor count, remote handset, modular add-ons, upholstery swatches, and sample approval</td><td>KFY SMART Engineering</td></tr>
          <tr><th>3. Compliance Review</th><td>Confirm electrical voltage/plug and destination documentation scope per selected BOM</td><td>KFY SMART Compliance</td></tr>
          <tr><th>4. Mass Production</th><td>Frame welding, coating, upholstery, electronics assembly across equity partner lines (~45 days ref.)</td><td>Partner Factories + KFY QC</td></tr>
          <tr><th>5. 6-Stage QC &amp; Packing</th><td>Incoming, assembly, motion/control test, appearance, carton drop/label check, pre-shipment</td><td>KFY SMART QC Team</td></tr>
          <tr><th>6. Export &amp; Delivery</th><td>40HQ container loading optimization &amp; KFY Group international freight coordination</td><td>KFY Group Logistics</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>
${renderFaqSection('OEM / ODM Program FAQ', oemFaqs)}`,
  }));

  // /solutions/index.html
  const solFaqs = [
    { q: 'Which KFY SMART models fit online e-commerce and UPS parcel fulfillment?', a: 'BF111, BC101, BC201, GF105, and D401B feature ultra-slim foldable or detachable cartons engineered to reduce dimensional shipping costs and maximize 40HQ container counts (up to 650 Twin / 380 Queen / 454 King).' },
    { q: 'How can traditional mattress brands launch an adjustable base program quickly?', a: 'Mattress brands typically pair a core 2-motor zero-clearance base (BF105 or BF109) with a 3-motor step-up (BF301 or BF501 head-split) and bundle our 25 cm herringbone spring or memory foam companion mattresses.' },
    { q: 'What platforms suit senior and assisted-living residential projects?', a: 'HS101 (39–69 cm Hi-Low vertical lift), D704/D704A (flat elevation + inclination), W2 (10" Medium vertical lift), W7 (8" assisted sit-up), and W8 (large-button remote with one-touch call option) provide residential styling without clinical hospital aesthetics.' },
  ];

  writePage('solutions/index.html', renderShell({
    title: 'Smart Sleep B2B Solutions by Sales Channel | KFY SMART',
    description: 'Channel-specific smart sleep hardware stacks for e-commerce brands, mattress retailers, hospitality suites, and assisted-living projects.',
    canonical: '/solutions/',
    ogImage: '/assets/images/about-v2/product-lines/smart-beds-1600x1000.webp',
    activeNav: 'solutions',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Solutions', url: '/solutions/' }]), faqNode(solFaqs)],
    body: `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Channel-Matched Sleep Stacks</span>
    <h1>B2B Smart Sleep Solutions Designed Around Your Channel</h1>
    <p class="v4-hero-lead">Whether you optimize for UPS parcel economics, retail floor step-up margins, turnkey hospitality rooms, or residential assisted comfort, build directly on proven KFY SMART platforms.</p>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">Solutions</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · Channel Architecture</span>
    <h2>Which Product Combinations Work Best Across Key B2B Channels?</h2>
    <p>E-commerce brands prioritize BF111, BC101, BC201, and D401B for 4.3"–6.9" UPS cartons and 380–650 units/40HQ; retail chains pair BF105 zero-clearance, BF301/BF501, LS301 4-motor, and D702 with 25 cm companion mattresses; hospitality buyers bundle E5 smart beds, HB01–CW014 headboards, and smart nightstands; and assisted-living buyers select HS101, D704, W2, W7, and W8.</p>
    <div class="geo-meta"><span>4 Core B2B Verticals</span><span>US &amp; EU Sizing</span><a href="/tools/container-calculator/">40HQ Mix Estimator ↗</a></div>
  </div>
  <div class="geo-table-wrap">
    <table class="geo-table">
      <thead><tr><th>Buyer Channel</th><th>Recommended Platforms</th><th>Key Commercial Advantage</th><th>Action</th></tr></thead>
      <tbody>
        <tr><th>E-Commerce &amp; DTC</th><td>BF111, BC101, BC201, GF105, D401B</td><td>4.3"–6.9" slim boxes; UPS parcel eligible; 380–650/40HQ</td><td><a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/adjustable-bed-bases/">Inspect Bases</a></td></tr>
        <tr><th>Mattress &amp; Furniture Retailers</th><td>BF105, BF109, BF301, BF501, LS301, D702, CM-HS25/MF25</td><td>Good/Better/Best 2–4 motor step-up + zero-clearance platform compatibility</td><td><a class="v4-btn v4-btn-primary v4-btn-sm" href="/oem-odm/">Configure Line</a></td></tr>
        <tr><th>Hospitality &amp; Apartments</th><td>E5, D801 Storage, HB01–CW014, Smart Nightstand, W4–W6</td><td>Tailored headboard &amp; storage furniture aesthetics with quiet smart sleep</td><td><a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/smart-beds/">Explore Suites</a></td></tr>
        <tr><th>Senior &amp; Assisted Living</th><td>HS101, D704/D704A, W2 (Medium), W7, W8</td><td>Hi-Low vertical lift, assisted sit-up, large-button controls (non-medical)</td><td><a class="v4-btn v4-btn-primary v4-btn-sm" href="/products/smart-mattresses/">Inspect W-Series</a></td></tr>
      </tbody>
    </table>
  </div>
</div>
${renderFaqSection('Channel Solutions FAQ', solFaqs)}`,
  }));

  // /compliance/index.html
  const compFaqs = [
    { q: 'Does every KFY SMART model automatically carry the same regional certificates?', a: 'No. Applicable certifications, electrical test reports, and material documentation depend on the selected model, power supply/motor configuration, and destination country, and are reviewed and confirmed per project.' },
    { q: 'What quality checks are performed before shipment?', a: 'KFY SMART coordinates incoming material checks, frame and upholstery assembly checks, articulation/remote/electronics functional testing, visual inspection, packaging/label checks, and pre-shipment verification.' },
    { q: 'How does KFY SMART handle warranty coverage across components?', a: 'Published references include up to 5 years for selected OKIN motor configurations and up to 10 years for selected smart mattress programs. Exact coverage by motor, control box, frame, and fabric is confirmed in writing per contract.' },
  ];

  writePage('compliance/index.html', renderShell({
    title: 'Quality Control & Market Compliance Support | KFY SMART',
    description: 'Explore KFY SMART 6-stage quality inspection process, market-specific compliance documentation review, and transparent warranty boundaries.',
    canonical: '/compliance/',
    ogImage: '/assets/images/about-v2/quality-control/function-testing-1200x900.webp',
    activeNav: 'compliance',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Quality & Compliance', url: '/compliance/' }]), faqNode(compFaqs)],
    body: `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Quality Assurance &amp; Documentation Boundaries</span>
    <h1>6-Stage Quality Control &amp; Market-Verified Compliance Support</h1>
    <p class="v4-hero-lead">Transparent B2B quality gates across our four equity-backed partner factories—built on verified test scope, honest non-medical positioning, and written warranty terms.</p>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">Quality &amp; Compliance</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · Quality &amp; Compliance</span>
    <h2>How Does KFY SMART Verify Product Quality and Destination Compliance?</h2>
    <p>KFY SMART coordinates a 6-stage inspection workflow—incoming materials, structural assembly, motion and control electronics testing, surface appearance, packaging/markings, and pre-shipment checks—across its four equity partner factories. Documentation for electrical safety, electromagnetic compliance, and upholstery/foam specifications is verified per selected SKU and target market before order confirmation.</p>
    <div class="geo-meta"><span>6-Stage QC Gates</span><span>Market-Specific Files</span><span>Non-Medical Claims Discipline</span><a href="/contact/#category=OEM%20%2F%20ODM%20%26%20Private%20Label">Request Doc Checklist ↗</a></div>
  </div>
  <div class="v4-grid-3" style="margin-bottom:36px;">
    <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/quality-control/frame-inspection-1200x900.webp', 'Incoming and frame inspection')}</div><div class="v4-card-body"><h3>1–2. Incoming &amp; Frame Assembly</h3><p>2 mm cold-drawn steel gauge, weld joints, hardware fasteners, and upholstery alignment checked against approved specs.</p></div></article>
    <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/quality-control/function-testing-1200x900.webp', 'Motion and electronics testing')}</div><div class="v4-card-body"><h3>3–4. Motion, Electronics &amp; Finish</h3><p>Full articulation cycle check, remote handset pairing, USB/LED/massage functional verification, and fabric finish review.</p></div></article>
    <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/quality-control/pre-shipment-check-1200x900.webp', 'Packaging and pre-shipment check')}</div><div class="v4-card-body"><h3>5–6. Packaging &amp; Pre-Shipment</h3><p>Carton dimensions, accessory BOM completeness, shipping marks, and container loading supervision.</p></div></article>
  </div>
</div>
${renderFaqSection('Quality & Compliance FAQ', compFaqs)}`,
  }));

  // /tools/container-calculator/index.html
  const calcFaqs = [
    { q: 'Which container size does the KFY SMART calculator model?', a: 'The estimator models 40HQ container utilization using verified model-by-size 40HQ load capacities (ranging from 42 King SS301 units up to 650 Twin BF111/BC101 units) and gross carton weights.' },
    { q: 'Can I mix multiple adjustable bed base sizes or models in one 40HQ container?', a: 'Yes. Add multiple models and sizes in the calculator to preview estimated percentage volume share, total unit count, and estimated gross weight, then click "Quote This Load Plan" to pass the breakdown directly to our export team.' },
    { q: 'Can 25 cm companion mattresses be co-loaded with adjustable bed bases?', a: 'Yes, mixed base + companion mattress container plans are supported on project basis and finalized by our packing engineering team based on compression and stacking rules.' },
  ];

  writePage('tools/container-calculator/index.html', renderShell({
    title: '40HQ Adjustable Bed Base Container Loading Calculator | KFY SMART',
    description: 'Free B2B 40HQ container mix-load estimator for adjustable bed bases: compare carton dimensions, gross weights, and up to 650 units/40HQ.',
    canonical: '/tools/container-calculator/',
    ogImage: '/assets/images/products/adjustable-bed-bases/bf111/hero.png',
    activeNav: 'resources',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Tools', url: '/tools/container-calculator/' }, { name: '40HQ Container Calculator', url: '/tools/container-calculator/' }]), faqNode(calcFaqs)],
    body: `
<section class="v4-hero" style="padding:44px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Free B2B Logistics Tool</span>
    <h1>40HQ Adjustable Bed Base Container &amp; Weight Estimator</h1>
    <p class="v4-hero-lead">Plan mixed-SKU 40HQ shipments across 15 verified adjustable base models using exact carton sizes, gross weights, and 40HQ loading benchmarks.</p>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/products/adjustable-bed-bases/">Adjustable Bed Bases</a><span>›</span><span aria-current="page">40HQ Container Calculator</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · 40HQ Container Capacity</span>
    <h2>How Many Adjustable Bed Bases Fit Inside a 40HQ Container?</h2>
    <p>Depending on chassis and carton height, a 40HQ container loads between 42 units (SS301 King surround cabinet) and 650 units (BF111/BC101 Twin 4.3" slim cartons). Mainstream foldable 2-motor bases (BF105, BF109, BF301, GF202) typically load 320–360 Twin, 240 Queen, and 160 King units per 40HQ, while the detachable BC201 loads 482 Queen and 454 single-piece King units.</p>
    <div class="geo-meta"><span>42 to 650 Units / 40HQ</span><span>Live Mix-Load Share %</span><a href="/products/adjustable-bed-bases/">Browse All 24 Bases ↗</a></div>
  </div>
  ${renderContainerCalculatorWidget('Build Your Mixed-SKU 40HQ Load Plan')}
</div>
${renderFaqSection('Container Loading & Freight FAQ', calcFaqs)}`,
  }));

  // /about/index.html — High-Trust B2B Conversion & GEO Entity Hub
  const aboutFaqs = [
    { q: 'Who operates KFY SMART and what is its manufacturing background?', a: 'KFY SMART is operated by Anhui Care For You Network Technology Co., Ltd. (a KFY Group company headquartered in Hefei, Anhui, China) and is backed by partner factory manufacturing heritage dating back to 2001 across four equity-backed partner factories.' },
    { q: 'Do you support live video factory audits and third-party pre-shipment inspections?', a: 'Yes. Prospective B2B buyers can book a live video walkthrough of our production lines or arrange third-party pre-shipment inspection agencies (such as SGS or Intertek) prior to container dispatch.' },
    { q: 'Can buyers start with a 20-unit trial order or mix bases and mattresses in one 40HQ?', a: 'Yes. Standard OEM/ODM programs generally start from 20 units (certain OKIN configurations from 50 units), and adjustable bed bases, smart beds, headboards, and 25 cm companion mattresses can be combined in a single 40HQ container.' },
    { q: 'Which foam, fabric, and electrical compliance standards can KFY SMART support?', a: 'Depending on the selected model and target market BOM, supply-chain components incorporate CertiPUR-US flexible polyurethane & memory foam, OEKO-TEX Standard 100 (Class II) skin-contact upholstery/mattress fabrics, GRS 4.0 recycled textile options, and CCC (GB 4943.1) power supply compliance alongside US/CA/UK/EU market documentation review.' },
    { q: 'How are OEM private-label branding and NDA confidentiality handled?', a: 'We support custom embroidered decks, carton graphics, multilingual user manuals, and wireless remote branding under NDA protection once product specifications and BOMs are frozen.' },
    { q: 'What warranty benchmarks and spare-parts coordination apply?', a: 'Selected programs reference up to a 5-year motor benchmark on adjustable bed bases and up to a 10-year benchmark on smart mattresses, supported by consolidated spare-parts coordination and written component terms per order.' },
  ];
  const aboutPageNode = {
    '@type': 'AboutPage',
    '@id': `${BRAND.domain}/about/#webpage`,
    url: `${BRAND.domain}/about/`,
    name: 'About KFY SMART | Partner Manufacturing Since 2001 & 4 Equity Factories',
    mainEntity: { '@id': `${BRAND.domain}/#organization` },
  };
  writePage('about/index.html', renderShell({
    title: 'About KFY SMART | Manufacturing Since 2001 & 4 Factories',
    description: 'Backed by partner factory heritage since 2001, 4 equity-backed partner factories, KFY Group export logistics, and verified CertiPUR-US / OEKO-TEX / GRS / CCC standards.',
    canonical: '/about/',
    ogImage: '/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp',
    activeNav: 'about',
    graph: [
      breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'About', url: '/about/' }]),
      aboutPageNode,
      ...PRODUCT_PROOF_VIDEO_NODES,
      faqNode(aboutFaqs),
    ],
    body: `
<section class="v4-hero" style="padding:56px 0 48px;">
  <div class="v4-container">
    <div class="about-hero-split">
      <div>
        <span class="about-hero-pill">Hefei Headquarters · Partner Heritage Since 2001</span>
        <h1 style="font-size:clamp(2.05rem,3.1vw,2.9rem);line-height:1.08;letter-spacing:-0.02em;margin:0 0 14px;">Integrated Manufacturing &amp; Global Export Backed by 4 Equity Partner Factories</h1>
        <p class="v4-hero-lead" style="max-width:52ch;">Operated by ${esc(BRAND.legalName)} (${esc(BRAND.group)}), KFY SMART unites over two decades of partner factory heritage (since 2001) with 6-stage quality control and 40HQ cross-border fulfillment.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px;">
          <a class="v4-btn v4-btn-primary" href="/contact/#subject=Video%20Factory%20Tour">Book Video Factory Tour →</a>
          <a class="v4-btn v4-btn-ghost-light" href="/tools/container-calculator/">Open 40HQ Mix Calculator</a>
        </div>
      </div>
      <div class="about-hero-visual">
        ${imgTag('/assets/images/about-v2/hero/about-real-showroom-demo.png', 'KFY SMART real studio demonstration of articulated adjustable bed base', { loading: 'eager' })}
      </div>
    </div>
    <div class="about-kpi-bar">
      <div class="about-kpi-card"><strong>Since 2001</strong><span>Partner factory heritage across steel frames, actuators &amp; sleep systems</span></div>
      <div class="about-kpi-card"><strong>4 Equity Factories</strong><span>Direct equity alignment for BOM traceability &amp; priority scheduling</span></div>
      <div class="about-kpi-card"><strong>38+ Platforms</strong><span>24 Adjustable Bases · E1–E6 Smart Beds · W1–W8 &amp; 25 cm Mattresses</span></div>
      <div class="about-kpi-card"><strong>20+ MOQ · ~45d</strong><span>Low trial minimums (50 OKIN ref.), 6-stage QC &amp; 40HQ mix-loads</span></div>
    </div>
  </div>
</section>

<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">About</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Verified Brand Entity · Quick Answer</span>
    <h2>Why Do Global B2B Buyers Source Smart Sleep Programs from KFY SMART?</h2>
    <p>KFY SMART (operated by Anhui Care For You Network Technology Co., Ltd., part of KFY Group in Hefei, China) combines equity interests in four specialized partner factories (with manufacturing roots since 2001) with unified export logistics. Buyers can mix 24 Adjustable Bed Base platforms (loading up to 650 Twin / 380 Queen units per 40HQ in 4.3" slim UPS cartons), E1–E6 Smart Beds, and W1–W8 Smart Mattresses from 20-unit MOQs under ~45-day production schedules and 6-stage pre-shipment inspection.</p>
    <div class="geo-meta"><span>Entity: Anhui Care For You Network Technology Co., Ltd.</span><span>Partner Heritage: Since 2001</span><span>4 Equity Partner Factories</span><a href="/contact/">Request Company Profile ↗</a></div>
  </div>
  <div class="v4-grid-2" style="margin:0 0 32px;">
    <div class="v4-trust-item" style="background:#f0fdf4;border:1px solid #bbf7d0;">
      <span style="color:#15803d;">What We Supply (B2B Scope)</span>
      <strong>OEM / ODM &amp; Wholesale Programs</strong>
      <ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-ink);font-size:0.9rem;line-height:1.55;">
        <li>Brand, retailer, importer &amp; hospitality orders from <strong>MOQ 20+ units</strong> (50 OKIN ref.)</li>
        <li>Mixed 40HQ container loading across bases, smart beds, headboards &amp; 25 cm mattresses</li>
        <li>Private-label packaging, carton drop-test engineering &amp; 6-stage AQL QC</li>
      </ul>
    </div>
    <div class="v4-trust-item" style="background:#fff7ed;border:1px solid #fed7aa;">
      <span style="color:#b45309;">What We Don’t Do (Clear Boundaries)</span>
      <strong>Explicit Procurement Limits</strong>
      <ul style="margin:8px 0 0;padding-left:18px;color:var(--v4-ink);font-size:0.9rem;line-height:1.55;">
        <li>No single-unit B2C retail orders or individual consumer drop-shipping</li>
        <li>No medical-device, clinical diagnosis, or hospital treatment claims on Hi-Low/care models</li>
        <li>E1–E6 Smart Beds ship as motorized frames; mattresses are sourced or bundled separately</li>
      </ul>
    </div>
  </div>
</div>

<section class="v4-section v4-section-white">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Procurement Comparison · Structure Matters</span>
      <h2>KFY SMART Equity-Factory Model vs. Single Factory vs. Pure Broker</h2>
      <p>How our 4-factory equity structure plus KFY Group logistics solves MOQ, mix-load, and compliance bottlenecks for growing sleep brands and importers.</p>
    </div>
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead>
          <tr>
            <th scope="col">Procurement Dimension</th>
            <th scope="col">KFY SMART (4 Equity Partner Factories + KFY Group)</th>
            <th scope="col">Traditional Single-Line Factory</th>
            <th scope="col">Pure Trading Broker</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Multi-Category 40HQ Mix-Load</th>
            <td>Combine adjustable bases, smart beds, headboards &amp; 25 cm companion mattresses in one 40HQ</td>
            <td>Restricted to a single category; buyers must consolidate separate shipments</td>
            <td>Dependent on external trading partners with inconsistent lead times</td>
          </tr>
          <tr>
            <th scope="row">Manufacturing Control &amp; QC</th>
            <td>Direct equity alignment across 4 lines with standardized 6-stage QC gates</td>
            <td>Direct on own line only; cannot self-inspect matched accessories</td>
            <td>Limited shop-floor visibility or engineering control</td>
          </tr>
          <tr>
            <th scope="row">MOQ &amp; Trial Flexibility</th>
            <td>From 20 units (50 OKIN ref.) with structured SKU tiers (GF/BF/BC/LS/HS/SS &amp; D-Series)</td>
            <td>Typically high container minimums per tooling change</td>
            <td>High markups on small-batch trial orders</td>
          </tr>
          <tr>
            <th scope="row">Material &amp; Electrical Compliance</th>
            <td>CertiPUR-US, OEKO-TEX 100 (Class II), GRS 4.0 &amp; CCC supply-chain packs + US/EU review</td>
            <td>Varies widely by sub-component vendor</td>
            <td>Often relies on generic unverified certificates</td>
          </tr>
          <tr>
            <th scope="row">OEM/ODM Customization</th>
            <td>US/EU sizing, custom carton artwork, 7 remote series, App/voice/USB/LED BOM modularization</td>
            <td>Rigid standard SKUs; slow to customize electronics &amp; upholstery together</td>
            <td>Re-quotes specs across middlemen with engineering delays</td>
          </tr>
          <tr>
            <th scope="row">Cross-Border Export Logistics</th>
            <td>Supported by KFY Group export documentation, pallet/carton optimization &amp; container dispatch</td>
            <td>Usually FOB gate only with minimal Amazon/DTC carton optimization</td>
            <td>Third-party forwarding with split accountability</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="v4-section">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">4 Equity Partner Factories · Specialized Division of Labor</span>
      <h2>Dedicated Lines Across Frames, Upholstery, Electronics &amp; Mattresses</h2>
      <p>Each core subsystem runs inside a specialized equity-backed partner facility rather than an improvised general workshop.</p>
    </div>
    <div class="v4-grid-4" style="margin-bottom:32px;">
      <article class="v4-card"><div class="v4-card-body"><span class="v4-chip">Line 01 · Steel &amp; Weld</span><h3>Heavy Steel Frame Fabrication</h3><p>Laser cutting, 2 mm cold-drawn tube bending, robotic welding, and durable powder-coat finishing for foldable &amp; rigid bases.</p></div></article>
      <article class="v4-card"><div class="v4-card-body"><span class="v4-chip">Line 02 · Motion &amp; Tech</span><h3>Actuators &amp; Smart Controls</h3><p>2–4 motor lift assembly, quiet linkage calibration, wireless remote pairing, USB charging, LED strips &amp; App/voice modules.</p></div></article>
      <article class="v4-card"><div class="v4-card-body"><span class="v4-chip">Line 03 · Upholstery</span><h3>Smart Beds &amp; Headboards</h3><p>Tailored fabric surrounds for E1–E6 smart beds, HB01–HB08 / CW012–CW014 headboards, and matching smart nightstands.</p></div></article>
      <article class="v4-card"><div class="v4-card-body"><span class="v4-chip">Line 04 · Sleep Cores</span><h3>Smart &amp; Companion Mattresses</h3><p>Contour-flex foam &amp; pocket-spring mattresses (W1–W8 + 25 cm companions) with compressed roll-pack and export boxing.</p></div></article>
    </div>
    <div class="v4-grid-3">
      <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/oem-odm/01-frame-staging.webp', 'Raw steel tubing staging')}</div><div class="v4-card-body"><h3>01 · Incoming Frame Staging</h3><p>Structured steel tubing and bracket staging verified before line release.</p></div></article>
      <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/oem-odm/02-welding-fabrication.webp', 'Steel frame welding fabrication')}</div><div class="v4-card-body"><h3>02 · Robotic Frame Welding</h3><p>Consistent weld penetration across foldable, zero-clearance, and surround chassis.</p></div></article>
      <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/oem-odm/03-powder-coating.webp', 'Electrostatic powder coating line')}</div><div class="v4-card-body"><h3>03 · Electrostatic Powder Coating</h3><p>Corrosion-resistant frame finishing built for humid sea transit and long retail use.</p></div></article>
      <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/oem-odm/04-upholstery-preparation.webp', 'Upholstery and smart bed assembly')}</div><div class="v4-card-body"><h3>04 · Tailored Upholstery Prep</h3><p>Precision textile wrapping for upholstered decks, headboards, and nightstands.</p></div></article>
      <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/oem-odm/05-automated-packaging.webp', 'Automated export packaging line')}</div><div class="v4-card-body"><h3>05 · Slim Carton &amp; Drop Packaging</h3><p>4.3" UPS-ready carton boxing and protective corner reinforcement for transit safety.</p></div></article>
      <article class="v4-card"><div class="v4-card-media cover">${imgTag('/assets/images/about-v2/oem-odm/06-loading-dispatch.webp', '40HQ container loading and dispatch')}</div><div class="v4-card-body"><h3>06 · 40HQ Container Loading</h3><p>Verified pallet and floor-loaded 40HQ dispatch up to 650 units per container.</p></div></article>
    </div>
  </div>
</section>

${renderVideoProofSection({ sectionCls: 'v4-section v4-section-white' })}

<section class="v4-section">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Verified Material &amp; Component Compliance</span>
      <h2>Supply-Chain Standards Backing Foams, Textiles &amp; Electronics</h2>
      <p>Key raw-material and electrical safety standards supported across our core supply chain. Project-matched verification reports and destination market compliance files (US/CA/UK/EU) are shared during quotation and BOM freeze.</p>
    </div>
    <div class="about-cert-grid">
      <article class="about-cert-card">
        <span class="about-cert-badge">Foam Safety</span>
        <h3>CertiPUR-US® Foam</h3>
        <p>Verified flexible polyurethane, plush, and viscoelastic memory/gel foam families engineered without restricted flame retardants or heavy metals.</p>
        <div class="about-cert-note">Scope: Mattresses &amp; upholstery comfort layers</div>
      </article>
      <article class="about-cert-card">
        <span class="about-cert-badge">Skin-Contact Textile</span>
        <h3>OEKO-TEX® Standard 100</h3>
        <p>Product Class II (direct contact with skin) tested knitted, Lyocell, and 3D breathable fabrics across smart mattresses and bed decks.</p>
        <div class="about-cert-note">Scope: Annex 4 harmful-substance screening</div>
      </article>
      <article class="about-cert-card">
        <span class="about-cert-badge">Recycled Textile Option</span>
        <h3>GRS 4.0 Certified Chain</h3>
        <p>Global Recycled Standard (GRS 4.0) textile sourcing option available for eco-positioned DTC and retail bedding lines.</p>
        <div class="about-cert-note">Scope: Verified recycled fabric BOMs</div>
      </article>
      <article class="about-cert-card">
        <span class="about-cert-badge">Electrical Safety</span>
        <h3>CCC (GB 4943.1) &amp; Market Checks</h3>
        <p>Certified switching power supply safety architecture complemented by destination UL/FCC/CE/UKCA/RoHS verification per project.</p>
        <div class="about-cert-note">Scope: Power boxes, actuators &amp; controls</div>
      </article>
    </div>
  </div>
</section>

<section class="v4-section">
  <div class="v4-container">
    <div class="v4-section-head">
      <span class="v4-eyebrow">Transparent OEM / ODM Workflow</span>
      <h2>From First Inquiry to Container Dispatch in 6 Verified Stages</h2>
      <p>Predictable engineering handoffs, transparent ~45-day production benchmarks, and full procurement documentation at every milestone.</p>
    </div>
    <div class="about-process-grid" style="margin-bottom:36px;">
      <article class="about-process-card"><span class="about-process-step">01</span><h3>Spec &amp; Channel Freeze</h3><p>Confirm US/EU sizes, motor tier (2M–4M), upholstery colorway, remote series, and modular upgrades.</p></article>
      <article class="about-process-card"><span class="about-process-step">02</span><h3>40HQ Mix &amp; Quote Plan</h3><p>Optimize carton dimensions (including 4.3" UPS cartons) and mixed-SKU loading via BOM quotation.</p></article>
      <article class="about-process-card"><span class="about-process-step">03</span><h3>Golden Sample Approval</h3><p>Validate articulation smoothness, fabric tension, private-label printing, and packaging drop protection.</p></article>
      <article class="about-process-card"><span class="about-process-step">04</span><h3>Production &amp; 6-Stage QC</h3><p>Frame welding check, actuator cycle tests, USB/LED power validation, and AQL pre-shipment inspection.</p></article>
      <article class="about-process-card"><span class="about-process-step">05</span><h3>KFY Group Export Loading</h3><p>Supervised 40HQ loading supervision, shipping marks check, and international customs documentation.</p></article>
      <article class="about-process-card"><span class="about-process-step">06</span><h3>Warranty &amp; Spare Parts</h3><p>Consolidated spare actuators/control boxes and up to 5-yr motor / 10-yr mattress warranty benchmarks.</p></article>
    </div>

    <div class="about-split-box" style="margin-bottom:32px;">
      <div class="about-split-media">${imgTag('/assets/images/about/kfy-smart-documentation-toolkit.webp', 'KFY SMART buyer documentation toolkit')}</div>
      <div>
        <span class="v4-eyebrow">Buyer Deliverables</span>
        <h3 style="font-size:1.45rem;margin:6px 0 10px;">What Every B2B Partner Receives Before &amp; During Production</h3>
        <p style="color:var(--v4-muted);margin:0;">We eliminate procurement guesswork by supplying standardized engineering and compliance packets matched to your target country.</p>
        <ul class="about-list">
          <li>Exact dimension, net/gross weight &amp; carton loading sheets (in &amp; cm)</li>
          <li>Itemized OEM BOM freeze sheet covering motors, remotes &amp; upholstery swatches</li>
          <li>6-stage QC inspection checklist &amp; pre-shipment photo/video verification (SGS/Intertek welcome)</li>
          <li>Material &amp; electrical compliance reference pack (CertiPUR-US, OEKO-TEX 100, GRS 4.0, CCC + destination review)</li>
        </ul>
      </div>
    </div>

    <div class="about-split-box">
      <div>
        <span class="v4-eyebrow">KFY Group Global Fulfillment</span>
        <h3 style="font-size:1.45rem;margin:6px 0 10px;">Serving North America, UK, EU &amp; Global Sleep Markets</h3>
        <p style="color:var(--v4-muted);margin:0;">Supported by KFY Group’s cross-border export coordination, our platforms ship worldwide in regional footprints (US Twin–Split King and EU 90/120/150/180×200 cm) with parcel-friendly or container-dense packaging.</p>
        <ul class="about-list">
          <li>US &amp; Canada e-commerce (UPS/FedEx eligible 4.3" cartons up to 650/40HQ)</li>
          <li>UK &amp; European brick-and-mortar retail (slatted &amp; upholstered bed programs)</li>
          <li>Hospitality suites &amp; non-clinical assisted living comfort solutions</li>
        </ul>
      </div>
      <div class="about-split-media">${imgTag('/assets/images/about-v2/global-markets/kfy-smart-global-b2b-markets-map.svg', 'KFY SMART global B2B export markets map')}</div>
    </div>
  </div>
</section>

${renderFaqSection('Company, Audit & OEM Procurement FAQ', aboutFaqs)}

<section class="v4-section">
  <div class="v4-container">
    <div class="about-cta-band">
      <span class="v4-eyebrow" style="color:#f3d4a2;">Start Your Program</span>
      <h2>Ready to Audit Our Lines or Calculate Your First Container?</h2>
      <p>Whether you need a live video factory walkthrough, 2026 wholesale specification sheets, or a mixed-SKU 40HQ loading quote, our Hefei team responds within one business day.</p>
      <div class="about-cta-actions">
        <a class="v4-btn v4-btn-primary" href="/contact/#subject=Video%20Factory%20Tour">Book Video Factory Tour →</a>
        <a class="v4-btn v4-btn-ghost-light" href="/contact/">Request 2026 Catalog &amp; Quote</a>
        <a class="v4-btn v4-btn-ghost-light" href="/tools/container-calculator/">40HQ Mix Calculator</a>
      </div>
    </div>
  </div>
</section>`,
  }));

  // /contact/index.html — keep exact form fields, data attributes, Turnstile, and script tags intact!
  const contactExtraHead = `<style>.contact-form-card{background:#fff;border:1px solid var(--v4-line);border-radius:18px;padding:30px;box-shadow:var(--v4-shadow);position:relative}.contact-grid{display:grid;grid-template-columns:1.55fr 0.95fr;gap:28px;align-items:start}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.form-grid label{display:block;font-weight:700;font-size:.9rem}.form-grid input,.form-grid select,.form-grid textarea{width:100%;margin-top:6px;padding:11px 13px;border:1px solid rgba(15,23,42,.2);border-radius:10px;background:#fff}.form-grid textarea{min-height:140px}.form-grid .full{grid-column:1/-1}.required-mark{color:#b42318}.field-error{display:block;min-height:1.2em;margin-top:4px;color:#b42318;font-size:.8rem;font-weight:650}.privacy-consent{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 10px;align-items:start}.privacy-consent input{width:18px;height:18px;margin-top:4px}.privacy-note{margin:-4px 0 0;color:var(--v4-muted);font-size:.86rem}.contact-honeypot{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;overflow:hidden!important}.turnstile-frame{min-height:65px}.form-submit-row{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.form-status.success{color:#15803d;font-weight:700}.form-status.error{color:#b42318;font-weight:700}.contact-form-card .inquiry-guidance{margin:0 0 18px;padding:14px 16px;border-left:3px solid var(--v4-accent);background:#eff6ff;color:#1e3a8a;font-weight:700}.contact-form-card .inquiry-guidance[hidden]{display:none}.contact-form-card .inquiry-message-help{display:block;margin-top:6px;color:var(--v4-muted);font-size:.86rem}.contact-card{background:#fff;border:1px solid var(--v4-line);border-radius:18px;padding:26px}.contact-method{display:flex;flex-direction:column;padding:14px 0;border-bottom:1px solid var(--v4-line)}.contact-method b{color:var(--v4-navy)}.contact-method span{color:var(--v4-muted)}@media(max-width:900px){.contact-grid,.form-grid{grid-template-columns:1fr}}</style>`;
  const contactBody = `
<section class="v4-hero" style="padding:44px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">Contact KFY SMART</span>
    <h1>Request an OEM/ODM or Container Quotation</h1>
    <p class="v4-hero-lead">Share your target market, preferred models (GF/BF/BC/LS/HS/SS, D401–D802, E1–E6, W1–W8), sizing, and estimated quantity. Our team responds within one business day.</p>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">Contact</span></nav>
  <div class="contact-grid" style="margin-bottom:48px;">
    <div>
      <div style="margin:0 0 18px;padding:16px 20px;border-radius:14px;background:#0f172a;color:#fff;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;">
        <div>
          <strong style="display:block;font-size:0.98rem;">Fast-Track B2B Inquiry (No Form Required)</strong>
          <span style="font-size:0.84rem;color:#cbd5e1;">Get our 2026 PDF catalog, MOQ 20+ price tiers &amp; 40HQ landed-cost estimate directly.</span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a class="v4-btn v4-btn-primary v4-btn-sm" href="${BRAND.whatsappUrl}?text=Hello%20KFY%20SMART%2C%20please%20send%20the%202026%20B2B%20catalog%20and%2040HQ%20quote." target="_blank" rel="noopener">WhatsApp Direct →</a>
          <a class="v4-btn v4-btn-ghost-light v4-btn-sm" href="mailto:${BRAND.email}?cc=${BRAND.ccEmail}&amp;subject=KFY%20SMART%20B2B%20Catalog%20%26%20Quote%20Request">Email Us</a>
        </div>
      </div>
      <form class="form-card contact-form-card" id="inquiry-form" data-contact-form novalidate>
        <p class="inquiry-guidance" data-inquiry-guidance hidden></p>
        <p style="margin:0 0 18px;color:var(--v4-muted);font-size:0.9rem;">Fields marked with * are required.</p>
        <div class="form-grid">
          <label for="name"><span class="form-label">Name <span class="required-mark" aria-hidden="true">*</span></span><input id="name" name="name" autocomplete="name" minlength="2" maxlength="100" required aria-describedby="name-error"><span class="field-error" id="name-error"></span></label>
          <label for="businessEmail"><span class="form-label">Business Email <span class="required-mark" aria-hidden="true">*</span></span><input id="businessEmail" type="email" name="businessEmail" autocomplete="email" maxlength="254" required aria-describedby="businessEmail-error"><span class="field-error" id="businessEmail-error"></span></label>
          <label for="companyName"><span class="form-label">Company Name <span class="required-mark" aria-hidden="true">*</span></span><input id="companyName" name="companyName" autocomplete="organization" minlength="2" maxlength="150" required aria-describedby="companyName-error"><span class="field-error" id="companyName-error"></span></label>
          <label for="country"><span class="form-label">Country / Region <span class="required-mark" aria-hidden="true">*</span></span><input id="country" name="country" list="country-options" autocomplete="country-name" maxlength="100" required aria-describedby="country-error"><datalist id="country-options"></datalist><span class="field-error" id="country-error"></span></label>
          <label for="productInterest"><span class="form-label">Product Interest <span class="required-mark" aria-hidden="true">*</span></span><select id="productInterest" name="productInterest" required aria-describedby="productInterest-error"><option value="">Select a product interest</option><option>Adjustable Bed Bases</option><option>Smart Beds</option><option>Smart Mattresses</option><option>OEM / ODM &amp; Private Label</option><option>Hotel / Project Solutions</option><option>Other / Not Sure</option></select><span class="field-error" id="productInterest-error"></span></label>
          <label for="specificProduct"><span class="form-label">Specific Product or Model <span style="font-weight:500;color:var(--v4-muted);">(Optional)</span></span><input id="specificProduct" name="specificProduct" maxlength="100" aria-describedby="specificProduct-error"><span class="field-error" id="specificProduct-error"></span></label>
          <label for="estimatedQuantity"><span class="form-label">Estimated Quantity <span style="font-weight:500;color:var(--v4-muted);">(Optional)</span></span><input id="estimatedQuantity" name="estimatedQuantity" maxlength="100" placeholder="e.g. 50 pcs, trial order, 1x 40HQ" aria-describedby="estimatedQuantity-error"><span class="field-error" id="estimatedQuantity-error"></span></label>
          <label for="phone"><span class="form-label">Phone / WhatsApp <span style="font-weight:500;color:var(--v4-muted);">(Optional)</span></span><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="50" aria-describedby="phone-error"><span class="field-error" id="phone-error"></span></label>
          <label class="full" for="message"><span class="form-label" id="message-label">Message <span class="required-mark" aria-hidden="true">*</span></span><textarea id="message" name="message" minlength="10" maxlength="2000" placeholder="Tell us your target market, sizes, functions and estimated quantity." required aria-labelledby="message-label" aria-describedby="inquiry-message-help message-error"></textarea><span class="inquiry-message-help" id="inquiry-message-help" data-inquiry-message-help>Start with your target market, sizes, functions and estimated quantity. Mark undecided details as “not sure”.</span><span class="field-error" id="message-error"></span></label>
          <label class="full privacy-consent" for="privacyAgreement"><input id="privacyAgreement" type="checkbox" name="privacyAgreement" required aria-describedby="privacyAgreement-error privacy-note"><span>I acknowledge that I have read the <a style="color:var(--v4-accent);text-decoration:underline;" href="/privacy-policy/">Privacy Policy</a> and understand that KFY SMART will use my information to respond to my inquiry.</span><span class="field-error" id="privacyAgreement-error"></span></label>
          <p class="full privacy-note" id="privacy-note">Your information will only be used to review and respond to your business inquiry. We do not sell your personal information.</p>
          <label class="contact-honeypot" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
          <div class="full turnstile-frame" data-turnstile tabindex="-1" aria-label="Security verification"></div>
          <div class="full form-submit-row"><button class="v4-btn v4-btn-primary" type="submit">Send Inquiry</button><p class="form-status" data-form-status role="status" aria-live="polite" tabindex="-1"></p></div>
        </div>
      </form>
    </div>
    <aside class="contact-card">
      <span class="v4-eyebrow">Direct B2B Desk</span>
      <h2 style="margin:6px 0 8px;">Connect Directly</h2>
      <a class="contact-method" href="${BRAND.whatsappUrl}?text=Hello%20KFY%20SMART%2C%20I%20am%20interested%20in%20your%20B2B%20smart%20sleep%20products." target="_blank" rel="noopener"><b>WhatsApp</b><span>${BRAND.whatsapp}</span></a>
      <a class="contact-method" href="mailto:${BRAND.email}?cc=${BRAND.ccEmail}"><b>Email</b><span>${BRAND.email}</span></a>
      <a class="contact-method" href="https://www.linkedin.com/company/kfy-smart" target="_blank" rel="noopener noreferrer"><b>LinkedIn</b><span>KFY SMART</span></a>
      <div class="contact-method" style="border-bottom:0;"><b>Legal Entity &amp; HQ</b><span>${esc(BRAND.legalName)} · ${esc(BRAND.location)} (${esc(BRAND.group)})</span></div>
      <div style="margin-top:14px;padding:14px;border-radius:12px;background:#f8fafc;border:1px solid var(--v4-line);font-size:0.86rem;color:var(--v4-ink);">
        <strong style="display:block;margin-bottom:6px;color:var(--v4-navy);">What Happens Next (Response SLA)</strong>
        <ol style="margin:0;padding-left:18px;color:var(--v4-muted);line-height:1.55;">
          <li>Reply within <strong>1 business day (24h)</strong> from our Hefei B2B desk</li>
          <li>Receive itemized SKU spec sheet, MOQ (20+) &amp; 40HQ container mix plan</li>
          <li>Confirm sample / video factory audit (~45d standard production)</li>
        </ol>
      </div>
      <div style="margin-top:14px;padding:14px;border-radius:12px;background:var(--v4-bg);border:1px solid var(--v4-line);font-size:0.86rem;color:var(--v4-muted);">
        Need container math or warranty terms first? <a style="color:var(--v4-accent);font-weight:700;" href="/tools/container-calculator/">40HQ Calculator →</a> · <a style="color:var(--v4-accent);font-weight:700;" href="/shipping-and-warranty/">Shipping &amp; Warranty Policy →</a>
      </div>
    </aside>
  </div>
</div>`;

  writePage('contact/index.html', renderShell({
    title: 'Contact KFY SMART | B2B Smart Sleep Inquiry',
    description: 'Submit your adjustable bed base, smart bed, or smart mattress OEM/ODM inquiry directly to KFY SMART.',
    canonical: '/contact/',
    ogImage: '/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp',
    activeNav: 'contact',
    extraHead: contactExtraHead,
    extraScripts: '<script src="/assets/js/contact-form.js?v=20261204" defer></script>',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Contact', url: '/contact/' }])],
    body: contactBody,
  }));

  // /shipping-and-warranty/index.html — B2B Delivery, Container Loading & Warranty Policy
  const swFaqs = [
    { q: 'What is KFY SMART’s standard MOQ and production lead time for OEM/ODM orders?', a: 'Standard trial and wholesale orders start at MOQ 20 units (50 units for select OKIN motor builds), with typical production lead time around 45 days after specification freeze and deposit.' },
    { q: 'How many adjustable bed bases fit in a 40HQ container, and can SKUs be mixed?', a: 'Yes, buyers can mix adjustable bed bases, E1–E6 smart beds, headboards, and 25 cm companion mattresses in one 40HQ container. Ultra-slim 4.3" UPS-ready foldable models (such as BF111 and BC101) load up to 650 Twin XL or 380–482 Queen units per 40HQ.' },
    { q: 'What warranty and after-sales spare-parts policy applies to KFY SMART products?', a: 'Selected smart mattress programs reference up to a 10-year mattress warranty, while adjustable bed base steel frames, actuators, control boxes, and remote handsets carry project-confirmed multi-year component warranties backed by spare-parts kits shipped with container orders.' },
    { q: 'Does KFY SMART handle C-end consumer returns or single-unit retail parcel shipping?', a: 'No. KFY SMART operates strictly as a B2B OEM/ODM manufacturer and wholesale exporter. All warranty claims, spare-parts replacements, and pre-shipment AQL inspections are handled directly with our B2B importer, brand, or retail partners.' },
  ];
  const swBody = `
<section class="v4-hero" style="padding:48px 0;">
  <div class="v4-container">
    <span class="v4-eyebrow">B2B Logistics, MOQ &amp; After-Sales Standards</span>
    <h1>Shipping, 40HQ Container Loading &amp; OEM Warranty Policy</h1>
    <p class="v4-hero-lead">Clear, machine-readable B2B terms for MOQ (20+ units), ~45-day production lead times, UPS/FedEx drop-test parcel cartons, mixed 40HQ loading, and component warranty &amp; spare-parts support.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;">
      <a class="v4-btn v4-btn-primary" href="/tools/container-calculator/">Open 40HQ Mix Calculator →</a>
      <a class="v4-btn v4-btn-ghost-light" href="/contact/">Request Freight &amp; BOM Quote</a>
    </div>
  </div>
</section>
<div class="v4-container">
  <nav class="v4-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">Shipping &amp; Warranty</span></nav>
  <div class="geo-brief">
    <span class="geo-eyebrow">Quick Answer · B2B Delivery &amp; Warranty</span>
    <h2>What Are KFY SMART’s Standard MOQ, Lead Time, Container Mix &amp; Warranty Terms?</h2>
    <p>KFY SMART (operated by ${esc(BRAND.legalName)}, ${esc(BRAND.group)}) supplies B2B OEM/ODM orders from <strong>20-unit MOQ</strong> (50 units for select OKIN builds) with typical <strong>~45-day production lead times</strong>. Buyers can mix 24 Adjustable Bed Bases (loading up to <strong>650 Twin XL / 482 Queen per 40HQ</strong> in UPS-ready cartons), E1–E6 Smart Beds, headboards, and 25 cm companion mattresses in one container. Selected smart mattresses carry up to a <strong>10-year warranty reference</strong>, and adjustable bases are supported by project-confirmed frame/actuator warranties and container-packed spare parts.</p>
    <div class="geo-meta"><span>MOQ: 20+ Units</span><span>Lead Time: ~45 Days</span><span>40HQ Mix-Load Enabled</span><a href="/compliance/">6-Stage QC Gates ↗</a></div>
  </div>

  <section class="v4-section" style="padding-top:16px;">
    <h2 style="margin-bottom:14px;">Packaging, Container Density &amp; Delivery Matrix</h2>
    <div class="geo-table-wrap">
      <table class="geo-table">
        <thead><tr><th>Program Type</th><th>Representative SKUs</th><th>Packaging Architecture</th><th>40HQ Load Benchmark</th><th>Typical Lead Time</th></tr></thead>
        <tbody>
          <tr><th>UPS / FedEx Parcel Foldable Bases</th><td>BF111, BC101, BC201, D401, D701</td><td>4.3"–17 cm slim foldable export cartons</td><td>Up to 650 Twin / 380–482 Queen / 454 King</td><td>~45 Days (MOQ 20+)</td></tr>
          <tr><th>Modular &amp; Hi-Low Surround Bases</th><td>D702, D703, D704, D801, HS101, LS301</td><td>Reinforced multi-zone or surround cartons</td><td>Confirmed per SKU &amp; size mix</td><td>~45 Days (MOQ 20+)</td></tr>
          <tr><th>Smart Beds (2mm Steel Chassis)</th><td>E1–E6 + HB01–CW014</td><td>Knock-down steel chassis + upholstered panels</td><td>Co-loadable with 25 cm companion mattresses</td><td>~45 Days (MOQ 20+)</td></tr>
          <tr><th>Smart &amp; Companion Mattresses</th><td>W1–W8 + 25 cm Companion</td><td>Compressed roll-pack or flat palletized</td><td>Co-loadable in mixed 40HQ containers</td><td>~45 Days (MOQ 20+)</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section class="v4-section v4-section-white" style="padding:36px;border-radius:18px;border:1px solid var(--v4-line);margin-bottom:36px;">
    <h2 style="margin-top:0;">Warranty Scope, Spare Parts &amp; Pre-Shipment Inspection</h2>
    <div class="v4-grid-2" style="margin-top:16px;">
      <div class="v4-trust-item" style="background:var(--v4-bg);">
        <span>Pre-Shipment Quality Assurance</span>
        <strong>6-Stage QC + Third-Party Audits</strong>
        <p style="margin-top:8px;color:var(--v4-muted);">Every batch undergoes frame weld checks, actuator load-cycle testing, drop-test carton verification, and AQL pre-shipment photo/video sign-off (SGS / Intertek inspections welcome).</p>
      </div>
      <div class="v4-trust-item" style="background:var(--v4-bg);">
        <span>After-Sales &amp; Component Coverage</span>
        <strong>Spare-Parts Kits + Written BOM Terms</strong>
        <p style="margin-top:8px;color:var(--v4-muted);">Container orders include agreed spare actuators, control boxes, and remote handsets to keep dealer after-sales resolution fast without international return shipping of whole frames.</p>
      </div>
    </div>
  </section>
</div>
${renderFaqSection('B2B Shipping & Warranty FAQ', swFaqs)}`;

  writePage('shipping-and-warranty/index.html', renderShell({
    title: 'B2B Shipping, 40HQ Loading & OEM Warranty Policy | KFY SMART',
    description: 'KFY SMART B2B OEM/ODM delivery terms: MOQ 20+, ~45-day production, up to 650 UPS-ready bases per 40HQ, mixed-container loading, and component warranty support.',
    canonical: '/shipping-and-warranty/',
    ogImage: '/assets/images/about-v2/oem-odm/06-loading-dispatch.webp',
    activeNav: 'about',
    graph: [breadcrumbNode([{ name: 'Home', url: '/' }, { name: 'Shipping & Warranty', url: '/shipping-and-warranty/' }]), faqNode(swFaqs)],
    body: swBody,
  }));

  // /404.html (keep noindex, nofollow)
  const html404 = renderShell({
    title: 'Page Not Found | KFY SMART',
    description: 'The requested page could not be found on KFY SMART.',
    canonical: '/404.html',
    ogImage: '/assets/images/about-v2/hero/kfy-smart-about-hero-sleep-scene-1600x1000.webp',
    body: `<section class="v4-section" style="text-align:center;padding:110px 0;"><div class="v4-container"><span class="v4-eyebrow">404</span><h1>Page Not Found</h1><p style="color:var(--v4-muted);max-width:46ch;margin:0 auto 24px;">The requested page may have moved during our KFY SMART 4.0 catalog upgrade.</p><div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;"><a class="v4-btn v4-btn-primary" href="/">Back to Home</a><a class="v4-btn v4-btn-outline" href="/products/adjustable-bed-bases/">Browse 24 Adjustable Bases</a></div></div></section>`,
  }).replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex, nofollow">');
  writePage('404.html', html404);
}

// 5. SYNC EXISTING /news/**, /privacy-policy/, /terms-of-use/ WITHOUT BREAKING URLs OR check-site.mjs
function syncExistingPages() {
  const stylesHash = createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, 'assets/css/styles.css'), 'utf8').replace(/\r\n/g, '\n'))
    .digest('hex')
    .slice(0, 12);

  const htmlFiles = [];
  function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith('.html')) htmlFiles.push(full);
    }
  }
  for (const sub of ['news', 'privacy-policy', 'terms-of-use']) {
    const p = path.join(ROOT, sub);
    if (fs.existsSync(p)) walk(p);
  }

  for (const file of htmlFiles) {
    let html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const isNewsIndex = rel === 'news/index.html';
    const active = rel.startsWith('news/') ? 'resources' : '';

    // Ensure v4-redesign.css is loaded alongside styles.css with fresh cache version
    if (!html.includes('/assets/css/v4-redesign.css')) {
      html = html.replace('</head>', '<link rel="stylesheet" href="/assets/css/v4-redesign.css?v=20261226-2">\n</head>');
    } else {
      html = html.replace(/\/assets\/css\/v4-redesign\.css(?:\?v=[a-z0-9-]+)?/gi, '/assets/css/v4-redesign.css?v=20261230-1');
    }
    if (isNewsIndex) {
      html = html.replace(/\/assets\/css\/styles\.css\?v=[a-z0-9]+/i, `/assets/css/styles.css?v=${stylesHash}`);
    }

    // Replace old header & footer seamlessly with V4 header & footer
    html = html.replace(/<header\b[\s\S]*?<\/header>/i, headerHtml(active));
    html = html.replace(/<footer\b[\s\S]*?<\/footer>[\s\S]*?<div class="floating-contact"[\s\S]*?<\/div><\/div>/i, footerHtml());

    // Ensure v4-tools.js is loaded for mobile menu & floating toggle
    if (!html.includes('/assets/js/v4-tools.js')) {
      html = html.replace('</body>', '<script src="/assets/js/v4-tools.js?v=20261230-1" defer></script>\n</body>');
    } else {
      html = html.replace(/\/assets\/js\/v4-tools\.js(?:\?v=[a-z0-9-]+)?/gi, '/assets/js/v4-tools.js?v=20261230-1');
    }

    // Convert any leftover /contact/?product=... query links to hash links (zero query-param crawl variants!)
    html = html.replace(/href="\/contact\/\?([^"]+)"/gi, 'href="/contact/#$1"');

    // Update internal links from deprecated e1..e4 under adjustable-bed-bases & s1..s4 to canonical V4 Smart Beds paths
    html = html
      .replace(/\/products\/adjustable-bed-bases\/e1-british-style-slatted-bed-base\//g, '/products/smart-beds/e1-british-style-slatted-smart-bed/')
      .replace(/\/products\/adjustable-bed-bases\/e2-american-style-adjustable-bed-base\//g, '/products/smart-beds/e2-american-style-smart-bed/')
      .replace(/\/products\/adjustable-bed-bases\/e3-foldable-adjustable-bed-base\//g, '/products/smart-beds/e3-foldable-smart-bed/')
      .replace(/\/products\/adjustable-bed-bases\/e4-sliding-style-adjustable-bed-base\//g, '/products/smart-beds/e4-sliding-style-smart-bed/')
      .replace(/\/products\/smart-beds\/s[1-4][^"']*\//g, '/products/smart-beds/');

    // Update old Organization description inside news pages to match 4-factory + KFY Group consistent positioning
    html = html.replace(/KFY SMART operates as an integrated manufacturing and trading business with equity interests in four factories, supporting B2B adjustable bed base, smart bed and smart mattress programs\./g, BRAND.summary);

    // Sync legacy WhatsApp & email references in existing news/legal pages
    html = html
      .replace(/https:\/\/wa\.me\/8618656530921/g, BRAND.whatsappUrl)
      .replace(/\+86\s*186\s*5653\s*0921/g, BRAND.whatsapp)
      .replace(/mailto:yinquan@kfygroup\.com/gi, `mailto:${BRAND.email}?cc=${BRAND.ccEmail}`)
      .replace(/(?<!cc=)yinquan@kfygroup\.com/gi, BRAND.email);

    // Add high-intent B2B Sourcing Fast-Track Strip right after .article-quick-answer on top 3 traffic guides
    const topGuideSlugs = [
      'news/adjustable-bed-base-power-outage-emergency-lowering-b2b-guide/index.html',
      'news/zero-clearance-adjustable-bed-base-b2b-guide/index.html',
      'news/adjustable-bed-base-mattress-retainer-b2b-guide/index.html',
    ];
    if (topGuideSlugs.includes(rel) && !html.includes('data-v4-b2b-strip')) {
      const strip = `\n<div data-v4-b2b-strip style="margin:20px 0 24px;padding:16px 20px;border-radius:14px;background:#0f172a;color:#fff;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;"><div><strong style="display:block;font-size:0.96rem;color:#fff;">Sourcing for a Mattress Brand, Retailer, or Hotel?</strong><span style="font-size:0.84rem;color:#cbd5e1;">B2B OEM/ODM only · MOQ 20+ · 4 Equity Partner Factories Since 2001 (650/40HQ UPS Cartons).</span></div><div style="display:flex;gap:10px;flex-wrap:wrap;"><a class="v4-btn v4-btn-primary v4-btn-sm" href="${BRAND.whatsappUrl}?text=Hello%20KFY%20SMART%2C%20please%20send%20the%202026%20spec%20and%20price%20sheet." target="_blank" rel="noopener">WhatsApp for 2026 Spec &amp; Price Sheet</a><a class="v4-btn v4-btn-ghost-light v4-btn-sm" href="/products/adjustable-bed-bases/">Compare 24 Adjustable Bases →</a></div></div>\n`;
      if (html.includes('</aside>')) {
        html = html.replace('</aside>', `</aside>${strip}`);
      } else {
        html = html.replace(/(class="article-quick-answer"[\s\S]*?<\/section>)/i, `$1${strip}`);
      }
    }

    // Add V4 conversion & 40HQ tool cross-link block inside article pages before </main> if not present
    if (rel.startsWith('news/') && !isNewsIndex && !rel.includes('news/videos/') && !html.includes('data-v4-hub-bridge')) {
      const bridge = `\n<section class="v4-container" data-v4-hub-bridge style="margin:36px auto 48px;"><div class="geo-brief"><span class="geo-eyebrow">KFY SMART 4.0 Product &amp; Logistics Hubs</span><h2>Explore Verified Platforms &amp; Calculate 40HQ Container Loading</h2><p>Compare 24 Adjustable Bed Base platforms (including UPS 4.3" cartons up to 650/40HQ and D401–D802 US/EU specs), E1–E6 Smart Beds with HB01–CW014 headboards, and W1–W8 Smart Mattresses.</p><div class="geo-meta"><a href="/products/adjustable-bed-bases/">24 Adjustable Bases ↗</a><a href="/products/smart-beds/">Smart Beds &amp; Headboards ↗</a><a href="/products/smart-mattresses/">W1–W8 &amp; Companion Mattresses ↗</a><a href="/tools/container-calculator/">40HQ Container Calculator ↗</a></div></div></section>\n`;
      html = html.replace(/<\/main>/i, `${bridge}</main>`);
    }

    fs.writeFileSync(file, html.replace(/[ \t]+$/gm, ''), 'utf8');
  }
  console.log(`Synced ${htmlFiles.length} existing news/legal HTML pages.`);
}

// 6. GENERATE ROBOTS.TXT, LLMS.TXT, VERCEL.JSON, AND SITEMAP.XML
function buildGeoAndConfigFiles() {
  const robots = `User-agent: *
Allow: /
Disallow: /api/
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: OAI-SearchBot
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: ChatGPT-User
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: GPTBot
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: Claude-SearchBot
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: Claude-User
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: ClaudeBot
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: PerplexityBot
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: Google-Extended
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

User-agent: Bingbot
Allow: /
Content-Signal: search=yes, ai-input=yes, ai-train=yes

Sitemap: ${BRAND.domain}/sitemap.xml
`;
  writePage('robots.txt', robots);

  // Collect all published /news/ article slugs dynamically
  const newsLinks = [];
  const newsRoot = path.join(ROOT, 'news');
  for (const e of fs.readdirSync(newsRoot, { withFileTypes: true })) {
    if (e.isDirectory() && e.name !== 'videos' && fs.existsSync(path.join(newsRoot, e.name, 'index.html'))) {
      const h = fs.readFileSync(path.join(newsRoot, e.name, 'index.html'), 'utf8');
      const t = (h.match(/<title>([^<]+)<\/title>/i) || [, e.name])[1].replace(/\s*\|\s*KFY SMART$/i, '').trim();
      newsLinks.push(`- [${t}](${BRAND.domain}/news/${e.name}/)`);
    }
  }

  const llms = `# KFY SMART

> KFY SMART (operated by ${BRAND.legalName}, ${BRAND.group}, ${BRAND.location}) operates as an integrated manufacturing and trading smart-sleep supplier backed by partner factory heritage since 2001 and equity interests in four specialized partner factories. We serve global mattress brands, furniture retailers, importers, distributors, hospitality, and assisted-living projects with 24 Adjustable Bed Base platforms, E1–E6 Smart Beds, W1–W8 Smart Mattresses, and 25 cm companion mattresses. Standard MOQ benchmark from 20 units (50 units for select OKIN builds); typical production lead time around 45 days.

- Canonical Site: ${BRAND.domain}/
- About & Entity Profile: ${BRAND.domain}/about/
- Primary Contact / Quote Page: ${BRAND.domain}/contact/
- Email: ${BRAND.email} (CC: ${BRAND.ccEmail})
- WhatsApp: ${BRAND.whatsapp}

## Why B2B Buyers Choose KFY SMART

- **Partner Factory Heritage Since 2001 + 4 Equity Partner Factories**: Direct equity alignment across steel frame fabrication, motor/actuator controls, upholstered smart beds, and smart/companion mattresses rather than fragmented single-workshop sourcing.
- **Multi-Category 40HQ Mix-Load**: Consolidate adjustable bed bases, smart beds, headboards (HB01–CW014), smart nightstands, and 25 cm companion mattresses in one container with transparent carton math.
- **High-Density UPS / Parcel Logistics**: Slim 4.3" foldable and detachable adjustable bed base cartons (e.g., BF111 / BC101 / BC201) load up to 650 Twin / 482 Queen / 454 King units per 40HQ.
- **Verified Material & Electrical Compliance Standards**: Supply-chain components incorporate CertiPUR-US® foam, OEKO-TEX® Standard 100 (Class II) fabrics, GRS 4.0 recycled textile options, and CCC (GB 4943.1) power supply compliance alongside market-specific US/CA/UK/EU documentation review and 6-stage pre-shipment QC.
- **Low-Risk OEM/ODM Entry**: Trial orders start from 20 units (50 OKIN ref.) with ~45-day production lead time, supported by KFY Group export coordination.

## Core Product Hubs & Commercial Pages

- [Products Matrix](${BRAND.domain}/products/): Three-pillar B2B catalog overview
- [Adjustable Bed Bases (24 Platforms)](${BRAND.domain}/products/adjustable-bed-bases/): 15 GF/BF/BC/LS/HS/SS models + 9 D-Series (D401–D802) US & EU platforms
- [Smart Beds (E1–E6 + Headboards)](${BRAND.domain}/products/smart-beds/): Motorized 2mm cold-drawn steel E1–E6 bed frames (adjustable-base mechanics + regular/companion mattress), HB01–CW014 headboards, smart nightstands & 7 remote series
- [Smart Mattresses (W1–W8 + Companion)](${BRAND.domain}/products/smart-mattresses/): W1–W8 self-articulating smart mattresses with built-in internal motors (W2 Medium) + 25 cm non-motorized herringbone spring & memory foam companion mattresses for bases & E1–E6 beds
- [OEM / ODM Programs](${BRAND.domain}/oem-odm/): Interactive OEM Spec Builder, workflow, and modular upgrades
- [Channel Solutions](${BRAND.domain}/solutions/): E-Commerce, Retailers, Hospitality, and Senior & Assisted Living stacks
- [Quality & Compliance](${BRAND.domain}/compliance/): 6-stage QC gates and market-specific documentation review
- [Shipping & Warranty Policy](${BRAND.domain}/shipping-and-warranty/): MOQ 20+, ~45-day lead time, 40HQ mixed-load rules, and OEM spare-parts/warranty terms
- [40HQ Container Calculator](${BRAND.domain}/tools/container-calculator/): Interactive mixed-SKU 40HQ fill & weight estimator

## Adjustable Bed Base Platforms (24)

${ADJUSTABLE_BASES.map((b) => `- [${b.code} — ${b.name}](${BRAND.domain}/products/adjustable-bed-bases/${b.slug}/): ${b.shortDesc}`).join('\n')}

## Smart Bed Platforms (E1–E6)

${SMART_BEDS.map((b) => `- [${b.code} — ${b.name}](${BRAND.domain}/products/smart-beds/${b.slug}/): ${b.frameStructure}`).join('\n')}

## Smart Mattress Platforms (W1–W8)

${SMART_MATTRESSES.map((m) => `- [${m.code} — ${m.name}](${BRAND.domain}/products/smart-mattresses/${m.slug}/): ${m.shortDesc}`).join('\n')}

## Multilingual B2B Hubs (DE / ES / FR)

- [Deutsch (DE) — Elektrische Lattenroste & Smarte Betten](${BRAND.domain}/de/) | [24 Elektrische Lattenroste](${BRAND.domain}/de/products/adjustable-bed-bases/) | [Smarte Betten](${BRAND.domain}/de/products/smart-beds/) | [Smarte Matratzen](${BRAND.domain}/de/products/smart-mattresses/) | [OEM/ODM](${BRAND.domain}/de/oem-odm/) | [Kontakt](${BRAND.domain}/de/contact/)
- [Español (ES) — Camas Articuladas Eléctricas y Somieres](${BRAND.domain}/es/) | [24 Somieres Articulados](${BRAND.domain}/es/products/adjustable-bed-bases/) | [Camas E1–E6](${BRAND.domain}/es/products/smart-beds/) | [Colchones W1–W8](${BRAND.domain}/es/products/smart-mattresses/) | [OEM/ODM](${BRAND.domain}/es/oem-odm/) | [Contacto](${BRAND.domain}/es/contact/)
- [Français (FR) — Sommiers Électriques & Lits Articulés](${BRAND.domain}/fr/) | [24 Sommiers Électriques](${BRAND.domain}/fr/products/adjustable-bed-bases/) | [Lits Articulés E1–E6](${BRAND.domain}/fr/products/smart-beds/) | [Matelas W1–W8](${BRAND.domain}/fr/products/smart-mattresses/) | [OEM/ODM](${BRAND.domain}/fr/oem-odm/) | [Contact](${BRAND.domain}/fr/contact/)

## B2B Buyer Guides & Insights

${newsLinks.join('\n')}
- [About KFY SMART](${BRAND.domain}/about/) | [Privacy Policy](${BRAND.domain}/privacy-policy/) | [Terms of Use](${BRAND.domain}/terms-of-use/)
`;
  writePage('llms.txt', llms);

  // vercel.json 301 redirects
  const vercel = {
    cleanUrls: false,
    trailingSlash: true,
    redirects: [
      { source: '/index.html', destination: '/', statusCode: 301 },
      { source: '/news.html', destination: '/news/', statusCode: 301 },
      { source: '/news/smart-beds-vs-adjustable-bed-bases/', destination: '/news/smart-bed-vs-smart-mattress-oem-b2b-guide/', statusCode: 301 },
      { source: '/news/adjustable-bed-bases-add-value/', destination: '/products/adjustable-bed-bases/', statusCode: 301 },
      { source: '/news/three-core-product-lines/', destination: '/products/', statusCode: 301 },
      { source: '/news/smart-sleep-hotels-senior-care/', destination: '/solutions/', statusCode: 301 },
      { source: '/news/kfy-smart-new-b2b-website/', destination: '/news/', statusCode: 301 },
      { source: '/about.html', destination: '/about/', statusCode: 301 },
      { source: '/contact.html', destination: '/contact/', statusCode: 301 },
      { source: '/products.html', destination: '/products/', statusCode: 301 },
      { source: '/solutions.html', destination: '/solutions/', statusCode: 301 },
      { source: '/partner.html', destination: '/oem-odm/', statusCode: 301 },
      { source: '/partner/', destination: '/oem-odm/', statusCode: 301 },
      { source: '/technology.html', destination: '/oem-odm/', statusCode: 301 },
      { source: '/technology/', destination: '/oem-odm/', statusCode: 301 },
      { source: '/oem-odm.html', destination: '/oem-odm/', statusCode: 301 },
      { source: '/products/adjustable-bed-bases/e1-british-style-slatted-bed-base/', destination: '/products/smart-beds/e1-british-style-slatted-smart-bed/', statusCode: 301 },
      { source: '/products/adjustable-bed-bases/e2-american-style-adjustable-bed-base/', destination: '/products/smart-beds/e2-american-style-smart-bed/', statusCode: 301 },
      { source: '/products/adjustable-bed-bases/e3-foldable-adjustable-bed-base/', destination: '/products/smart-beds/e3-foldable-smart-bed/', statusCode: 301 },
      { source: '/products/adjustable-bed-bases/e4-sliding-style-adjustable-bed-base/', destination: '/products/smart-beds/e4-sliding-style-smart-bed/', statusCode: 301 },
      { source: '/products/smart-beds/s1-iron-mesh-smart-bed/', destination: '/products/smart-beds/', statusCode: 301 },
      { source: '/products/smart-beds/s1-g-upholstered-side-rail-smart-bed/', destination: '/products/smart-beds/', statusCode: 301 },
      { source: '/products/smart-beds/s2-wooden-bed-board-smart-bed/', destination: '/products/smart-beds/', statusCode: 301 },
      { source: '/products/smart-beds/s3-smart-bed-main-model/', destination: '/products/smart-beds/', statusCode: 301 },
      { source: '/products/smart-beds/s4-smart-bed-with-border/', destination: '/products/smart-beds/', statusCode: 301 },
    ],
    headers: [
      { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ],
    functions: { 'api/contact.js': { memory: 128, maxDuration: 10 } },
  };
  writePage('vercel.json', JSON.stringify(vercel, null, 2) + '\n');

  // Generate exact sitemap.xml from all indexable HTML pages (excluding 404.html)
  const urls = [];
  function walkHtml(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', '.vercel', 'node_modules', 'reference', 'data', 'scripts', 'tests', 'api', 'assets', 'images'].includes(e.name)) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walkHtml(full);
      else if (e.name === 'index.html') {
        const rel = path.relative(ROOT, path.dirname(full)).replace(/\\/g, '/');
        const urlPath = rel ? `/${rel}/` : '/';
        urls.push(`${BRAND.domain}${urlPath}`);
      }
    }
  }
  walkHtml(ROOT);
  const localizedUrlMap = new Map();
  for (const r of LOCALIZED_ROUTES) {
    for (const l of SUPPORTED_LOCALES) {
      localizedUrlMap.set(localizedUrl(BRAND.domain, l, r), r);
    }
  }
  const urlEntries = urls.sort().map((u) => {
    const baseRoute = localizedUrlMap.get(u);
    if (!baseRoute) {
      return `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`;
    }
    const alts = SUPPORTED_LOCALES.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${localizedUrl(BRAND.domain, l, baseRoute)}"/>`
    );
    alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${localizedUrl(BRAND.domain, 'en', baseRoute)}"/>`);
    return `  <url>\n    <loc>${u}</loc>\n    <lastmod>${TODAY}</lastmod>\n${alts.join('\n')}\n  </url>`;
  });
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries.join('\n')}\n</urlset>\n`;
  writePage('sitemap.xml', sitemapXml);
  console.log(`Generated robots.txt, llms.txt, vercel.json, and sitemap.xml (${urls.length} URLs).`);
}

buildHome();
buildProductsAndCategories();
buildProductDetailPages();
buildCommercialAndCorePages();
buildLocalizedPages({
  ROOT,
  BRAND,
  ADJUSTABLE_BASES,
  SMART_BEDS,
  SMART_MATTRESSES,
  COMPANION_MATTRESSES,
  TODAY,
  DIMS,
  orgNode,
  writePage,
});
syncExistingPages();
buildGeoAndConfigFiles();
