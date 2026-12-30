from pathlib import Path
from functools import lru_cache
import hashlib,csv,collections,zipfile,re,difflib
d=Path('tests/352')
def load(file):return list(csv.reader(open(file,encoding='utf-8-sig')))
def save(name,rows):
 with (d/name).open('w',encoding='utf-8-sig') as f:csv.writer(f).writerows(rows)
with zipfile.ZipFile('../deliver/Guangyu-3.4.8-beta.4-Source.zip') as z,(d/'changes.diff').open('w') as f:
 for p in sorted([*Path('.').glob('*.js'),*Path('.').glob('*.css'),*Path('java').glob('*.java'),*map(Path,['assemble.py','build.sh','AndroidManifest.xml'])]):
  old=z.read(str(p)).decode() if str(p) in z.namelist() else ''
  data=p.read_text()
  if old!=data:
   print('changed',p);f.writelines(difflib.unified_diff(old.splitlines(True),data.splitlines(True),'beta4/'+str(p),'beta5/'+str(p)))
@lru_cache(None)
def pos(name,fn):
 if not Path(name).is_file():return ''
 return next((name+':'+str(i)+' '+fn for i,s in enumerate(Path(name).read_text().splitlines(),1) if re.search(r'\b(?:function|void|boolean|String|JSONArray|float\[\]|JSONObject|int)\s+'+re.escape(fn)+r'\(',s)),'')
changes={1:('camera350.js','shutterButton350','350/state'),3:('camera348.js','fold352','352/layout-after'),5:('camera351.js','track351','351/pro-final'),6:('camera344.js','hardware','352/layout-after'),7:('camera351.js','refreshCard352','351/pro-final'),10:('java/LightCamera.java','clearRegion352','352/layout-after'),11:('camera344.js','place','352/layout-after')}
head,*rows=load('tests/351/逐条对照.csv')
m=[head[:14]+['Beta 4记录','关联改动','相关记录','验收边界','小米14 Ultra']]
for r in rows:
 r[13]=re.sub(r'([\w/]+\.(?:js|java)):\d+ (\w+)',lambda a:pos(a[1],a[2]) or '旧位置 '+a[0],r[13])
 patch=changes.get(int(r[4]));location=pos(*patch[:2]) if patch else ''
 log='tests/'+patch[2]+'.log' if patch else r[16]
 m.append(r[:14]+[r[18],location,log,'关联证据限于对应测试步骤，未独立验收该条','未执行'])
save('MASTER-11.csv',m)
a=[['文档','原文行','分句','内容','行SHA256','核对状态']]
for file,n,digest,s in load(d/'input.csv')[1:]:
 if '相机UI完整' in file:continue
 assert hashlib.sha256(s.encode()).hexdigest()==digest
 parts=re.split(r'(?<=[。；！？])(?=.)',s)
 assert ''.join(parts)==s
 for k,v in enumerate(parts,1):
  a.append([file,n,k,v,digest,'已并入MASTER核对' if '相机UI先' in file else '第二阶段未启动' if 'Compositor' in file and int(n)>21 else '未逐条验收'])
save('other-inputs.csv',a)
print(len(m)-1,len(a)-1)
