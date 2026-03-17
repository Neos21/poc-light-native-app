import { Hono } from 'hono';
import { readFile, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

/** アプリケーション固有 API をまとめる */
export const api = new Hono();

/** ファイル読み込みの入力を表す */
type FileReadRequest = {
  /** 読み込むファイルパスを示す */
  file_path?: string;
};

/** ファイル書き込みの入力を表す */
type FileWriteRequest = {
  /** 書き込むファイルパスを示す */
  file_path?: string;
  /** 保存する内容を示す */
  content?: string;
};

api.post('/file/read', async context => {
  const payload = await context.req.json<FileReadRequest>().catch(() => ({ file_path: undefined }));
  const filePath = normalizeFilePath(payload.file_path);
  if(filePath == null) return context.json({ ok: false, message: 'ファイルパスを指定してください' }, 400);
  if(isTxtFile(filePath) === false) return context.json({ ok: false, message: 'txt ファイルのみ対応しています' }, 400);
  
  try {
    const content = await readFile(filePath, 'utf-8');
    return context.json({ ok: true, file_path: filePath, content });
  }
  catch {
    return context.json({ ok: false, message: 'ファイルの読み込みに失敗しました' }, 400);
  }
});

api.post('/file/write', async context => {
  const payload = await context.req.json<FileWriteRequest>().catch(() => ({ file_path: undefined, content: undefined }));
  const filePath = normalizeFilePath(payload.file_path);
  const content = payload.content;
  if(filePath == null) return context.json({ ok: false, message: 'ファイルパスを指定してください' }, 400);
  if(isTxtFile(filePath) === false) return context.json({ ok: false, message: 'txt ファイルのみ対応しています' }, 400);
  if(content == null) return context.json({ ok: false, message: '保存内容が空です' }, 400);
  
  try {
    await writeFile(filePath, content, 'utf-8');
    return context.json({ ok: true, file_path: filePath });
  }
  catch {
    return context.json({ ok: false, message: 'ファイルの書き込みに失敗しました' }, 400);
  }
});

/**
 * ファイルパスを文字列として正規化する
 * 
 * @param value 入力値
 * @return 正規化したパスまたは `null`
 */
const normalizeFilePath = (value: string | undefined): string | null => {
  if(value == null) return null;
  const trimmed = String(value).trim();
  if(trimmed === '') return null;
  return trimmed;
};

/**
 * `txt` ファイルか否かを判定する
 * 
 * @param filePath ファイルパス
 * @return 判定結果
 */
const isTxtFile = (filePath: string): boolean => {
  return extname(filePath).toLowerCase() === '.txt';
};
