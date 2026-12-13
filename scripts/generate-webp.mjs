import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..');
const DIST_DIR = join(ROOT, 'dist');

const SIZES = [16, 32, 48, 72, 96, 128, 144, 152, 192, 256, 384, 512];
const PWA_SIZES = [72, 96, 128, 144, 152, 192, 256, 384, 512];
const SHORTCUT_SIZES = [96];

const BRANDS = ['bluesail', 'catamaran', 'despedidas', 'bluesail3d'];

async function generateWebp() {
  console.log('🖼️  Generating WebP icons...\n');

  for (const brand of BRANDS) {
    const brandDir = join(DIST_DIR, brand);
    if (!existsSync(brandDir)) {
      console.warn(`⚠️  ${brand} not built yet, skipping`);
      continue;
    }

    const svgFiles = readdirSync(brandDir).filter(f => f.endsWith('.svg'));

    for (const svgFile of svgFiles) {
      const svgPath = join(brandDir, svgFile);
      const svgBuffer = readFileSync(svgPath);
      const baseName = svgFile.replace('.svg', '');

      console.log(`  📐 ${brand}/${svgFile}`);

      for (const size of SIZES) {
        const webpName = `${baseName}-${size}x${size}.webp`;
        const webpPath = join(brandDir, webpName);

        await sharp(svgBuffer)
          .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .webp({ quality: 85, lossless: false, alphaQuality: 100 })
          .toFile(webpPath);

        if (PWA_SIZES.includes(size) || (baseName === 'icon' && size === 192)) {
          const iconsDir = join(brandDir, 'icons');
          mkdirSync(iconsDir, { recursive: true });
          const iconsWebpPath = join(iconsDir, `icon-${size}x${size}.webp`);
          await sharp(svgBuffer)
            .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 85, lossless: false, alphaQuality: 100 })
            .toFile(iconsWebpPath);
        }

        if (SHORTCUT_SIZES.includes(size) && (baseName === 'icon' || baseName === 'icon-night')) {
          const iconsDir = join(brandDir, 'icons');
          mkdirSync(iconsDir, { recursive: true });
          const shortcutName = brand === 'bluesail' && baseName === 'icon' ? 'shortcut-book' :
                              brand === 'bluesail' && baseName === 'icon-night' ? 'shortcut-vip' :
                              'shortcut';
          const shortcutPath = join(iconsDir, `${shortcutName}-${size}x${size}.webp`);
          await sharp(svgBuffer)
            .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 85, lossless: false, alphaQuality: 100 })
            .toFile(shortcutPath);
        }
      }
      console.log(`    ✅ Generated ${SIZES.length} WebP sizes`);
    }
  }

  console.log('\n✅ All WebPs generated!');
}

generateWebp().catch(console.error);