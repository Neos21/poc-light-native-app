import { Hono } from 'hono';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { api } from './api/api';
import { loadConfig } from './core/config';
import { registerCore } from './core/register-core';

/** Hono バックエンドサーバを用意する : `$ npm run dev` 時は本ファイルがエントリポイントになる */
const app = new Hono();
export const config = loadConfig();

const __filename = fileURLToPath(import.meta.url);  // eslint-disable-line @typescript-eslint/naming-convention
const __dirname = dirname(__filename);  // eslint-disable-line @typescript-eslint/naming-convention
const staticRoot = join(__dirname, 'public');
const indexPath = join(staticRoot, 'index.html');

registerCore(app, config, { staticRoot, indexPath });
app.route('/api', api);

export default app;
