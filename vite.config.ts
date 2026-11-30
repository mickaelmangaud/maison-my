import { vitePlugin as remix } from '@remix-run/dev';
import { defineConfig } from 'vite';
// import { remixDevTools } from 'remix-development-tools';
import tsConfigPaths from 'vite-tsconfig-paths';
import { vercelPreset } from '@vercel/remix/vite';
import eslint from '@nabla/vite-plugin-eslint';

declare module '@remix-run/node' {
  interface Future {
    v3_singleFetch: true;
  }
}

export default defineConfig({
  plugins: [
    // remixDevTools(),
    remix({
      future: {
        v3_fetcherPersist: true,
        v3_relativeSplatPath: true,
        v3_throwAbortReason: true,
        v3_lazyRouteDiscovery: true,
        v3_singleFetch: true,
      },
      // Vercel preset by default; the Docker build sets DOCKER_BUILD=1 to keep build/server/index.js for remix-serve
      presets: process.env.DOCKER_BUILD ? [] : [vercelPreset()],
      ignoredRouteFiles: ['**/*.css'],
      appDirectory: 'app',
      buildDirectory: 'build',
    }),
    tsConfigPaths(),
    eslint(),
  ],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    },
  },

  build: {
    target: 'ES2022', // avoid build errors on Vercel
  },
});
