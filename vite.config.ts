import devServer, { defaultOptions } from '@hono/vite-dev-server';
import path from 'node:path';
import { defineConfig } from 'vite';

/** クライアントの資材は `./dist/assets/public/` 配下にビルドする */
export default defineConfig({
  root: './src/client/',
  plugins: [
    devServer({
      entry: './src/server/app.ts',
      exclude: ['/', '/index.html', ...defaultOptions.exclude]
    })
  ],
  build: {
    outDir: path.resolve(__dirname, 'dist/assets/public'),
    emptyOutDir: false,
    assetsDir: '',
    rollupOptions: {
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name][extname]'
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
});
