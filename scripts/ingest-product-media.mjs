import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  ADJUSTABLE_BASES,
  SMART_BEDS,
  SMART_MATTRESSES,
} from '../data/v4-catalog.mjs';

const ROOT = process.cwd();
const PIPELINE_ROOT = path.resolve(ROOT, '..', 'KFY_SMART_MEDIA_PIPELINE');
const INBOX_DIR = path.join(PIPELINE_ROOT, 'inbox');
const DIMS_PATH = path.join(ROOT, 'data', 'image-dimensions.json');
const ALLOWED_INPUT_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const SLOT_SUFFIX = {
  '01': '01-hero',
  '02': '02-lifestyle',
  '03': '03-feature',
  '04': '04-human',
  '05': '05-detail',
};

function buildSkuCategoryMap() {
  const map = new Map();
  for (const b of ADJUSTABLE_BASES) map.set(b.code.toLowerCase(), 'adjustable-bed-bases');
  for (const sb of SMART_BEDS) map.set(sb.code.toLowerCase(), 'smart-beds');
  for (const sm of SMART_MATTRESSES) map.set(sm.code.toLowerCase(), 'smart-mattresses');
  return map;
}

/**
 * Detect whether optional `sharp` package is installed in Node.
 */
async function loadSharp() {
  try {
    const mod = await import('sharp');
    return mod.default || mod;
  } catch {
    return null;
  }
}

/**
 * Identify slot key ('01'..'05') from filename such as '01-hero.png', '2.jpg', 'bf105-03-feature.webp'.
 */
function detectSlot(filename) {
  const base = path.basename(filename, path.extname(filename)).toLowerCase();
  const m1 = base.match(/(?:^|[-_])0?([1-5])(?:[-_]|$)/);
  if (m1) return `0${m1[1]}`;
  if (/hero|master|white|cutout/.test(base)) return '01';
  if (/lifestyle|room|bedroom|space/.test(base)) return '02';
  if (/feature|zero|fold|storage|split|suite|flat/.test(base)) return '03';
  if (/human|couple|people|person|user|reading/.test(base)) return '04';
  if (/detail|close|macro|joint|fabric|motor|remote/.test(base)) return '05';
  return null;
}

/**
 * Process one image via sharp (outputs high-quality .webp) and return { width, height }.
 */
async function processWithSharp(sharp, srcPath, destPath, isHero) {
  const meta = await sharp(srcPath).metadata();
  if (isHero) {
    const targetW = Math.min(meta.width || 1600, 1600);
    const info = await sharp(srcPath)
      .resize({ width: targetW, withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(destPath);
    return { w: info.width, h: info.height };
  }
  const info = await sharp(srcPath)
    .resize(1600, 900, { fit: 'cover', position: 'centre' })
    .webp({ quality: 86 })
    .toFile(destPath);
  return { w: info.width, h: info.height };
}

/**
 * Process one image on Windows using built-in .NET System.Drawing (outputs .png; zero external dependencies).
 * Accepts .png/.jpg/.jpeg directly; if .webp input is given without sharp, tries PowerShell/Python fallback or fails cleanly.
 */
function processWithDotNet(srcPath, destPath, isHero) {
  const ext = path.extname(srcPath).toLowerCase();
  if (ext === '.webp') {
    throw new Error(`Input "${path.basename(srcPath)}" is .webp and sharp is not installed. Save Flow output as .png/.jpg or install sharp.`);
  }
  const psScript = `
Add-Type -AssemblyName System.Drawing
$src = '${srcPath.replace(/'/g, "''")}'
$dst = '${destPath.replace(/'/g, "''")}'
$isHero = ${isHero ? '$true' : '$false'}
$img = [System.Drawing.Image]::FromFile($src)
try {
  $srcW = $img.Width
  $srcH = $img.Height
  if ($isHero) {
    $outW = [Math]::Min($srcW, 1600)
    $outH = [int][Math]::Round($srcH * ($outW / [double]$srcW))
    $cropX = 0; $cropY = 0; $cropW = $srcW; $cropH = $srcH
  } else {
    $targetRatio = 16.0 / 9.0
    $srcRatio = $srcW / [double]$srcH
    if ($srcRatio -gt $targetRatio) {
      $cropH = $srcH
      $cropW = [int][Math]::Round($srcH * $targetRatio)
      $cropX = [int][Math]::Floor(($srcW - $cropW) / 2.0)
      $cropY = 0
    } else {
      $cropW = $srcW
      $cropH = [int][Math]::Round($srcW / $targetRatio)
      $cropX = 0
      $cropY = [int][Math]::Floor(($srcH - $cropH) / 2.0)
    }
    $outW = 1600
    $outH = 900
  }
  $bmp = New-Object System.Drawing.Bitmap($outW, $outH)
  $bmp.SetResolution(72, 72)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $destRect = New-Object System.Drawing.Rectangle(0, 0, $outW, $outH)
  $srcRect = New-Object System.Drawing.Rectangle($cropX, $cropY, $cropW, $cropH)
  $g.DrawImage($img, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $bmp.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "$outW,$outH"
} finally {
  $img.Dispose()
}
`;
  const out = execFileSync('powershell', ['-NoProfile', '-Command', psScript], { encoding: 'utf8' }).trim();
  const [wStr, hStr] = out.split(/\r?\n/).pop().split(',');
  return { w: parseInt(wStr, 10), h: parseInt(hStr, 10) };
}

async function main() {
  const args = process.argv.slice(2).map((s) => s.trim()).filter(Boolean);
  const skuCategoryMap = buildSkuCategoryMap();
  fs.mkdirSync(INBOX_DIR, { recursive: true });

  if (args.includes('--init')) {
    for (const codeLower of ['bf105', 'w1']) {
      fs.mkdirSync(path.join(INBOX_DIR, codeLower), { recursive: true });
    }
    console.log(`Initialized pilot inbox folders in: ${INBOX_DIR}`);
    return;
  }

  const wanted = args.length
    ? args.map((a) => a.toLowerCase())
    : fs.readdirSync(INBOX_DIR, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name.toLowerCase());

  if (!wanted.length) {
    console.log(`No SKU folders found in ${INBOX_DIR}. Nothing to ingest.`);
    return;
  }

  const sharp = await loadSharp();
  const dims = JSON.parse(fs.readFileSync(DIMS_PATH, 'utf8').replace(/^\uFEFF/, ''));
  let processedCount = 0;

  for (const skuLower of wanted) {
    const categoryDir = skuCategoryMap.get(skuLower);
    if (!categoryDir) {
      console.warn(`Skipping unknown SKU folder "${skuLower}" (not in data/v4-catalog.mjs).`);
      continue;
    }

    const skuInbox = fs.existsSync(path.join(INBOX_DIR, skuLower))
      ? path.join(INBOX_DIR, skuLower)
      : path.join(INBOX_DIR, skuLower.toUpperCase());

    if (!fs.existsSync(skuInbox)) {
      console.log(`No inbox folder yet for ${skuLower.toUpperCase()} (${skuInbox}).`);
      continue;
    }

    const inputFiles = fs.readdirSync(skuInbox)
      .filter((f) => ALLOWED_INPUT_EXTS.has(path.extname(f).toLowerCase()))
      .sort();

    if (!inputFiles.length) {
      console.log(`Inbox empty for ${skuLower.toUpperCase()} (${skuInbox}).`);
      continue;
    }

    const outDir = path.join(ROOT, 'assets', 'images', 'products', categoryDir, skuLower);
    fs.mkdirSync(outDir, { recursive: true });

    for (const file of inputFiles) {
      const slot = detectSlot(file);
      if (!slot || !SLOT_SUFFIX[slot]) {
        console.warn(`Skipping unrecognized file "${file}" in ${skuInbox}. Name files starting with 01..05 (e.g. 02-lifestyle.png).`);
        continue;
      }

      const isHero = slot === '01';
      const outExt = sharp ? '.webp' : '.png';
      const altExt = sharp ? '.png' : '.webp';
      const outFilename = `${skuLower}-${SLOT_SUFFIX[slot]}${outExt}`;
      const altFilename = `${skuLower}-${SLOT_SUFFIX[slot]}${altExt}`;
      const srcPath = path.join(skuInbox, file);
      const destPath = path.join(outDir, outFilename);
      const altPath = path.join(outDir, altFilename);

      // Clean alternate extension so build-v4 picks one unambiguous asset
      if (fs.existsSync(altPath)) fs.unlinkSync(altPath);

      const size = sharp
        ? await processWithSharp(sharp, srcPath, destPath, isHero)
        : processWithDotNet(srcPath, destPath, isHero);

      const webPath = `/assets/images/products/${categoryDir}/${skuLower}/${outFilename}`;
      dims[webPath] = { w: size.w, h: size.h };
      processedCount += 1;
      console.log(`Ingested [${skuLower.toUpperCase()} slot ${slot}] -> ${webPath} (${size.w}x${size.h})`);
    }
  }

  if (processedCount > 0) {
    const sorted = Object.fromEntries(Object.keys(dims).sort().map((k) => [k, dims[k]]));
    fs.writeFileSync(DIMS_PATH, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
    console.log(`Updated ${DIMS_PATH} (${processedCount} assets ingested). Run "node scripts/build-v4.mjs" next.`);
  } else {
    console.log('No image files ingested.');
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
