set -eu
export APK=build/Guangyu-3.4.8-beta.6.apk
sha256sum "$APK" >tests/354/candidate.sha256
for t in checkMovie352 checkMatrix352 checkCapture352 check352state check352;do
 python -u "$t.py" >"tests/354/$t.log" 2>&1
 echo "$t PASS"
done
