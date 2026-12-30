"""Decode every exported sample. Distinguish mux alignment, capture holes, frame gaps and independent JPEG."""
from pathlib import Path
import sys,json,subprocess as sp,hashlib
from decimal import Decimal
from PIL import Image
d=Path(sys.argv[1])
m,=d.glob("*/movie.json")
x=json.loads(m.read_text());a,v=x["tracks"]
print("id",x["id"],"issue",x.get("issue"),"pausedToDrain",x.get("pausedToDrain"),"timing",x.get("frameTiming"),flush=True)
def ff(path,*args):
 return sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(path),*args,'-'])
def analyze(path):
 info=json.loads(sp.check_output(['ffprobe','-v','error','-of','json','-show_packets','-show_streams',str(path)]))
 ss={}
 for s in info['streams']:
  kind=s['codec_type']
  assert kind not in ss
  packets=[p for p in info['packets'] if p['stream_index']==s['index']]
  assert len(packets)>0
  stamps=[Decimal(p['pts_time']) for p in packets]
  assert all(a<b for a,b in zip(stamps,stamps[1:]))
  start=Decimal(s['start_time']);end=start+Decimal(s['duration'])
  if kind=='video':
   b=ff(path,'-map','0:v:0','-fps_mode','passthrough','-enc_time_base:v','1:90000','-pix_fmt','gray','-f','rawvideo')
   assert len(b)==s['width']*s['height']*len(packets)
  elif kind=='audio':
   assert s['channels']==1 and int(s["sample_rate"])==48000
   b=ff(path,'-map','0:a:0','-f','s16le')
   assert len(b)>0
   print("decoded PCM frames",len(b)//2,"any signal",any(b))
  else:raise ValueError(kind)
  print(path.name,kind,len(stamps),"samples start/end",start,end,"hash of decoded data",hashlib.sha256(b).hexdigest())
  ss[kind]=(stamps,start,end)
 return ss
r=analyze(m.parent/a['file']);q=analyze(m.parent/v['file'])
assert list(r)==['video'] and set(q)=={'audio','video'}
stamps,start,end=q['video'];aud,az,ae=q['audio']
assert len(aud)==v['audioPackets']
assert len(stamps)==len(r['video'][0])==x['submittedPairs']==a['frames']==v['frames']
peak=max(abs(i-j) for i,j in zip(stamps,r['video'][0]))
tail=(ae-end)*1000;head=(az-start)*1000
gap=max(j-i for i,j in zip(stamps,stamps[1:]))
aGap=max(j-i for i,j in zip(aud,aud[1:]))
print('frames',len(stamps),'target',x['request']['fps'],'fps',round((len(stamps)-1)/float(stamps[-1]-stamps[0]),4),'pair skew ms',1000*peak,'worst interval ms',1000*gap)
print("audio start delta ms",head,"end delta ms",tail,"max packet interval ms",aGap*1000,"PCM holes",v['audioMissingFrames'],"peak",v['pcmPeakBlocks'],"spill",v.get('pcmSpilledBlocks'))
caps=[]
for j in d.glob('*/meta.json'):
 z=json.loads(j.read_text())
 if z.get('recipe',{}).get('videoSnapshot352')!=x['id']:continue
 jpg=z.get("A",{});p=j.parent/'A.jpg'
 if z.get('complete') and p.is_file() and int(jpg['sensorNs'])==int(jpg['jpegNs'])>0:
  with Image.open(p) as im:im.load();caps.append((im.size,z['elapsedMs']))
print("independent JPEG",caps)
res=dict(paired=peak<=Decimal('0.00005'),audio=abs(head)<=150 and abs(tail)<=50 and v['audioMissingFrames']==0 and aGap<Decimal('0.043') and v['nonzeroInput'] and '录音中断' not in (x.get('issue') or ''),cadence=gap*x['request']['fps']<=Decimal('1.5'),jpeg=bool(caps))
print(json.dumps(res,ensure_ascii=False))
sys.exit(0 if all(res.values()) else 1)
