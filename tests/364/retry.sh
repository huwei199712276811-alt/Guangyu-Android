set -eu
d=tests/364
adb wait-for-device
until adb shell pm path android |grep -q package: && adb shell service check input|grep -q 'found$' && adb shell dumpsys activity activities |grep -Eq 'ResumedActivity|topResumedActivity|mResumedActivity';do sleep 5;done
adb shell pidof system_server
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
for t in markers spill;do bash tests/362/$t/run.sh >tests/362/$t/run.log 2>&1 || echo "failed $t";done
bash tests/364/device.sh >tests/364/device.log 2>&1
