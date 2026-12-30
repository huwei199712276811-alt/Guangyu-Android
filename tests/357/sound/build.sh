set -eu
p=tests/356/manual-probe
d=tests/357/sound
sed -e 's/example.manualcam353/example.sound357/' -e '/uses-permission android:name="android.permission.CAMERA"/a\ <uses-permission android:name="android.permission.RECORD_AUDIO"/>' $p/AndroidManifest.xml >$d/AndroidManifest.xml
sed 's/spec=LightCamera.obj("lanes"/spec=LightCamera.obj("sound",true,"lanes"/' $p/Probe.java >$d/Probe.java
sed -e 's/example.manualcam353/example.sound357/g' -e 's@P=build@P=build/sound357@' tests/356/avd.sh >$d/avd.sh
sed 's@tests/353/manual@tests/357/sound@g;s@build/manual353@build/sound357/manual353@g' tests/353/manual/build.sh|bash
