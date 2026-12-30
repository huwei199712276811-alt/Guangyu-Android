"""Re-decode bounded test clips without duplicating frames. Record gaps separately from decoded silence."""
import subprocess as sp,hashlib,csv,json,sys
from pathlib import Path
from decimal import Decimal
from contextlib import contextmanager
import numpy as np
d=Path('tests/366/measure');d.mkdir(exist_ok=True)
def us(v):return int(Decimal(v)*1000000)
def digest(b):return hashlib.sha256(b).hexdigest()
def write(file,rows):
 with (d/file).open('w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,list(rows[0]));w.writeheader();w.writerows(rows)
def stream(p,kind,n):
 args=['ffmpeg','-nostdin','-loglevel','error','-xerror','-threads','1','-i',str(p)]
 args+=['-map','0:v:0','-fps_mode','passthrough','-enc_time_base:v','1:90000','-pix_fmt','yuv420p','-f','rawvideo'] if kind=='video' else ['-map','0:a:0','-f','s16le']
 with sp.Popen([*args,'-'],stdout=sp.PIPE) as runner:
  while True:
   b=runner.stdout.read(n)
   if not b:break
   yield b
  if runner.wait():raise RuntimeError(str(p))
def measure(p):
 s=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_packets','-of','json',p]))
 media={t['codec_type']:t for t in s['streams']};v=media['video'];a=media.get('audio')
 packets=lambda s:[c for c in data if c['stream_index']==s['index']]
 data=s['packets']
 r=dict(file=str(p),sha256=digest(p.read_bytes()),frames=0,firstVideoUs=us(v['start_time']),finalVideoUs=us(v['start_time'])+us(v['duration']),peakIntervalUs=0,adjacentIdentical=0,audioPackets=0,headDeltaUs=None,tailDeltaUs=None,peakAACIntervalUs=None,decodedPcmFrames=0,nonzeroSamples=0,longestZeroRunFrames=0)
 video=packets(v);prev=None;last=None
 for i,b in enumerate(stream(p,'video',v['width']*v['height']*3//2)):
  assert len(b)==v['width']*v['height']*3//2
  t=us(video[i]['pts_time']);gap=t-last if last is not None else 0
  assert last is None or gap>0
  h=digest(b)
  frames.append(dict(file=str(p),number=i,ptsUs=t,intervalUs=gap,yuv420sha256=h,identicalToPrevious=int(h==prev)))
  r['frames']+=1;r['peakIntervalUs']=max(gap,r['peakIntervalUs']);r['adjacentIdentical']+=int(h==prev)
  prev=h;last=t
 assert r['frames']==len(video)
 if a:
  assert a['channels']==1 and int(a['sample_rate'])==48000
  pts=[us(t['pts_time']) for t in packets(a)]
  assert all(i<j for i,j in zip(pts,pts[1:]))
  r.update(audioPackets=len(pts),headDeltaUs=us(a['start_time'])-r['firstVideoUs'],tailDeltaUs=us(a['start_time'])+us(a['duration'])-r['finalVideoUs'],peakAACIntervalUs=max((j-i for i,j in zip(pts,pts[1:])),default=0))
  last=-1;peak=0
  for b in stream(p,'audio',9600):
   y=np.frombuffer(b,dtype='<i2')
   off=r['decodedPcmFrames']
   ix=np.flatnonzero(y)+off
   if ix.size:
    peak=max(peak,int(np.max(np.diff(np.r_[last,ix])))-1);last=int(ix[-1])
   windows.append(dict(file=str(p),firstSample=off,frames=len(y),nonzeroSamples=len(ix),peak=int(abs(y.astype('i4')).max()),rms=round(float(np.sqrt(np.mean(y.astype('f8')**2))),3)))
   r['decodedPcmFrames']+=len(y);r['nonzeroSamples']+=len(ix)
  r['longestZeroRunFrames']=max(peak,r['decodedPcmFrames']-last-1)
 return r
frames=[];windows=[]
inputs=[Path(x) for x in sys.argv[1:]] or sorted(p for k in [357,360,361,362,364,365,366] for p in Path('tests/'+str(k)).rglob('*.mp4') if 'startup' not in p.parts)
results=[]
for p in inputs:
 r=measure(p);results.append(r)
 print(p,r['frames'],r['audioPackets'],r['headDeltaUs'],r['tailDeltaUs'],r['peakIntervalUs'],r['adjacentIdentical'],flush=True)
write('clips.csv',results);write('frames.csv',frames)
if windows:write('pcm100ms.csv',windows)
print('Decoded clips:',len(results),'video frames:',len(frames),'PCM windows:',len(windows))
