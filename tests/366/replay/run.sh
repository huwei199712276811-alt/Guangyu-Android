set -eu
d=tests/366/replay
p=example.replay366
adb uninstall "$p" || true
adb install --no-incremental build/replay366/control.apk
adb shell -T run-as "$p" mkdir -p files
adb shell -T "run-as $p sh -c 'cat >files/input.jpg'" <"$d/input.jpg"
adb logcat -c
adb shell am start -n "$p/studio.lut.printlab.Probe"
for i in $(seq 1 40);do
 sleep 3
 adb logcat -d -s GY366:I AndroidRuntime:E >"$d/events.log"
 if grep -qE 'PASS|FAIL|FATAL EXCEPTION' "$d/events.log";then break;fi
done
adb shell am force-stop "$p"
grep 'PASS ' "$d/events.log"
