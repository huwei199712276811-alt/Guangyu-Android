set -eu
d=tests/362/spill
app=example.markers354
adb uninstall "$app" || true
adb logcat -c
adb install --no-incremental -g build/spill362/control.apk
adb shell am start -n "$app/studio.lut.printlab.Probe"
for i in $(seq 1 50);do
 sleep 4; adb logcat -d -s GYmarkers:I GY-AAC:I >"$d/events.log"
 if grep -q ' DONE' "$d/events.log";then break;fi
done
grep -q " DONE" "$d/events.log" || exit 1
adb exec-out run-as "$app" cat files/sound.mp4 >"$d/marker.mp4"
python tests/362/spill/measure.py >"$d/result.log" 2>&1
