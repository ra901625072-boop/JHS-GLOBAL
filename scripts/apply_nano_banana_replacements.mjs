import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const PUBLIC_PRODUCTS_DIR = path.resolve('client', 'public', 'images', 'products');
const SOURCE_PRODUCTS_DIR = path.join(PUBLIC_PRODUCTS_DIR, 'source');
const BACKUP_DIR = path.resolve('backups', 'unprofessional_images_removed');

const DEFAULT_MAP_PATH = path.resolve('scripts', 'nano_banana_generated_map.json');
const WIDTHS = [176, 380, 640, 800, 1200];

fs.mkdirSync(SOURCE_PRODUCTS_DIR, { recursive: true });
fs.mkdirSync(BACKUP_DIR, { recursive: true });

async function processSlug(slug, srcPath) {
  if (!fs.existsSync(srcPath)) {
    console.warn(`[SKIP] Missing generated source file for ${slug}: ${srcPath}`);
    return false;
  }

  // Backup existing base & source files once
  for (const ext of ['webp', 'png']) {
    const oldSrc = path.join(SOURCE_PRODUCTS_DIR, `${slug}.${ext}`);
    const bakSrc = path.join(BACKUP_DIR, `${slug}_source_backup.${ext}`);
    if (fs.existsSync(oldSrc) && !fs.existsSync(bakSrc)) {
      fs.copyFileSync(oldSrc, bakSrc);
    }
  }
  const oldBase = path.join(PUBLIC_PRODUCTS_DIR, `${slug}.webp`);
  const bakBase = path.join(BACKUP_DIR, `${slug}_public_backup.webp`);
  if (fs.existsSync(oldBase) && !fs.existsSync(bakBase)) {
    fs.copyFileSync(oldBase, bakBase);
  }

  // Remove old derivatives for this slug
  const existing = fs.readdirSync(PUBLIC_PRODUCTS_DIR).filter(
    (f) => f === `${slug}.webp` || f.startsWith(`${slug}-`)
  );
  for (const f of existing) {
    fs.unlinkSync(path.join(PUBLIC_PRODUCTS_DIR, f));
  }

  // 1. Save verified high-res source master in client/public/images/products/source/<slug>.png
  const sourcePng = path.join(SOURCE_PRODUCTS_DIR, `${slug}.png`);
  await sharp(srcPath)
    .resize(1200, 900, { fit: 'cover', position: 'center' })
    .png({ compressionLevel: 9 })
    .toFile(sourcePng);

  // Also keep source/<slug>.webp in sync for legacy pipeline scripts
  const sourceWebp = path.join(SOURCE_PRODUCTS_DIR, `${slug}.webp`);
  await sharp(srcPath)
    .resize(1200, 900, { fit: 'cover', position: 'center' })
    .webp({ quality: 92, effort: 6 })
    .toFile(sourceWebp);

  // 2. Generate base <slug>.webp (1200x900 4:3)
  const baseWebp = path.join(PUBLIC_PRODUCTS_DIR, `${slug}.webp`);
  await sharp(srcPath)
    .resize(1200, 900, { fit: 'cover', position: 'center' })
    .webp({ quality: 88, effort: 6 })
    .toFile(baseWebp);

  // 3. Generate responsive variants (176w, 380w, 640w, 800w, 1200w) in .webp and .avif
  for (const w of WIDTHS) {
    const h = Math.round((w * 3) / 4);
    await sharp(srcPath)
      .resize(w, h, { fit: 'cover', position: 'center' })
      .webp({ quality: 84, effort: 4 })
      .toFile(path.join(PUBLIC_PRODUCTS_DIR, `${slug}-${w}w.webp`));

    await sharp(srcPath)
      .resize(w, h, { fit: 'cover', position: 'center' })
      .avif({ quality: 80, effort: 4 })
      .toFile(path.join(PUBLIC_PRODUCTS_DIR, `${slug}-${w}w.avif`));
  }

  console.log(`Processed ${slug} -> source.png + base 1200x900 .webp + ${WIDTHS.length * 2} responsive variants`);
  return true;
}

async function main() {
  const mapPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_MAP_PATH;
  if (!fs.existsSync(mapPath)) {
    throw new Error(`Map file not found: ${mapPath}`);
  }
  const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  const entries = Object.entries(map);
  console.log(`Applying ${entries.length} Nano Banana replacement images...`);

  let count = 0;
  for (const [slug, filePath] of entries) {
    const ok = await processSlug(slug, filePath);
    if (ok) count++;
  }
  console.log(`Completed ${count}/${entries.length} image replacements.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
