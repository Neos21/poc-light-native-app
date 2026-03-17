import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

import { resolveBrowserPath } from './resolve-browser';

import type { AppConfig } from './types/app-config';

/**
 * 指定したブラウザまたは既定ブラウザで URL を開く
 * 
 * @param url 開く URL
 * @param browserKey ブラウザ識別子
 * @param config 設定値
 */
export const openUrl = async (url: string, browserKey: string, config: AppConfig): Promise<void> => {
  const candidatePath = browserKey != null && browserKey !== '' ? resolveBrowserPath(browserKey) : undefined;
  const defaultBrowserPath = config.defaultBrowserFullPath;
  const hasDefaultBrowserPath = defaultBrowserPath != null && defaultBrowserPath !== '';
  
  let browserPath: string | undefined;
  if(candidatePath != null && candidatePath !== '') {
    browserPath = candidatePath;
  }
  else if(hasDefaultBrowserPath && existsSync(defaultBrowserPath as string)) {
    browserPath = defaultBrowserPath as string;
  }
  
  if(browserPath != null && browserPath !== '') {
    const child = spawn(browserPath, [url], { detached: true, stdio: 'ignore' });
    child.unref();
    return;
  }
  
  if(process.platform === 'win32') {
    const child = spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' });
    child.unref();
    return;
  }
  
  if(process.platform === 'darwin') {
    const child = spawn('open', [url], { detached: true, stdio: 'ignore' });
    child.unref();
    return;
  }
  
  const child = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
  child.unref();
};
