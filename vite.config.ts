import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  // Hash routes need a single HTML file. Relative output also works from a Pages project subpath.
  base: command === 'build' ? './' : '/nargil-ai/',
  esbuild: { jsx: 'automatic' },
  build: { assetsInlineLimit: 0 },
}));
