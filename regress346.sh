#!/bin/bash
set -u
unset PORTRAIT CROP OLD
export OPENBLAS_NUM_THREADS=1
d=${DEST:-tests/346}
mkdir -p "$d"
: > "$d/status"
testset(){
 for t in "$@";do
   case "$t" in
    *.js) cmd=(node "$t");;
    *.sh) cmd=(bash "$t");;
    check75project) cmd=(env OLD="$OLD_HTML" python -u "$t.py");;
    *) cmd=(python -u "$t.py");;
   esac
   timeout 320 "${cmd[@]}" >"$d/$t.log" 2>&1
   echo "$t $?" >>"$d/status"
 done
}
testset check344 check345still check344raw check344gl check344.js test345.sh &
testset check346cam check75project check75math.js check-lens-migration.js &
testset check75export &
wait
cat "$d/status"
! grep -v ' 0$' "$d/status"
