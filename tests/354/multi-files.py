from tempfile import TemporaryDirectory
from pathlib import Path
import subprocess as sp,json,sys
sys.path.insert(0,str(Path.cwd()))
from verifyMovie354 import verify
with TemporaryDirectory() as td:
 d=Path(td)
 a={'id':'synthetic','request':{'lanes':[],'fps':25,'w':320,'h':120},'submittedPairs':25,'tracks':[],'firstNs':'9000000000','lastNs':'9960000000','marksUs':[200000]}
 def make(name,size,prefix):
  f=d/name
  sp.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','testsrc2=size='+size+':rate=25:duration=1','-c:v','libx264','-bf','0',f],check=True)
  sp.run(['ffmpeg','-loglevel','error','-i',f,'-ss','.2'.replace('.2','0.2'),'-frames:v','1',d/(prefix+'0.jpg')],check=True)
  a['tracks'].append(dict(file=name,frames=25,bytes=f.stat().st_size))
 make('render.mp4','320x120','still')
 for i,key in enumerate('ABCD'):
  make(key+'.mp4','160x120','source'+(key if i else ''))
  a['request']['lanes'].append(dict(preview='160x120',turn=0))
  (d/'movie.json').write_text(json.dumps(a))
  x=verify(d)
  print('synthetic',key,x['pairedFrames'],x['peakSkewMs'],x['errors'],x['warnings'])
  assert not x['errors'] and not x['warnings']
 (d/'C.mp4').unlink()
 try:verify(d);raise AssertionError()
 except ValueError as ex:assert 'missing C.mp4' in str(ex)
 print('PASS missing track rejected')
