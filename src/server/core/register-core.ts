import { Hono } from 'hono';
import { readFile } from 'node:fs/promises';

import { getAppUrl } from './app-url';
import { openUrl } from './open-url';
import { serveFile } from './serve-file';

import type { AppConfig } from './types/app-config';

/** 静的ファイル参照に必要なパスをまとめる */
type CorePaths = {
  /** 静的ファイルのルートディレクトリを示す */
  staticRoot: string;
  /** `index.html` のフルパスを示す */
  indexPath: string;
};

/**
 * ネイティブ連携や静的配信など基礎機能を登録する
 * 
 * @param app ルーティング対象のアプリ
 * @param config 設定値
 * @param paths 静的ファイル参照用のパス
 */
export const registerCore = (app: Hono, config: AppConfig, paths: CorePaths): void => {
  app.post('/core/open', async context => {
    const payload = await context.req.json<{ browser_key?: string }>().catch(() => ({ browser_key: undefined }));
    const rawBrowserKey = payload.browser_key;
    const browserKeyValue = rawBrowserKey == null ? '' : String(rawBrowserKey);
    const browserKey = browserKeyValue.trim();
    console.log(`[ブラウザ起動] browser_key=${browserKey}`);
    const url = getAppUrl(config);
    await openUrl(url, browserKey, config);
    return context.json({ ok: true });
  });
  
  app.get('/favicon.ico', async context => {
    const response = await serveFile(paths.staticRoot, context.req.path);
    if(response != null) return response;
    
    return new Response(null, { status: 404 });
  });
  
  app.get('/*', async context => {
    const response = await serveFile(paths.staticRoot, context.req.path);
    if(response != null) return response;
    
    const html = await readFile(paths.indexPath, 'utf-8');
    return context.html(html);
  });
};
