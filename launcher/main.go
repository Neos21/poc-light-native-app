package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/getlantern/systray"
)

/** ランチャーが参照する設定値をまとめる */
type Config struct {
	/** Node.js 実行ファイルのフルパスを示す */
	NodePath string `json:"node-full-path"`
	/** Node.js 側のサーバポートを示す */
	Port int `json:"port"`
	/** デバッグ用にコンソールを表示するかどうかを示す */
	LauncherDebug bool `json:"launcher-debug"`
}

/** エントリポイントとしてランチャーを起動する */
func main() {
	systray.Run(onReady, onExit)
}

var (
	commandMutex  sync.Mutex
	nodeCommand   *exec.Cmd
	exitRequested uint32
)

/** トレイ常駐と Node.js の起動処理を開始する */
func onReady() {
	systray.SetTitle("Light Native App")
	systray.SetTooltip("Light Native App")
	if icon := getTrayIcon(); len(icon) > 0 {
		systray.SetIcon(icon)
	}

	paths, error := resolveRuntimePaths()
	if error != nil {
		showError("起動エラー", error.Error())
		systray.Quit()
		return
	}

	config, error := readConfig(paths.ConfigPath)
	if error != nil {
		showError("起動エラー", error.Error())
		systray.Quit()
		return
	}
	setupConsole(config.LauncherDebug)

	browsers := detectBrowsers()
	if len(browsers) > 0 {
		for _, browser := range browsers {
			item := systray.AddMenuItem("ブラウザで開く : "+browser.Name, browser.Path)
			go handleBrowserMenu(item, browser, config.Port)
		}
		systray.AddSeparator()
	}

	menuExit := systray.AddMenuItem("終了", "アプリを終了します")

	myContext, cancel := context.WithCancel(context.Background())

	command, error := startNode(myContext, paths, config)
	if error != nil {
		showError("起動エラー", error.Error())
		systray.Quit()
		cancel()
		return
	}
	setNodeCmd(command)

	go func() {
		<-menuExit.ClickedCh
		atomic.StoreUint32(&exitRequested, 1)
		cancel()
		stopNode()
		systray.Quit()
	}()

	go func() {
		error := command.Wait()
		if error != nil && !errors.Is(error, context.Canceled) && atomic.LoadUint32(&exitRequested) == 0 {
			showError("Node.js 終了", error.Error())
		}
		systray.Quit()
	}()
}

/** ランチャー終了時に Node.js を停止する */
func onExit() {
	atomic.StoreUint32(&exitRequested, 1)
	stopNode()
}

/**
 * Node.js を起動してプロセスを返す
 *
 * @param ctx コンテキスト
 * @param paths 実行時パス情報
 * @param cfg 設定値
 * @return 起動済みのコマンド
 */
func startNode(context context.Context, paths RuntimePaths, config *Config) (*exec.Cmd, error) {
	nodeExec, error := resolveNodePath(config.NodePath)
	if error != nil {
		return nil, error
	}

	if _, error := os.Stat(paths.EntryPath); error != nil {
		return nil, fmt.Errorf("Node.js エントリポイントが見つかりません: %s", paths.EntryPath)
	}

	command := exec.CommandContext(context, nodeExec, paths.EntryPath)
	command.Dir = paths.ExeDir
	command.Stdout = os.Stdout
	command.Stderr = os.Stderr
	configureCmdForWindows(command)
	command.Env = os.Environ()

	if err := command.Start(); err != nil {
		return nil, fmt.Errorf("Node.js の起動に失敗しました: %w", err)
	}
	return command, nil
}

/** 実行時に使うパス情報をまとめる */
type RuntimePaths struct {
	ExeDir     string
	ConfigPath string
	EntryPath  string
}

/**
 * 実行ファイル基準のパス情報を組み立てる
 *
 * @return 実行時パス情報
 */
func resolveRuntimePaths() (RuntimePaths, error) {
	exePath, error := os.Executable()
	if error != nil {
		return RuntimePaths{}, fmt.Errorf("実行ファイルのパス取得に失敗しました: %w", error)
	}
	exeDir := filepath.Dir(exePath)
	exeBase := strings.TrimSuffix(filepath.Base(exePath), filepath.Ext(exePath))
	configPath := filepath.Join(exeDir, exeBase+".json")
	entryPath := filepath.Join(exeDir, "assets", "index.js")
	return RuntimePaths{
		ExeDir:     exeDir,
		ConfigPath: configPath,
		EntryPath:  entryPath,
	}, nil
}

/**
 * 設定ファイルを読み込む
 *
 * @param path 設定ファイルのパス
 * @return 読み取った設定
 */
func readConfig(path string) (*Config, error) {
	if configPathExists(path) == false {
		return &Config{}, nil
	}

	byte, error := os.ReadFile(path)
	if error != nil {
		return nil, fmt.Errorf("設定ファイルの読み込みに失敗しました: %w", error)
	}

	var config Config
	if error := json.Unmarshal(byte, &config); error != nil {
		return nil, fmt.Errorf("設定ファイルの JSON 解析に失敗しました: %w", error)
	}
	return &config, nil
}

/**
 * 設定ファイルの存在を判定する
 *
 * @param path 設定ファイルのパス
 * @return 存在するかどうか
 */
func configPathExists(path string) bool {
	info, error := os.Stat(path)
	return error == nil && info.IsDir() == false
}

/**
 * Node.js 実行ファイルを解決する
 *
 * @param nodePath 設定で指定されたパス
 * @return 解決した実行ファイルのパス
 */
func resolveNodePath(nodePath string) (string, error) {
	if strings.TrimSpace(nodePath) != "" {
		if _, error := os.Stat(nodePath); error == nil {
			return nodePath, nil
		}
	}

	resolved, error := exec.LookPath("node")
	if error != nil {
		return "", fmt.Errorf("Node.js ランタイムが見つかりません (PATH を確認してください)")
	}
	return resolved, nil
}

/**
 * Node.js の実行コマンドを保持する
 *
 * @param cmd 実行中のコマンド
 */
func setNodeCmd(cmd *exec.Cmd) {
	commandMutex.Lock()
	defer commandMutex.Unlock()
	nodeCommand = cmd
}

/** Node.js のプロセスを終了する */
func stopNode() {
	commandMutex.Lock()
	defer commandMutex.Unlock()
	if nodeCommand == nil || nodeCommand.Process == nil {
		return
	}
	_ = nodeCommand.Process.Kill()
}

/**
 * エラーダイアログまたは標準エラーに表示する
 *
 * @param title タイトル
 * @param message 本文
 */
func showError(title, message string) {
	if runtime.GOOS == "windows" {
		messageBox(title, message)
		return
	}
	fmt.Fprintln(os.Stderr, title+" : "+message)
}

/** ブラウザ情報を保持する */
type Browser struct {
	Name string
	Path string
	Key  string
}

/** 既知ブラウザの実体パスを探して一覧を返す */
func detectBrowsers() []Browser {
	if runtime.GOOS != "windows" {
		return nil
	}

	programFiles := os.Getenv("ProgramFiles")
	programFilesX86 := os.Getenv("ProgramFiles(x86)")
	localAppData := os.Getenv("LOCALAPPDATA")

	candidates := []struct {
		name  string
		key   string
		paths []string
	}{
		{
			name: "Microsoft Edge",
			key:  "edge",
			paths: []string{
				filepath.Join(programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
				filepath.Join(programFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
			},
		},
		{
			name: "Google Chrome",
			key:  "chrome",
			paths: []string{
				filepath.Join(programFiles, "Google", "Chrome", "Application", "chrome.exe"),
				filepath.Join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"),
				filepath.Join(localAppData, "Google", "Chrome", "Application", "chrome.exe"),
			},
		},
		{
			name: "Brave",
			key:  "brave",
			paths: []string{
				filepath.Join(programFiles, "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
				filepath.Join(programFilesX86, "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
				filepath.Join(localAppData, "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
			},
		},
		{
			name: "Opera",
			key:  "opera",
			paths: []string{
				filepath.Join(programFiles, "Opera", "launcher.exe"),
				filepath.Join(programFilesX86, "Opera", "launcher.exe"),
				filepath.Join(localAppData, "Programs", "Opera", "launcher.exe"),
			},
		},
		{
			name: "Mozilla Firefox",
			key:  "firefox",
			paths: []string{
				filepath.Join(programFiles, "Mozilla Firefox", "firefox.exe"),
				filepath.Join(programFilesX86, "Mozilla Firefox", "firefox.exe"),
			},
		},
	}

	var browsers []Browser
	for _, item := range candidates {
		if path, ok := firstExistingPath(item.paths); ok {
			browsers = append(browsers, Browser{
				Name: item.name,
				Path: path,
				Key:  item.key,
			})
		}
	}
	return browsers
}

/**
 * 最初に見つかったパスを返す
 *
 * @param paths 候補パス一覧
 * @return 見つかったパスと判定結果
 */
func firstExistingPath(paths []string) (string, bool) {
	for _, path := range paths {
		if path == "" {
			continue
		}
		if _, error := os.Stat(path); error == nil {
			return path, true
		}
	}
	return "", false
}

/**
 * トレイメニューのクリックを監視する
 *
 * @param item メニュー項目
 * @param browser 対象ブラウザ
 * @param port 送信先ポート
 */
func handleBrowserMenu(item *systray.MenuItem, browser Browser, port int) {
	for range item.ClickedCh {
		notifyBrowserSelection(browser, port)
	}
}

/**
 * ブラウザ起動要求を Node.js に通知する
 *
 * @param browser 対象ブラウザ
 * @param port 送信先ポート
 */
func notifyBrowserSelection(browser Browser, port int) {
	if port == 0 {
		port = 11647
	}

	client := &http.Client{
		Timeout: 800 * time.Millisecond,
	}

	body := fmt.Sprintf(`{"browser_key":"%s"}`, browser.Key)
	request, error := http.NewRequest("POST", fmt.Sprintf("http://localhost:%d/core/open", port), strings.NewReader(body))
	if error != nil {
		return
	}
	request.Header.Set("Content-Type", "application/json")
	_, _ = client.Do(request)
}
