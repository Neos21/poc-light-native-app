//go:build windows

package main

import (
	"os"
	"syscall"
)

func setupConsole(enable bool) {
	if !enable {
		return
	}

	kernel32 := syscall.NewLazyDLL("kernel32.dll")
	allocConsole := kernel32.NewProc("AllocConsole")
	setConsoleOutputCP := kernel32.NewProc("SetConsoleOutputCP")
	setConsoleCP := kernel32.NewProc("SetConsoleCP")
	_, _, _ = allocConsole.Call()
	_, _, _ = setConsoleOutputCP.Call(65001)
	_, _, _ = setConsoleCP.Call(65001)

	conOut, err := os.OpenFile("CONOUT$", os.O_WRONLY, 0)
	if err == nil {
		os.Stdout = conOut
		os.Stderr = conOut
	}
	conIn, err := os.OpenFile("CONIN$", os.O_RDONLY, 0)
	if err == nil {
		os.Stdin = conIn
	}
}
