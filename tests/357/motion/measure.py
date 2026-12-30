from pathlib import Path
import numpy as np,json,subprocess as sp
p=Path(__file__).with_name('LiveA.mp4')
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
assert len(img)==len(pts)==79 and list(bright)==[8,40,73] and len(peaks)==3
dt=[1000*(k/int(a['sample_rate'])+float(a['start_time'])-pts[i]) for i,k in zip(bright,peaks)]
print('offsets in ms',list(map(float,dt)),'change',dt[1]-dt[0],flush=True)
end=1000*(float(a['duration'])-float(v['duration']))
print('end offset ms',end,flush=True)
assert max(map(abs,dt))<5 and max(dt)-min(dt)<5 and abs(end)<22
print('PASS synthetic PCM source / Android codecs / MP4 marker timing only')
from PIL import Image
from xml.etree import ElementTree as ET
out=p.with_name('MotionA.MP.jpg');blob=out.read_bytes();movie=p.read_bytes()
assert blob.endswith(b'\xff\xd9'+movie)
xml=ET.fromstring(blob[blob.index(b'<x:xmpmeta'):blob.index(b'</x:xmpmeta>')+12])
stamp='{http://ns.google.com/photos/1.0/camera/}MotionPhotoPresentationTimestampUs'
size='{http://ns.google.com/photos/1.0/container/item/}Length'
assert [e.get(stamp) for e in xml.iter() if stamp in e.attrib]==['1600000']
assert [int(e.get(size)) for e in xml.iter() if size in e.attrib]==[len(movie)]
src,=Path('tests/356/manual').glob('*/A.jpg')
assert Image.open(src).tobytes()==Image.open(out).tobytes()
assert pts[40]==1.6 and pts[-1]-pts[40]>=1.5
print('PASS synthetic 1.60s before / 1.52s after, cross-ring audio and exact JPEG cover pixels, XMP and MP4. No device gallery acceptance.')
