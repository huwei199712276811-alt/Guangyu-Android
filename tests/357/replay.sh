#!/usr/bin/env bash
# Run only inside a separate project copy with an isolated API 35 emulator.
# Installs the candidate, replaces probe packages and clears emulator log buffers.
set -euo pipefail
cd "$(dirname "$0")/../.."
: "${ANDROID_JAR:?}" "${BUILD_TOOLS:?}"
case "$(adb get-serialno)" in emulator-*) ;; *) echo 'Require isolated Android emulator' >&2;exit 2;;esac
d=tests/357
sha256sum -c "$d/current.sha256"
python tests/356/probes.py
bash tests/353/mux/build.sh
bash tests/354/markers/build.sh
bash tests/354/markers/run.sh
bash tests/356/live-audio/build.sh
bash tests/356/live-audio/run.sh
python tests/357/parallel/make.py
bash tests/357/parallel/build.sh
bash tests/357/parallel/run.sh
for t in live mux manual; do
 if test -d "$d/$t";then mv "$d/$t" "$d/$t.previous.$(date +%s)";fi
 D="$d" TASKS="$t" bash tests/356/avd.sh
done
python tests/354/audio-check.py "$d/mux" >"$d/audio.log"
python tests/357/check-capture.py "$d/manual" >"$d/manual/result.log"
bash tests/357/motion/build.sh
bash tests/357/motion/run.sh
python tests/357/stall/make.py
bash tests/357/stall/build.sh
bash tests/357/stall/run.sh
bash tests/351/control/build-probe.sh
bash tests/357/control.sh
python tests/357/check-capture.py "$d/live" >"$d/live/result.log"
if grep -qE 'crash detected|Lost renderer|signal 5' "$d"/control/*.log;then echo 'renderer failure';exit 1;fi
echo 'Review live output, track gaps, real-time performance and screenshots separately'
