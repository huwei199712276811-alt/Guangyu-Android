from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import csv,hashlib,sys
d=Path('tests/358')
sha=lambda x:hashlib.sha256(x).hexdigest()
out=Path('/mnt/data')/sys.argv[1]
with ZipFile('../resume/Guangyu-34806-Stage1-Source.zip') as base,ZipFile('build/Guangyu-3.4.8-beta.6.apk') as apk:
 assert sha(Path(apk.filename).read_bytes())==(d/'current.sha256').read_text().split()[0]
 assert not apk.testzip()
 for k in ('assets/index.html','assets/lab/photo.wasm','assets/lab/materials.bin'):assert apk.read(k)==Path(k).read_bytes()
 paths=set(k for k in base.namelist() if not k.endswith('/'))
 for folder in [d,Path('tests/357'),Path('tests/356'),Path('java'),Path('tests/354')]:
  paths.update(str(p) for p in folder.rglob('*') if p.is_file() and '__pycache__' not in str(p))
 paths.update(str(p) for p in Path('.').glob('*35[4678]*') if p.is_file())
 paths.discard(str(d/'changed.csv'))
 rows=[];names=[]
 for k in sorted(paths):
  p=Path(k);assert p.is_file() and not p.is_symlink() and p.suffix not in ('.apk','.p12','.pass','.jks'),k
  old=sha(base.read(k)) if k in base.namelist() else ''
  h=sha(p.read_bytes())
  if old!=h:rows.append([k,old,h])
  if old!=h or '--full' in sys.argv:names.append(p)
 with open(d/'changed.csv','w',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(['文件','上次快照 SHA256','本次 SHA256']);w.writerows(rows)
 with ZipFile(out,'w',compression=ZIP_DEFLATED,compresslevel=2) as z:
  for p in names+[d/'changed.csv']:z.write(p)
 with ZipFile(out) as z:
  assert not z.testzip()
  if '--full' in sys.argv:assert paths<=set(z.namelist())
  print(len(z.namelist()),out.stat().st_size,sha(out.read_bytes()),out.name)
