#!/bin/bash
set -eu
# Dedicated local Zig 0.13.0 install only. Disable unavailable thread-only translation units under WASI.
python3 -m pip install ziglang==0.13.0 --no-deps --target "${1:?supply empty local directory}"
for f in "$1"/ziglang/lib/libcxx/src/{barrier,thread,shared_mutex,mutex_destructor,condition_variable_destructor,condition_variable,mutex,future,atomic}.cpp;do
 sed -i '1i#ifndef __wasi__' "$f"
 echo '#endif' >>"$f"
done
