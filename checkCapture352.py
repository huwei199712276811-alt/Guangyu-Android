from verifyCapture352 import *
from tempfile import TemporaryDirectory
with TemporaryDirectory() as tmp:
 d=Path(tmp);p=d/'A.jpg';Image.new('RGB',(64,48)).save(p)
 l=dict(mirrorOutput=True,mirrorPreview=False,turn=90,size='64x48',pid='4')
 v=dict(jpeg=p.name,width=64,height=48,bytes=p.stat().st_size,shotTurn=90,exifOrientation=0,jpegNs='123',physical='4')
 g=dict(orientation=[90],revision=3,areas=[dict(uv=[0,0,1,1])],streams=[dict(l)])
 r=dict(lanes=[l],geometry=g,geometryRevision=3)
 m=dict(A=v,complete=True,recipe=r,count=1,frames=[dict(turn=90,previewTurn=90)],captureGroupId='fixture')
 def test():
  (d/'meta.json').write_text(json.dumps(m));return verify(d)
 assert test()['images'][0]['physical']=='4'
 for a,k,x in [(m,'complete',False),(g,'revision',2),(g,'orientation',[270]),(g['areas'][0],'uv',[.2,0,1,1]),(l,'mirrorOutput',False),(l,'size','640x480'),(v,'physical','5'),(v,'jpegNs',0),(v,'exifOrientation',6),(v,'bytes',5),(v,'shotTurn',180)]:
  old=a[k];a[k]=x
  try:test()
  except ValueError as e:print('detected',e)
  else:raise ValueError('undetected '+k)
  a[k]=old
 print('PASS capture checker fixture + 11 negative cases. No physical camera used.')
