set -eu
d=tests/356/live-audio
sed 's/example.manualcam353/example.liveaudio356/g; /android.permission.CAMERA/d' tests/353/manual/AndroidManifest.xml >$d/AndroidManifest.xml
mkdir -p build/liveaudio356/assets
cp tests/354/markers/marker.mp4 build/liveaudio356/assets/flash.mp4
sed 's@tests/353/manual@tests/356/live-audio@g;s@build/manual353@build/liveaudio356@g;s@base.apk classes.dex@base.apk classes.dex assets/flash.mp4@' tests/353/manual/build.sh|bash
