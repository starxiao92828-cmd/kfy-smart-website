import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const bracket = {
  file: 'headboard-bracket-check',
  title: 'Headboard bracket check',
  description: 'Match the kit number, mounting points and clearance to the proposed base and headboard.',
};
const split = {
  file: 'head-split-or-split-king',
  title: 'Head split or Split King?',
  description: 'Compare the BF501 and BF111 layouts and record each sleeper’s movement and control needs.',
};
const byModel = {
  BF111: split,
  BF501: split,
  D801: {
    file: 'd801-storage-review',
    title: 'D801 storage and lift review',
    description: 'Check the storage opening, deck movement and delivery route for the complete D801 surround.',
  },
  E5: {
    file: 'e5-receiving-record',
    title: 'E5 receiving record',
    description: 'Match the bed, headboard and separately ordered items to the packing list. Record any discrepancies.',
  },
};

// Assets are cached as immutable. Change their URL when their contents change.
function asset(path) {
  const data = readFileSync(new URL('..' + path, import.meta.url));
  const version = createHash('sha256').update(data).digest('hex').slice(0, 10);
  return { href: path + '?v=' + version, kb: Math.round(data.length / 1024) };
}

function renderSheet({ file, title, description }) {
  const base = '/assets/downloads/dealer/' + file;
  const pdf = asset(base + '.pdf');
  const preview = asset(base + '.png');
  return `<div class="dealer-sheet">
        <img width="227" height="320" loading="lazy" decoding="async" src="${preview.href}" alt="">
        <div class="dealer-sheet-copy">
          <h3>${title}</h3>
          <p>${description}</p>
        </div>
        <a class="v4-btn v4-btn-primary" href="${pdf.href}" download="${file}.pdf" aria-label="Download PDF – ${title} (${pdf.kb} KB)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
          Download PDF <span>${pdf.kb} KB</span>
        </a>
      </div>`;
}

export function dealerWorksheets(product) {
  const sheets = [];
  if (byModel[product.code]) sheets.push(byModel[product.code]);
  if (product.code !== 'BF105' && product.optionalFeatures?.includes('Headboard Bracket')) {
    sheets.push(bracket);
  }
  if (!sheets.length) return { head: '', jump: '', section: '' };

  const label = sheets.length === 1 ? 'Dealer worksheet' : 'Dealer worksheets';
  return {
    head: `\n  <link rel="stylesheet" href="${asset('/assets/css/dealer-worksheets.css').href}">`,
    jump: `\n        <a class="dealer-sheet-jump" href="#dealer-worksheets">${label} (${sheets.length === 1 ? 'PDF' : '2 PDFs'}) <span aria-hidden="true">↓</span></a>`,
    section: `<section id="dealer-worksheets" class="dealer-sheets" aria-labelledby="dealer-sheets-heading">
    <div class="dealer-sheets-heading">
      <h2 id="dealer-sheets-heading">${product.code} ${label.toLowerCase()}</h2>
      <span>Fillable PDF · ${sheets.length === 1 ? '1 page' : '1 page each'}</span>
    </div>
    <div class="dealer-sheets-list">
      ${sheets.map(renderSheet).join('\n      ')}
    </div>
  </section>\n  `,
  };
}
