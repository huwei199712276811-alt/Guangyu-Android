from pathlib import Path
import numpy as np,json,subprocess as sp
p=Path(__file__).with_name('marker.mp4')
def pipe(*args):return sp.check_output(['ffmpeg','-v','error','-xerror','-i',p,*args,'-'])
probe=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_packets','-of','json',p]))
v,=[s for s in probe['streams'] if s['codec_type']=='video']
a,=[s for s in probe['streams'] if s['codec_type']=='audio']
img=np.frombuffer(pipe('-map','0:v','-fps_mode','passthrough','-enc_time_base:v','1:90000','-pix_fmt','gray','-f','rawvideo'),np.uint8).reshape(-1,240,320)
pcm=np.frombuffer(pipe('-map','0:a','-f','s16le'),'<i2').astype(float)
pts=[float(t['pts_time']) for t in probe['packets'] if t['stream_index']==v['index']]
bright=np.flatnonzero(img.mean(axis=(1,2))>200)
samples=np.flatnonzero(abs(pcm)>6000)
peaks=samples[np.r_[True,np.diff(samples)>4800]]
print('frames',len(img),'video marks',bright,'PCM marks',peaks,flush=True)
assert len(img)==len(pts)==20 and list(bright)==[5,13,19] and len(peaks)==3
dt=[1000*(k/int(a['sample_rate'])+float(a['start_time'])-pts[i]) for i,k in zip(bright,peaks)]
print('offsets in ms',list(map(float,dt)),'change',dt[1]-dt[0],flush=True)
end=1000*(float(a['duration'])-float(v['duration']))
print('end offset ms',end,flush=True)
assert max(map(abs,dt))<5 and max(dt)-min(dt)<5 and abs(end)<22
print('PASS synthetic PCM source / Android codecs / MP4 marker timing only')
assert '"pcmSpilledBlocks":18,' in p.with_name('events.log').read_text()
print('PASS 18 of 20 PCM blocks spilled, decoded marks preserved')
