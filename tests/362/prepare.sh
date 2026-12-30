set -eu
d=tests/362
python $d/apply.py
sed 's/360/362/g' tests/360/short/build.sh >$d/short/build.sh
bash $d/short/build.sh >$d/short/build.log 2>&1
bash tests/358/markers/build.sh >$d/markers/build.log 2>&1
sed 's/358/362/g;s|build/markers362|build/markers358|g' tests/358/markers/run.sh >$d/markers/run.sh
sed 's/358/362/g' tests/358/markers/measure.py >$d/markers/measure.py
sed -i 's/seq 1 48/seq 1 140/' tests/362/short/avd.sh
