import subprocess as sp,json,sys
from pathlib import Path
from statistics import mean
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('mux')
for name in ('silent','sound'):
 p=root/(name+'.mp4')
 data=json.loads(sp.check_output(['ffprobe','-v','error','-show_packets','-show_streams','-of','json',p]))
 streams={s['codec_type']:s for s in data['streams']}
 v=streams['video'];a=streams.get('audio')
 assert v['codec_name']==('hevc' if name=='sound' else 'h264') and bool(a)==(name=='sound')
 assert (v['width'],v['height'])==(320,240)
 sp.run(['ffmpeg','-v','error','-xerror','-i',p,'-map','0:v','-fps_mode','passthrough','-enc_time_base:v','1:90000','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.DEVNULL,check=True)
 def pts(t):
  z=[float(k['pts_time']) for k in data['packets'] if k['stream_index']==t['index']]
  gaps=[y-x for x,y in zip(z,z[1:])]
  print(name,t['codec_name'],'packets',len(z),'first,last',z[0],z[-1],'max_gap',max(gaps),'mean_gap',mean(gaps),flush=True)
  assert min(gaps)>0
  return z,max(gaps)
 tv,g=pts(v);assert len(tv)==20
 if g>.1:print('WARN: deliberate slow input and/or emulator frame stall; not real-time verification')
 if a:
  ta,h=pts(a)
  assert a['codec_name']=='aac' and int(a['sample_rate'])==48000 and a['channels']==1 and h<.043
  length=len(sp.check_output(['ffmpeg','-v','error','-xerror','-i',p,'-map','0:a','-f','s16le','-']))/96000
  first=ta[0]-tv[0];last=ta[0]+float(a['duration'])-tv[0]-float(v['duration'])
  print('audio decoded duration',length,'start and end offsets',first,last)
  assert abs(length-float(a['duration']))<.03 and abs(first)<.15 and abs(last)<=.05
print('PASS file structure, decode, packet monotonicity and endpoints only')
