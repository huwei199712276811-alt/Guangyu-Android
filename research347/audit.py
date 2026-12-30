from pathlib import Path
import csv,hashlib,sys,json,zipfile,os
from collections import Counter
target=Path('tests/347')
def rows(path):return list(csv.reader(path.open(encoding='utf-8-sig')))
def save(name,data):
 with (target/name).open('w',encoding='utf-8-sig') as f:csv.writer(f).writerows(data)
files=['camera344.js','tools347.js','session347.js','compose347.js','java/LightCamera.java','java/LightPreview.java']
codes=[Path(f).read_text().splitlines() for f in files]
def linesof(word):
 return ['%s#%s'%(files[i],idx) for i,t in enumerate(codes) for idx,l in enumerate(t,1) if word in l]
A=[['序号','原控件','设计组','匹配字样或分支','当前源码定位（静态匹配）','是否真机验收']]
for i,row in enumerate(rows(next(target.glob('117*')))[1:],1):
 name=row[1]
 alt={'收藏风格':'fav.includes','锁定去灰':"['lock','锁定']", '自动去灰':"['auto','自动']",'关闭去灰':"['off','关闭']",'手动去灰':"['manual','手动']"}.get(name,name)
 hits=linesof(alt)
 assert hits,(i,name)
 A.append([i,name,row[3],alt,' | '.join(hits[:8]),'NOT_RUN'])
save('code-locations.csv',A)
print('Control source strings or equivalent branches located:',len(A)-1,'(static only)')
print('Source PNG / SVG references are not device screenshots')
old=zipfile.ZipFile(sys.argv[1]);new=zipfile.ZipFile(sys.argv[2])
keys={x for x in old.namelist() if x.startswith(('assets/','lib/')) and not x.endswith('/')}
assert keys=={x for x in new.namelist() if x.startswith(('assets/','lib/')) and not x.endswith('/')}
sha=lambda b:hashlib.sha256(b).hexdigest()
manifest=[['entry','3.4.5','3.4.7']]
for n in sorted(keys):
 a=sha(old.read(n));b=sha(new.read(n))
 manifest.append([n,a,b]);assert a==b or n=='assets/index.html'
save('asset-hashes.csv',manifest)
print(len(keys)-1,'other packaged asset or native files identical. Only assets/index.html differs within assets/ and lib/.')
print('Older HTML',sha(old.read('assets/index.html')),'current',sha(new.read('assets/index.html')))
assert new.read('assets/index.html')==Path('assets/index.html').read_bytes()
for fn in ['camera346.json','looks344.json']:
 assert json.dumps(json.loads(Path(fn).read_text()),separators=(',',':'),ensure_ascii=fn=='camera346.json') in new.read('assets/index.html').decode() or json.dumps(json.loads(Path(fn).read_text()),separators=(',',':')) in new.read('assets/index.html').decode() or Path(fn).read_text() in new.read('assets/index.html').decode()
 print(fn,sha(Path(fn).read_bytes()))
print('Fallback counts:',Counter(r['state']['fallbackReason'] for r in json.load(open('tests/346/replay.json'))['rows']))
