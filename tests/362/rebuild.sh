set -euo pipefail
d=tests/362
bash $d/host.sh
bash tests/351/control/build-probe.sh >$d/control/build.log 2>&1
bash build.sh >$d/build.log 2>&1
sha256sum build/Guangyu-3.4.8-beta.6.apk >$d/current.sha256
