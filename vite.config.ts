import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { optimizeKatexCss } from './src/platform/katex_css_optimizer.ts';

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

export default defineConfig(() => {
  return {
    plugins: [katexFontOptimizerPlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, 'src'),
      },
    },
    build: {
      chunkSizeWarningLimit: 650,
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'vendor-three';
            if (id.includes('node_modules/katex')) return 'vendor-katex';
            if (id.includes('node_modules/motion')) return 'vendor-motion';
            if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
            if (
              /[\\/]src[\\/]components[\\/]liquid-glass[\\/](engine|dom-snapshot|glass-sweep|glass-wave-renderer|glass-wave-model|glass-gather)\.ts$/.test(id)
            ) {
              return 'vendor-liquid-glass';
            }
            // Split per-faculty lesson data into its own chunks so the Faculties
            // view downloads several parallel files instead of one 7 MB+ bundle.
            const lessonsMatch = id.match(
              /[\\/]src[\\/]data[\\/]faculties[\\/]fac\d{2}[\\/](fac\d{2}_[a-z0-9_]+_lessons)\.ts$/
            );
            if (lessonsMatch) return `data-${lessonsMatch[1]}`;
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
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
