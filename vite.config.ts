import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

/** 将中文词库按文件名均分为两块，消除单块 >500 kB 告警并提升并行缓存效率 */
const TERMS_ZH_GROUP_A = new Set([
  'mental-models.json',
  'software-engineering.json',
  'ui-ux.json',
  'art-styles.json',
  'cognitive-biases.json',
  'game-feel.json',
]);

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    target: 'esnext',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replaceAll('\\', '/');

          // 第三方依赖拆分
          if (normalized.includes('/node_modules/')) {
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (normalized.includes('/zod/')) {
              return 'vendor-zod';
            }
            if (normalized.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
            return 'vendor';
          }

          // 英文词库懒加载独立分包（绝不进入中文首屏）
          if (
            normalized.includes('/data/terms-en/') ||
            normalized.endsWith('/src/data/termsEnBundle.ts')
          ) {
            return 'terms-en';
          }

          // 中文词库分包（拆成两块压低单块体积）
          if (normalized.includes('/data/terms/')) {
            const filename = normalized.slice(normalized.lastIndexOf('/') + 1);
            return TERMS_ZH_GROUP_A.has(filename) ? 'terms-zh-core' : 'terms-zh-ext';
          }

          // 领域/类型/配方静态元数据
          if (
            normalized.endsWith('/data/domains.json') ||
            normalized.endsWith('/data/kinds.json') ||
            normalized.endsWith('/data/recipes.json')
          ) {
            return 'catalog-meta';
          }

          // 26 个定制互动实验室按 4 个模块独立懒加载分包
          if (normalized.includes('/src/components/demos/labs/')) {
            if (normalized.endsWith('/GameFeelLabs.tsx')) return 'labs-game-feel';
            if (normalized.endsWith('/UiUxLabs.tsx')) return 'labs-ui-ux';
            if (normalized.endsWith('/VisualAndSystemsLabs.tsx')) return 'labs-visual-systems';
            if (normalized.endsWith('/AiMediaLabs.tsx')) return 'labs-ai-media';
            return 'labs-custom';
          }

          // 18 类参数化演示引擎分包
          if (normalized.includes('/src/components/demos/engines/')) {
            return 'demos-engines';
          }

          return undefined;
        },
      },
    },
  },
});
