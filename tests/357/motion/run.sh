set -eu
d=tests/357/motion;app=example.motion357
adb uninstall "$app" || true
adb install --no-incremental build/motion357/control.apk
adb shell am start -n "$app/studio.lut.printlab.Probe"
for i in $(seq 1 35);do
 sleep 5;adb logcat -d -s Motion357:I GY-AAC:I >$d/events.log
 if grep -qE ' DONE|: failed' $d/events.log;then break;fi
done
grep -q ' DONE' $d/events.log
for f in LiveA.mp4 MotionA.MP.jpg;do adb exec-out run-as "$app" cat "files/$f" >$d/$f;done
python "$d/measure.py" >$d/result.log 2>&1
