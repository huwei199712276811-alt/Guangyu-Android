"""Verify exported A.mp4, render.mp4, movie.json and sourceN/stillN JPGs.
Exit 1 = missing/corrupt media or alignment, 2 = intervals or recording warnings.
Never asserts phone image quality, absolute AV synchronization or performance."""
from pathlib import Path
import hashlib,json,sys,subprocess
from fractions import Fraction
from itertools import zip_longest
def streams(path):
 return json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-of','json',str(path)]))['streams']
def frames(path):
 proc=subprocess.Popen(['ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts','-of','csv=p=0',str(path)],stdout=subprocess.PIPE,text=True)
 try:
  for s in proc.stdout:
   if s.strip():yield int(s.split(',')[0])
 finally:
  proc.stdout.close()
  if proc.wait()!=0:raise ValueError('ffprobe failed')
def verify(root):
 meta=json.loads((root/'movie.json').read_text())
 spec=meta['request']
 issues=[];warnings=[]
 def check(ok,key):
  if not ok:issues.append(key)
 def part(name):
  p=root/name
  if p.is_symlink() or not p.is_file():raise ValueError('missing '+name)
  return p
 lanes=spec['lanes'];check(1<=len(lanes)<=4,'invalid lane count')
 expected={};prefixes=[]
 for i,source in enumerate(lanes):
  size=list(map(int,source['preview'].split('x')))
  if source['turn']%180:size.reverse()
  expected['ABCD'[i]+'.mp4']=size;prefixes.append('source'+('ABCD'[i] if i else ''))
 expected['render.mp4']=[spec['w'],spec['h']];prefixes.append('still')
 tracks={r['file']:r for r in meta['tracks']}
 check(set(expected)==set(tracks),'track list mismatch')
 details={};bases=[]
 for name,dims in expected.items():
  p=part(name)
  media=streams(p)
  subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(p),'-map','0','-fps_mode','passthrough','-enc_time_base:v','1:90000','-f','null','-'],check=True)
  video,=[t for t in media if t['codec_type']=='video']
  audio=[t for t in media if t['codec_type']=='audio']
  check(len(audio)==int(bool(spec.get('sound')) and name=='render.mp4'),name+' mic')
  check([video['width'],video['height']]==dims,name+' size')
  n=int(video['nb_read_frames'])
  check(n>=2 and n==tracks[name]['frames']==meta.get('submittedPairs',n),name+' frame count')
  check(p.stat().st_size==tracks[name]['bytes'],name+' byte count')
  if audio:
   check(abs(float(audio[0]['duration'])-float(video['duration']))<.2 and tracks[name]['audioGaps']==0,'audio drift')
   check(float(audio[0]['start_time'])<.15,'audio start')
  with p.open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
  details[name]=dict(sha256=digest,codec=video['codec_name'],frames=n,audio=len(audio),size=dims)
  bases.append(float(Fraction(video['time_base'])))
  if tracks[name].get('audioCaptureGaps',0):warnings.append('missing microphone input')
 check(set(expected)==set(tracks),'unexpected track set')
 previous=[None]*len(expected);count=0;gap=0;delta=0;long=[0]*len(expected)
 for row in zip_longest(*(frames(root/n) for n in expected)):
  if None in row:raise ValueError('unpaired frame')
  pts=[v*b for v,b in zip(row,bases)]
  delta=max(delta,max(pts)-min(pts))
  for i,v in enumerate(pts):
   if previous[i] is not None:
    if v<=previous[i]:raise ValueError('repeated or nonmonotonic video timestamp')
    dt=v-previous[i];gap=max(gap,dt)
    if dt>1.5/spec['fps']:long[i]+=1
   previous[i]=v
  count+=1
 skew=meta.get('peakSkewNs',0)/1e9
 check(0<=skew<=1/spec['fps'],'sensor skew')
 check(delta<=max(bases)+.000002+2*skew,'source/render timestamp mismatch')
 check(abs((int(meta['lastNs'])-int(meta['firstNs']))/1e9-previous[-1])<.0001,'capture timeline')
 for i,stamp in enumerate(meta['marksUs']):
  check(0<=stamp<=previous[-1]*1e6+100,'frame mark')
  for j,prefix in enumerate(prefixes):
   jpeg=streams(part(prefix+str(i)+'.jpg'))[0]
   check([jpeg['width'],jpeg['height']]==list(expected.values())[j] and jpeg['codec_name']=='mjpeg','frame extract resolution')
 if max(long)>0:warnings.append('frame interval above 1.5 nominal periods')
 if meta.get('issue'):warnings.append(meta['issue'])
 return dict(id=meta['id'],streams=details,pairedFrames=count,peakSkewMs=delta*1000,maxGapMs=gap*1000,intervalsOver1p5=long,marks=len(meta['marksUs']),errors=issues,warnings=warnings,performanceAccepted=False)
if __name__=='__main__':
 try:
  r=verify(Path(sys.argv[1]))
  print(json.dumps(r,ensure_ascii=False,indent=2))
  sys.exit(1 if r['errors'] else 2 if r['warnings'] else 0)
 except Exception as e:
  print(json.dumps(dict(incomplete=str(e)),ensure_ascii=False));sys.exit(1)
