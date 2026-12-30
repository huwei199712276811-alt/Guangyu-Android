set -eu
d=tests/366
adb wait-for-device
adb shell getprop ro.build.fingerprint
bash $d/replay/run.sh >$d/replay/run.log 2>&1 || echo replay-failure
for mode in slow short;do
D=$d/$mode TASKS=manual bash $d/$mode/avd.sh >$d/$mode/run.log 2>&1 || echo $mode-failure
p=$d/$mode/manual
python tests/357/latency.py "$p" >$d/$mode/latency.log 2>&1 || echo $mode-latency-failure
python tests/358/CheckQueue.py "$p" >$d/$mode/queue.log 2>&1 || echo $mode-queue-failure
python tests/357/check-capture.py "$p" >$d/$mode/result.log 2>&1 || echo $mode-capture-failure
python tests/362/validate.py "$p" >$d/$mode/validate.log 2>&1 || echo $mode-validate-failure
done
bash $d/control.sh >$d/control/run.log 2>&1 || echo control-failure
echo DONE
