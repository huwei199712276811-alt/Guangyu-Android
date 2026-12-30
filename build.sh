#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-../sdk}"
export BT="${BUILD_TOOLS:-$SDK/build-tools/35.0.0}"
export JAR="${ANDROID_JAR:-$SDK/platforms/android-35/android.jar}"
B=build
E=build/engine
mkdir -p "$B/classes"
if [[ ! -f "$E/core.apk" || AndroidManifest.xml -nt "$E/core.apk" || browser/prepare.py -nt "$E/core.apk" || browser/SHA256SUMS -nt "$E/core.apk" ]];then
 rm -rf build/engine
 python3 browser/prepare.py
fi
python3 assemble.py
find "$B/classes" -name "*.class" -delete
CP="$JAR:$(find "$E/jars" -name '*.jar'|sort|paste -sd:)"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -cp "$CP" -d "$B/classes" java/*.java $(find "$E/gen" -name '*.java')
rm -f "$B"/classes*.dex
"$BT/d8" -JXmx2300m --min-api 28 --lib "$JAR" --output "$B" $(find "$B/classes" -name '*.class') "$E"/jars/*.jar
cp "$E/core.apk" "$B/base.apk"
(cd "$B";zip -q base.apk classes*.dex;cd engine;zip -qr ../base.apk lib)
zip -qr "$B/base.apk" assets -x '*.onnx'
zip -0q "$B/base.apk" assets/ai/*.onnx
"$BT/zipalign" -f -P 16 4 "$B/base.apk" "$B/aligned.apk"
"$BT/zipalign" -c -P 16 4 "$B/aligned.apk"
# Stable, private credentials outside the tree. Never mint a replacement on build.
D="${GUANGYU_KEY_DIR:-$PWD/../.guangyu-signing}"
if [[ ! -s "$D/guangyu.p12" || ! -s "$D/guangyu.pass" ]];then
 echo "Guangyu beta signing material unavailable; not replacing the key." >&2
 exit 42
fi
TEMP_APK=$(mktemp "$B/.candidate-XXXXXXXX.apk")
trap 'rm -f "$TEMP_APK" "$TEMP_APK.idsig"' EXIT
"$BT/apksigner" sign --ks "$D/guangyu.p12" --ks-key-alias guangyu-beta --ks-pass "file:$D/guangyu.pass" --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false --out "$TEMP_APK" "$B/aligned.apk"
UNSIGNED=0 BUILD_TOOLS="$BT" APK="$TEMP_APK" bash verify348.sh
mv "$TEMP_APK" "$B/Guangyu-3.4.8-beta.6.apk"
