import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function safePwaDevEntryPlugin(): Plugin {
  const virtualId = '\0/@vite-plugin-pwa/pwa-entry-point-loaded';

  return {
    name: 'safe-pwa-dev-entry',
    apply: 'serve',
    enforce: 'pre',
    transform(code, id) {
      if (id !== virtualId) return null;

      if (process.env.DISABLE_HMR === 'true') {
        return {
          code: `export default function registerDevSW() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    const register = () => {
      navigator.serviceWorker
        .register('/dev-sw.js?dev-sw', { scope: '/', type: 'classic' })
        .catch(() => {});
    };
    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
    }
  }
}
`,
          map: null,
        };
      }

      const patched = code.replace(
        /function registerDevSW\(\)\s*\{[\s\S]*?\n\}/,
        `function registerDevSW() {
  let registered = false;
  const fallbackRegister = () => {
    if (registered) return;
    registered = true;
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/dev-sw.js?dev-sw', { scope: '/', type: 'classic' })
        .catch(() => {});
    }
  };
  if (import.meta.hot) {
    import.meta.hot.on('vite-plugin-pwa:register-sw', () => {
      registered = true;
    });
    import.meta.hot.on('vite:ws:connect', () => {
      if (registered) return;
      try {
        import.meta.hot.send('vite-pwa-plugin:dev-ready');
      } catch {
        fallbackRegister();
      }
    });
  }
  if (typeof window !== 'undefined') {
    window.setTimeout(() => {
      if (!registered && !document.getElementById('vite-plugin-pwa:register-sw')) {
        fallbackRegister();
      }
    }, 1500);
  }
}`
      );

      return { code: patched, map: null };
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      safePwaDevEntryPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
        manifest: {
          id: '/',
          name: 'YACHAY OFFLINE - Juegos Educativos',
          short_name: 'Yachay',
          description: 'Plataforma educativa offline de juegos interactivos para estudiantes del COAR Apurímac, Perú.',
          theme_color: '#063D35',
          background_color: '#EEF6EA',
          display: 'standalone',
          start_url: '/',
          scope: '/',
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
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,woff,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },
        devOptions: {
          enabled: true,
          type: 'classic',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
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
