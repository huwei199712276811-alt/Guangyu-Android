"""python3 audit342.py path/to/original-341.zip path/to/app.apk"""
import hashlib,sys,zipfile
from pathlib import Path as P
old,apk=map(P,sys.argv[1:])
def sha(data):return hashlib.sha256(data).hexdigest()
with zipfile.ZipFile(old) as src,zipfile.ZipFile(apk) as app:
 assert sha(old.read_bytes())=='7dbd38d57971b1c3bdc313f7d26f5bb58a1dcc675b8f52cad55d09d6619135bb'
 names=[i for i in src.namelist() if not i.endswith('/')]
 assert len(names)==811 and all(P(f).is_file() for f in names)
 print('Base files present',len(names))
 diff=[n for n in names if P(n).read_bytes()!=src.read(n)]
 print('Modified baseline files',len(diff),*diff,sep='\n')
 for prefix in ['assets/ai/','assets/lab/','compositor/','browser/','native/']:
  subset=[n for n in names if n.startswith(prefix)]
  assert not any(n in diff for n in subset)
  print('Preserved',prefix,len(subset))
 assets=[n for n in names if n.startswith('assets/')]
 assert set(assets)=={n for n in app.namelist() if n.startswith('assets/') and not n.endswith('/')}
 for n in assets: assert P(n).read_bytes()==app.read(n),n
 print('All packaged assets match working tree',len(assets))
 assert [n for n in diff if n.startswith('assets/')] == ['assets/index.html','assets/lens74.js']
 for f in ['assets/index.html','assets/lens74.js','assets/Compositor-MIT.txt','assets/ai/scene.onnx','assets/ai/depth.onnx','assets/lab/libraw.wasm']:
  print(f,sha(app.read(f)))
 print('APK',apk.stat().st_size,sha(apk.read_bytes()))
