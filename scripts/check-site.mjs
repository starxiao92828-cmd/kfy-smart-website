import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = process.cwd();
const pages = [];
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['.git', '.vercel', 'node_modules', 'reference', 'data', 'scripts', 'tests', 'api'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
}
walk(root);

const errors = [];
const deprecated = [
  /href="\/\/"/i,
  /NTK-/i,
  /新拓客/,
  /tanhill/i,
  /坦希尔/,
  /Core 10-Inch/i,
  /KFY SmartSleep Control System/i,
];

for (const p of pages) {
  const html = fs.readFileSync(p, 'utf8');
  for (const m of html.matchAll(/(?:src|href)="(\/[^" ]+)"/g)) {
    const u = m[1].split(/[?#]/)[0];
    if (u.startsWith('/api/') || u === '/') continue;
    let target = path.join(root, u);
    if (u.endsWith('/')) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) errors.push(`${path.relative(root, p)} -> missing ${u}`);
  }
  const h1 = (html.match(/<h1\b/gi) || []).length;
  if (h1 !== 1) errors.push(`${path.relative(root, p)} -> expected 1 H1, found ${h1}`);
  for (const rx of deprecated) {
    if (rx.test(html)) errors.push(`${path.relative(root, p)} -> forbidden content ${rx}`);
  }
  const floats = (html.match(/class="floating-contact"/g) || []).length;
  if (floats !== 1) errors.push(`${path.relative(root, p)} -> floating contact count ${floats}`);
}

const cssVersion = createHash('sha256')
  .update(fs.readFileSync(path.join(root, 'assets/css/styles.css'), 'utf8').replace(/\r\n/g, '\n'))
  .digest('hex')
  .slice(0, 12);
const newsHtml = fs.readFileSync(path.join(root, 'news/index.html'), 'utf8');
if (!newsHtml.includes(`href="/assets/css/styles.css?v=${cssVersion}"`)) {
  errors.push(`news/index.html -> stylesheet cache version must be ${cssVersion}`);
}

const badFiles = [];
function scanFiles(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) scanFiles(p);
    else if (/\.(zip|jpg)$/i.test(e.name) || /\(1\)|[\u4e00-\u9fff]/.test(e.name)) badFiles.push(path.relative(root, p));
  }
}
scanFiles(path.join(root, 'assets'));
if (badFiles.length) errors.push('Disallowed asset files: ' + badFiles.join(', '));

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Checked ${pages.length} HTML pages: links, assets, H1 rules, zero-supplier guardrails, floating contacts and News stylesheet cache version passed.`);
