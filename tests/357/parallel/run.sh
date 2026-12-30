set -eu
d=tests/357/parallel;app=example.gyfive357
adb uninstall "$app" || true
adb install --no-incremental build/five357/control.apk
adb shell am start -n "$app/studio.lut.printlab.Probe"
for i in $(seq 1 45);do
 sleep 5
 adb logcat -d -s GYfive357:I >$d/events.log
 if grep -qE ' DONE|: failed' $d/events.log;then break;fi
done
grep -q ' DONE' $d/events.log
for f in A.mp4 B.mp4 C.mp4 D.mp4 render.mp4 movie.json;do adb exec-out run-as "$app" cat "files/$f" >$d/$f;done
python verifyMovie354.py "$d" >$d/verify.json
python "$d/colors.py" >$d/colors.log
