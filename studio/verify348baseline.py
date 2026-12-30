"""Compare an unpacked stage one working copy against original source and actual packaged resources."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import sys
def digest(p):return sha256(p.read_bytes()).hexdigest()
base,old,new=map(Path,sys.argv[1:])
assert digest(base)=='823d51eb19a637327e4f6cfd3a9e8f136a1de423e253dd120d7b4a303ba86dd7'
assert digest(old)=='75d11ee5044801ac0819ffd06d1d6cc7d18a9861a45c8d3d4346ef07977cc8a4'
with ZipFile(base) as src,ZipFile(old) as ori,ZipFile(new) as out:
 assert src.read('assets/index.html')==ori.read('assets/index.html')
 changes=[n for n in src.namelist() if not n.endswith('/') and src.read(n)!=Path(n).read_bytes()]
 print('Baseline entries',len(src.namelist()),'changes',changes)
 assert set(changes)==set('AndroidManifest.xml assemble.py lab37.js labworker.js darkroom/mobile.cpp assets/lab/photo.wasm photos.js desk40.js assets/index.html browser/prepare.py build.sh camera344.js compose347.js glass345.js java/LightCamera.java java/LightPreview.java java/MainActivity.java java/WebNode.java light47.js nodes69.js research347/unit.js session347.js studio35.js tools347.js'.split())
 print('Old SHA256',digest(old))
 print('Candidate SHA256',digest(new))
 group=lambda z:{n:sha256(z.read(n)).hexdigest() for n in z.namelist() if n.startswith(('assets/','lib/')) and not n.endswith('/')}
 a,b=group(ori),group(out)
 print('Packaged resources and native libraries',len(a),len(b))
 assert b.keys()-a.keys()=={'lib/x86_64/libonnxruntime.so','lib/x86_64/libonnxruntime4j_jni.so'} and not a.keys()-b.keys()
 import zipfile
 with zipfile.ZipFile('native/onnxruntime-android-1.22.0.aar') as aar:
  for k in ['lib/x86_64/libonnxruntime.so','lib/x86_64/libonnxruntime4j_jni.so']:
   assert out.read(k)==aar.read('jni/'+k[4:])
 diff=[k for k in a if a[k]!=b[k]]
 print('Byte differences in assets and lib',diff)
 assert sorted(diff)==['assets/index.html','assets/lab/photo.wasm']
 assert out.read('assets/lab/photo.wasm')==Path('assets/lab/photo.wasm').read_bytes()
 for n in ['assets/index.html','looks344.json','color344.js','camera346.json','sensor346.js','compose347.js','jpeg347.js','java/LightPreview.java']:
  print(n,digest(Path(n)))
 assert out.read('assets/index.html')==Path('assets/index.html').read_bytes()
 print('PASS source + archive identity; no claim of optical or physical camera parity.')
