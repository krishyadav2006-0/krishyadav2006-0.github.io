#!/bin/sh
# Compiles every sketch to WebAssembly for the browser simulations. Needs clang and lld.
# Run it after changing a sketch: npm run sketches
cd "$(dirname "$0")/.." || exit 1
for sketch in */*/*.ino; do
  out="${sketch%/*/*}/$(basename "$sketch" .ino).wasm"
  clang --target=wasm32 -nostdlib -Os -std=c++17 -fno-exceptions -fno-rtti -fno-builtin -fno-threadsafe-statics \
    -Ishared/arduino -include shared/arduino/Arduino.h -x c++ "$sketch" \
    -Wl,--no-entry -Wl,--export=__wasm_call_ctors -Wl,--export=setup -Wl,--export=loop \
    -Wl,--allow-undefined -Wl,--strip-all -o "$out" || exit 1
  echo "$out"
done
