set -eu
unset OLD
export APK=build/Guangyu-3.4.8-beta.6.apk
d=tests/356
for case in check73web check71web checkPrint354;do python -u $case.py >$d/$case.log 2>&1;done
bash tests/354/transfer.sh >$d/transfer.log 2>&1
python tests/354/sites.py >$d/sites.log 2>&1
