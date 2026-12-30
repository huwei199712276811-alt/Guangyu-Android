set -eu
d=tests/366
mkdir -p $d/short $d/control
bash $d/short.sh >$d/short/build.log 2>&1
sed -i 's/seq 1 48/seq 1 140/' $d/short/avd.sh
bash $d/slow-build.sh
bash tests/351/control/build-probe.sh >$d/control/build.log 2>&1
bash $d/replay/build.sh >$d/replay/build.log 2>&1
