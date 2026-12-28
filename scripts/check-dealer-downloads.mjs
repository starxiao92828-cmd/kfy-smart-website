import { readFileSync } from 'node:fs';
import { dealerWorksheets } from './dealer-worksheets.mjs';
import { ADJUSTABLE_BASES, SMART_BEDS, SMART_MATTRESSES } from '../data/v4-catalog.mjs';

const root = new URL('../', import.meta.url);
const prefix = '/assets/downloads/dealer/';
const brackets = ADJUSTABLE_BASES
  .filter(p => p.code !== 'BF105' && p.optionalFeatures?.includes('Headboard Bracket'))
  .map(p => p.code);
const sheets = [
  ['headboard-bracket-check.pdf', brackets],
  ['head-split-or-split-king.pdf', ['BF501', 'BF111']],
  ['d801-storage-review.pdf', ['D801']],
  ['e5-receiving-record.pdf', ['E5']],
];
const categories = [
  ['adjustable-bed-bases', ADJUSTABLE_BASES],
  ['smart-beds', SMART_BEDS],
  ['smart-mattresses', SMART_MATTRESSES],
];

const errors = [];
if (brackets.length !== 14) errors.push('Expected 14 bracket models, found ' + brackets.length);
for (const [file] of sheets) {
  const url = prefix + file;
  try {
    const pdf = readFileSync(new URL(url.slice(1), root));
    if (!pdf.subarray(0, 5).equals(Buffer.from('%PDF-')) || !pdf.subarray(-1024).includes('%%EOF')) {
      errors.push(url + ' is not a complete PDF');
    }
  } catch (error) {
    errors.push(url + ' ' + error.code);
  }
}

let pages = 0, sections = 0, downloads = 0;
for (const [category, products] of categories) {
  for (const product of products) {
    const { code, slug } = product;
    const path = 'products/' + category + '/' + slug + '/index.html';
    const html = readFileSync(new URL(path, root), 'utf8').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
    const expected = sheets.filter(([, models]) => models.includes(code)).map(([file]) => prefix + file);
    if (expected.length) {
      // Verify the jump link and the content hashes for the CSS, thumbnails and PDFs.
      const { head, jump, section } = dealerWorksheets(product);
      if (![head, jump, section].every(fragment => fragment && html.includes(fragment))) {
        errors.push(code + ' missing or stale dealer worksheet markup or assets');
      }
    }
    const count = (html.match(/\sid\s*=\s*["']dealer-worksheets["']/gi) || []).length;
    if (count !== Number(expected.length > 0)) errors.push(code + ' unexpected dealer-worksheets count: ' + count);
    const actual = [];
    for (const [tag] of html.matchAll(/<a\s[^>]*>/gi)) {
      const href = tag.match(/\shref\s*=\s*(["'])(.*?)\1/i)?.[2] || '';
      if (!href.includes(prefix) && !sheets.some(([file]) => href.includes(file))) continue;
      if (!/\sdownload(?=[\s=>])/i.test(tag)) errors.push(code + ' missing download attribute: ' + href);
      actual.push(href.split(/[?#]/)[0]);
    }
    if (actual.sort().join('|') !== expected.sort().join('|')) {
      errors.push(code + ' expected [' + expected + '] but found [' + actual + ']');
    }
    pages++;
    sections += count;
    downloads += actual.length;
  }
}
if (pages !== 38 || sections !== 16 || downloads !== 18) {
  errors.push('Expected 38 pages, 16 worksheet sections and 18 links. Found ' + [pages, sections, downloads].join(', '));
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Dealer downloads passed: 38 product pages, 16 worksheet sections, 18 links, 4 PDFs. BF105 excluded.');
}
