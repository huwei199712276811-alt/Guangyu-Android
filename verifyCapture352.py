"""Run python verifyCapture352.py <directory> on an exported group. No files are changed."""
from pathlib import Path
from PIL import Image
import hashlib,json,sys
def verify(folder):
 d=Path(folder);m=json.loads((d/'meta.json').read_text());r=m['recipe'];g=r['geometry']
 def check(ok,reason):
  if not ok:raise ValueError(reason)
 check(m['complete'] and len(r['lanes'])==m['count'] and 0<m['count']<=4,'incomplete')
 check(g['revision']==r['geometryRevision'],'geometry revision')
 check(len(g['streams'])==len(g['areas'])==len(m['frames'])==m['count'],'stream count')
 out=[]
 for i,l in enumerate(r['lanes']):
  name='ABCD'[i];v=m[name];f=d/(name+'.jpg');q=g['streams'][i]
  check(f.name==v['jpeg'] and f.stat().st_size==v['bytes'],'file/length')
  with Image.open(f) as im:
   im.load()
   check(im.format=='JPEG' and im.size==(v['width'],v['height']),'JPEG dimensions')
   check(sorted(map(int,l['size'].split('x')))==sorted(im.size),'source resolution')
   check(im.getexif().get(274,0)==v['exifOrientation'],'EXIF')
  check(q['mirrorPreview']==l['mirrorPreview'] and q['mirrorOutput']==l['mirrorOutput'],'mirror flags')
  check(g['orientation'][i]==q['turn']==l['turn']==m['frames'][i]['previewTurn'],'pose')
  check(v['shotTurn']==m['frames'][i]['turn'],'shot rotation')
  check(int(v['jpegNs'])>0,'timestamp')
  if l.get('pid'):check(v.get('physical')==l['pid'],'unconfirmed physical ID')
  if l.get('colorState',{}).get('captureSnapshotId'):check(v.get('captureSnapshotId')==l['colorState']['captureSnapshotId'],'colour snapshot')
  if l.get('raw'):check((d/(name+'.dng')).stat().st_size>0,'raw')
  if l.get('depth'):check((d/(name+'.depth16')).stat().st_size>0,'depth')
  x,y,w,h=g['areas'][i]['uv']
  check(0<=x and 0<=y and w>0 and h>0 and x+w<=1.000001 and y+h<=1.000001,'uv')
  out.append(dict(file=f.name,sha256=hashlib.sha256(f.read_bytes()).hexdigest(),physical=v.get('physical'),timestamp=v['jpegNs']))
 return dict(group=m['captureGroupId'],images=out,scope='metadata and originals only; not optical verification')
if __name__=='__main__':print(json.dumps(verify(sys.argv[1]),ensure_ascii=False,indent=2))
