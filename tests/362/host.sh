set -euo pipefail
d=tests/362
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/empty"
{ echo 'package studio.lut.printlab;import java.util.*;import java.io.*;';sed -n '/^final class PcmSpool362 /,$p' java/MovieFile352.java; } >"$tmp/PcmSpool362.java"
java -m jdk.compiler/com.sun.tools.javac.Main -d "$tmp" "$tmp/PcmSpool362.java" $d/QueueCheck.java
timeout 45 java -Xmx128m -cp "$tmp" studio.lut.printlab.QueueCheck "$tmp/empty" >$d/spool.log
