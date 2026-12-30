from zipfile import ZipFile,ZIP_DEFLATED
from pathlib import Path
import sys,hashlib,csv
d=Path('tests/355');apk=next(Path('build').glob('*beta.6.apk'))
digest=lambda x:hashlib.sha256(x).hexdigest()
with ZipFile(apk) as signed:
 assert not signed.testzip()
 for p in ['assets/index.html','assets/lab/photo.wasm','assets/lab/materials.bin']:
  assert signed.read(p)==Path(p).read_bytes()
(d/'build-sha256.txt').write_text(digest(apk.read_bytes())+'  '+apk.name+'\n')
target=Path('/mnt/data')/('Guangyu-34806-'+sys.argv[1]+'.zip')
with ZipFile(next(Path('../resume').glob('*Source.zip'))) as orig, ZipFile(target,'w',compression=ZIP_DEFLATED,compresslevel=2) as z:
 base=set(orig.namelist())
 extra=[*Path('java').glob('*.java'),*Path('.').glob('*354*'),*Path('tests/354').rglob('*'),*d.rglob('*'),Path('STAGE-354.txt')]
 changes=[]
 for k in sorted(base|set(map(str,extra))):
  p=Path(k)
  assert not p.is_symlink() and p.suffix not in ['.p12','.jks','.pass','.apk']
  if not p.is_file() or '__pycache__' in k or k=='tests/355/changes.csv':continue
  content=p.read_bytes()
  if not k.startswith('tests/'):
   old=digest(orig.read(k)) if k in base else ''
   new=digest(content)
   if new!=old:changes.append((k,old,new))
  z.writestr(k,content)
 with (d/'changes.csv').open('w',encoding='utf-8-sig') as o:
  w=csv.writer(o);w.writerow(['文件','Beta5 SHA-256','候选 SHA-256']);w.writerows(changes)
 z.write(d/'changes.csv')
with ZipFile(target) as z:
 assert not z.testzip()
 print(len(z.namelist()),len(changes),target.stat().st_size,digest(target.read_bytes()))
 assert not [s for s in base-set(z.namelist()) if not s.endswith('/')]
