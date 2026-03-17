/** アプリ起動時に参照する設定値を表す */
export type AppConfig = {
  /** サーバが使用するポートを示す */
  port?: number;
  /** 起動時にブラウザを開くか否かを示す */
  openBrowserOnStartup?: boolean;
  /** 既定ブラウザとして使うフルパスを示す */
  defaultBrowserFullPath?: string;
};
