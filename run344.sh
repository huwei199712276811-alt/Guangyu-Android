#!/bin/bash
set -eu
old342=${OLD:-}
unset OLD
export APK=${APK:-build/LUT-Studio-3.4.4.apk}
mkdir -p build/host
java -m jdk.compiler/com.sun.tools.javac.Main -d build/host java/BrowseRules.java java/NodePolicy.java tests/Rules.java tests/Policy74.java
java -ea -cp build/host studio.lut.printlab.Rules
java -ea -cp build/host studio.lut.printlab.Policy74
python3 check74.py
node check71.js
node check65math.js
node check72tone.js
for s in check73web check73crop check73collect check72 check71touch check71web check69cancel check70 check71 check69stack check69node check65eraser check64mask check65motion; do python3 -u "$s.py";done
if [[ -f build/testort.jar && -n "${PORTRAIT:-}" ]];then
 java -m jdk.compiler/com.sun.tools.javac.Main -cp build/testort.jar -d build/host java/LocalVision.java tests/Probe.java
 python3 -u check69parts.py
 python3 -u check65cloud.py
else echo 'Optional model tests skipped. Provide build/testort.jar and PORTRAIT.';fi
node check75math.js
unset PORTRAIT CROP
unset OLD
for test in check75bindings check75ui check75gpu check75stack check75export check75merge;do python3 -u "$test.py"; done
if [[ -n "$old342" ]];then
 OLD="$old342" python3 -u check75project.py
 OLD="$old342" python3 -u check75stack.py
 OLD="$old342" python3 -u check75export.py
fi
node check-lens-migration.js
python3 check76pins.py
python3 check77.py
python3 check76live.py
python3 check76screens.py
node check344.js
python3 check344raw.py
python3 check344.py
python3 check344gl.py
