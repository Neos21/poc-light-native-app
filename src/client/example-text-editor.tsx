import { useMemo, useState, type ReactNode } from 'react';
import './example-text-editor.css';

/** API エラーの応答を表す */
type ApiError = {
  /** 成功判定を示す */
  ok?: boolean;
  /** エラーメッセージを示す */
  message?: string;
};

/** ファイル読み込みの応答を表す */
type FileReadResponse = {
  /** 成功判定を示す */
  ok?: boolean;
  /** 読み込んだ内容を示す */
  content?: string;
  /** エラーメッセージを示す */
  message?: string;
};

/**
 * テキストファイルを開いて上書き保存する最小 UI を表示する
 * 
 * @return コンポーネント
 */
export const ExampleTextEditor = (): ReactNode => {  // eslint-disable-line @typescript-eslint/naming-convention
  const [filePath, setFilePath] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  
  const isFilePathEmpty = useMemo(() => filePath.trim() === '', [filePath]);
  
  const handleOpen = async (): Promise<void> => {
    if(filePath.trim() === '') return setStatus('ファイルパスを入力してください');
    setStatus('読み込み中です');
    
    try {
      const response = await fetch('/api/file/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_path: filePath })
      });
      const data = (await response.json()) as FileReadResponse;
      if(data.ok !== true) {
        const message = getMessage(data, '読み込みに失敗しました');
        setStatus(message);
        return;
      }
      const nextContent = data.content == null ? '' : data.content;
      setContent(nextContent);
      setStatus('読み込みが完了しました');
    }
    catch {
      setStatus('読み込みに失敗しました');
    }
  };
  
  const handleSave = async (): Promise<void> => {
    if(filePath.trim() === '') return setStatus('ファイルパスを入力してください');
    setStatus('保存中です');
    
    try {
      const response = await fetch('/api/file/write', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_path: filePath, content })
      });
      const data = (await response.json()) as ApiError;
      if(data.ok !== true) {
        const message = getMessage(data, '保存に失敗しました');
        setStatus(message);
        return;
      }
      setStatus('保存が完了しました');
    }
    catch {
      setStatus('保存に失敗しました');
    }
  };
  
  return (
    <main className="example-text-editor">
      <section className="card">
        <h1 className="title">Light Native App</h1>
        <p className="lead">txt ファイルを開いて上書き保存するサンプルです</p>
        
        <label className="field">
          <span className="label">ファイルパス</span>
          <input
            placeholder="C:\PATH\TO\file.txt"
            value={filePath}
            className="input"
            onChange={event => setFilePath(event.target.value)}
          />
        </label>
        
        <div className="actions">
          <button type="button" className="button" onClick={handleOpen} disabled={isFilePathEmpty}>
            開く
          </button>
          <button type="button" className="button" onClick={handleSave} disabled={isFilePathEmpty}>
            上書き保存
          </button>
        </div>
        
        <label className="field">
          <textarea
            placeholder="内容"
            value={content}
            className="textarea"
            onChange={event => setContent(event.target.value)}
            rows={12}
          />
        </label>
        
        <p className="status">{status}</p>
      </section>
    </main>
  );
};

/**
 * エラーメッセージを取得する
 * 
 * @param data API 応答
 * @param fallback 既定メッセージ
 * @return 表示メッセージ
 */
const getMessage = (data: ApiError, fallback: string): string => {
  const message = data.message;
  if(message == null) return fallback;
  const trimmed = message.trim();
  if(trimmed === '') return fallback;
  return trimmed;
};
