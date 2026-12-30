set -eu
d=tests/356/live-audio
app=example.liveaudio356
adb uninstall "$app" || true
adb install --no-incremental build/liveaudio356/control.apk
adb logcat -c
adb shell am start -n "$app/studio.lut.printlab.Probe"
for i in $(seq 1 32);do
 sleep 5;adb logcat -d -s GYliveAAC:I GY-AAC:I >"$d/events.log"
 if grep -qE ' DONE|: failure' "$d/events.log";then break;fi
done
grep -q ' DONE' "$d/events.log"
adb exec-out run-as "$app" cat files/marker.mp4 >"$d/marker.mp4"
cp tests/354/markers/measure.py "$d/"
python "$d/measure.py" >"$d/result.log" 2>&1
