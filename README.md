# PoC : Light Light Native App

Windows ホスト環境に Node.js ランタイムとブラウザがインストールされていることを前提に、資材を軽量配布する PoC。

Electron は重たくて使いたくない人のためのソリューションを提案する。


## 前提

- Windows OS を前提とする
    - MacOS、Linux OS のマルチプラットフォーム対応は今回考慮しない
- Node.js ランタイムと、Chrome・Edge・Firefox・Opera 等のブラウザがインストールされていることを前提とする
    - 起動時に Node.js ランタイムの存在をチェックし、なかったらダイアログを表示して起動できないことを伝える
    - 起動時にインストールされているブラウザを特定し、「既定のブラウザ」でフロントエンドを起動するようにする


## お試し方法

```bash
# WSL でビルドします。Node.js と Go を用意してください
$ node -v
v24.14.0
$ npm -v
11.9.0
$ go version
go version go1.26.1 linux/amd64

# 依存パッケージをインストールする
$ npm install

# Go ランチャーと Node.js プログラムをビルドする
$ npm run build-all

# 必要に応じて設定ファイルを `.exe` ファイルと同階層に置いてください
$ cp ./settings/light-native-app.json ./dist/light-native-app.json

# 約 10MB でネイティブ風に動作する Node.js アプリケーションが構築できました
$ tree dist/ --du -h
[9.8M]  dist/
├── [251K]  assets/
│   ├── [ 85K]  index.js
│   └── [162K]  public/
│       ├── [ 15K]  favicon.ico
│       ├── [1.1K]  index.css
│       ├── [ 407]  index.html
│       └── [141K]  index.js
├── [9.5M]  light-native-app.exe
└── [ 147]  light-native-app.json
  10M used in 3 directories, 7 files
```

`dist/` ディレクトリごと持ち運んで、`light-native-app.exe` を実行してください。


## 構成要素

- Go ランチャー (`go version go1.26.1 linux/amd64` で開発するが Windows 向けにビルドする)
    - `.exe` エントリポイント `light-native-app.exe`
    - 起動時の Node.js 存在チェック
    - タスクトレイ常駐
- Node.js プログラム : `.exe` エントリポイントと同階層に `assets/index.js` をエントリポイントとして配置する
    - Hono : ネイティブ処理、サーバ起動しフロントエンド資材を配信
    - React (SPA) : フロントエンド


## 起動処理の流れ

1. Node.js ランタイムの存在をチェックする
    - ランタイムがなかったらダイアログを表示して起動できないことを伝えて終了する
2. Node.js ランタイムでプログラムを実行開始。Hono サーバを起動する
    - ポートが既に使用中であればその旨をダイアログで表示して終了する
3. インストールされているブラウザ一覧を特定し、その中の「既定のブラウザ」でフロントエンドページを開く
    - `http://localhost:11647` (`11647` は `light` の Leetspeak・アプリデフォルトのポート番号とする) 開く
4. プロセスはタスクトレイに常駐する
    - タスクトレイの右クリックメニューの中に「プログラムを終了する」項目を置いておき、終了できるようにする
    - タスクトレイを右クリックすると、プログラムが認識したブラウザ一覧を提供し「Chrome で開く」「Edge で開く」などのメニューを動的に作る


## サンプルアプリの機能

「Node.js ランタイムとブラウザエンジンを同梱しないネイティブアプリ」を実現するための PoC なので、ココで実装する機能はサンプルとして簡素なモノにする。

- 任意のテキストファイル (拡張子 `.txt` のみ対応とする) を開いて、上書き保存ができるテキストエディタとする
    - ファイル操作を行う部分のためにサーバサイドが必要なテイにする
- 新規ファイルの作成、別名保存などの機能は提供せず、「ファイルを開く」「上書き保存する」のみ可能とする


## 設定ファイル

`.exe` ファイルと同階層に同名の `.json` ファイルが存在すれば、それを設定ファイルとして認識し、以下を設定できるようにする。

- Node.js のフルパス : 環境変数 PATH が通っていない場合は、コレを指定すれば Node.js を認識して起動できる
    1. 設定ファイルがあればそのフルパスで起動する
    2. それで起動できなかったら環境変数 PATH から Node.js を探して起動する
    3. それでも起動できなかったら異常終了とする
- Hono サーバが使用するポート : アプリデフォルトのポートを避けたい場合はコレを指定して切り替える
    1. 設定ファイルがあればそのポートで起動する
    2. それで起動できなかったらアプリデフォルトのポートで起動する
    3. それでも起動できなかったら異常終了とする
- 起動時にブラウザタブを開くか否か
- 「既定のブラウザ」として使用するブラウザのフルパス : Windows が認識する「既定のブラウザ」以外で起動したい場合はコレを指定する
    1. 設定ファイルがあればそのブラウザで起動する
    2. そのフルパスが見つからなかったら Windows 既定のブラウザで起動する
    3. それでも起動できなかったらダイアログを表示してプロセスは常駐する


## 開発スタック

- Vite
- TypeScript

### Windows 向け Go ビルド手順

Go ランチャーは `launcher/` ディレクトリ内でビルドする。

```bash
$ cd ./launcher/
# `go.sum` がなければ先に生成する
$ go mod tidy
# Windows 向けにビルドする (通常はコンソール非表示)
$ GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -ldflags '-H=windowsgui' -o ../dist/light-native-app.exe .
```

設定ファイルを利用する際は、`light-native-app.exe` と同階層に `light-native-app.json` を置く。

`light-native-app.json` の `"launcher-debug": true` を指定すると、ランチャーがコンソールを表示してログを出力する。

### Go アプリへのアイコン設定

タスクトレイのアイコンは `./launcher/application-icon.png` を使用する。

`.exe` にアイコンを埋め込む場合は、`application-icon.png` を `.ico` に変換し、`icon.syso` を生成する。

```bash
# `.png` ファイルを `.ico` 形式にする
$ go run ./launcher/tools/make_ico.go ./launcher/application-icon.png ./launcher/application-icon.ico
# `.ico` ファイルから `icon.syso` ファイルを生成する
$ go run github.com/akavel/rsrc@latest -ico ./launcher/application-icon.ico -o ./launcher/icon.syso
```

`icon.syso` が `./launcher/` にある状態でビルドすると、`exe` アイコンに反映される。


## Links

- [Neo's World](https://neos21.net/)
