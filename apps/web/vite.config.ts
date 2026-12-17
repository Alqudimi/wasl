import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const webRoot = dirname(fileURLToPath(import.meta.url));

/**
 * إعدادات Vite — PWA كاملة الأهلية مع تخزين مؤقت ذكي:
 * الطلبات العامة تُعرض من الذاكرة فورًا وتُحدّث في الخلفية (Stale-While-Revalidate)
 * حتى تبقى قائمة الطلبات معروضة في شبكات اليمن المتقطعة.
 *
 * الحزمة المشتركة تُستهلك من مصدرها مباشرة داخل المستودع (تجاوز نسخة CJS)
 * حتى تعمل الواجهة بالمحرك الحي نفسه الذي يعمل به الخادم دون اتصال.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@wasl/shared': resolve(webRoot, '../../packages/shared/src/index.ts'),
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.svg'],
      manifest: {
        name: 'وصل — ربط المتبرعين بالدم بالحالات المحتاجة',
        short_name: 'وصل',
        description:
          'فصيلتك تنقذ حياة اليوم: مطابقة فصائل الدم، أهلية التبرع، طلبات موثقة من بنوك الدم — يعمل دون اتصال',
        dir: 'rtl',
        lang: 'ar',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#fef2f2',
        theme_color: '#7f1d1d',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /\/v1\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'wasl-api-cache',
              expiration: { maxEntries: 80, maxAgeSeconds: 86_400 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5174,
    proxy: {
      '/v1': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  preview: {
    port: 5174,
    proxy: {
      '/v1': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
