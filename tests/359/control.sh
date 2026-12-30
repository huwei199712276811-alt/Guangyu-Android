set -eu
(cd ../next;bash tests/360/dual.sh) >../dual.log 2>&1 || true
d=tests/359/control;app=studio.lut.guangyu.beta
apk=build/Guangyu-3.4.8-beta.6.apk
adb shell getprop ro.build.fingerprint
adb shell dumpsys package "$app"|grep -E 'versionCode=|versionName=' || true
adb install --no-incremental -r "$apk"
adb shell dumpsys package "$app"|grep -E 'versionCode=|versionName='
p=$(adb shell pm path "$app"|tr -d '\r'|sed 's/^package://;q')
adb shell sha256sum "$p" >"$d/installed.sha256"
grep -q "$(cut -d' ' -f1 tests/359/current.sha256)" "$d/installed.sha256"
