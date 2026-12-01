import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ARTIFACT_DIR = String.raw`C:\Users\ASUS\.gemini\antigravity\brain\978ab302-7232-4e0c-aea7-3ec859963f55`;
const PUBLIC_PRODUCTS_DIR = path.resolve('client', 'public', 'images', 'products');
const SOURCE_PRODUCTS_DIR = path.join(PUBLIC_PRODUCTS_DIR, 'source');
const BACKUP_DIR = path.resolve('backups', 'unprofessional_images_removed');

if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

const REPLACEMENTS = [
  {
    slug: '1121-golden-sella-raw-basmati-rice',
    file: 'test_gen_1795439958200.jpg',
    name: '1121 Golden Sella Raw Basmati Rice'
  },
  {
    slug: 'chickpeas-split-chickpeas',
    file: 'chickpeas_split_chickpeas_1795440243562.jpg',
    name: 'Chickpeas / Split Chickpeas (Chana Dal)'
  },
  {
    slug: 'fennel-seeds',
    file: 'fennel_seeds_1795440228598.jpg',
    name: 'Fennel Seeds'
  },
  {
    slug: 'castor-oil-and-derivatives',
    file: 'castor_oil_and_derivatives_1795440251118.jpg',
    name: 'Castor Oil and Derivatives'
  },
  {
    slug: 'rice-flour',
    file: 'rice_flour_1795440458240.jpg',
    name: 'Rice Flour'
  },
  {
    slug: 'wheatgrass-powder',
    file: 'wheatgrass_powder_1795440465217.jpg',
    name: 'Organic Wheatgrass Powder'
  },
  {
    slug: 'sodium-lauryl-ether-sulfate-sles',
    file: 'sodium_lauryl_ether_sulfate_sles_1795440477253.jpg',
    name: 'Sodium Lauryl Ether Sulfate (SLES 70%)'
  },
  {
    slug: 'sunflower-seeds',
    file: 'sunflower_seeds_1795440758281.jpg',
    name: 'Sunflower Seeds'
  },
  {
    slug: 'kidney-beans',
    file: 'kidney_beans_1795440718000.jpg',
    name: 'Red Kidney Beans (Rajma)'
  },
  {
    slug: 'isopropyl-alcohol',
    file: 'isopropyl_alcohol_1795440695480.jpg',
    name: 'Isopropyl Alcohol (IPA)'
  }
];

async function replaceImages() {
  console.log('--- Starting Replacement of Unprofessional Product Images ---');

  for (const item of REPLACEMENTS) {
    const srcJpgPath = path.join(ARTIFACT_DIR, item.file);
    if (!fs.existsSync(srcJpgPath)) {
      console.warn(`[SKIP] Generated file not found: ${srcJpgPath}`);
      continue;
    }

    console.log(`\nUpgrading product: ${item.name} (${item.slug})`);

    // 1. Backup old files
    const oldSource = path.join(SOURCE_PRODUCTS_DIR, `${item.slug}.webp`);
    if (fs.existsSync(oldSource)) {
      fs.copyFileSync(oldSource, path.join(BACKUP_DIR, `${item.slug}_source_backup.webp`));
      console.log(`  Backed up old source image`);
    }

    const oldPublic = path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}.webp`);
    if (fs.existsSync(oldPublic)) {
      fs.copyFileSync(oldPublic, path.join(BACKUP_DIR, `${item.slug}_public_backup.webp`));
    }

    // 2. Remove all existing derivatives of this product
    const existingDerivatives = fs.readdirSync(PUBLIC_PRODUCTS_DIR).filter(
      f => f.startsWith(`${item.slug}-`) || f === `${item.slug}.webp`
    );
    for (const f of existingDerivatives) {
      try {
        fs.unlinkSync(path.join(PUBLIC_PRODUCTS_DIR, f));
      } catch (err) {
        // ignore
      }
    }
    console.log(`  Removed ${existingDerivatives.length} old unprofessional files`);

    // 3. Process the new high-resolution image into pristine source WebP
    const sourceWebpOut = path.join(SOURCE_PRODUCTS_DIR, `${item.slug}.webp`);
    await sharp(srcJpgPath)
      .resize(1600, 1200, { fit: 'cover', position: 'center' })
      .webp({ quality: 92, effort: 6 })
      .toFile(sourceWebpOut);
    console.log(`  Wrote pristine source: ${sourceWebpOut}`);

    // 4. Generate master 800x600 WebP
    const masterWebpOut = path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}.webp`);
    await sharp(srcJpgPath)
      .resize(800, 600, { fit: 'cover', position: 'center' })
      .webp({ quality: 86, effort: 6 })
      .toFile(masterWebpOut);
    console.log(`  Wrote master: ${masterWebpOut}`);

    // 5. Generate responsive variants: 176, 380, 640, 800, 1200 in WebP and AVIF
    const widths = [176, 380, 640, 800, 1200];
    for (const w of widths) {
      const h = Math.round((w * 3) / 4);
      const webpVariant = path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}-${w}w.webp`);
      const avifVariant = path.join(PUBLIC_PRODUCTS_DIR, `${item.slug}-${w}w.avif`);

      await sharp(srcJpgPath)
        .resize(w, h, { fit: 'cover', position: 'center' })
        .webp({ quality: 84, effort: 6 })
        .toFile(webpVariant);

      await sharp(srcJpgPath)
        .resize(w, h, { fit: 'cover', position: 'center' })
        .avif({ quality: 80, effort: 6 })
        .toFile(avifVariant);
    }
    console.log(`  Generated all responsive WebP and AVIF variants (176w, 380w, 640w, 800w, 1200w)`);
  }

  console.log('\n--- Replacement Complete! ---');
}

replaceImages().catch(console.error);
