import { defineConfig } from 'tsup';

/** サーバサイドの資材は `./dist/assets/index.js` にまとめる */
export default defineConfig({
  entry: ['./src/server/index.ts'],
  format: ['esm'],
  outDir: './dist/assets/',
  platform: 'node',
  target: 'node18',
  bundle: true,  // 依存関係を同梱する
  noExternal: ['hono', '@hono/node-server'],
  external: [],  // 何も除外しない
  //splitting: false,  // 1ファイルにまとめる
  clean: false,
  sourcemap: false
});
