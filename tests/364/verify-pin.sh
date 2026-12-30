set -euo pipefail
d=tests/364
java -m jdk.compiler/com.sun.tools.javac.Main -d build/pin java/MotionRing354.java $d/PinTest.java
java -cp build/pin studio.lut.printlab.PinTest >$d/pin.log
