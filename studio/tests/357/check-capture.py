from pathlib import Path
from PIL import Image
import json,sys,subprocess,hashlib
d=Path(sys.argv[1])
def read(base,name):
 x,=base.glob('*/'+name+'.json')
 return x.parent,json.loads(x.read_bytes())
def jpeg(f):
 with Image.open(f) as im:
  im.load();assert im.format=='JPEG';return im.size
j,a=read(d,'meta')
p=j/'A.jpg'
assert a['complete'] and a['captureGroupId']==j.name and a['count']==1
item=a['A']
assert int(item['sensorNs'])==int(item['jpegNs'])>0
assert jpeg(p)==(item['width'],item['height'])==(640,480)
assert p.stat().st_size==item['bytes']
print('Camera2 JPEG',jpeg(p),'sensor/JPEG ns',item['sensorNs'],'delay ms',a['elapsedMs'],'sha256',hashlib.sha256(p.read_bytes()).hexdigest())
if d.name=='manual':
 f,m=read(d,'movie')
 assert m['id']==f.name==a['recipe']['videoSnapshot352']
 for k in ('source0.jpg','still0.jpg'):
  size=jpeg(f/k);assert size!=jpeg(p);print(k,size)
 assert '"state":"idle"' in (d/'events.log').read_text()
 result=subprocess.run([sys.executable,'verifyMovie354.py',str(f)],capture_output=True)
 (d/'verify.json').write_bytes(result.stdout)
 print('verifyMovie354 exit',result.returncode)
 assert result.returncode in (0,2),result.stderr
 r=json.loads(result.stdout)
 assert r['pairedFrames']==m['submittedPairs'] and not r['errors'] and r['marks']==1
 print('PASS linkage and structure only',r['pairedFrames'],'maxGapMs',r['maxGapMs'],'peakSkewMs',r['peakSkewMs'],r['warnings'])
else:
 assert jpeg(j/'merged.jpg')==jpeg(p)
 assert 'merge347=true' in (d/'events.log').read_text()
 print('PASS independent static JPEG & cover only. Motion file:',(j/'MotionA.MP.jpg').exists())
