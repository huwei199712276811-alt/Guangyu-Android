from pathlib import Path
import csv,sys,hashlib,zipfile,os
d=Path('tests/367')
candidate=Path('build/Guangyu-3.4.8-beta.6.apk')
def h(data):return hashlib.sha256(data).hexdigest()
out=Path(sys.argv[1])
assert h(candidate.read_bytes())==(d/'current.sha256').read_text().split()[0]
with zipfile.ZipFile(candidate) as apk:
 assert not apk.testzip()
 for n in apk.namelist():
  if n.startswith('assets/') and not n.endswith('/'):assert apk.read(n)==Path(n).read_bytes()
paths=[Path("build/old.html")]
for p in sorted(Path('.').rglob('*')):
 if p.name=='tmp.log' or p.parts[0] in ['build','.git'] or '__pycache__' in p.parts or not p.is_file():continue
 assert p.suffix not in ('.apk','.p12','.jks','.pass','.key','.pem') and not p.is_symlink(),p
 if p!=d/'changed.csv':paths.append(p)
with zipfile.ZipFile('../resume/Guangyu-34806-AV360-Source.zip') as old:
 assert set(k for k in old.namelist() if not k.endswith('/'))<=set(map(str,paths))
 changed=[]
 for p in paths:
  a=h(old.read(str(p))) if str(p) in old.namelist() else ''
  b=h(p.read_bytes())
  if a!=b:changed.append((p,a,b))
with (d/'changed.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['文件','AV360 源码包 SHA256','当前 SHA256']);w.writerows(changed)
if '--delta' in sys.argv:paths=[r[0] for r in changed]
if '--tests' in sys.argv:paths=[p for p in paths if p.parts[0]=='tests' and p.parts[1] in ('359','360','361','362','363','364','365','366','367','358','357','356','354') or str(p) in ['verifyMovie354.py','tests/348/status','tests/350/frames.log']]
paths.append(d/'changed.csv')
with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
 for p in paths:z.write(p)
with zipfile.ZipFile(out) as z:
 assert not z.testzip()
 if '--tests' not in sys.argv:
  for p in paths:
   if p.parts[0]!='tests':assert z.read(str(p))==p.read_bytes()
 print(len(z.namelist()),len(changed),out.stat().st_size,h(out.read_bytes()),out.name)
