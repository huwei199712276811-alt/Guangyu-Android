from pathlib import Path
import re,csv,hashlib,zipfile,collections,difflib
d=Path('tests/353')
def read(p):
 with open(p,encoding='utf-8-sig') as f:return list(csv.reader(f))
def save(p,rows):
 with open(d/p,'w',encoding='utf-8-sig',newline='') as f:csv.writer(f).writerows(rows)
def spot(name,func):
 return next((f'{name}:{i} {func}' for i,s in enumerate(Path(name).read_text().splitlines(),1) if re.search(r'\b(?:function|void|boolean|String|JSONArray|float\[\]|JSONObject|int)\s+'+re.escape(func)+r'\(',s)),name)
def loc(key):
 return ' · '.join(spot(f,k) for f,k in key)
def movie(n,s):
 if n in [1564,1565] or 1547<=n<=1550:return ('未实现','','','尚未实施实况和多摄同步。两份单摄视频不等于两颗镜头。')
 if n>=1566:return ('真实阻塞','','','缺小米 14 Ultra 与原厂设备输出，无法真机标定')
 if '抓拍' in s or '快照' in s:
  return ('部分实现',spot('java/LightCamera.java','take'),'tests/353/manual','虚拟相机独立 JPEG 结果以该次 meta.json 为准，不能由截帧推出')
 if '麦克风' in s or '声音' in s or '录音' in s or '静音' in s or '音频' in s:
  return ('部分实现',loc([('java/MovieFile352.java','capture'),('java/MovieFile352.java','commitAudio'),('java/MovieSession352.java','feed')]),'tests/353/mux','软件 AAC 与时间戳测试。未在手机同录声画事件')
 if 1533<=n<=1545 or n==1562:return ('部分实现',loc([('java/VideoMatrix352.java','read'),('camera352.js','fillMatrix352')]),'tests/352/codec/final.log · tests/353/checkMatrix352.log','安卓虚拟镜头、软编码与主机 UI 模拟，未证明厂商档位或并发能力')
 if n in [1560,1561] or n<1528:return None
 return ('部分实现',loc([('camera352.js','movieAction352'),('java/MovieSession352.java','feed')]),'tests/353/checkMovie352.log · tests/353/manual','单摄 UI 命令与原生联调分开，无法外推到实况、多摄或真机成片')
changes={1:('camera350.js','shutterButton350','350/state'),3:('camera348.js','fold352','353/check352'),5:('camera351.js','track351','353/check352state'),6:('camera344.js','hardware','350/profinal'),7:('camera351.js','refreshCard352','353/check352state'),10:('java/LightCamera.java','clearRegion352','353/check352'),11:('camera344.js','place','353/check352')}
head,*rows=read('tests/351/逐条对照.csv')
out=[head+['本次状态（非总验收）','相关实现入口','相关测试','测试边界或门禁']]
for r in rows:
 n=int(r[0]);c=int(r[4]);s=r[6]
 item=movie(n,s) if 1528<=n<=1567 else None
 if not item:
  related=changes.get(c)
  item=('部分实现' if r[18]=='部分实现' else '未逐项复核',spot(*related[:2]) if related else '',('tests/'+related[2]+'.log') if related else r[16], '历史记录见前列，未据模块测试认定分句通过')
 out.append(r+list(item))
assert len(out)==2750
save('camera.csv',out)
other=[['文档','行','序号','正文','该行 SHA256','状态']]
for name,n,digest,s in read('tests/352/input.csv')[1:]:
 assert hashlib.sha256(s.encode()).hexdigest()==digest
 if '相机UI完整' in name:continue
 parts=re.split(r'(?<=[。；！？])(?=.)',s);assert ''.join(parts)==s
 for j,v in enumerate(parts,1):
  other.append([name,n,j,v,digest,'与 MASTER 嵌套部分核对' if '相机UI先' in name else '第二阶段未启动' if 'Compositor' in name and int(n)>=22 else '待原定顺序逐条复核'])
save('remaining.csv',other)
print('MASTER',len(out)-1,collections.Counter(e[-4] for e in out[1:]),'other fragments',len(other)-1)
with zipfile.ZipFile('../deliver/Guangyu-3.4.8-beta.4-Source.zip') as z,(d/'production.diff').open('w') as f:
 for p in sorted([*Path('.').glob('*.js'),*Path('.').glob('*.css'),*Path('java').glob('*.java'),*map(Path,['assemble.py','build.sh','AndroidManifest.xml','check348unit.js','verify348beta.py','verify348host.py','verify351.py','pin351.sh'])]):
  old=z.read(str(p)).decode() if str(p) in z.namelist() else ''
  new=p.read_text()
  if old!=new:f.writelines(difflib.unified_diff(old.splitlines(True),new.splitlines(True),'beta4/'+str(p),'beta5/'+str(p)))
