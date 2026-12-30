#!/bin/bash
set -eu
cd "$(dirname "$0")"
python3 port.py
z=${ZIG:-zig}
mkdir -p obj
opts=(-target wasm32-wasi -std=c++20 -fno-exceptions -fno-rtti -O3 -DNDEBUG -Icore)
for f in blob cam16 colour curves hanatos json numeric params printing profile spectral; do
 if [ ! -f obj/$f.o ] || [ core/$f.cpp -nt obj/$f.o ];then
 "$z" c++ "${opts[@]}" -c core/$f.cpp -o obj/$f.o &
 fi
done
wait
"$z" c++ "${opts[@]}" -mexec-model=reactor -Wl,--export=reserve_lab -Wl,--export=init_lab -Wl,--export=render_lab -Wl,--export=lab_error -Wl,--export=lab_buf -Wl,--export=lab_cfg -Wl,--strip-all mobile.cpp obj/*.o -o ../assets/lab/photo.wasm
