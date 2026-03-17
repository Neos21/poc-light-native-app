import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { AppConfig } from './types/app-config';

/**
 * 設定ファイルを読み込み、実行時設定として返す
 * 
 * @return 実行時設定
 */
export const loadConfig = (): AppConfig => {
  const __filename = fileURLToPath(import.meta.url);  // eslint-disable-line @typescript-eslint/naming-convention
  const __dirname = dirname(__filename);  // eslint-disable-line @typescript-eslint/naming-convention
  
  const candidates = [
    resolve(__dirname, '..', 'light-native-app.json'),
    resolve(process.cwd(), 'settings', 'light-native-app.json'),
    resolve(process.cwd(), 'light-native-app.json')
  ];
  
  const configPath = candidates.find(path => existsSync(path));
  if(configPath == null) return {};
  
  try {
    const raw = readFileSync(configPath, 'utf-8');
    const data = JSON.parse(raw) as Record<string, unknown>;
    const openOnStartup =
      typeof data['open-browser-on-startup'] === 'boolean'
        ? (data['open-browser-on-startup'] as boolean)
        : undefined;
    const portValue = Number(data['port']);
    const port = Number.isFinite(portValue) && portValue > 0 ? portValue : undefined;
    return {
      port,
      openBrowserOnStartup: openOnStartup,
      defaultBrowserFullPath:
        typeof data['default-browser-full-path'] === 'string'
          ? String(data['default-browser-full-path'])
          : undefined
    };
  }
  catch {
    return {};
  }
};
