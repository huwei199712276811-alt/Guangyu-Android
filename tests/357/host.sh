set -eu
unset OLD
d=tests/357
python tests/354/host.py >$d/host.log
java -m jdk.compiler/com.sun.tools.javac.Main -d build/clock357 java/AudioClock354.java $d/ClockHost.java
java -cp build/clock357 studio.lut.printlab.ClockHost >>$d/host.log
sed 's@d=tests/356@d=tests/357@' tests/356/web.sh|bash
python tests/354/multi-files.py >$d/multi.log
python tests/356/material.py >tests/356/material.log
python tests/357/ledger.py >tests/357/ledger.log
sha256sum -c tests/357/current.sha256
