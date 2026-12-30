from pathlib import Path
from hashlib import sha256
import csv,collections
base=Path('tests/360');refs={}
for l in Path('tests/354/input.log').read_text().splitlines()[-8:]:
 name,n,h=l.split()
 b=(base/'requirements'/name).read_bytes()
 assert sha256(b).hexdigest()==h
 txt=b.decode('utf-8-sig')
 lines=txt.splitlines()
 assert len(lines)==int(n)
 print(name,len(b),len(lines),h)
 refs[name]=lines
x=list(csv.DictReader(open('tests/354/directives.csv',encoding='utf-8-sig')))
cnt=collections.Counter()
for r in x:
 line=refs[r['文件']][int(r['行'])-1]
 cnt[sha256(line.encode()).hexdigest()==r['行SHA256']]+=1
print('clause rows with matching line hashes',cnt)
assert cnt[True]==len(x)==8587
