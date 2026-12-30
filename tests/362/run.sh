set -eu
d=tests/362
bash "$d/markers/run.sh" >"$d/markers/run.log" 2>&1 || echo marker-failure
bash "$d/spill/run.sh" >"$d/spill/run.log" 2>&1 || echo spill-failure
test ! -e "$d/short/manual/events.log"
D=$d/short TASKS=manual bash $d/short/avd.sh >$d/short/run.log 2>&1 || echo probe-failure
p=$d/short/manual
python tests/357/latency.py "$p" >$d/short/latency.log 2>&1 || echo latency-failure
python tests/358/CheckQueue.py "$p" >$d/short/queue.log 2>&1 || echo queue-failure
python tests/357/check-capture.py "$p" >$d/short/result.log 2>&1 || echo capture-failure
python tests/362/validate.py "$p" >$d/short/validate.log 2>&1 || echo validate-failure
bash $d/control.sh >$d/control/run.log 2>&1
