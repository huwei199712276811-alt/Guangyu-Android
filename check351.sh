set -e
export APK=build/Guangyu-3.4.8-beta.5.apk
for s in geometry pro restore;do python -u check351$s.py >tests/351/$s-final.log 2>&1; done
bash math351.sh >tests/351/math.log
