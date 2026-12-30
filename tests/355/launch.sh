set -eu
d=tests/355
app=studio.lut.guangyu.beta
apk=build/Guangyu-3.4.8-beta.6.apk
sha256sum "$apk"
adb shell getprop ro.build.fingerprint
adb shell dumpsys package "$app" |grep -E 'versionName=|versionCode='||true
adb install --no-incremental -r "$apk"
adb shell dumpsys package "$app" |grep -E 'versionName=|versionCode='
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell am start -W -n "$app/studio.lut.printlab.MainActivity" || true
for i in 1 2 3;do
 sleep 12
 adb shell pidof "$app" || true
 adb shell dumpsys activity activities|grep -m2 -E "topResumedActivity|mResumedActivity|mFocusedApp"||true
 adb exec-out screencap -p >"$d/launch$i.png"
done
adb logcat -d -s AndroidRuntime chromium WebViewFactory ActivityTaskManager >"$d/renderer.log"
