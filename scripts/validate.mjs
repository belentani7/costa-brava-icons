import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..');
const DIST_DIR = join(ROOT, 'dist');
const SRC_DIR = join(ROOT, 'src');

const SIZES = [16, 32, 48, 72, 96, 128, 144, 152, 192, 256, 384, 512];
const PWA_SIZES = [72, 96, 128, 144, 152, 192, 256, 384, 512];

const BRANDS = {
  bluesail: { icons: ['icon.svg', 'icon-night.svg'] },
  catamaran: { icons: ['icon.svg'] },
  despedidas: { icons: ['icon.svg'] },
  bluesail3d: { icons: ['icon.svg'] }
};

function validate() {
  console.log('🔍 Validating Costa Brava Icons...\n');
  let errors = 0;
  let warnings = 0;

  for (const [brand, config] of Object.entries(BRANDS)) {
    console.log(`📦 ${brand}`);
    const brandSrcDir = join(SRC_DIR, brand);
    const brandDistDir = join(DIST_DIR, brand);

    // Check source SVGs exist
    for (const icon of config.icons) {
      const srcPath = join(brandSrcDir, icon);
      if (!existsSync(srcPath)) {
        console.error(`  ❌ Missing source: ${icon}`);
        errors++;
      } else {
        const content = readFileSync(srcPath, 'utf-8');
        if (!content.includes('viewBox="0 0 512 512"')) {
          console.warn(`  ⚠️  ${icon}: missing or incorrect viewBox`);
          warnings++;
        }
        if (content.length < 500) {
          console.warn(`  ⚠️  ${icon}: suspiciously small (${content.length} chars)`);
          warnings++;
        }
        console.log(`  ✅ ${icon} (${content.length} chars)`);
      }
    }

    // Check dist structure
    if (!existsSync(brandDistDir)) {
      console.error(`  ❌ Missing dist directory`);
      errors++;
      continue;
    }

    // Check required files
    const requiredFiles = ['icon.svg', 'manifest.json', 'index.mjs', 'index.d.ts', 'package.json'];
    for (const file of requiredFiles) {
      if (!existsSync(join(brandDistDir, file))) {
        console.error(`  ❌ Missing dist file: ${file}`);
        errors++;
      } else {
        console.log(`  ✅ ${file}`);
      }
    }

    // Validate manifest.json
    const manifestPath = join(brandDistDir, 'manifest.json');
    if (existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
        if (!manifest.name || !manifest.icons || !manifest.theme_color) {
          console.error(`  ❌ manifest.json: missing required fields`);
          errors++;
        } else {
          console.log(`  ✅ manifest.json valid (${manifest.icons.length} icons)`);
        }
      } catch (e) {
        console.error(`  ❌ manifest.json: invalid JSON - ${e.message}`);
        errors++;
      }
    }

    // Check PNG sizes exist
    const iconsDir = join(brandDistDir, 'icons');
    if (existsSync(iconsDir)) {
      const pngFiles = readdirSync(iconsDir).filter(f => f.endsWith('.png'));
      const expectedPwaCount = PWA_SIZES.length;
      if (pngFiles.length < expectedPwaCount) {
        console.warn(`  ⚠️  icons/: only ${pngFiles.length}/${expectedPwaCount} PWA PNGs`);
        warnings++;
      } else {
        console.log(`  ✅ icons/: ${pngFiles.length} PNG files`);
      }
    } else {
      console.warn(`  ⚠️  icons/ directory missing (run generate-png)`);
      warnings++;
    }

    // Check package.json validity
    const pkgPath = join(brandDistDir, 'package.json');
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
        if (!pkg.name || !pkg.exports) {
          console.error(`  ❌ package.json: missing name or exports`);
          errors++;
        } else {
          console.log(`  ✅ package.json: ${pkg.name}@${pkg.version}`);
        }
      } catch (e) {
        console.error(`  ❌ package.json: invalid JSON`);
        errors++;
      }
    }
    console.log('');
  }

  // Root validation
  console.log('📦 Root package');
  const rootFiles = ['index.mjs', 'index.d.ts', 'package.json'];
  for (const file of rootFiles) {
    if (!existsSync(join(DIST_DIR, file))) {
      console.error(`  ❌ Missing root file: ${file}`);
      errors++;
    } else {
      console.log(`  ✅ ${file}`);
    }
  }

  console.log('\n' + '='.repeat(40));
  if (errors === 0 && warnings === 0) {
    console.log('🎉 All validations passed!');
  } else {
    console.log(`⚠️  ${errors} errors, ${warnings} warnings`);
    process.exitCode = errors > 0 ? 1 : 0;
  }
}

validate();