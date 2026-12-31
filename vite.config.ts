import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { optimizeKatexCss } from './src/platform/math/katex_css_optimizer.ts';

function katexFontOptimizerPlugin(): Plugin {
  return {
    name: 'katex-font-optimizer',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('katex') && id.endsWith('.css')) {
        return {
          code: optimizeKatexCss(code),
          map: null,
        };
      }
      return null;
    },
  };
}

function nonBlockingCssPlugin(): Plugin {
  return {
    name: 'non-blocking-css',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(
        /<link\s+rel="stylesheet"\s+([^>]*href="\/assets\/[^"]+\.css"[^>]*)>/g,
        (_full, attrs: string) =>
          `<link id="app-main-css" rel="preload" as="style" ${attrs} /><noscript><link rel="stylesheet" ${attrs} /></noscript>`
      );
    },
  };
}


/**
 * Heavy-media exclusion (build size): `public/assets/aistudio/` holds ~158 MiB
 * (24 Arshad booklet/key PDFs, 8 Chopra audio files, screenshots and internal
 * prompts). Copying it into `dist/` made it ~81% of the deploy bundle.
 *
 * The files stay in this repository (nothing is deleted), so production
 * references are rewritten at build time from the local `/assets/aistudio/…`
 * path to the same files served from the repo via CDN — the same base already
 * used as DEFAULT_MEDIA_CDN_BASE in `src/platform/media_resolver.ts`. Once the
 * files are transferred to the dedicated media repo
 * (mehvarrah/daneshkade-omran-media), point AISTUDIO_MEDIA_BASE_URL at it
 * (e.g. https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main/aistudio)
 * and no source change is needed. Dev mode is untouched: Vite still serves
 * the local `public/` copies.
 */
const AISTUDIO_MEDIA_BASE_URL = (
  process.env.AISTUDIO_MEDIA_BASE_URL ||
  'https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main/aistudio'
).replace(/\/+$/, '');

function excludeAistudioFromBuildPlugin(): Plugin {
  let rootDir = '';
  let outDir = '';
  return {
    name: 'exclude-aistudio-heavy-media',
    configResolved(config) {
      rootDir = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || '';
        if (!rawUrl.startsWith('/assets/aistudio/')) {
          next();
          return;
        }
        const [pathname] = rawUrl.split('?');
        const relFile = pathname.slice('/assets/aistudio/'.length);
        if (!/^[A-Za-z0-9._-]+$/.test(relFile)) {
          next();
          return;
        }
        const localFile = path.join(rootDir, 'public', 'assets', 'aistudio', relFile);
        if (fs.existsSync(localFile)) {
          next();
          return;
        }
        res.statusCode = 302;
        res.setHeader('Location', `${AISTUDIO_MEDIA_BASE_URL}/${relFile}`);
        res.end();
      });
    },
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type === 'chunk') {
          if (item.code.includes('/assets/aistudio/')) {
            item.code = item.code.split('/assets/aistudio/').join(`${AISTUDIO_MEDIA_BASE_URL}/`);
          }
        } else if (typeof item.source === 'string' && item.source.includes('/assets/aistudio/')) {
          item.source = item.source.split('/assets/aistudio/').join(`${AISTUDIO_MEDIA_BASE_URL}/`);
        }
      }
    },
    closeBundle() {
      // Vite copies publicDir verbatim; drop the heavy folder from the
      // deploy output only (source files in public/ are untouched).
      fs.rmSync(path.join(outDir, 'assets', 'aistudio'), { recursive: true, force: true });
    },
  };
}

export default defineConfig(({ command }) => {
  return {
    define: command === 'build' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : undefined,
    plugins: [
      katexFontOptimizerPlugin(),
      nonBlockingCssPlugin(),
      excludeAistudioFromBuildPlugin(),
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        injectRegister: null,
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'images/university_crest.webp',
          'images/campus-bridge.svg',
          'fonts/Vazirmatn-Variable.woff2',
          'fonts/Mahin-Variable.woff2',
          'fonts/IRANSansX-Regular.woff2',
          'fonts/IRANSansX-Bold.woff2',
        ],
        manifest: {
          id: '/',
          name: 'دانشگاه عمران · Daneshgahe Omran',
          short_name: 'مهندسی عمران',
          description:
            'دانشگاه دیجیتال مهندسی عمران با ۱۴ دانشکده تخصصی، درسنامه‌های دوزبانه، آزمایشگاه‌های محاسباتی SI و شبیه‌سازهای سه‌بعدی.',
          lang: 'fa',
          dir: 'rtl',
          theme_color: '#0F273B',
          background_color: '#F4F6F8',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'any',
          start_url: '/',
          scope: '/',
          categories: ['education', 'productivity', 'utilities'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'مسیر یادگیری من',
              short_name: 'مسیر من',
              description: 'تمرین روزانه، آزمون ارشد و پل و شهر من',
              url: '/journey',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: '۱۴ دانشکده تخصصی',
              short_name: 'دانشکده‌ها',
              description: 'مرور دانشکده‌ها و درسنامه‌های مهندسی عمران',
              url: '/faculties',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'آزمایشگاه‌ها و 2D Frame',
              short_name: 'آزمایشگاه',
              description: '۲۸ آزمایشگاه محاسباتی و تحلیلگر قاب دوبعدی',
              url: '/calculators',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
        },
        workbox: {
          globPatterns: [
            '**/*.{html,css,ico,png,svg,woff2}',
            'assets/index-*.js',
            'assets/rolldown-runtime-*.js',
            'assets/vendor-react-*.js',
            'assets/vendor-icons-*.js',
          ],
          globIgnores: ['**/assets/aistudio/**', '**/assets/data-*', '**/assets/vendor-three-*'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/__\//,
            /^\/healthz$/,
            /^\/readyz$/,
            /^\/sitemap\.xml$/,
            /^\/robots\.txt$/,
            /^\/llms\.txt$/,
            /^\/openapi\.json$/,
            /^\/\.well-known\//,
          ],
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/assets\/.*\.(?:js|css)$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'omran-app-chunks',
                expiration: {
                  maxEntries: 180,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\/(?:fonts|images)\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'omran-local-media',
                expiration: {
                  maxEntries: 140,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/(?:cdn\.jsdelivr\.net|raw\.githubusercontent\.com)\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'omran-media-cdn',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
          navigateFallback: 'index.html',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, 'src'),
      },
      dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
      include: [
        'react',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'react-dom',
        'react-dom/client',
        'lucide-react',
        'katex',
        'pdfjs-dist/legacy/build/pdf.mjs',
        'three',
        'three/addons/controls/OrbitControls.js',
        'three/addons/environments/RoomEnvironment.js',
        'three/addons/geometries/RoundedBoxGeometry.js',
        'three/addons/utils/BufferGeometryUtils.js',
        'ts-fsrs',
        'zod',
        '@ui-sdk/react/accordion',
        '@ui-sdk/react/alert-dialog',
        '@ui-sdk/react/button',
        '@ui-sdk/react/checkbox',
        '@ui-sdk/react/command',
        '@ui-sdk/react/dialog',
        '@ui-sdk/react/field',
        '@ui-sdk/react/menu',
        '@ui-sdk/react/segmented-control',
        '@ui-sdk/react/select',
        '@ui-sdk/react/slider',
        '@ui-sdk/react/switch',
        '@ui-sdk/react/toast',
        '@ui-sdk/react/toolbar',
        'workbox-window',
      ],
    },
    build: {
      chunkSizeWarningLimit: 650,
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/three')) return 'vendor-three';
            if (id.includes('node_modules/katex')) return 'vendor-katex';
            if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
            if (id.includes('node_modules/zod')) return 'vendor-zod';
            if (
              /[\\/]src[\\/]components[\\/]liquid-glass[\\/](engine|dom-snapshot|glass-sweep|glass-wave-renderer|glass-wave-model|glass-gather)\.ts$/.test(id)
            ) {
              return 'vendor-liquid-glass';
            }
            // Split per-faculty lesson data into its own chunks so the Faculties
            // view downloads several parallel files instead of one 7 MB+ bundle.
            // Keep multi-part lesson barrels out of manualChunks so Rolldown splits
            // their leaf *_partN modules cleanly instead of re-merging them into one chunk.
            const isMultiPartLessonBarrel =
              /[\\/]src[\\/]data[\\/]faculties[\\/]fac(?:03[\\/]fac03_geotech_lessons|05[\\/]fac05_concrete_lessons|06[\\/]fac06_steel_lessons|12[\\/]fac12_track_a_lessons)\.ts$/.test(
                id
              );
            if (!isMultiPartLessonBarrel) {
              const lessonsMatch = id.match(
                /[\\/]src[\\/]data[\\/]faculties[\\/]fac\d{2}[\\/](fac\d{2}_[a-z0-9_]+_lessons(?:_part\d+)?)\.ts$/
              );
              if (lessonsMatch) return `data-${lessonsMatch[1]}`;
            }
            if (/[\\/]src[\\/]data[\\/]faculties[\\/]fac08[\\/]fac08_core_curriculum\.ts$/.test(id)) {
              return 'data-fac08-water-core';
            }
            if (
              /[\\/]src[\\/]data[\\/]faculties[\\/]fac10[\\/]fac10_(core_curriculum|skills_data|portfolio_projects)\.ts$/.test(
                id
              )
            ) {
              return 'data-fac10-construction-core';
            }
            if (
              /[\\/]src[\\/]data[\\/]faculties[\\/]fac13[\\/]fac13_(civil_glossary|msc1264_data|coach_data|bibliography|placement_and_skills)\.ts$/.test(
                id
              )
            ) {
              return 'data-fac13-english-core';
            }
            // Break up the 1.6 MB Formula Intelligence knowledge base into balanced parallel chunks
            // (leaf KB modules first so Rolldown splits them cleanly while quick_calculator.ts stays
            // a standalone async chunk via dynamic import() in FormulaExplorerOverlay.tsx).
            if (
              /[\\/]src[\\/]lib[\\/]formula_intelligence[\\/](kb_geotech_concrete|kb_steel_civil_infra|kb_civil_chemistry|kb_advanced_civil)\.ts$/.test(
                id
              )
            ) {
              return 'data-formula-kb-civil';
            }
            if (
              /[\\/]src[\\/]lib[\\/]formula_intelligence[\\/](kb_shared_faculty_contexts|kb_university_complete)\.ts$/.test(
                id
              )
            ) {
              return 'data-formula-kb-university';
            }
            if (
              /[\\/]src[\\/]lib[\\/]formula_intelligence[\\/](kb_greek_and_operators|kb_engineering_variables)\.ts$/.test(
                id
              )
            ) {
              return 'data-formula-kb-core';
            }
            if (
              /[\\/]src[\\/]lib[\\/]journey[\\/](mission_catalog|scheduler|study_records|focus)\.ts$/.test(id) ||
              /[\\/]src[\\/]data[\\/]journey[\\/](journey_mastery_catalog|journey_bridge_catalog|journey_mascot_assets)\.ts$/.test(id) ||
              /[\\/]src[\\/]data[\\/]arshad[\\/]arshad_1264_(exams|audit_catalog)\.ts$/.test(id)
            ) {
              return 'data-journey-core';
            }
            if (
              /[\\/]src[\\/]data[\\/]journey[\\/](journey_drills|journey_interactive_exercises)\.ts$/.test(id)
            ) {
              return 'data-journey-drills';
            }
            if (/[\\/]src[\\/]data[\\/]arshad[\\/]arshad_1264_y139[456]_[ab]\.ts$/.test(id)) {
              return 'data-arshad-1394-1396';
            }
            if (/[\\/]src[\\/]data[\\/]arshad[\\/]arshad_1264_y139[789]_[ab]\.ts$/.test(id)) {
              return 'data-arshad-1397-1399';
            }
            if (/[\\/]src[\\/]data[\\/]arshad[\\/]arshad_1264_y140[012]_[ab]\.ts$/.test(id)) {
              return 'data-arshad-1400-1402';
            }
            if (
              /[\\/]src[\\/]data[\\/]arshad[\\/]arshad_1264_y140[345]_[ab]\.ts$/.test(id) ||
              /[\\/]src[\\/]data[\\/]arshad[\\/]arshad_1264_(questions|q_types)\.ts$/.test(id)
            ) {
              return 'data-arshad-1403-1405';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
