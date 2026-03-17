import { serve } from '@hono/node-server';

import app, { config } from './app';
import { getAppUrl } from './core/app-url';
import { openUrl } from './core/open-url';

/*! ネイティブアプリからのエントリポイント */

const port = Number(config.port ?? 11647);
serve({ fetch: app.fetch, port });
console.log(`[Node.js] Light Native App 起動 : http://localhost:${port}`);

// ブラウザを起動する
if(config.openBrowserOnStartup !== false) openUrl(getAppUrl(config), '', config).catch(() => undefined);
