//go:build !windows

package main

import "os/exec"

func configureCmdForWindows(cmd *exec.Cmd) {
	// Windows 以外では何もしない
}
