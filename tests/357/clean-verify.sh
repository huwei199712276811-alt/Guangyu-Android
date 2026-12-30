set -euo pipefail
d=tests/357
root=$(pwd)
fresh=$(mktemp -d)
trap 'rm -rf "$fresh"' EXIT
unzip -q "$1" -d "$fresh"
(cd "$fresh";bash build.sh) >"$d/clean-build.log" 2>&1
apk=build/Guangyu-3.4.8-beta.6.apk
python tests/356/compare.py "$apk" "$fresh/$apk" >"$d/clean-files.log"
grep -F 'e8115dbb3e5b101028dd09683cdee13d8817dcf1767d5ca92a11937dce6f02cf' "$d/clean-build.log" | head -1
wc -l "$d/clean-files.log"
