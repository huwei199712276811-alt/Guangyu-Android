set -eu
p=tests/356/manual-probe
d=tests/366/slow
sed -e 's/example.manualcam353/example.slow366/' -e '/uses-permission android:name="android.permission.CAMERA"/a\ <uses-permission android:name="android.permission.RECORD_AUDIO"/>' $p/AndroidManifest.xml >$d/AndroidManifest.xml
sed 's/spec=LightCamera.obj("lanes"/spec=LightCamera.obj("sound",true,"lanes"/' $p/Probe.java >$d/Probe.java
sed -e 's/example.manualcam353/example.slow366/g' -e 's@P=build@P=build/slow366@' tests/356/avd.sh >$d/avd.sh
sed 's@tests/353/manual@tests/366/slow@g;s@build/manual353@build/slow366/manual353@g' tests/353/manual/build.sh|bash
