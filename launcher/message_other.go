//go:build !windows

package main

func messageBox(title, message string) {
	// Windows 以外では何もしない
}
