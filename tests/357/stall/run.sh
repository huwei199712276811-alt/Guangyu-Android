set -eu
d=tests/357/stall;app=example.stall357
adb uninstall "$app" || true
adb install --no-incremental -g build/stall357/control.apk
adb shell am start -n "$app/studio.lut.printlab.Probe"
for i in $(seq 1 65);do
 sleep 5;adb logcat -d -s GYstall357:I >$d/events.log
 if grep -qE ' DONE|: failed' $d/events.log;then break;fi
done
grep -q ' DONE' $d/events.log
for f in 65536.mp4 192000.mp4;do adb exec-out run-as "$app" cat "files/$f" >$d/$f;done
python "$d/measure.py" >$d/result.log 2>&1
