set -eu
python tests/361/change.py
for k in short slow;do
 p=tests/361/$k
 mkdir -p "$p"
 sed -e "s|360|361|g" tests/360/$k/AndroidManifest.xml >"$p/AndroidManifest.xml"
 cp tests/360/$k/Probe.java "$p/"
 sed "s/360/361/g" tests/360/$k/avd.sh >"$p/avd.sh"
 sed -e "s|tests/353/manual|$p|g;s|build/manual353|build/${k}361/manual353|g;s|java/LightPreview.java|tests/361/LightPreview.java tests/361/MovieSession352.java|g;s|,MovieSession352,|,|g" tests/353/manual/build.sh |bash >"$p/build.log" 2>&1
done
