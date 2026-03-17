import { type ReactNode } from 'react';

import { ExampleTextEditor } from './example-text-editor';

/**
 * アプリのルートコンポーネントを表示する
 * 
 * @return コンポーネント
 */
export const App = (): ReactNode => {  // eslint-disable-line @typescript-eslint/naming-convention
  return <ExampleTextEditor />;
};
