import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const PRODUCTS_DIR = path.resolve('client', 'public', 'images', 'products');
const DEFAULT_MAP_PATH = path.resolve('scripts', 'nano_banana_generated_map.json');
const OUT_PATH = path.resolve('C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\80b14dd3-11ac-4c5b-8e79-9baa37f56129\\replaced_contact_sheet.png');

async function main() {
  const mapPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_MAP_PATH;
  const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  const slugs = Object.keys(map);

  const tileW = 320;
  const tileH = 240;
  const labelH = 34;
  const pad = 12;
  const cols = Math.min(6, slugs.length);
  const rows = Math.ceil(slugs.length / cols);

  const width = cols * tileW + (cols + 1) * pad;
  const height = rows * (tileH + labelH) + (rows + 1) * pad + 60;

  const header = Buffer.from(`
    <svg width="${width}" height="60" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="60" fill="#0D2818"/>
      <text x="20" y="37" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#C5A059">JHS GLOBAL — VERIFIED STUDIO REPLACEMENTS (${slugs.length} SKUs)</text>
    </svg>
  `);

  const composites = [{ input: header, left: 0, top: 0 }];

  for (let i = 0; i < slugs.length; i++) {
    const slug = slugs[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * (tileW + pad);
    const y = 60 + pad + row * (tileH + labelH + pad);

    const imgPath = path.join(PRODUCTS_DIR, `${slug}.webp`);
    if (fs.existsSync(imgPath)) {
      const thumb = await sharp(imgPath).resize(tileW, tileH, { fit: 'cover' }).png().toBuffer();
      composites.push({ input: thumb, left: x, top: y });
    }

    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const label = Buffer.from(`
      <svg width="${tileW}" height="${labelH}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${tileW}" height="${labelH}" fill="#172A1E"/>
        <text x="10" y="24" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#FBFBF9">${esc(slug)}</text>
      </svg>
    `);
    composites.push({ input: label, left: x, top: y + tileH });
  }

  await sharp({
    create: { width, height, channels: 4, background: { r: 13, g: 40, b: 24, alpha: 1 } },
  })
    .composite(composites)
    .png()
    .toFile(OUT_PATH);

  console.log(`Generated contact sheet: ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
