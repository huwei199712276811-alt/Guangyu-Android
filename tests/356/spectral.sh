set -eu
d=tests/356
python - <<'PY' >$d/combinations.txt
import json
films,papers=json.load(open('darkroom/stocks.json'))
for f,name,pos,bw in films:
 for p,n,_,mono in papers:
  if (p=='kodak_portra_endura' if pos else p=='ilford_multigrade_iv_rc' if bw else not mono):print(f,p)
PY
g++ -std=c++20 -O1 -Idarkroom/core tests/356/SpectralNative.cpp darkroom/core/{blob,cam16,colour,curves,hanatos,json,numeric,params,printing,profile,spectral}.cpp -o build/spectral356
build/spectral356 <$d/combinations.txt
node $d/spectral.js
node check37extra.js
sed 's/^const cfg=\[0,1,1,0,0,0,0,1,0,0,0,0\];/const cfg=[0,1,1,0,0,0,0,1,0,0,0,0,0];/' checklab.js |node
