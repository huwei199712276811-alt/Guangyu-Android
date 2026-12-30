set -eu
d=tests/360
mkdir -p build $d/control
cp "$OLD"/deliver/*beta.[34].apk build/
cp "$OLD"/studio/build/old.html build/
java -m jdk.compiler/com.sun.tools.javac.Main -d build/period java/PreviewTiming351.java $d/PeriodTest.java
java -cp build/period studio.lut.printlab.PeriodTest >$d/period.log
bash $d/build-probes.sh
bash tests/351/control/build-probe.sh >$d/control/build.log 2>&1
bash build.sh >$d/build.log 2>&1
sha256sum build/Guangyu-3.4.8-beta.6.apk >$d/current.sha256
unset OLD
bash tests/354/full.sh >$d/host.log 2>&1
