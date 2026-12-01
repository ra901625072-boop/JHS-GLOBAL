import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ARTIFACT_DIR = String.raw`C:\Users\ASUS\.gemini\antigravity\brain\978ab302-7232-4e0c-aea7-3ec859963f55`;
const PUBLIC_PRODUCTS_DIR = path.resolve('client', 'public', 'images', 'products');
const SOURCE_PRODUCTS_DIR = path.join(PUBLIC_PRODUCTS_DIR, 'source');
const BACKUP_DIR = path.resolve('backups', 'unprofessional_images_removed');

const REPLACEMENTS = [
  {
    slug: 'cumin-seeds',
    file: 'cumin_seeds_1795443206024.jpg',
    name: 'Indian Cumin Seeds (Jeera)'
  },
  {
    slug: 'essential-oils-cosmetic',
    file: 'essential_oils_cosmetic_1795443227567.jpg',
    name: 'Essential Oils (Cosmetic Grade)'
  }
];

async function applyBatch() {
  console.log('--- Applying Batch 2 Commercial Images ---');

  for (const item of REPLACEMENTS) {
    const srcJpgPath = path.join(ARTIFACT_DIR, item.file);
    if (!fs.existsSync(srcJpgPath)) {
      console.warn(`[SKIP] File not found: ${srcJpgPath}`);
      continue;
    }

    console.log(`Processing: ${item.name} (${item.slug})`);

    // Backup old
    const oldSource = path.join(SOURCE_PRODUCTS_DIR, `${item.slug}.webp`);
    if (fs.existsSync(oldSource)) {
      fs.copyFileSync(oldSource, path.join(BACKUP_DIR, `${item.slug}_source_backup.webp`));
    }
    const oldPublic = path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}.webp`);
    if (fs.existsSync(oldPublic)) {
      fs.copyFileSync(oldPublic, path.join(BACKUP_DIR, `${item.slug}_public_backup.webp`));
    }

    // Remove existing derivatives
    const existing = fs.readdirSync(PUBLIC_PRODUCTS_DIR).filter(
      f => f.startsWith(`${item.slug}-`) || f === `${item.slug}.webp`
    );
    for (const f of existing) {
      try { fs.unlinkSync(path.join(PUBLIC_PRODUCTS_DIR, f)); } catch {}
    }

    // Save pristine source 1600x1200 WebP
    const sourceWebp = path.join(SOURCE_PRODUCTS_DIR, `${item.slug}.webp`);
    await sharp(srcJpgPath)
      .resize(1600, 1200, { fit: 'cover', position: 'center' })
      .webp({ quality: 92, effort: 6 })
      .toFile(sourceWebp);

    // Save master 800x600 WebP
    const masterWebp = path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}.webp`);
    await sharp(srcJpgPath)
      .resize(800, 600, { fit: 'cover', position: 'center' })
      .webp({ quality: 86, effort: 6 })
      .toFile(masterWebp);

    // Generate responsive derivatives
    const widths = [176, 380, 640, 800, 1200];
    for (const w of widths) {
      const h = Math.round((w * 3) / 4);
      await sharp(srcJpgPath)
        .resize(w, h, { fit: 'cover', position: 'center' })
        .webp({ quality: 84, effort: 6 })
        .toFile(path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}-${w}w.webp`));

      await sharp(srcJpgPath)
        .resize(w, h, { fit: 'cover', position: 'center' })
        .avif({ quality: 80, effort: 6 })
        .toFile(path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}-${w}w.avif`));
    }
    console.log(`  ✓ Converted and generated responsive variants for ${item.slug}`);
  }

  console.log('Batch 2 processing complete.');
}

applyBatch().catch(console.error);
