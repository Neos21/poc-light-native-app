//go:build windows

package main

import _ "embed"

//go:embed application-icon.ico
var trayIconIco []byte

func getTrayIcon() []byte {
	return trayIconIco
}
