"""只读取已安装的本候选包与系统统计，显式选择截屏；不会安装、覆盖、清数据、上传、启动拍摄或导出照片。"""
from pathlib import Path
from datetime import datetime
import hashlib,json,argparse,subprocess,os,re
p=argparse.ArgumentParser()
p.add_argument("case",help="例如 T05-near-before")
p.add_argument("--serial",required=True)
p.add_argument("--apk",type=Path,required=True)
p.add_argument("--screen",action="store_true",help="允许当前屏幕截图，确认无隐私后使用")
p.add_argument("--adb",default="adb")
a=p.parse_args()
assert re.fullmatch(r'T(0[1-9]|1[0-7])[-_A-Za-z0-9]*',a.case)
pkg="studio.lut.guangyu.beta"
def adb(*args):return subprocess.check_output([a.adb,"-s",a.serial,*args],timeout=90)
def shell(*args):return adb("shell",*args).decode().strip()
remote=shell("pm","path",pkg).splitlines()[0].removeprefix("package:")
if not remote.startswith('/data/app/') or not remote.endswith('/base.apk'):raise SystemExit('请核查安装包路径')
sha=hashlib.sha256(a.apk.read_bytes()).hexdigest()
if shell("sha256sum",remote).split()[0]!=sha:raise SystemExit("设备APK与指定文件不一致，停止记录")
out=Path("device-evidence")/(a.case+'-'+datetime.now().strftime('%Y%m%dT%H%M%S%f'))
out.mkdir(parents=True)
m={v:shell('getprop',v) for v in ('ro.product.model','ro.product.manufacturer','ro.build.fingerprint','ro.boot.qemu','ro.build.version.sdk')}
m.update(sha256=sha,package=pkg,case=a.case,verdict='待人工对照，不能自动判定',timestamp=datetime.now().astimezone().isoformat())
(out/'identity.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf-8')
for name,args in {'memory':['meminfo',pkg],'ui':['gfxinfo',pkg,'framestats'],'temperature':['thermalservice'],'battery':['battery']}.items():
 try:(out/(name+'.txt')).write_text(shell('dumpsys',*args),encoding='utf-8')
 except subprocess.SubprocessError as e:(out/(name+'.error')).write_text(type(e).__name__)
if a.screen:
 data=adb('exec-out','screencap','-p')
 if not data.startswith(b'\x89PNG'):raise SystemExit('截图失败')
 (out/'view.png').write_bytes(data)
print(out)
