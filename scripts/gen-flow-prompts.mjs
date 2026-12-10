import fs from 'node:fs';
import path from 'node:path';
import {
  ADJUSTABLE_BASES,
  SMART_BEDS,
  SMART_MATTRESSES,
} from '../data/v4-catalog.mjs';

const ROOT = process.cwd();
const PIPELINE_ROOT = path.resolve(ROOT, '..', 'KFY_SMART_MEDIA_PIPELINE');
const PROMPTS_DIR = path.join(PIPELINE_ROOT, 'prompts');
const INBOX_DIR = path.join(PIPELINE_ROOT, 'inbox');

/**
 * Normalize all 38 catalog SKUs into a uniform descriptor for prompt generation.
 */
function collectAllSkus() {
  const items = [];

  for (const b of ADJUSTABLE_BASES) {
    items.push({
      code: b.code,
      slug: b.slug,
      name: b.name,
      category: 'adjustable-bed-bases',
      categoryLabel: 'Adjustable Bed Base',
      heroImage: b.heroImage,
      motors: b.motors,
      angles: b.angles,
      zeroClearance: !!b.zeroClearance,
      foldable: !!b.foldable,
      upsReady: !!b.upsReady,
      specialty: b.specialty || [],
      tagline: b.tagline || '',
      shortDesc: b.shortDesc || '',
    });
  }

  for (const sb of SMART_BEDS) {
    items.push({
      code: sb.code,
      slug: sb.slug,
      name: sb.name,
      category: 'smart-beds',
      categoryLabel: 'Smart Bed (Motorized 2mm Steel Frame)',
      heroImage: sb.heroImage,
      motors: 2,
      angles: 'Synchronized backrest & leg elevation',
      zeroClearance: false,
      foldable: /foldable/i.test(sb.name),
      upsReady: false,
      specialty: [sb.tagline || '2mm Cold-Drawn Steel'],
      tagline: sb.tagline || '',
      shortDesc: sb.frameStructure || '',
    });
  }

  for (const sm of SMART_MATTRESSES) {
    items.push({
      code: sm.code,
      slug: sm.slug,
      name: sm.name,
      category: 'smart-mattresses',
      categoryLabel: 'Smart Mattress (Built-In Internal Motors)',
      heroImage: sm.heroImage,
      motors: 'Built-in internal actuators',
      angles: 'Self-articulating backrest & leg zones',
      zeroClearance: false,
      foldable: false,
      upsReady: false,
      specialty: [sm.thickness, sm.firmness, sm.segment].filter(Boolean),
      tagline: `${sm.thickness} · ${sm.firmness}`,
      shortDesc: sm.shortDesc || '',
      materials: sm.materials || '',
    });
  }

  return items;
}

/**
 * Build Stage 0 master restoration prompt and 4-shot scene prompts for one SKU.
 */
function buildSkuPromptPack(sku) {
  const codeLower = sku.code.toLowerCase();
  const isBase = sku.category === 'adjustable-bed-bases';
  const isSmartBed = sku.category === 'smart-beds';
  const isMattress = sku.category === 'smart-mattresses';
  const specStr = `${sku.specialty.join(' ').toLowerCase()} ${sku.name.toLowerCase()} ${sku.shortDesc.toLowerCase()}`;
  const isCare = /hi-low|tilt|care|sit-up|call|w2|w7|w8|hs101|hs301|d704/i.test(`${sku.code} ${specStr}`);
  const isStorage = /storage|d801/i.test(`${sku.code} ${specStr}`);
  const isSplit = /head-split|bf501/i.test(`${sku.code} ${specStr}`);

  // Stage 0: Master white-background restoration instructions
  let stage0Notes = 'Check whether the raw image has blurry edges, low resolution (<1200px), floating dimension/angle labels, or skewed steel leg perspective.';
  let stage0Prompt = `Clean, high-resolution studio product photograph of the exact ${sku.name} (${sku.code}) from the reference image on a pure seamless #FFFFFF white background. Remove all text labels, angle callouts, arrows, watermarks, and background clutter. Sharpen all upholstery seams, corner edges, steel frame geometry, and hardware details with realistic studio softbox lighting and subtle natural contact shadow beneath the product. Keep exact industrial proportions and silhouette faithful to the reference.`;

  if (sku.code === 'BF105') {
    stage0Notes = 'Current `hero.png` contains a `60° / 40°` diagram overlay in the top-right corner and needs crisp clean studio lighting before feeding into scene prompts.';
    stage0Prompt = `Using the uploaded BF105 reference image, create a clean master studio cutout on a pure #FFFFFF white background. Remove the "60°" and "40°" angle diagram in the upper right corner completely. Strictly preserve the zero-clearance flat steel perimeter rails, dark charcoal upholstered deck trim, black non-slip deck surface, and the U-shaped metal mattress retainer bar anchored strictly at the foot end. Crisp commercial product photography, realistic soft ground shadow, no text, no watermark, 4:3 framing.`;
  } else if (isMattress) {
    stage0Notes = 'CRITICAL CATEGORY RULE: KFY SMART W1–W8 Smart Mattresses house articulation motors INSIDE the mattress itself. Ensure the master image shows the mattress resting directly on a clean flat platform/floor surface—NOT sitting atop an external black adjustable bed frame.';
    stage0Prompt = `Using the uploaded ${sku.code} reference image, create a crisp master studio photograph on a pure seamless #FFFFFF white background or minimal architectural plaster backdrop. Show ONLY the self-articulating ${sku.name} (${sku.tagline}, ${sku.materials}) elevated cleanly at a gentle head-up angle directly on a flat minimalist wooden platform frame (NO black external motorized adjustable base underneath). Preserve exact knitted fabric texture, border piping, handles, and seams. No text, no overlays, photorealistic commercial product photography.`;
  }

  // Shot 02: Minimalist Luxury Lifestyle (No People)
  let shot02Prompt = '';
  if (isMattress) {
    shot02Prompt = `Photorealistic architectural bedroom photograph (16:9, no people) featuring the exact ${sku.name} from reference image 01 resting directly on a slim modern warm oak flat platform bed frame (NO external adjustable base under it). Subtle upper backrest elevation showing smooth self-articulation, crisp white linen bedding folded partway down to reveal the mattress tailoring. Sunlit luxury bedroom with sheer curtains, warm morning light beams, matte limestone wall, subtle indoor olive plant. Strictly preserve mattress thickness, quilting, and border design from reference 01. No text, no watermark.`;
  } else {
    shot02Prompt = `Photorealistic architectural bedroom photograph (16:9, no people) featuring the exact ${sku.name} (${sku.code}) from reference image 01 positioned in an elevated Zero-Gravity showroom posture with a clean white modern 10-inch mattress fitted snugly on top, anchored cleanly by the foot-end mattress retainer bar. Sunlit upscale modern bedroom, warm oak flooring, soft cream linen curtains, natural morning window light, neutral plaster walls. Strictly preserve the exact frame silhouette, upholstery color, and leg/base structure from reference image 01 without distortion or floating bars. No text, no watermark.`;
  }

  // Shot 03: Differentiated Engineering / Feature Scene
  let shot03Focus = '';
  if (sku.zeroClearance) {
    shot03Focus = `Highlight its zero-clearance profile sitting flush on top of a modern solid-walnut storage/platform bed frame with built-in drawers—cleanly integrated with zero under-bed motor interference and the foot-end retainer bar firmly at the foot end.`;
  } else if (isStorage) {
    shot03Focus = `Show the upholstered surround base lifting cleanly to reveal spacious organized under-bed storage compartments beneath the deck while maintaining rigid frame symmetry.`;
  } else if (isSplit) {
    shot03Focus = `Show the single unified King/Queen bed frame with the left upper backrest elevated to 55° for reading while the right side lies completely flat—independent head-split articulation.`;
  } else if (sku.upsReady || sku.foldable) {
    shot03Focus = `Show the compact foldable ${sku.code} chassis neatly half-unfolded in a clean modern apartment entryway/bedroom during effortless setup alongside an unboxed kraft shipping carton, emphasizing slim parcel logistics and 2-minute tool-free leg assembly.`;
  } else if (isCare) {
    shot03Focus = `Warm non-clinical residential primary bedroom showing ${sku.code} in a supportive elevated ergonomic height/posture that makes getting in and out of bed effortless—warm residential wood tones and soft linen styling (no hospital equipment look).`;
  } else if (isSmartBed) {
    shot03Focus = `Complete upholstered smart bed suite featuring the exact ${sku.code} 2mm cold-drawn steel articulating chassis paired with a tailored upholstered headboard, matching smart nightstand, and standard white flexible mattress seated cleanly inside the perimeter frame.`;
  } else if (isMattress) {
    shot03Focus = `Show the ${sku.code} smart mattress resting directly on an ordinary flat solid-wood slatted bed frame in a bright modern bedroom, with its head zone smoothly elevated at 45° by its built-in internal motors—clearly demonstrating zero external adjustable bed frame needed.`;
  } else {
    shot03Focus = `Show the ${sku.code} articulating smoothly (${sku.angles}) inside an upscale furniture showroom suite with a flexible white mattress, warm architectural lighting, and balanced proportions.`;
  }
  const shot03Prompt = `Photorealistic commercial product-feature photograph (16:9, natural daylight): Strictly using the exact product structure and materials from reference image 01 (${sku.code}), ${shot03Focus} Keep every mechanical linkage, corner leg, and upholstery seam physically accurate and aligned in perspective. No floating parts, no text, no watermark.`;

  // Shot 04: Real Human Lifestyle Interaction
  let shot04Subject = 'a relaxed couple in casual beige loungewear comfortably reading a book and using a tablet with heads and knees elevated in Zero-Gravity mode, wireless black remote resting beside them';
  if (isCare) {
    shot04Subject = 'a healthy, active older couple (early 60s) smiling comfortably in a sunlit home bedroom—one sitting up effortlessly with gentle backrest support reading a book and sipping tea';
  } else if (isMattress) {
    shot04Subject = 'a relaxed woman sitting up comfortably reading a hardcover book while holding a compact remote control as the mattress head section elevates smoothly atop a minimalist flat wood frame, soft morning sunlight through sheer curtains';
  }
  const shot04Prompt = `Photorealistic lifestyle photograph (16:9) in a warm European/North American contemporary bedroom featuring the exact ${sku.code} setup from reference image 01 dressed with breathable white linen bedding, featuring ${shot04Subject}. Authentic natural skin tones, soft directional window light, magazine-grade architectural photography. Strictly keep the bed mechanics and product silhouette faithful to reference image 01. No text, no watermark.`;

  // Shot 05: Engineering & Craftsmanship Close-Up Detail
  let shot05Subject = 'macro architectural close-up of the cold-drawn steel frame joint, upholstered corner tailoring, matte black actuator/linkage alignment, and metal mattress retainer bracket';
  if (isMattress) {
    shot05Subject = `macro craftsmanship close-up of the ${sku.code} smart mattress tailored corner and side border showing ${sku.materials || 'knitted air-layer fabric, crisp piping, and stitched handles'} flexing cleanly at an angle without sidewall buckling`;
  }
  const shot05Prompt = `Photorealistic macro industrial craftsmanship close-up photograph (16:9, shallow depth of field, warm studio key light): ${shot05Subject}, strictly matching the exact fabric color, texture, and hardware finish of ${sku.code} in reference image 01. Clean editorial hardware photography suitable for an OEM/ODM engineering section. No text, no watermark.`;

  // Combined 1-paste Google Flow Batch Prompt
  const batchPrompt = `Using ONLY the uploaded master product image (${codeLower}-01-hero) as the strict structural reference, generate 4 distinct 16:9 photorealistic B2B commercial images of ${sku.name} (${sku.code}). CRITICAL RULES FOR ALL 4 IMAGES: Keep the exact product geometry, fabric color, frame silhouette, and foot-end mattress retainer placement (if present) 100% consistent with the reference image. No distorted legs, no floating brackets, no text, no watermarks, no overlaid angles.

Image 1 (${codeLower}-02-lifestyle, No People): ${shot02Prompt}

Image 2 (${codeLower}-03-feature, Engineering Focus): ${shot03Prompt}

Image 3 (${codeLower}-04-human, Lifestyle With People): ${shot04Prompt}

Image 4 (${codeLower}-05-detail, Craftsmanship Close-Up): ${shot05Prompt}`;

  return `# ${sku.code} — ${sku.name} (${sku.categoryLabel})

- **Canonical PDP URL**: \`/products/${sku.category}/${sku.slug}/\`
- **Current Hero Source**: \`${sku.heroImage}\`
- **Target Output Folder**: \`assets/images/products/${sku.category}/${codeLower}/\`
- **Inbox Drop Folder**: \`KFY_SMART_MEDIA_PIPELINE/inbox/${codeLower}/\`

---

## Stage 0 — Master White-Background Reference Gate (\`${codeLower}-01-hero\`)

> **Mandatory Rule**: Never generate scene images from a blurry, distorted, or label-cluttered raw photo. Inspect \`${sku.heroImage}\` first; if it has any flaw below, run the **Stage 0 Restoration Prompt** in Google Flow first and save the clean result as \`inbox/${codeLower}/01-hero.png\` (or \`.webp\`).

- **Stage 0 Diagnosis**: ${stage0Notes}
- **Checklist before Step 1**:
  - [ ] Resolution >= 1200 px wide, crisp edges, realistic contact shadow
  - [ ] Zero diagram overlays (e.g., \`60°/40°\`), arrows, watermarks, or Chinese labels
  - [ ] Structurally faithful to real factory frame/mattress proportions

\`\`\`text
${stage0Prompt}
\`\`\`

---

## Stage 1 — Google Flow 1-Paste Batch Prompt (Generates \`02\`–\`05\` at 0 Credits)

Upload the clean \`01-hero\` master image into Google Flow, attach it as the active reference, and paste the prompt below to the Flow agent:

\`\`\`text
${batchPrompt}
\`\`\`

---

## Individual Retry Prompts (Use Only If 1 Slot Needs Regeneration)

### Slot 02 · \`${codeLower}-02-lifestyle\` (Top Carousel #2 · No-People Architectural Space, 16:9)
\`\`\`text
${shot02Prompt}
\`\`\`

### Slot 03 · \`${codeLower}-03-feature\` (Top Carousel #3 + Chapter 01 Feature, 16:9)
\`\`\`text
${shot03Prompt}
\`\`\`

### Slot 04 · \`${codeLower}-04-human\` (Top Carousel #4 + Chapter 02 Lifestyle, 16:9)
\`\`\`text
${shot04Prompt}
\`\`\`

### Slot 05 · \`${codeLower}-05-detail\` (Chapter 03 Craftsmanship Detail, 16:9)
\`\`\`text
${shot05Prompt}
\`\`\`

---

## Stage 2 — Download, Auto-Ingest & Deploy Commands

1. Save your picked images into \`KFY_SMART_MEDIA_PIPELINE/inbox/${codeLower}/\` named cleanly:
   - \`01-hero.png\` *(only if cleaned in Stage 0)*
   - \`02-lifestyle.png\` *(or \`.jpg\`/\`.webp\`)*
   - \`03-feature.png\`
   - \`04-human.png\`
   - \`05-detail.png\`
2. Run zero-token ingest + build + verification:
\`\`\`powershell
Set-Location "${ROOT}"
node scripts/ingest-product-media.mjs ${sku.code}
node scripts/build-v4.mjs
node scripts/check-site.mjs
node scripts/verify-v4.mjs
\`\`\`
`;
}

function main() {
  const args = process.argv.slice(2).map((s) => s.trim()).filter(Boolean);
  const allSkus = collectAllSkus();
  let selected = [];

  if (!args.length || args.includes('--pilot')) {
    selected = allSkus.filter((s) => ['BF105', 'W1'].includes(s.code));
  } else if (args.includes('--all')) {
    selected = allSkus;
  } else {
    const wanted = new Set(args.map((a) => a.toUpperCase()));
    selected = allSkus.filter((s) => wanted.has(s.code.toUpperCase()));
    if (!selected.length) {
      console.error(`No matching SKUs found for: ${args.join(', ')}`);
      process.exit(1);
    }
  }

  fs.mkdirSync(PROMPTS_DIR, { recursive: true });
  fs.mkdirSync(INBOX_DIR, { recursive: true });

  for (const sku of selected) {
    const codeLower = sku.code.toLowerCase();
    const mdPath = path.join(PROMPTS_DIR, `${sku.code}-flow-prompts.md`);
    const skuInbox = path.join(INBOX_DIR, codeLower);
    fs.mkdirSync(skuInbox, { recursive: true });
    fs.writeFileSync(mdPath, buildSkuPromptPack(sku), 'utf8');
    console.log(`Generated prompt pack: ${mdPath}`);
    console.log(`Ready inbox folder:    ${skuInbox}`);
  }
}

main();
