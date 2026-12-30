set -eu
for name in short slow;do
 d=tests/360/$name
 D="$d" TASKS=manual bash "$d/avd.sh" >"$d/run.log" 2>&1 || continue
 python tests/357/latency.py "$d/manual" >"$d/latency.log" 2>&1 || true
 python tests/358/CheckQueue.py "$d/manual" >"$d/queue.log" 2>&1 || true
 python tests/357/check-capture.py "$d/manual" >"$d/result.log" 2>&1 || true
done
