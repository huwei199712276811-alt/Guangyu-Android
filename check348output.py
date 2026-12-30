# Replay the same synthetic two-lane capture with distinct diagnostic metadata.
# Export with production code from the built APK. No physical sensor is used.
from pathlib import Path
source=Path('check348still.py').read_text()
prefix=source[:source.index(" hit('当前路成片直方图')")]
exec(compile(prefix+"""
 from hashlib import sha256
 assert not high
 def export_pair():
  results=[]
  for command in ['A 风格成片','按构图导出']:
   with p.expect_download() as result:hit(command)
   file=result.value.path()
   im=Image.open(file);im.load()
   results.append((im.size,sha256(file.read_bytes()).hexdigest(),sha256(im.tobytes()).hexdigest()))
   print(command,results[-1])
  return results
 initial=export_pair()
 hit('‹ 返回')
 for lane in recipe['lanes']:lane['diag']=dict(enabled=True,limit=245,flags=7,post=True,kind=3)
 ev("id=>photo344.event('album',[{id,complete:true,count:2,time:100}])",uid)
 hit('查看与编辑');wait("!!$('stillMeter345')")
 after=export_pair()
 assert initial==after and not errors,(initial,after,errors)
 print('PASS diagnostic metadata does not alter JPEG bytes or decoded RGB for lane A and composite')
 b.close()
""",'diagnostic-export','exec'))
