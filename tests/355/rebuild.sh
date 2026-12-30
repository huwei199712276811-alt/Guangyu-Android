set -euo pipefail
unset OLD
d=tests/355
sha256sum -c <<'HASH'
4a4dc6f57e997ce185491b047a8252c533e66d785620faac52c83661083b4acb  assets/lab/photo.wasm
8336d2ec4b16282345e925fa3d70463fb008c2dc4b887d0c3dc3fe47d28d6f1b  assets/lab/materials.bin
HASH
bash build.sh >$d/build.log 2>&1
sha256sum build/Guangyu-3.4.8-beta.6.apk
bash tests/354/full.sh >$d/host-run.log 2>&1
