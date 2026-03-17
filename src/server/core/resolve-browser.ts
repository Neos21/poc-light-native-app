import { existsSync } from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';

/**
 * 既知ブラウザの実体パスを推定して返す
 * 
 * @param browserKey ブラウザ識別子
 * @return 実体パスまたは `undefined`
 */
export const resolveBrowserPath = (browserKey: string): string | undefined => {
  if(process.platform !== 'win32') return undefined;
  
  const homeDir = os.homedir();
  const programFiles = 'C:\\Program Files';
  const programFilesX86 = 'C:\\Program Files (x86)';
  const localAppData = join(homeDir, 'AppData', 'Local');
  
  const pathsByKey: Record<string, Array<string>> = {
    edge: [
      join(programFilesX86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      join(programFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe')
    ],
    chrome: [
      join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe')
    ],
    brave: [
      join(programFiles, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
      join(programFilesX86, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
      join(localAppData, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe')
    ],
    opera: [
      join(programFiles, 'Opera', 'launcher.exe'),
      join(programFilesX86, 'Opera', 'launcher.exe'),
      join(localAppData, 'Programs', 'Opera', 'launcher.exe')
    ],
    firefox: [
      join(programFiles, 'Mozilla Firefox', 'firefox.exe'),
      join(programFilesX86, 'Mozilla Firefox', 'firefox.exe')
    ]
  };
  
  const candidates = pathsByKey[browserKey.toLowerCase()] ?? [];
  return candidates.find(candidate => candidate != null && candidate !== '' && existsSync(candidate));
};
