set -euo pipefail
d=tests/359
mkdir -p build $d/{control,sound}
bash build.sh >$d/build.log 2>&1
cp "$OLD"/deliver/*beta.4.apk build/
cp "$OLD"/studio/build/old.html build/
apk=build/Guangyu-3.4.8-beta.6.apk
python tests/356/compare.py ../resume/Guangyu-34806-AV358-internal-test.apk "$apk" >$d/identical.log
cp "$apk" build/new359.apk
cp ../resume/Guangyu-34806-AV358-internal-test.apk "$apk"
sha256sum -c tests/358/current.sha256
cp tests/358/current.sha256 "$d/"
bash tests/358/build-sound.sh >$d/sound/build.log 2>&1
bash tests/358/markers/build.sh >tests/358/markers/build.log 2>&1
bash tests/351/control/build-probe.sh >$d/control/build.log 2>&1
touch build/avd-ready
unset OLD
bash tests/354/full.sh >$d/host-run.log 2>&1
