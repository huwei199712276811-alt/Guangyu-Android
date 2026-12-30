from pathlib import Path
import subprocess as sp, xml.etree.ElementTree as ET
from PIL import Image
from tempfile import TemporaryDirectory
with TemporaryDirectory() as td:
 d=Path(td);sp.run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-d',td,'tests/354/Host.java',*['java/'+n+'354.java' for n in ['AudioClock','MotionRing','MotionPhoto']]],check=True)
 mp=d/'sample.mp4'
 sp.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','testsrc2=size=320x240:rate=25:duration=3','-an','-c:v','libx264','-pix_fmt','yuv420p',mp],check=True)
 orig=d/'orig.jpg';orig.write_bytes(Path('sample.jpg').read_bytes());plain=d/'plain.jpg';Image.new('RGB',(97,64),'navy').save(plain)
 sp.run(['java','-cp',td,'studio.lut.printlab.Host',mp,orig,plain],check=True)
 for src in (orig,plain):
  dest=Path(str(src)+'.MP.jpg');a=dest.read_bytes();b=mp.read_bytes()
  assert a[-len(b):]==b and a[-len(b)-2:-len(b)]==b'\xff\xd9'
  x,y=Image.open(src),Image.open(dest)
  assert x.size==y.size and x.tobytes()==y.tobytes() and x.info.get('exif')==y.info.get('exif')
  block,=[v for k,v in y.applist if k=='APP1' and v.startswith(b'http://ns.adobe.com/xap/1.0/')]
  root=ET.fromstring(block.split(b'\0',1)[1])
  data={k.split('}')[-1]:v for el in root.iter() for k,v in el.attrib.items()}
  assert data['MotionPhoto']=='1' and data['MotionPhotoPresentationTimestampUs']=='1500000' and int(data['Length'])==len(b)
  print('PASS XMP directory, cover timestamp, JPEG pixels and EXIF, appended MP4 exact',x.size,len(b),len(a))
