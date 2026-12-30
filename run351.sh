set -euxo pipefail
export APK=build/Guangyu-3.4.8-beta.4.apk
d=tests/350
bash build.sh >tests/348/build.log 2>&1
bash verify348.sh >tests/348/package.log 2>&1
if APK=build/aligned.apk bash verify348.sh >tests/348/signature-gate.log 2>&1; then exit 1;fi
bash pin351.sh >$d/pin.log 2>&1
python verify348baseline.py ../inputs/*Source.zip ../inputs/*apk "$APK" >tests/348/baseline.log
bash regress348.sh >$d/host.log 2>&1 &
pid=$!
sleep 1
until grep -q '^check348 ' tests/348/status; do kill -0 $pid; sleep 2; done
bash check351.sh
python -u check350.py >$d/p0final.log 2>&1
python -u check350pro.py >$d/profinal.log 2>&1
python -u check350switch.py >$d/switch-final.log 2>&1
python -u check350state.py >$d/state.log 2>&1
python -u check350editor.py >$d/editor.log 2>&1
bash extra351.sh >$d/frames.log 2>&1
python -u checkframespixels.py >$d/framepixel.log 2>&1
wait $pid
python verify348host.py
python -u bench350.py >$d/after.log 2>&1
python verify351.py
python trace351.py >tests/351/counts.log
