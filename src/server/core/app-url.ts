import type { AppConfig } from './types/app-config';

/**
 * アプリが開くべきローカル URL を組み立てる
 * 
 * @param config 設定値
 * @return ローカル URL
 */
export const getAppUrl = (config: AppConfig): string => {
  return `http://localhost:${Number(config.port ?? 11647)}`;
};
