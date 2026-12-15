# Costa Brava Icons — Unified Icon System

> **BlueSails Fleet OS:** [https://bluesails-phone.vercel.app](https://bluesails-phone.vercel.app) — menú de todas las webs de la flota · **Web:** https://costa-brava-icons.vercel.app · **Repositorio:** belentani7/costa-brava-icons · © 2026 Todos los derechos reservados (UNLICENSED, sin licencia libre)


> **4 brands, 1 design system, PWA-ready, multi-format**

Unified icon package for the Costa Brava web ecosystem. Each brand has a distinct visual identity while sharing a cohesive design language.

## Brands

| Brand | Package | Description | Theme |
|-------|---------|-------------|-------|
| **bluesail** | `@belentani/costa-brava-icons-bluesail` | Catamaran tours & private charters (dual day/night) | Ocean teal `#0E7490` |
| **catamaran** | `@belentani/costa-brava-icons-catamaran` | Pure sailing experiences | Sea green `#0D6B66` |
| **despedidas** | `@belentani/costa-brava-icons-despedidas` | Hen & stag boat parties (night) | Amber/coral `#F97316` |
| **bluesail3d** | `@belentani/costa-brava-icons-bluesail3d` | WebGL 3D catamaran viewer | Cyan tech `#06B6D4` |

## Quick Start

```bash
# Install root package (all brands)
npm install @belentani/costa-brava-icons

# Or install individual brand
npm install @belentani/costa-brava-icons-bluesail
npm install @belentani/costa-brava-icons-catamaran
npm install @belentani/costa-brava-icons-despedidas
npm install @belentani/costa-brava-icons-bluesail3d
```

## Usage

### ES Modules (Recommended)

```javascript
// Import specific brand
import { icon, iconNight, themeColor, backgroundColor, manifest } from '@belentani/costa-brava-icons-bluesail';

// Or from root (tree-shakeable)
import { bluesail, catamaran, despedidas, bluesail3d } from '@belentani/costa-brava-icons';

const { icon, themeColor, manifest } = bluesail;
```

### SVG Icons

```html
<!-- Direct SVG usage -->
<img src="/node_modules/@belentani/costa-brava-icons-bluesail/icon.svg" alt="BlueSail" width="64" height="64">

<!-- Or inline -->
<svg viewBox="0 0 512 512" width="64" height="64">
  <!-- icon.svg content -->
</svg>
```

### PWA Manifest

Each brand includes a ready-to-use `manifest.json`:

```json
{
  "name": "BlueSail Costa Brava",
  "short_name": "BlueSail",
  "theme_color": "#0E7490",
  "background_color": "#061324",
  "icons": [
    { "src": "icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ],
  "shortcuts": [
    { "name": "Reservar Tour", "url": "/#booking", "icons": [{ "src": "icons/shortcut-book-96x96.png", "sizes": "96x96" }] }
  ]
}
```

Link in HTML:
```html
<link rel="manifest" href="/node_modules/@belentani/costa-brava-icons-bluesail/manifest.json">
```

### Available Formats

| Format | Sizes | Use Case |
|--------|-------|----------|
| **SVG** | Scalable | Web, print, inline |
| **PNG** | 16–512px | Fallback, legacy browsers |
| **WebP** | 16–512px | Modern web, smaller size |
| **Manifest** | PWA sizes | Installable web apps |

Generated sizes: `16, 32, 48, 72, 96, 128, 144, 152, 192, 256, 384, 512`

## Development

```bash
# Install dependencies
npm install

# Build all (optimize SVGs, generate manifests, package.json, types)
npm run build

# Generate PNG rasterizations
npm run generate:png

# Generate WebP rasterizations
npm run generate:webp

# Validate output
npm run validate

# Full pipeline
npm run build && npm run generate:png && npm run generate:webp && npm run validate
```

## Design System

All icons share:
- **Canvas**: 512×512 viewBox
- **Grid**: 64px base unit
- **Corner radius**: 2–4px for UI elements
- **Gradients**: 2-stop linear, brand-aligned
- **Glow filters**: Subtle bloom for accents
- **Typography**: System font for brand marks

### Brand Personalities

| Brand | Visual Language | Key Elements |
|-------|----------------|--------------|
| **bluesail** | Dual identity | Catamaran (day) ↔ Velero with party lights (night) |
| **catamaran** | Clean sailing | Minimal catamaran, wind lines, bright sky |
| **despedidas** | Night party | Moon, string lights, DJ booth, confetti, lanterns |
| **bluesail3d** | Tech/3D | Isometric cube, wireframe, coordinate axes, particles |

## Project Structure

```
costa-brava-icons/
├── src/
│   ├── bluesail/
│   │   ├── icon.svg          # Day theme (catamaran)
│   │   └── icon-night.svg    # Night theme (velero + party)
│   ├── catamaran/
│   │   └── icon.svg          # Pure sailing
│   ├── despedidas/
│   │   └── icon.svg          # Night party boat
│   └── bluesail3d/
│       └── icon.svg          # 3D/WebGL cube
├── scripts/
│   ├── build-icons.mjs       # Main build (SVG + manifests + types)
│   ├── generate-png.mjs      # Sharp PNG rasterization
│   ├── generate-webp.mjs     # Sharp WebP rasterization
│   └── validate.mjs          # Validation
├── dist/
│   ├── bluesail/
│   ├── catamaran/
│   ├── despedidas/
│   ├── bluesail3d/
│   ├── index.mjs             # Root exports
│   ├── index.d.ts            # Root types
│   └── package.json          # Root package
└── package.json
```

## Integration with Costa Brava Apps

Each app consumes its brand package:

```json
// bluesail-costa-brava/package.json
{
  "dependencies": {
    "@belentani/costa-brava-icons-bluesail": "^1.0.0"
  }
}
```

```javascript
// vite.config.js / rollup config
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@icons': resolve('node_modules/@belentani/costa-brava-icons-bluesail')
    }
  },
  publicDir: 'public',
  build: {
    copyPublicDir: true
  }
});
```

Copy PWA icons to public:
```bash
# In each app's build script
cp -r node_modules/@belentani/costa-brava-icons-bluesail/icons/* public/icons/
```

## Publishing

```bash
# Build and validate
npm run build && npm run generate:png && npm run generate:webp && npm run validate

# Publish root (all brands)
npm publish --access public ./dist

# Or publish individual brands
npm publish --access public ./dist/bluesail
npm publish --access public ./dist/catamaran
npm publish --access public ./dist/despedidas
npm publish --access public ./dist/bluesail3d
```

## License

All rights reserved © 2026 Pedro Belentani. No open-source license is granted: copying, modifying, distributing or commercially using this work requires prior written permission, except as required by law. Third-party components retain their respective licenses and previously granted licenses remain unaffected. See `LICENSE`.

## 🌌 Módulo Integrado BELENTANI MAX+ (Tutor IA, Voz Humana y Terminal Win)
- **Tutor IA Adaptativo**: Asistencia pedagógica y técnica integrada.
- **Voz Humana de Artista**: Síntesis de voz con perfil Belentani (andrógino sutil, close-mic, -14 LUFS).
- **Terminal Windows 11 Simulada**: Interfaz de comandos interactiva integrada.
