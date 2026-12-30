from pathlib import Path
from zipfile import ZipFile
import csv,hashlib,collections
d=Path('tests/359');sha=lambda b:hashlib.sha256(b).hexdigest()
def rows(p):
 return list(csv.DictReader(open(p,encoding='utf-8-sig',newline='')))
history=rows('tests/354/inheritance.csv')
stored={(r['来源'],r['文件']):r['SHA256'] for r in history}
found=set()
for p in sorted(Path('../resume').glob('*.zip')):
 with ZipFile(p) as z:
  totals=collections.Counter()
  for k in z.namelist():
   if k.endswith('/'):continue
   val=z.read(k);h=sha(val)
   if (p.name,k) in stored:
    found.add((p.name,k))
    assert h==stored[p.name,k],k
   t=Path(k)
   if not t.is_file(): totals['absent']+=1
   elif h==sha(t.read_bytes()):totals['same']+=1
   else:totals['different']+=1
  print(p.name,totals)
print('verified recovery entries',len(found),'of',len(history))
assert len(found)==len(history)
x=rows('tests/354/directives.csv')
y=rows('tests/357/ledger.csv')
assert len(x)==len(y)==8587
for a,b in zip(x,y):assert all(a[k]==b[k] for k in a)
print('indexed directives',len(x),'documents',len(set(a['文件'] for a in x)))
with open(d/'sources.csv','w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['路径','字节','SHA256'])
 for p in sorted(Path('.').rglob('*')):
  if not p.is_file() or p.parts[0] in ('tests','build','.git') or '__pycache__' in p.parts:continue
  b=p.read_bytes();w.writerow([p,len(b),sha(b)])
