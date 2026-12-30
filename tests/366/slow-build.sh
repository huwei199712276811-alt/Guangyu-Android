set -eu
d=tests/366/slow
mkdir -p "$d"
sed 's|short366|slow366|g;s|tests/366/short|tests/366/slow|g;s|s/250000000/33333333/g;||' tests/366/short.sh >$d/build.sh
bash "$d/build.sh" >$d/build.log 2>&1
sed -i 's/seq 1 48/seq 1 140/' "$d/avd.sh"
grep -q '"ns",250000000' "$d/Probe.java"
