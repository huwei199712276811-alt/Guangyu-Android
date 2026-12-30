set -eu
mkdir -p build/test351
java -m jdk.compiler/com.sun.tools.javac.Main -d build/test351 java/PreviewTiming351.java java/CameraMath351.java java/FrameGeometry.java tests/351/Math351.java
java -cp build/test351 studio.lut.printlab.Math351
