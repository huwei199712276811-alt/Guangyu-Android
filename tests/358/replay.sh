set -eu
d=tests/358
case "$(adb get-serialno)" in emulator-*) ;; *) echo 'Require isolated Android emulator' >&2;exit 2;;esac
bash $d/build-sound.sh
if test -d $d/sound/manual;then mv $d/sound/manual $d/sound/manual.previous.$(date +%s);fi
D=$d/sound TASKS=manual bash $d/sound/avd.sh >$d/sound/run.log 2>&1
bash $d/markers/build.sh
bash $d/markers/run.sh
python tests/357/latency.py $d/sound/manual
python $d/CheckQueue.py $d/sound/manual
python tests/357/check-capture.py $d/sound/manual
bash tests/351/control/build-probe.sh
bash $d/control.sh
if grep -qE 'crash detected|Lost renderer|signal 5' $d/control/*.log;then echo 'renderer failure';exit 1;fi
