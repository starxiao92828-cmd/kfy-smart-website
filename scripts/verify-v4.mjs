import fs from 'node:fs';
import path from 'node:path';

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

if (errors.length) {
  console.error('VERIFY-V4 FAILED:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`VERIFY-V4 PASSED: ${htmlFiles.length} HTML files (${sitemapUrls.length} in sitemap.xml), ${productWithOfferFaqBrief}/${productPages} product pages with Product+Offer+FAQPage+geo-brief+geo-table-wrap, 0 query links, 0 supplier leaks.`);
