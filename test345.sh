#!/bin/bash
set -eu
mkdir -p build/host
java -m jdk.compiler/com.sun.tools.javac.Main -d build/host java/{FrameGeometry,PhotoMeter}.java tests/Frame345.java
java -ea -cp build/host studio.lut.printlab.Frame345
