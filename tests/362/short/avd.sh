set -eu
D=${D:-tests/354}
P=build/short362
adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed|tr -d '\r')" = 1 ];do sleep 4;done
adb shell getprop ro.build.fingerprint
adb shell input keyevent KEYCODE_WAKEUP; adb shell wm dismiss-keyguard
for name in ${TASKS:-mux manual};do
 if [ "$name" = mux ];then tag=GYmux352; app=example.muxtest353;elif [ "$name" = live ];then tag=GYlive356;app=example.live356;else tag=RealCam352;app=example.short362;fi
 out="$D/$name"
 mkdir -p "$out"
 adb uninstall "$app" || true
 adb logcat -c
 adb install --no-incremental -g "$P/${name}353/control.apk"
 adb shell am start -n "$app/studio.lut.printlab.Probe"
 for i in $(seq 1 140);do
  sleep 5; adb logcat -d -s "$tag:I" >"$out/tmp.log";mv "$out/tmp.log" "$out/events.log"
  if grep -q ' DONE' "$out/events.log";then break;fi
 done
 sleep 3
 adb shell run-as "$app" ls -R files >"$out/files.log"
 if [ "$name" = mux ]; then
  for f in silent sound;do adb exec-out run-as "$app" cat files/$f.mp4 >"$out/$f.mp4";done
 else
  for uuid in $(grep -oE '[a-f0-9-]{36}' "$out/files.log"|sort -u);do
   mkdir -p "$out/$uuid"
   for f in $(adb shell run-as "$app" ls files/capture344/$uuid|tr -d '\r');do
    case "$f" in *.mp4|*.jpg|*.json) adb exec-out run-as "$app" cat "files/capture344/$uuid/$f" >"$out/$uuid/$f";; esac
   done
  done
 fi
 adb shell am force-stop "$app"
done
echo done
