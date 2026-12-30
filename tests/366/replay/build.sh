set -euo pipefail
sed 's@tests/353/manual@tests/366/replay@g;s@build/manual353@build/replay366@g' tests/353/manual/build.sh|bash
