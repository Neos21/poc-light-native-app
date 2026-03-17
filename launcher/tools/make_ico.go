package main

import (
	"encoding/binary"
	"fmt"
	"image/png"
	"io"
	"os"
)

func main() {
	if len(os.Args) < 3 {
		fmt.Fprintln(os.Stderr, "使い方 : make_ico <in.png> <out.ico>")
		os.Exit(1)
	}
	inPath := os.Args[1]
	outPath := os.Args[2]

	f, err := os.Open(inPath)
	if err != nil {
		panic(err)
	}
	defer f.Close()

	img, err := png.Decode(f)
	if err != nil {
		panic(err)
	}

	if _, err := f.Seek(0, io.SeekStart); err != nil {
		panic(err)
	}
	pngBytes, err := io.ReadAll(f)
	if err != nil {
		panic(err)
	}

	b := img.Bounds()
	w := b.Dx()
	h := b.Dy()

	out, err := os.Create(outPath)
	if err != nil {
		panic(err)
	}
	defer out.Close()

	// ICONDIR ヘッダ
	_ = binary.Write(out, binary.LittleEndian, uint16(0))
	_ = binary.Write(out, binary.LittleEndian, uint16(1))
	_ = binary.Write(out, binary.LittleEndian, uint16(1))

	writeByte := func(v int) {
		if v >= 256 || v <= 0 {
			_, _ = out.Write([]byte{0})
			return
		}
		_, _ = out.Write([]byte{byte(v)})
	}

	// ICONDIRENTRY
	writeByte(w)
	writeByte(h)
	_, _ = out.Write([]byte{0})
	_, _ = out.Write([]byte{0})
	_ = binary.Write(out, binary.LittleEndian, uint16(1))
	_ = binary.Write(out, binary.LittleEndian, uint16(32))
	_ = binary.Write(out, binary.LittleEndian, uint32(len(pngBytes)))
	_ = binary.Write(out, binary.LittleEndian, uint32(6+16))

	if _, err := out.Write(pngBytes); err != nil {
		panic(err)
	}
}
