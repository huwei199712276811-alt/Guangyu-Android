from pathlib import Path
import sys,json,subprocess,hashlib
from fractions import Fraction
def check(name):
 p=Path(name)
 data=json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-show_streams','-show_packets','-of','json',name]))
 with p.open('rb') as f: digest=hashlib.sha256(f.read()).hexdigest()
 streams=[]
 for t in data['streams']:
  pts=[int(u['pts']) for u in data['packets'] if u['stream_index']==t['index']]
  if not all(b>a for a,b in zip(pts,pts[1:])) or len(pts)<2:raise RuntimeError('unstable timestamps')
  tick=Fraction(t['time_base'])
  gaps=[float((b-a)*tick) for a,b in zip(pts,pts[1:])]
  streams.append(dict(codec=t['codec_name'],packets=len(pts),duration=float(t['duration']),max_gap=max(gaps),dimensions=[t.get('width'),t.get('height')]))
  if t['codec_type']=='audio':
   samples=subprocess.check_output(['ffmpeg','-loglevel','error','-xerror','-i',name,'-map','0:a','-f','s16le','-'])
   streams[-1]['pcm_s']=len(samples)/(2*t['channels']*int(t['sample_rate']))
   streams[-1]['packet_gap_warning']=max(gaps)>2048/int(t['sample_rate'])
 video=next(t for t in data['streams'] if t['codec_type']=='video')
 proc=subprocess.run(['ffmpeg','-loglevel','error','-xerror','-i',name,'-map','0:v','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],check=True,capture_output=True)
 assert len(proc.stdout)==video['width']*video['height']*3*int(video['nb_frames'])
 return {'file':p.name,'sha256':digest,'streams':streams,'decodedRgbSha':hashlib.sha256(proc.stdout).hexdigest()}
if __name__=='__main__':print(json.dumps([check(n) for n in sys.argv[1:]],indent=2))
