set -eu
tag=${1:-short}
out=tests/360/$tag-retry
mkdir -p "$out"
# Separate result set preserves the original failure.
test ! -e "$out/manual/events.log"
D=$out TASKS=manual bash tests/360/$tag/avd.sh >"$out/run.log" 2>&1
if ! test -f "$out"/manual/*/movie.json;then echo 'No movie metadata' >"$out/failure.log";exit 1;fi
python tests/357/latency.py "$out/manual" >"$out/latency.log" 2>&1
python tests/358/CheckQueue.py "$out/manual" >"$out/queue.log" 2>&1
python tests/357/check-capture.py "$out/manual" >"$out/result.log" 2>&1
