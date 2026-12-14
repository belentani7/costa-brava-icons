import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, readdirSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { optimize } from 'svgo';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..');
const SRC_DIR = join(ROOT, 'src');
const DIST_DIR = join(ROOT, 'dist');

const SIZES = [16, 32, 48, 72, 96, 128, 144, 152, 192, 256, 384, 512];
const PWA_SIZES = [72, 96, 128, 144, 152, 192, 256, 384, 512];
const SHORTCUT_SIZES = [96];

const BRANDS = {
  bluesail: {
    name: 'BlueSail Costa Brava',
    shortName: 'BlueSail',
    description: 'Catamaran tours & private charters',
    themeColor: '#0E7490',
    backgroundColor: '#061324',
    icons: ['icon.svg', 'icon-night.svg']
  },
  catamaran: {
    name: 'Catamaran Costa Brava',
    shortName: 'Catamaran',
    description: 'Sailing experiences',
    themeColor: '#0D6B66',
    backgroundColor: '#E8F4F3',
    icons: ['icon.svg']
  },
  despedidas: {
    name: 'Despedidas Costa Brava',
    shortName: 'Despedidas',
    description: 'Hen & stag boat parties',
    themeColor: '#F97316',
    backgroundColor: '#050315',
    icons: ['icon.svg']
  },
  bluesail3d: {
    name: 'BlueSail 3D Experience',
    shortName: 'BlueSail 3D',
    description: 'WebGL catamaran viewer',
    themeColor: '#06B6D4',
    backgroundColor: '#0A0F1A',
    icons: ['icon.svg']
  }
};

function optimizeSvg(svgContent) {
  return optimize(svgContent, {
    multipass: true,
    plugins: [
      'preset-default',
      'removeDimensions',
      'removeViewBox',
      { name: 'addAttributesToSVGElement', params: { attributes: [{ viewBox: '0 0 512 512' }] } },
      'cleanupNumericValues',
      'convertColors',
      'minifyStyles',
      'removeUnknownsAndDefaults'
    ]
  }).data;
}

function generateManifest(brand, icons) {
  const config = BRANDS[brand];
  const manifest = {
    name: config.name,
    short_name: config.shortName,
    description: config.description,
    start_url: '/',
    display: 'standalone',
    background_color: config.backgroundColor,
    theme_color: config.themeColor,
    orientation: 'portrait-primary',
    scope: '/',
    lang: 'es',
    dir: 'ltr',
    icons: icons.map(icon => ({
      src: icon.src,
      sizes: icon.sizes,
      type: icon.type,
      purpose: icon.purpose || 'any maskable'
    })),
    shortcuts: brand === 'bluesail' ? [
      {
        name: 'Reservar Tour',
        short_name: 'Reservar',
        description: 'Configurar y reservar tu tour en catamarán',
        url: '/#booking',
        icons: [{ src: '/icons/shortcut-book-96x96.png', sizes: '96x96' }]
      },
      {
        name: 'Modo VIP',
        short_name: 'VIP',
        description: 'Despedidas y eventos privados nocturnos',
        url: '/#vip',
        icons: [{ src: '/icons/shortcut-vip-96x96.png', sizes: '96x96' }]
      }
    ] : []
  };
  return JSON.stringify(manifest, null, 2);
}

function generatePackageJson(brand) {
  const config = BRANDS[brand];
  return JSON.stringify({
    name: `@belentani/costa-brava-icons-${brand}`,
    version: '1.0.0',
    description: `${config.name} — Icon set`,
    main: `./index.mjs`,
    module: `./index.mjs`,
    types: `./index.d.ts`,
    exports: {
      '.': './index.mjs',
      './icon.svg': './icon.svg',
      './icon-night.svg': './icon-night.svg'
    },
    files: ['*.svg', '*.png', '*.webp', '*.mjs', '*.d.ts', 'manifest.json'],
    keywords: ['icons', 'pwa', 'costa-brava', brand],
    author: 'BELENTANI',
    license: 'UNLICENSED'
  }, null, 2);
}

function generateIndexModule(brand) {
  const config = BRANDS[brand];
  const iconFiles = config.icons.map(icon => icon.replace('.svg', ''));
  const imports = iconFiles.map(name => `export { default as ${name} } from './${name}.svg';`).join('\n');
  return `${imports}
export const themeColor = '${config.themeColor}';
export const backgroundColor = '${config.backgroundColor}';
export const manifest = await import('./manifest.json', { assert: { type: 'json' } });
export default { ${iconFiles.join(', ')}, themeColor, backgroundColor, manifest };
`;
}

function generateTypes(brand) {
  const config = BRANDS[brand];
  const iconFiles = config.icons.map(icon => icon.replace('.svg', ''));
  return `export const themeColor: '${config.themeColor}';
export const backgroundColor: '${config.backgroundColor}';
export const manifest: import('./manifest.json');
${iconFiles.map(name => `export const ${name}: string;`).join('\n')}
declare const _default: { ${iconFiles.join(', ')}, themeColor: string, backgroundColor: string, manifest: any };
export default _default;
`;
}

async function build() {
  console.log('🏗️  Building Costa Brava Icons...\n');

  for (const [brand, config] of Object.entries(BRANDS)) {
    console.log(`📦 Building ${brand}...`);
    const brandSrcDir = join(SRC_DIR, brand);
    const brandDistDir = join(DIST_DIR, brand);

    mkdirSync(brandDistDir, { recursive: true });

    // Copy and optimize SVGs
    const iconEntries = [];
    for (const iconFile of config.icons) {
      const srcPath = join(brandSrcDir, iconFile);
      if (!existsSync(srcPath)) {
        console.warn(`  ⚠️  Missing: ${srcPath}`);
        continue;
      }
      const content = readFileSync(srcPath, 'utf-8');
      const optimized = optimizeSvg(content);
      const destName = iconFile;
      writeFileSync(join(brandDistDir, destName), optimized);
      iconEntries.push({ name: destName.replace('.svg', ''), path: destName });
      console.log(`  ✅ ${destName}`);
    }

    // Generate manifest.json
    const manifestIcons = [];
    for (const size of PWA_SIZES) {
      manifestIcons.push({
        src: `icons/icon-${size}x${size}.png`,
        sizes: `${size}x${size}`,
        type: 'image/png',
        purpose: 'any maskable'
      });
    }
    for (const size of SHORTCUT_SIZES) {
      manifestIcons.push({
        src: `icons/shortcut-${brand === 'bluesail' ? 'book' : 'vip'}-${size}x${size}.png`,
        sizes: `${size}x${size}`,
        type: 'image/png'
      });
    }

    const manifest = {
      name: config.name,
      short_name: config.shortName,
      description: config.description,
      start_url: '/',
      display: 'standalone',
      background_color: config.backgroundColor,
      theme_color: config.themeColor,
      orientation: 'portrait-primary',
      scope: '/',
      lang: 'es',
      dir: 'ltr',
      icons: manifestIcons,
      shortcuts: brand === 'bluesail' ? [
        {
          name: 'Reservar Tour',
          short_name: 'Reservar',
          description: 'Configurar y reservar tu tour en catamarán',
          url: '/#booking',
          icons: [{ src: '/icons/shortcut-book-96x96.png', sizes: '96x96' }]
        },
        {
          name: 'Modo VIP',
          short_name: 'VIP',
          description: 'Despedidas y eventos privados nocturnos',
          url: '/#vip',
          icons: [{ src: '/icons/shortcut-vip-96x96.png', sizes: '96x96' }]
        }
      ] : []
    };
    writeFileSync(join(brandDistDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(`  ✅ manifest.json`);

    // Generate package.json
    writeFileSync(join(brandDistDir, 'package.json'), generatePackageJson(brand));
    console.log(`  ✅ package.json`);

    // Generate index.mjs
    writeFileSync(join(brandDistDir, 'index.mjs'), generateIndexModule(brand));
    console.log(`  ✅ index.mjs`);

    // Generate index.d.ts
    writeFileSync(join(brandDistDir, 'index.d.ts'), generateTypes(brand));
    console.log(`  ✅ index.d.ts`);

    // Copy main icon as icon.svg (default)
    const mainIcon = config.icons[0];
    const mainContent = readFileSync(join(brandDistDir, mainIcon), 'utf-8');
    writeFileSync(join(brandDistDir, 'icon.svg'), mainContent);

    console.log(`  🎉 ${brand} complete\n`);
  }

  // Generate root index
  const rootIndex = `export * as bluesail from './bluesail/index.mjs';
export * as catamaran from './catamaran/index.mjs';
export * as despedidas from './despedidas/index.mjs';
export * as bluesail3d from './bluesail3d/index.mjs';
`;
  writeFileSync(join(DIST_DIR, 'index.mjs'), rootIndex);

  // Generate root types
  const rootTypes = `export * as bluesail from './bluesail/index.d.ts';
export * as catamaran from './catamaran/index.d.ts';
export * as despedidas from './despedidas/index.d.ts';
export * as bluesail3d from './bluesail3d/index.d.ts';
`;
  writeFileSync(join(DIST_DIR, 'index.d.ts'), rootTypes);

  // Generate root package.json
  const rootPkg = JSON.stringify({
    name: '@belentani/costa-brava-icons',
    version: '1.0.0',
    description: 'Unified icon system for Costa Brava web apps',
    main: './index.mjs',
    module: './index.mjs',
    types: './index.d.ts',
    exports: {
      '.': './index.mjs',
      './bluesail': './bluesail/index.mjs',
      './catamaran': './catamaran/index.mjs',
      './despedidas': './despedidas/index.mjs',
      './bluesail3d': './bluesail3d/index.mjs'
    },
    files: ['dist', 'src'],
    keywords: ['icons', 'pwa', 'costa-brava', 'design-system'],
    author: 'BELENTANI',
    license: 'UNLICENSED'
  }, null, 2);
  writeFileSync(join(DIST_DIR, 'package.json'), rootPkg);

  console.log('✅ All brands built successfully!');
  console.log(`📁 Output: ${DIST_DIR}`);
}

build().catch(error => { console.error(error); process.exitCode = 1; });