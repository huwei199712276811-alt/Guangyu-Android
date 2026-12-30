from pathlib import Path
from hashlib import sha256
import csv,re,json,zipfile,os,ast
base=Path("tests/348");d=Path('tests/350'); ref=base/'reference'
apk=Path('build/Guangyu-3.4.8-beta.6.apk')
sha=lambda f:sha256(Path(f).read_bytes()).hexdigest()
master=Path('tests/351/master.txt')
assert sha(master)=='837898302579fa7020e6354ee6f6d42ba53f8a7a999567c752d87579434dc04a'
assert (ref/'stages.txt').read_bytes() in master.read_bytes()
lines=master.read_text(encoding='utf-8-sig').splitlines()
assert len(lines)==1677
ledger=[x.split('\t',2) for x in (d/'master.tsv').read_text().splitlines()]
assert len(ledger)==len(lines) and all(len(row)==3 and int(row[0])==i and row[2]==lines[i-1] for i,row in enumerate(ledger,1))
assert json.loads((base/'host-evidence.json').read_text())['candidate']==sha(apk)
def check(path,phrase):
 path=Path(path)
 assert path.stat().st_mtime>=apk.stat().st_mtime,path
 text=path.read_text()
 assert phrase in text and 'Traceback' not in text,(path,phrase)
 return text
assert check(d/'p0final.log','source fixture intact').count('PASS T02/T17 JPEG decoded')==20
assert check(d/'frames.log','checkcatalog PASS').count(' PASS')==5
for name,phrase in [('framepixel','PASS zero bypass pixel parity'),('pin','changed files'),('profinal','PASS AF'),('switch-final','PASS single camera switch'),('state','PASS shutter drag-out'),('editor','PASS front asymmetric JPEG'),('after','[800, 1000]')]:
 check(d/(name+'.log'),phrase)
with zipfile.ZipFile(apk) as z,zipfile.ZipFile('build/Guangyu-3.4.8-beta.3.apk') as prev:
 assert z.testzip() is None
 assert z.read('assets/index.html')==Path('assets/index.html').read_bytes()
 resources=lambda a:{n for n in a.namelist() if n.startswith(('assets/','lib/'))}
 extra={'lib/x86_64/libonnxruntime.so','lib/x86_64/libonnxruntime4j_jni.so'}
 assert resources(z)==resources(prev)|extra
 with zipfile.ZipFile('native/onnxruntime-android-1.22.0.aar') as aar:
  for n in extra:assert z.read(n)==aar.read('jni/'+n[4:])
 assert {n for n in resources(prev) if z.read(n)!=prev.read(n)}=={'assets/index.html','assets/lab/photo.wasm'}
 assert z.read('assets/lab/photo.wasm')==Path('assets/lab/photo.wasm').read_bytes()
 assert sha('assets/lab/photo.wasm')=='4a4dc6f57e997ce185491b047a8252c533e66d785620faac52c83661083b4acb'
 for n in ['camera351.js','camera350.js','camera348.js','session347.js','compose347.js','camera348.css']:
  assert Path(n).read_bytes().strip() in z.read('assets/index.html'),n
C={
1:('camera344.js stage.onpointerdown/up, fire · camera350.js shutterButton350, focus350','state p0final','单、双、左右、画中画指针事件与手动模式，主机接口调用计数'),
2:('camera350.js mirrors350, mirrorsPanel350 · compose347.js compose347','p0final editor state','前摄四组合与双路交换，JPEG 回读及编辑 PNG'),
3:('camera348.js top348, section348 · camera350.js rationals350, pins350','348/check348details 348/check348ui','5 窗口布局、旧控件及截图，未完成真机逐屏比对'),
4:('camera350.js wheel350, fallback350 · session347.js verifyLens347','profinal switch-final 348/check348optical','拨盘取消、松手、切镜、失败回退，物理镜头未确认'),
5:('camera350.js focus350, focusReport350, mirrorBox350 · java/LightCamera.java options','p0final profinal 348/test345.sh 351/pro-final 351/math','触焦及硬件眼位反馈已接，AF 与算法仅测夹具，设备眼位可用性待测'),
6:('camera344.js hardware · camera350.js tune350, hardware350 · java/LightCamera.java options','profinal switch-final 348/check348details','手动 ISO、快门与抗频闪请求，未测实际曝光'),
7:('camera344.js hardware, creative, schedule · java/LightCamera.java options','348/check348details 348/check348pixels.js 351/pro-final 351/math','色温和色偏绑定、RGB8 回归，已接入单点灰卡流程，未在真机实测校准'),
8:('camera350.js assists350 · java/LightPreview.java draw · tools347.js diagnosticTools347','profinal 348/check348gl 348/test345.sh','开关状态、主机 EGL 警示颜色和计数，无手机传感器'),
9:('camera344.js fire, send · compose347.js saved347','p0final 348/check348recovery','静态快门回归，动态采集分项见 tests/352'),
10:('session347.js plan347, restore347, stop347 · camera344.js remember, choose','state switch-final 348/check348recovery','前后切镜记忆、暂停、重启事件和会话过期'),
11:('camera350.js pins350, post350, stamp350 · camera344.js fillCards','profinal after','主机双帧回调间隔，仅作记录，无法评估真机触感与交互延迟'),
12:('compose347.js compose347, return347 · java/LightCamera.java Group.persist','348/large 348/largeMeter editor 348/check75export','大图合成与回读，存储耗尽、原厂同场景待实测'),
13:('camera344.js boxes347, geo · java/LightCamera.java Rig.open','348/check348more 348/check348flow state','双路及四路桥接与保存恢复，没有实拍同步证据'),
14:('java/LightCamera.java grant, stop, Rig.shot · session347.js stop347','348/check348recovery','暂停和失效恢复，温升、锁屏、权限、低电、真实异常未验收'),
15:('camera349.js showMount349 · compose347.js compose347 · camera344.js commit','frames framepixel','仅回归已有片边，未新增相纸，未实测纸张与真实镜头'),
16:('build.sh · verify348.sh · verify348host.py · verify351.py','pin 348/package 348/isolation','签名、包名、对齐、资源完整性，真机未安装'),
17:('camera350.js crop350, rational350 · camera344.js geo, outputSize · compose347.js snapshot347','p0final editor switch-final 348/unit.js','20 次非对称 JPEG 解码、19 项计算、前后切镜及回导；动态门禁未通过')}
req=[(3,11),(17,),(17,8),(13,),(2,12),(12,),(4,13),(10,),(4,),(4,),(6,7,12),(7,),(8,)]
pan=[(1,3),(4,),(13,),(9,),(12,),(6,),(6,),(5,),(6,),(7,),(8,),(17,),(2,17),(13,),(13,),(7,),(7,),(7,),(12,),(12,15),(10,14)]
rows=[]
def add(i,s,k,t='HOST_PARTIAL'):
 keys=sorted(set(k));loc=' | '.join(C[n][0] for n in keys);comments=' | '.join(C[n][2] for n in keys)
 files=sorted(set('tests/'+(a if '/' in a else '350/'+a)+'.log' for n in keys for a in C[n][1].split()))
 for f in files:assert Path(f).is_file(),f
 rows.append([i,s,','.join('C%02d'%v for v in keys),loc,comments,' | '.join(files),t,'NOT_RUN'])
for n,k in enumerate([(3,11),(4,),(5,6,7,8),(1,),(2,),(17,),(9,10,13),(11,12,14,15,16)],1):add('M%02d'%n,lines[4+2*n],k)
for n,k in enumerate([1587,1592,1597,1601,1605,1609,1613,1617,1621,1625,1629,1633,1637,1641,1645,1649,1663],1):
 end=[1592,1597,1601,1605,1609,1613,1617,1621,1625,1629,1633,1637,1641,1645,1649,1663,1678][n-1]
 for j in range(k,end):
  v=lines[j-1]
  if not v.strip():continue
  code='T' if 'T%02d：'%n in v or n==17 and 1672<=j<=1676 else 'C'
  add('%s%02d-L%d'%(code,n,j),v,[n])
for j in range(1479,1581):
 if lines[j-1].strip():add('G4-L'+str(j),lines[j-1],[],'G4_PARTIAL_SEE_TESTS352')
def readcsv(f):
 with f.open(encoding='utf-8-sig') as fp:return list(csv.reader(fp))[1:]
for j,x in enumerate(readcsv(base/'tracking.csv')):add(x[0],' | '.join(x[:7]),req[j])
for x in readcsv(next(ref.glob('*全部*.csv'))):add(x[0],' | '.join(x[:7]),pan[int(x[0][1:3])-1])
for i,x in enumerate(readcsv(next(ref.glob('*117*.csv'))),1):
 keys=[v for m in re.findall(r'D(\d\d)',x[3]) for v in pan[int(m)-1]]
 add('CTRL%03d'%i,' | '.join(x[:6]),keys or [3])
for x in json.load(open('looks344.json')):add(x['id'],json.dumps(x,ensure_ascii=False),[7],'RESOURCE_UNCHANGED')
with (d/'trace.csv').open('w',newline='',encoding='utf-8-sig') as f:
 csv.writer(f).writerows([['ID','要求或输入与预期','关联','相关源码','主机覆盖及限制','测试记录','本地范围','小米14 Ultra'],*rows])
files=[apk,master,d/'trace.csv',d/'master.tsv',base/'host-evidence.json',*d.glob('*.log'),*Path('tests/frames').glob('check*.signed.log'),*d.glob('*.png'),*Path('.').glob('check350*.py'),*Path('java').glob('Light*.java'),Path('camera350.js'),Path('camera351.js'),Path('verify351.py'),Path('tests/pending/web-workbench.txt')]
(d/'frozen.sha256').write_text(''.join(sha(p)+'  '+str(p)+'\n' for p in files))
print('Verified archive and host logs, trace rows:',len(rows),'device NOT_RUN; stage 1 OPEN; G4 software partial, browser tests tracked separately')
