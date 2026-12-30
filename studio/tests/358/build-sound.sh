set -eu
p=tests/356/manual-probe
d=tests/358/sound
sed -e 's/example.manualcam353/example.sound358/' -e '/uses-permission android:name="android.permission.CAMERA"/a\ <uses-permission android:name="android.permission.RECORD_AUDIO"/>' $p/AndroidManifest.xml >$d/AndroidManifest.xml
sed 's/spec=LightCamera.obj("lanes"/spec=LightCamera.obj("sound",true,"lanes"/' $p/Probe.java >$d/Probe.java
sed -e 's/example.manualcam353/example.sound358/g' -e 's@P=build@P=build/sound358@' tests/356/avd.sh >$d/avd.sh
sed 's@tests/353/manual@tests/358/sound@g;s@build/manual353@build/sound358/manual353@g' tests/353/manual/build.sh|bash
