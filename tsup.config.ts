import { defineConfig } from 'tsup';

/** サーバサイドの資材は `./dist/assets/index.js` にまとめる */
export default defineConfig({
  entry: ['./src/server/index.ts'],
  format: ['esm'],
  outDir: './dist/assets/',
  platform: 'node',
  target: 'node18',
  clean: false,
  sourcemap: false
});
