set -eu
export APK=build/Guangyu-3.4.8-beta.6.apk
for t in checkmount.js checkcamframe checkreturnframe checkframe checkcatalog; do
 if [[ $t == *.js ]]; then node "$t"; else python -u "$t.py";fi > "tests/frames/$t.signed.log" 2>&1
 echo "$t PASS"
done
