set -euo pipefail
d=tests/365
unset OLD
export APK=build/Guangyu-3.4.8-beta.6.apk
python tests/360/route.py >$d/route.log
sed 's@d=tests/356@d=tests/365@' tests/356/web.sh|bash
python tests/354/host.py >$d/av-host.log
java -m jdk.compiler/com.sun.tools.javac.Main -d build/clock357 java/AudioClock354.java tests/357/ClockHost.java
java -cp build/clock357 studio.lut.printlab.ClockHost >>$d/av-host.log
python tests/354/multi-files.py >$d/multi.log
python tests/356/material.py >$d/material.log
python tests/360/recheck.py >$d/requirements.log
sha256sum -c $d/current.sha256
