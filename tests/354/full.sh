set -euo pipefail
export APK=build/Guangyu-3.4.8-beta.6.apk
d=tests/354
sha256sum "$APK" >"$d/under-test.sha256"
for t in Live354 Multi354;do python -u check$t.py >$d/check$t.log 2>&1;done
bash $d/special.sh >$d/special.log 2>&1
bash $d/resume.sh >$d/final-regression.log 2>&1
sha256sum -c "$d/under-test.sha256"
