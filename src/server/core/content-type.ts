import { extname } from 'node:path';

/**
 * 拡張子に応じた Content-Type を返す
 * 
 * @param filePath 対象ファイルのパス
 * @return Content-Type
 */
export const getContentType = (filePath: string): string => {
  const ext = extname(filePath).toLowerCase();
  if(ext === '.html' ) return 'text/html; charset=utf-8';
  if(ext === '.js'   ) return 'text/javascript; charset=utf-8';
  if(ext === '.css'  ) return 'text/css; charset=utf-8';
  if(ext === '.json' ) return 'application/json; charset=utf-8';
  if(ext === '.svg'  ) return 'image/svg+xml';
  if(ext === '.png'  ) return 'image/png';
  if(ext === '.ico'  ) return 'image/x-icon';
  if(ext === '.woff2') return 'font/woff2';
  if(ext === '.woff' ) return 'font/woff';
  return 'application/octet-stream';
};
