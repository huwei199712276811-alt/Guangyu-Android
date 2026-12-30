set -eu
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
java -m jdk.compiler/com.sun.tools.javac.Main -d "$d" tests/354/TransferTest.java java/{Transfer354,NodePolicy,BrowseRules}.java
java -cp "$d" studio.lut.printlab.TransferTest
