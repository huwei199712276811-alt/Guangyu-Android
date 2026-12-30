"""Read-only ADB sampler for a physical Android phone. Takes no screenshots.
Use short, repeated action windows. This only samples HWUI and main-process PSS.
Independently record actual presentation, WebView and GPU data with Perfetto.
"""
import argparse,csv,io,json,math,re,subprocess,time
from pathlib import Path
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--serial',required=True)
parser.add_argument('--hz',required=True,type=float)
parser.add_argument('--layers',required=True,type=int,choices=(0,1,7,12))
parser.add_argument('--action',required=True,choices=('brush','erase','reorder','pinch','grade','merge','web','preview','dual','switch','capture','pip','style'))
parser.add_argument('--duration',type=int,default=10,choices=range(4,61))
parser.add_argument('--out',required=True,type=Path)
a=parser.parse_args()
if not 20<=a.hz<=300:parser.error('Specify the actual locked display rate')
pkg='studio.lut.testlab323'
def run(*args):
 return subprocess.check_output(['adb','-s',a.serial,'shell',*args],text=True,timeout=12)
if run('getprop','ro.kernel.qemu').strip()=='1':raise SystemExit('Physical phone required')
version=re.search(r'versionName=([^\s]+)',run('dumpsys','package',pkg))
if not version or version[1] not in ['3.4.5','3.4.6','3.4.7']:raise SystemExit('Unexpected version')
if a.out.exists():raise SystemExit('Choose a new output file')
def frames():
 out=run('dumpsys','gfxinfo',pkg,'framestats')
 seen={}
 for part in out.split('---PROFILEDATA---'):
  s=part.strip()
  if not s.startswith('Flags,IntendedVsync,'):continue
  for rec in csv.DictReader(io.StringIO(s)):
   try:
    t=int(rec['IntendedVsync']);u=int(rec['FrameCompleted'])
    if int(rec['Flags'])==0 and 0<t<u<2**62:seen[t]=max(seen.get(t,0),(u-t)/1e6)
   except (ValueError,KeyError,TypeError):pass
 return seen
input('Place the editor at the start of the action. Press Enter to begin. ')
first=frames();threshold=max(first,default=0)
start=time.monotonic();sample=0;pss=[];rows={}
print('Begin',a.action,flush=True)
while time.monotonic()-start<a.duration:
 rows.update({t:d for t,d in frames().items() if t>threshold})
 if time.monotonic()-start>=sample:
  m=re.search(r'TOTAL PSS:\s*(\d+)|^\s*TOTAL\s+(\d+)',run('dumpsys','meminfo',pkg),re.M)
  if m:pss.append(int(m[1] or m[2]))
  sample+=2
 time.sleep(.2)
print('Stop')
values=sorted(rows.values());budget=1000/a.hz
if not values:raise SystemExit('No usable HWUI frames. Use a Perfetto FrameTimeline capture.')
def q(p):return round(values[math.ceil(len(values)*p)-1],3)
r=dict(version=version[1],device=run('getprop','ro.product.model').strip(),api=run('getprop','ro.build.version.sdk').strip(),layers=a.layers,action=a.action,hz=a.hz,frames=len(rows),hwui_ms_p50=q(.5),hwui_ms_p95=q(.95),over_budget_fraction=sum(t>budget for t in values)/len(values),main_process_sampled_peak_pss_kib=max(pss,default=None),touch_to_display_ms=None,hd_recovery_ms=None,notes='HWUI sample only. Supply input, presentation and final frame events separately.',hwui_samples_ms=values)
with a.out.open('x') as f:json.dump(r,f,indent=2)
print({k:v for k,v in r.items() if k!='hwui_samples_ms'})
