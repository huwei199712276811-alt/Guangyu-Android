set -eu
python tests/358/markers/make.py
sed -e 's@tests/353/mux@build/markers358@g;s@build/mux353@build/markers358@g;s@java/MovieFile352.java@build/markers358/MovieFile352.java@g' tests/353/mux/build.sh |bash
