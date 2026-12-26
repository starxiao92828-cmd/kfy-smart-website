import fs from 'node:fs';
import path from 'node:path';
import { LOCALIZED_ROUTES, SUPPORTED_LOCALES, localizedUrl } from './build-i18n.mjs';

const root = process.cwd();
const errors = [];

const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Bingbot', 'Content-Signal:', 'Sitemap:']) {
  if (!robots.includes(bot)) errors.push(`robots.txt missing ${bot}`);
}

const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
if (/NTK-|新拓客|tanhill|坦希尔/i.test(llms)) errors.push('llms.txt contains forbidden supplier string');

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const htmlFiles = [];
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['.git', '.vercel', 'node_modules', 'reference', 'data', 'scripts', 'tests', 'api', 'assets', 'images'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) htmlFiles.push(p);
  }
}
walk(root);

let productPages = 0;
let productWithOfferFaqBrief = 0;
const titles = new Map();

for (const file of htmlFiles) {
  const rel = path.relative(root, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  if (rel !== '404.html' && !/<meta\s+name="robots"\s+content="index,\s*follow"/i.test(html)) {
    // Allow legacy news articles that already use index,follow or default indexable meta
    if (/<meta\s+name="robots"[^>]*noindex/i.test(html)) errors.push(`${rel} has unintended noindex`);
  }
  if (/href="\/contact\/\?/i.test(html)) errors.push(`${rel} still contains /contact/? query link`);

  const titleM = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleM) errors.push(`${rel} missing <title>`);
  else {
    const t = titleM[1].trim();
    if (titles.has(t)) errors.push(`Duplicate title "${t}" in ${rel} and ${titles.get(t)}`);
    titles.set(t, rel);
  }

  for (const sm of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(sm[1]);
    } catch (e) {
      errors.push(`${rel} invalid JSON-LD: ${e.message}`);
    }
  }

  const isProductDetail = /^products\/(adjustable-bed-bases|smart-beds|smart-mattresses)\/[^/]+\/index\.html$/.test(rel);
  if (isProductDetail) {
    productPages += 1;
    const ok = html.includes('"@type":"Product"') && html.includes('"@type":"Offer"') && html.includes('"@type":"FAQPage"') && html.includes('geo-brief') && html.includes('geo-table-wrap');
    if (ok) productWithOfferFaqBrief += 1;
    else errors.push(`${rel} missing Product/Offer/FAQPage/geo-brief/geo-table-wrap`);
  }
}

const indexableCount = htmlFiles.filter((f) => path.basename(f) === 'index.html').length;
if (sitemapUrls.length !== indexableCount) {
  errors.push(`sitemap.xml URL count (${sitemapUrls.length}) != indexable index.html count (${indexableCount})`);
}
if (productPages !== 38) {
  errors.push(`Expected 38 product detail pages, found ${productPages}`);
}

// Hreflang full-mesh validation (40 localized URLs: 10 routes × 4 locales)
const DOMAIN = 'https://www.kfysmart.com';
if (!sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) {
  errors.push('sitemap.xml missing xmlns:xhtml namespace for hreflang');
}
let hreflangOk = 0;
for (const route of LOCALIZED_ROUTES) {
  for (const lang of SUPPORTED_LOCALES) {
    const prefix = lang === 'en' ? '' : `${lang}/`;
    const rel = route === '/' ? `${prefix}index.html` : `${prefix}${route.slice(1)}index.html`;
    const fullPath = path.join(root, rel);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing localized page: ${rel}`);
      continue;
    }
    const html = fs.readFileSync(fullPath, 'utf8');
    const expectedCanonical = localizedUrl(DOMAIN, lang, route);
    if (!html.includes(`<html lang="${lang}">`)) {
      errors.push(`${rel} missing <html lang="${lang}">`);
    }
    if (!html.includes(`<link rel="canonical" href="${expectedCanonical}">`)) {
      errors.push(`${rel} canonical mismatch (expected ${expectedCanonical})`);
    }
    const expectedAlts = [
      ...SUPPORTED_LOCALES.map((l) => `<link rel="alternate" hreflang="${l}" href="${localizedUrl(DOMAIN, l, route)}">`),
      `<link rel="alternate" hreflang="x-default" href="${localizedUrl(DOMAIN, 'en', route)}">`,
    ];
    for (const tag of expectedAlts) {
      if (!html.includes(tag)) errors.push(`${rel} missing hreflang tag: ${tag}`);
    }
    hreflangOk++;
  }
}
const xhtmlLinksCount = (sitemap.match(/<xhtml:link\s+rel="alternate"/g) || []).length;
if (xhtmlLinksCount !== LOCALIZED_ROUTES.length * SUPPORTED_LOCALES.length * (SUPPORTED_LOCALES.length + 1)) {
  errors.push(`sitemap.xml expected ${LOCALIZED_ROUTES.length * SUPPORTED_LOCALES.length * (SUPPORTED_LOCALES.length + 1)} xhtml:link tags, found ${xhtmlLinksCount}`);
}

// 1:1 structural parity check across all 30 DE/ES/FR pages vs English originals
let parityOk = 0;
for (const route of LOCALIZED_ROUTES) {
  const enRel = route === '/' ? 'index.html' : `${route.slice(1)}index.html`;
  const enHtml = fs.readFileSync(path.join(root, enRel), 'utf8');
  const enSections = (enHtml.match(/<section\b/gi) || []).length;
  const enBaseCards = (enHtml.match(/data-base-card/g) || []).length;
  const enFaqs = (enHtml.match(/<details\b/gi) || []).length;
  const enFlags = ['data-v4-oem-builder', 'data-v4-calculator', 'data-v4-video', 'data-contact-form'].map((f) => enHtml.includes(f));

  for (const lang of ['de', 'es', 'fr']) {
    const locRel = route === '/' ? `${lang}/index.html` : `${lang}/${route.slice(1)}index.html`;
    const locHtml = fs.readFileSync(path.join(root, locRel), 'utf8');
    const locSections = (locHtml.match(/<section\b/gi) || []).length;
    const locBaseCards = (locHtml.match(/data-base-card/g) || []).length;
    const locFaqs = (locHtml.match(/<details\b/gi) || []).length;
    const locFlags = ['data-v4-oem-builder', 'data-v4-calculator', 'data-v4-video', 'data-contact-form'].map((f) => locHtml.includes(f));

    if (locSections !== enSections || locBaseCards !== enBaseCards || locFaqs !== enFaqs || JSON.stringify(locFlags) !== JSON.stringify(enFlags)) {
      errors.push(`${locRel} failed 1:1 parity vs ${enRel} (sec ${locSections}/${enSections}, cards ${locBaseCards}/${enBaseCards}, faqs ${locFaqs}/${enFaqs})`);
    } else {
      parityOk++;
    }
  }
}

if (errors.length) {
  console.error('VERIFY-V4 FAILED:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`VERIFY-V4 PASSED: ${htmlFiles.length} HTML files (${sitemapUrls.length} in sitemap.xml), ${hreflangOk}/40 hreflang mesh OK, ${parityOk}/30 1:1 parity OK, ${productWithOfferFaqBrief}/${productPages} product pages with Product+Offer+FAQPage+geo-brief+geo-table-wrap, 0 query links, 0 supplier leaks.`);
