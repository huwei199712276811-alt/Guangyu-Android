set -eu
p=tests/353/manual
d=build/manual353
mkdir -p "$d";find "$d" -name '*.class' -delete
"$BUILD_TOOLS/aapt2" link -I "$ANDROID_JAR" --manifest "$p/AndroidManifest.xml" -o "$d/base.apk"
sed -e "s/WebView page/Probe page/g;s/WebView p,/Probe p,/g;s/page.evaluateJavascript(js,null)/page.nativeEvent(what,data)/g" java/LightCamera.java >"$d/LightCamera.java"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -cp "$ANDROID_JAR" -d "$d" "$p/Probe.java" "$d/LightCamera.java" java/LightPreview.java java/FrameGeometry.java java/PhotoMeter.java java/{AudioClock354,AacTiming355,CameraMath351,EncoderTrial352,Live354,LiveCover354,LiveSound354,MotionPhoto354,MotionRing354,MovieFile352,MovieSession352,PreviewTiming351,SurfaceEncoder352,VideoMatrix352}.java
"$BUILD_TOOLS/d8" --min-api 28 --lib "$ANDROID_JAR" --output "$d" "$d"/studio/lut/printlab/*.class
(cd "$d";zip -q base.apk classes.dex)
"$BUILD_TOOLS/zipalign" -f 4 "$d/base.apk" "$d/tmp.apk"
T=$(mktemp -d);trap 'rm -f "$T/probe.jks";rmdir "$T"' EXIT
keytool -genkeypair -alias emulator-only -keyalg RSA -validity 2 -keystore "$T/probe.jks" -storepass temporary -dname CN=Emulator
"$BUILD_TOOLS/apksigner" sign --ks "$T/probe.jks" --ks-pass pass:temporary --out "$d/control.apk" "$d/tmp.apk"
