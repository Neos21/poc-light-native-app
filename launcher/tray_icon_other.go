//go:build !windows

package main

import _ "embed"

//go:embed application-icon.png
var trayIconPng []byte

func getTrayIcon() []byte {
	return trayIconPng
}
