#!/usr/bin/env bash
# Run on a disposable copy. Never modify the captured logs or use a device here.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
mode="${1:-host}"
case "$mode" in host|ui|build|full) ;; *) echo 'usage: bash tools/test.sh host|ui|build|full';exit 2;; esac
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/studio/build"
tar -C studio --exclude='./build' --exclude='*/__pycache__' -cf - . | tar -C "$tmp/studio" -xf -
cp studio/build/old.html "$tmp/studio/build/"
cp -R frame-ref "$tmp/"
if [ "$mode" = full ];then
 python tools/check.py --legacy
 ln -s "$root/inputs" "$tmp/inputs"
 cp studio/build/*beta.[34].apk "$tmp/studio/build/"
fi
cd "$tmp/studio"
if [ "$mode" = host ];then
 python tests/366/host.py
 python tests/367/test.py
 java -m jdk.compiler/com.sun.tools.javac.Main -d build/rate java/PreviewTiming351.java tests/365/RateTest.java
 java -cp build/rate studio.lut.printlab.RateTest
 bash tests/364/verify-pin.sh
 python tests/365/measure.py
 echo 'Host checks finished. Recorded failures still require review.'
 exit 0
fi
if [ "$mode" = ui ];then
 export APK="${APK:-$root/studio/build/Guangyu-3.4.8-beta.6.apk}"
 test -s "$APK" || { echo "Need an absolute APK path for ui";exit 1; }
 python tests/367/ui.py
 exit 0
fi
: "${ANDROID_HOME:?Set Android SDK path}"
: "${GUANGYU_KEY_DIR:?Set the authorized signing directory outside the worktree}"
export BUILD_TOOLS="${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}"
export ANDROID_JAR="${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}"
export PATH="$BUILD_TOOLS:$ANDROID_HOME/platform-tools:$PATH"
export APK=build/Guangyu-3.4.8-beta.6.apk
bash build.sh
bash verify348.sh
if [ "$mode" = full ];then
 unset OLD
 bash tests/354/full.sh
 tail -n 5 tests/354/final-regression.log
 python tests/367/ui.py
fi
dest=$(mktemp -d "$root/artifacts-XXXXXXXX")
cp "$APK" "$dest/"
sha256sum "$dest/"*.apk
