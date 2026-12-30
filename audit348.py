from pathlib import Path
import json,csv,re,hashlib
base=Path('tests/348')
rows=lambda x:list(csv.reader(x))
from zipfile import ZipFile
ref=base/'reference'
a=(ref/'stages.txt').read_text(encoding='utf-8-sig').splitlines()
assert len(a)==1540
assert hashlib.sha256((ref/'brief.zip').read_bytes()).hexdigest()=='9e35f290c1706ede6af7278cf5c3e0a332185facfd7a56cb36ffa746017b2ebd'
with ZipFile(ref/'brief.zip') as z:
 files=z.namelist()
 manifest=rows(z.read('文件清单_SHA256.csv').decode('utf-8-sig').splitlines())[1:]
 assert len(manifest)==152 and len(files)==153
 for name,sz,sha in manifest:
  data=z.read(name)
  assert len(data)==int(sz) and hashlib.sha256(data).hexdigest()==sha
 for start,end,fn in [(32,647,'光屿调色-相机全量UI专项改版-完整专业研发TXT.txt'),(846,1181,'参考图索引.txt')]:
  assert a[start-1:end]==z.read(fn).decode('utf-8-sig').splitlines()
for start,end,p in [(652,842,'delta.txt'),(1186,1313,'*全部*csv'),(1318,1435,'*117*csv')]:
 assert a[start-1:end]==next(ref.glob(p)).read_text(encoding='utf-8-sig').splitlines()
D=rows(a[1185:1313])[1:];C=rows(a[1317:1435])[1:]
assert len(D)==127 and len(C)==117 and len(set(q[0][:3] for q in D))==21
for d,ln in zip(D,[s.strip() for s in a[:380] if re.match(r'  D\d+-\d+',s)]):
 if ln!=d[0]+' '+'｜'.join(d[2:5]): print('差异',ln,d[:5]);assert d[0]=='D20-04'
 assert all(any(p.name.startswith(f.split('（')[0]) for p in map(Path,files) if str(p).startswith('03_')) for f in d[6].split('; ') if f),d
for c,ln in zip(C,a[433:550]):
 assert c[0:2]==ln.split('｜')[1:3] and c[2]==ln.split('｜')[3].split('=')[1],ln
 assert all(x in set(q[0][:3] for q in D) for x in c[3].split())
print(' '.join(c[1]+':'+c[3].replace('D','') for c in C))
print(' '.join(a[381:431]))
print(a[1437],a[-1])
req=rows(Path('tests/347/requirements.csv').read_text(encoding='utf-8-sig').splitlines())
module=[
'camera348.js, camera348.css, camera344.js, glass345.js, assemble.py',
'camera344.js / layoutTools, outputSize, ratioLabel347',
'camera344.js / place, render, applied, splitGuide348',
'camera344.js / boxes347, geo, pipPad348, stage.onpointermove',
'compose347.js / saved347, return347 + camera344.js / drawAlbum',
'compose347.js (shared strip reader), jpeg347.js (retained)',
'camera344.js / lenses + session347.js + java/LightCamera.java',
'session347.js, camera344.js / show + java/MainActivity.java, java/LightCamera.java',
'session347.js / request347 + camera348.js / zoomRail348 + camera344.js / updateLenses',
'session347.js / native347, auto347, verifyLens347 + java/LightCamera.java metadata',
'camera346.json, sensor346.js, color344.js, looks344.json (unchanged, no device calibration)',
'tools347.js / effectsTools347, camera344.js / creative',
'tools347.js / diag347, effectsTools347, visible348 + camera344.js / instrument, finalMeter, gradeLayer348 + light47.js, nodes69.js']
with open(base/'tracking.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f)
 for i,row in enumerate(req):
  w.writerow(row+(['第一阶段源码对应位置','真机验收'] if not i else [module[i-1], 'NOT_RUN']))
print('Input audit only. 153 files, 152 verified entries, 21 groups, 127 design items, 117 mappings, 13 REQs. Device NOT_RUN.')
