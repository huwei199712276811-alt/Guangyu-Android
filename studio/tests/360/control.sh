set -eu
bash tests/360/retry.sh short >../short-repeat.log 2>&1 || true
bash tests/361/test.sh >../frames361.log 2>&1 || true
d=tests/360/control;app=studio.lut.guangyu.beta
apk=build/Guangyu-3.4.8-beta.6.apk
adb shell getprop ro.build.fingerprint
adb shell dumpsys package "$app"|grep -E 'versionCode=|versionName=' || true
adb install --no-incremental -r "$apk"
adb shell dumpsys package "$app"|grep -E 'versionCode=|versionName='
p=$(adb shell pm path "$app"|tr -d '\r'|sed 's/^package://;q')
adb shell sha256sum "$p" >"$d/installed.sha256"
grep -q "$(cut -d' ' -f1 tests/360/current.sha256)" "$d/installed.sha256"
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb uninstall example.wvcontrol || true
adb install --no-incremental build/wvcontrol/control.apk
for mode in minimal editor;do
 if [ "$mode" = minimal ];then a=example.wvcontrol;activity=.Probe;else a=$app;activity=studio.lut.printlab.MainActivity;fi
 adb logcat -c
 adb shell am force-stop "$a"
 adb shell am start -W -n "$a/$activity" || true
 for i in $(seq 1 20);do
  sleep 5;adb logcat -d -s WebViewFactory:I Control351:I chromium:E AndroidRuntime:E >"$d/$mode.log"
  if grep -Eq 'crash detected|Lost renderer|onPageFinished' "$d/$mode.log";then break;fi
 done
 sleep 5;adb shell pidof "$a"||true
 adb exec-out screencap -p >"$d/$mode.png"
 adb logcat -b crash -d |grep -E 'WebView|webview|signal 5|CrRenderer' >"$d/$mode-crash.log" || true
done
