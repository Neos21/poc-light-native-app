import { readFile, stat } from 'node:fs/promises';
import { join, normalize } from 'node:path';

import { getContentType } from './content-type';

/**
 * 指定されたパスが静的ファイルであればレスポンスを返す
 * 
 * @param rootDir 静的ファイルのルートディレクトリ
 * @param requestPath 要求パス
 * @return 静的ファイルのレスポンスまたは `null`
 */
export const serveFile = async (rootDir: string, requestPath: string): Promise<Response | null> => {
  const safePath = requestPath.startsWith('/') ? requestPath.slice(1) : requestPath;
  const filePath = normalize(join(rootDir, safePath));
  
  if(filePath.startsWith(rootDir) === false) return null;
  
  try {
    const info = await stat(filePath);
    if(info.isFile() === false) return null;
    
    const data = await readFile(filePath);
    return new Response(data, {
      status: 200,
      headers: { 'Content-Type': getContentType(filePath) }
    });
  }
  catch {
    return null;
  }
};
