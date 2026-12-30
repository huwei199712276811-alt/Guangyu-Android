from pathlib import Path
import hashlib,subprocess,sys,json
for name in sys.argv[1:]:
 p=Path(name)
 print(p,hashlib.sha256(p.read_bytes()).hexdigest(),flush=True)
 subprocess.run(['ffmpeg','-v','error','-xerror','-threads','1','-i',str(p),'-map','0','-enc_time_base:v','1:90000','-fps_mode','passthrough','-f','null','-'],check=True)
 d=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_packets','-show_streams','-of','json',str(p)]))
 for t in d['streams']:
  pts=[int(u['pts']) for u in d['packets'] if u['stream_index']==t['index']]
  assert len(pts)>1 and all(b>a for a,b in zip(pts,pts[1:]))
  print(t['codec_name'],t.get('width'),t.get('height'),t.get('sample_rate'),len(pts),t['start_time'],t['duration'],'PTS increasing')
 if len(d['streams'])==2:
  a,v=sorted(d['streams'],key=lambda t:t['codec_type'])
  print('A-V delta at end',float(a['start_time'])+float(a['duration'])-float(v['start_time'])-float(v['duration']))
