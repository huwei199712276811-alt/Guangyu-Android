set -eu
p=tests/356/manual-probe
d=tests/365/short
sed -e 's/example.manualcam353/example.short365/' -e '/uses-permission android:name="android.permission.CAMERA"/a\ <uses-permission android:name="android.permission.RECORD_AUDIO"/>' $p/AndroidManifest.xml >$d/AndroidManifest.xml
sed 's/250000000/33333333/g;s/spec=LightCamera.obj("lanes"/spec=LightCamera.obj("sound",true,"lanes"/' $p/Probe.java >$d/Probe.java
sed -e 's/example.manualcam353/example.short365/g' -e 's@P=build@P=build/short365@' tests/356/avd.sh >$d/avd.sh
sed 's@tests/353/manual@tests/365/short@g;s@build/manual353@build/short365/manual353@g' tests/353/manual/build.sh|bash
