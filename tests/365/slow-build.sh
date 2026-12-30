set -eu
d=tests/365/slow
mkdir -p "$d"
sed 's|short365|slow365|g;s|tests/365/short|tests/365/slow|g;s|s/250000000/33333333/g;||' tests/365/short/build.sh >$d/build.sh
bash "$d/build.sh" >$d/build.log 2>&1
sed -i 's/seq 1 48/seq 1 140/' "$d/avd.sh"
grep -q '"ns",250000000' "$d/Probe.java"
