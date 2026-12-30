from pathlib import Path
import subprocess,json,re
d=Path(__file__).parent
log=(d/'events.log').read_text()
for size in [65536,192000]:
 duration,=re.findall(r'size %d capacityFrames (\d+) pauseNs (\d+)'%size,log)
 line,=[line for line in log.splitlines() if '"file":"%d.mp4"'%size in line]
 result=json.loads(line[line.index('{"file"'):])
 src=d/result['file']
 assert result['frames']==20 and result['bytes']==src.stat().st_size
 p=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_packets','-of','json',src]))
 streams={s['codec_type']:s for s in p['streams']}
 a,v=streams['audio'],streams['video']
 t=[float(o['pts_time']) for o in p['packets'] if o['stream_index']==a['index']]
 assert len(t)==result['audioPackets'] and all(i<j for i,j in zip(t,t[1:]))
 for st in [a,v]:
  pk=[q for q in p['packets'] if q['stream_index']==st['index']]
  for key in ('pts','dts'):
   times=[int(z[key]) for z in pk];assert all(x<y for x,y in zip(times,times[1:])),(size,key,times)
  print(size,st['codec_type'],len(pk),'strictly increasing pts and dts in',st['time_base'])
 subprocess.run(['ffmpeg' ,'-v','error','-xerror','-i',src,'-map','0','-fps_mode','passthrough','-enc_time_base:v','1:90000','-f','null','-'],check=True)
 print('requested bytes',size,'capacityFrames',duration[0],'pause ms',int(duration[1])/1e6,'captureGaps',result['audioCaptureGaps'],'missingMs',result['audioMissingFrames']/48,'packetGaps',result['audioGaps'],'lagMs',result['clockMaxLagUs']/1000,'tailMs',1000*(float(a['start_time'])+float(a['duration'])-float(v['start_time'])-float(v['duration'])))
