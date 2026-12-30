#!/bin/bash
set -u
unset PORTRAIT CROP OLD
export OPENBLAS_NUM_THREADS=1
d=tests/348
mkdir -p "$d"
: > "$d/status"
testset(){
 for t in "$@";do
   case "$t" in
    *.js) cmd=(node "$t");;
    *.sh) cmd=(bash "$t");;
    check75project) cmd=(env OLD="${OLD_HTML:-build/old.html}" python -u "$t.py");;
    largeMeter) cmd=(env LARGE_METER=1 python -u check348still.py);;
    large) cmd=(python -u check348flow.py 6528);;
    *) cmd=(python -u "$t.py");;
   esac
   timeout 330 "${cmd[@]}" >"$d/${t##*/}.log" 2>&1
   echo "$t $?" >>"$d/status"
 done
}
testset check348
testset check348details check348still check344raw check344gl check348gl check344.js test345.sh &
testset check348cam check348gestures check348more check348optical check348recovery check75project check75math.js check-lens-migration.js &
testset check348pixels.js check348risk.js check348output check348flow check348ui check348unit.js research347/unit.js check75export &
wait
testset large largeMeter
cat "$d/status"
! grep -v ' 0$' "$d/status"
