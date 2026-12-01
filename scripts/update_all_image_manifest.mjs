import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const PUBLIC_PRODUCTS_DIR = path.resolve('client', 'public', 'images', 'products');
const CERTS_DIR = path.resolve('client', 'public', 'images', 'certifications');
const MANIFEST_PATH = path.resolve('client', 'src', 'data', 'imageManifest.json');

async function updateManifest() {
  console.log('--- Updating Complete imageManifest.json for all 115 Products ---');

  const files = fs.readdirSync(PUBLIC_PRODUCTS_DIR).filter(
    (f) => f.endsWith('.webp') && !f.match(/-\d+w\.(webp|avif)$/)
  );

  console.log(`Discovered ${files.length} base product files.`);

  const manifest = {
    products: {},
    certificates: {}
  };

  for (const file of files) {
    const slug = path.basename(file, '.webp');
    const masterPath = path.join(PUBLIC_PRODUCTS_DIR, file);

    const meta = await sharp(masterPath).metadata();

    // Check which widths actually exist on disk for this slug
    const standardWidths = [176, 380, 640, 800, 1200];
    const presentWidths = standardWidths.filter((w) =>
      fs.existsSync(path.join(PUBLIC_PRODUCTS_DIR, `${slug}-${w}w.webp`))
    );

    // Fallback if variants don't exist yet
    const widthsToUse = presentWidths.length > 0 ? presentWidths : [800];

    manifest.products[slug] = {
      baseSrc: `/images/products/${file}`,
      width: meta.width || 800,
      height: meta.height || 600,
      aspectRatio: `${meta.width || 800}/${meta.height || 600}`,
      widths: widthsToUse,
      srcSetWebp: widthsToUse.map((w) => `/images/products/${slug}-${w}w.webp ${w}w`).join(', '),
      srcSetAvif: widthsToUse.map((w) => `/images/products/${slug}-${w}w.avif ${w}w`).join(', '),
      thumb176Webp: `/images/products/${slug}-176w.webp`,
      thumb176Avif: `/images/products/${slug}-176w.avif`
    };
  }

  // Preserve certificates
  if (fs.existsSync(CERTS_DIR)) {
    const certFiles = fs.readdirSync(CERTS_DIR).filter((f) => f.endsWith('.png'));
    for (const cFile of certFiles) {
      const cBase = path.basename(cFile, '.png');
      manifest.certificates[cBase] = {
        baseSrc: `/images/certifications/${cFile}`,
        srcSetWebp: `/images/certifications/${cBase}-480w.webp 480w, /images/certifications/${cBase}-768w.webp 768w, /images/certifications/${cBase}-1024w.webp 1024w`,
        srcSetAvif: `/images/certifications/${cBase}-480w.avif 480w, /images/certifications/${cBase}-768w.avif 768w, /images/certifications/${cBase}-1024w.avif 1024w`
      };
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Saved updated manifest with ${Object.keys(manifest.products).length} products to: ${MANIFEST_PATH}`);
}

updateManifest().catch(console.error);
