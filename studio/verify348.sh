#!/bin/bash
set -eu
export APK="${APK:-build/Guangyu-3.4.8-beta.6.apk}"
BT=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
"$BT/aapt" dump badging "$APK" | grep -F "package: name='studio.lut.guangyu.beta' versionCode='34806' versionName='3.4.8-beta.6'"
if [[ "${UNSIGNED:-0}" == 1 && "$APK" == build/aligned.apk ]];then
 echo "UNSIGNED PACKAGE INSPECTION ONLY"
else
 result=$("$BT/apksigner" verify --verbose --print-certs "$APK")
 echo "$result"
 grep -Fxq 'Verified using v3 scheme (APK Signature Scheme v3): true' <<<"$result"
 grep -Fxq "Number of signers: 1" <<<"$result"
 grep -Fxq "Signer #1 certificate SHA-256 digest: e8115dbb3e5b101028dd09683cdee13d8817dcf1767d5ca92a11937dce6f02cf" <<<"$result"
fi
"$BT/zipalign" -c -P 16 4 "$APK"
echo 'APK zipalign -c -P 16 4 passed'
"$BT/aapt" dump badging "$APK"|grep -E '^(package:|sdkVersion:|targetSdkVersion:|native-code:|launchable-activity:)'
python3 - <<'PY'
import os,zipfile,pathlib,hashlib
p=pathlib.Path(os.environ['APK'])
with zipfile.ZipFile(p) as z:
 assert not z.testzip()
 assert b'studio.lut.guangyu.beta.crop'.decode().encode('utf-16-le') in z.read('AndroidManifest.xml') or b'studio.lut.guangyu.beta.crop' in z.read('AndroidManifest.xml')
 assert '关于光屿调色 · 3.4.8-beta.6'.encode() in z.read('assets/index.html')
 assert not any(s.endswith(('.p12','.jks','.keystore')) for s in z.namelist())
 assert len(set(z.namelist()))==len(z.namelist())
 for n in ['assets/ai/scene.onnx','assets/ai/depth.onnx']:assert z.getinfo(n).compress_type==0
 for n in ['assets/index.html','assets/lab/photo.wasm','assets/lab/materials.bin','assets/lab/libraw.wasm','assets/collect73.js','assets/transfer73.js','assets/lens74.js','assets/photopea73.html']:assert z.read(n)==pathlib.Path(n).read_bytes()
 for n in ['lib/arm64-v8a/libonnxruntime.so','lib/arm64-v8a/libonnxruntime4j_jni.so']:print(n,z.getinfo(n).file_size)
 dex=z.read('classes.dex')
 assert b'org/mozilla/geckoview' not in dex
 for c in ['studio/lut/printlab/SearchTask','studio/lut/printlab/LensTrace','studio/lut/printlab/LensProbe','studio/lut/printlab/WebNode','studio/lut/printlab/CropProvider','studio/lut/printlab/LensBoard','studio/lut/printlab/LensFlow','studio/lut/printlab/NodeSession','studio/lut/printlab/SiteAccount','studio/lut/printlab/NodePolicy','android/webkit/WebView','studio/lut/printlab/LightCamera','studio/lut/printlab/LightPreview','studio/lut/printlab/MainActivity']:
  assert ('L'+c+';').encode() in dex,c
 print('PASS packaged assets, DEX descriptors, CRC, Java services and native libraries')
 print('APK bytes',p.stat().st_size)
PY
sha256sum "$APK"
