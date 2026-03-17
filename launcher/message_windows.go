//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

func messageBox(title, message string) {
	user32 := syscall.NewLazyDLL("user32.dll")
	proc := user32.NewProc("MessageBoxW")
	_, _, _ = proc.Call(
		0,
		uintptr(unsafeStringPtr(message)),
		uintptr(unsafeStringPtr(title)),
		0,
	)
}

func unsafeStringPtr(s string) uintptr {
	pointer, _ := syscall.UTF16PtrFromString(s)
	return uintptr(unsafe.Pointer(pointer))
}
