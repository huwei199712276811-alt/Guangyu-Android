set -euo pipefail
d=tests/364
mkdir -p "$d/short" "$d/control"
sed 's/362/364/g' tests/362/short/build.sh >$d/short/build.sh
bash $d/short/build.sh >$d/short/build.log 2>&1
sed -i 's/seq 1 48/seq 1 140/' $d/short/avd.sh
mkdir -p "$d/live"
cp tests/356/live/{AndroidManifest.xml,Probe.java} "$d/live/"
sed -e 's@tests/353/manual@tests/364/live@g;s@build/manual353@build/live353@g' tests/353/manual/build.sh |bash >"$d/live/build.log" 2>&1
bash tests/351/control/build-probe.sh >$d/control/build.log 2>&1
