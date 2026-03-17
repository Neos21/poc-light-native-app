# AGENTS.md


## コーディング時のルール

- コーディングが完了したら `$ npm run lint`・`$ npm run tsc` を必ず実行し、エラーが出なくなるまで修正を続ける
- ESLint の命名エラーで仕方がない部分は `CODE;  // eslint-disable-line @typescript-eslint/naming-convention` で回避しても良い
  - 例 : `export const App` の大文字、`__filename`・`__dirname` のアンダースコアは許容するのでコメントで回避して良い


## Code Style Rules

- Do not use truthy/falsy checks for strings or optional values (avoid patterns like `if (!str)` or `value ?? fallback`).
- Always use explicit comparisons for null/undefined and empty strings.
  - Allowed : `value == null`, `value !== ''`, `value != null && value !== ''`.
  - Avoid : `if (!value)`, `value || fallback`, `value ?? fallback` when `value` is a string.
- Use explicit numeric validation (e.g. `Number.isFinite`) instead of truthy checks.
- ドキュメンテーションコメント、コメント、コンソールログ出力、UI は全て日本語で書く
- ドキュメンテーションコメントの書き方
  - 1 行で収まるドキュメンテーションコメントは `/**` と `*/` を同一行に記載する
  - 複数行ドキュメンテーションコメントの開始行は `/**` 単独行とし同じ行に説明文を書かない
  - ドキュメンテーションコメント、コメントの行末には句読点 `。` `、` を付けない
  - 関数定義のドキュメンテーションコメントは体言止めを避け動詞で記述する
  - 関数定義のドキュメンテーションコメントには、引数がある場合 `@param` を記載する
  - 関数定義のドキュメンテーションコメントには、戻り値が `void`・`Promise<void>` 以外の場合 `@return` を記載する
  - 関数定義のドキュメンテーションコメントには、明示的に `throw` を呼び出しているか、標準 API の例外スローを利用している場合 `@throws` で例外が発生する場合を記載する
  - `@param`・`@return`・`@thrwos` を書いた場合は、それらの直前に空行を開ける

```typescript
/**
 * 関数定義の例です。この直後の行が空行であることが望ましいです
 * 
 * @param param パラメータの説明です・上に空行があることが分かりますか？
 * @return 結果オブジェクト
 * @throws 引数 `param` が YYYY-MM-DD 形式の文字列でない場合
 */
```

  - 型定義のオブジェクトプロパティには各項目のドキュメンテーションコメントを記載する
- ファイル名は小文字のハイフンケースを用いる
  - React コンポーネントのファイル名も `react-component.tsx` のように書く


## 日本語のスタイルルール

- 日本語と English が隣接する場合は間に半角スペースを入れる
- コロンは半角のみ使用し、**前後にスペースを入れる**
  - NG: ←「G」の後ろにスペースがない
  - OK : このように書く
- カッコは半角のみ使用し、前後にスペースを入れる
  - NG : テキスト（全角カッコ使用は禁止）です
  - OK : テキスト (半角カッコとスペース付与が適切) です
