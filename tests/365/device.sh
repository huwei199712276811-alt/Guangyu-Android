set -eu
d=tests/365
adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed|tr -d '\r')" = 1 ];do sleep 3;done
adb shell getprop ro.build.fingerprint
for mode in slow short;do
D=$d/$mode TASKS=manual bash $d/$mode/avd.sh >$d/$mode/run.log 2>&1 || echo probe-failure
p=$d/$mode/manual
python tests/357/latency.py "$p" >$d/$mode/latency.log 2>&1 || echo latency-failure
python tests/358/CheckQueue.py "$p" >$d/$mode/queue.log 2>&1 || echo queue-failure
python tests/357/check-capture.py "$p" >$d/$mode/result.log 2>&1 || echo capture-failure
python tests/362/validate.py "$p" >$d/$mode/validate.log 2>&1 || echo validate-failure
done
bash $d/control.sh >$d/control/run.log 2>&1 || echo control-failure
D=$d TASKS=live bash tests/356/avd.sh >$d/live/run.log 2>&1 || echo live-failure
python tests/357/check-capture.py "$d/live" >$d/live/result.log 2>&1 || echo live-check-failure
grep -q 'DONE motion=true static=true' "$d/live/events.log" || echo live-motion-failure
echo DONE
