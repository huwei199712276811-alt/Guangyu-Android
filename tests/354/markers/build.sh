set -eu
python tests/354/markers/make.py
sed -e 's@tests/353/mux@build/markers354@g;s@build/mux353@build/markers354@g;s@java/MovieFile352.java@build/markers354/MovieFile352.java@g' tests/353/mux/build.sh |bash
