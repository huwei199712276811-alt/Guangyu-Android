set -eu
d=tests/357/motion
a=build/motion357/assets
mkdir -p "$a"
ffmpeg -v error -y -f lavfi -i 'testsrc2=size=320x240:rate=25:duration=4' -vf "drawbox=color=white:t=fill:enable='eq(n,8)+eq(n,40)+eq(n,73)'" -c:v libx264 -bf 0 -g 25 -sc_threshold 0 -pix_fmt yuv420p "$a/flash.mp4"
cp tests/356/manual/*/A.jpg "$a/cover.jpg"
sed 's/example.manualcam353/example.motion357/g; /android.permission.CAMERA/d' tests/353/manual/AndroidManifest.xml >$d/AndroidManifest.xml
sed 's@tests/353/manual@tests/357/motion@g;s@build/manual353@build/motion357@g;s@base.apk classes.dex@base.apk classes.dex assets/flash.mp4 assets/cover.jpg@' tests/353/manual/build.sh|bash
