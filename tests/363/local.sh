set -euo pipefail
d=tests/363
python $d/uniforms.py >$d/uniforms.log
java -m jdk.compiler/com.sun.tools.javac.Main -d build/window java/AudioClock354.java $d/WindowTest.java tests/357/ClockHost.java
java -cp build/window studio.lut.printlab.WindowTest >$d/window.log
java -cp build/window studio.lut.printlab.ClockHost >>$d/window.log
bash tests/362/host.sh
for pair in 360/short-retry 361/short;do
 python tests/362/validate.py tests/$pair/manual >tests/$pair/validate.log || test $? = 1
 tail -1 tests/$pair/validate.log
done
