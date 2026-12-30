from pathlib import Path
s=Path('check348still.py').read_text().split(" click('shot344');")[0]
exec(s+"""
 from PIL import ImageDraw
 from hashlib import sha256
 side=1200
 matrix['camera']=[dict(cam,facing=0)]
 click('shot344');ev("d=>photo344.event('matrix',d)",matrix)
 ev('''()=>{photo344.event('ready',{shared:false,lanes:testL.map(l=>({...l,turn:0,preview:l.size}))});photo344.event('meter',{lane:0,data:btoa('x'.repeat(96*72*4)),ms:100})}''')
 wait('grades[0]');hit('画幅');hit('自拍成片镜像');hit('4:5')
 click('fire344');recipe=ev('shot')
 assert recipe['geometry']['output']==[640,800]
 assert recipe['lanes'][0]['sourceCrop']==[280,0,640,800]
 ev("photo344.event('saved',{complete:true,elapsedMs:23})")
 hit('拍摄记录')
 uid='ad24f09d-6eb7-46f8-a721-001ab8923820'
 card=Image.new('RGB',(1200,800),(0,255,0))
 draw=ImageDraw.Draw(card);draw.rectangle((280,0,599,799),fill=(205,50,35));draw.rectangle((600,0,919,799),fill=(35,50,205))
 buf=io.BytesIO();card.save(buf,'JPEG',quality=98);source=buf.getvalue()
 def capture(r):
  n=r.request.url.split('/')[-1]
  if n=='meta.json':return r.fulfill(json=dict(recipe=recipe,count=1,captureGroupId=uid,A=dict(jpeg='A.jpg',assetId='a',geometry=dict(facing=0),shotTurn=0,exifOrientation=1),complete=True,elapsedMs=73))
  return r.fulfill(body=source,content_type='image/jpeg')
 p.route('https://local.lut.invalid/capture/**',capture)
 ev("id=>photo344.event('album',[{id,complete:true,count:1,time:100}])",uid)
 hit('查看与编辑');wait("!!$('stillMeter345')");p.wait_for_timeout(430)
 p.screenshot(path='tests/350/review.png',scale='css')
 def pixels(im):
  print('DECODE',im.size,im.getpixel((35,252)),im.getpixel((605,252)))
  assert im.size==(640,800)
  l,r=im.getpixel((35,252)),im.getpixel((605,252));assert l[2]>l[0] and l[2]>l[1] and r[0]>r[2] and r[0]>r[1]
 with p.expect_download() as f:hit('按构图导出')
 pixels(Image.open(f.value.path()))
 hit('放入主画布')
 wait("sourceBitmap25&&!busy&&layerState28().layers.at(-1)?.paste69?.cam344?.pipeline348===1");ready()
 print('editor',ev('[sourceBitmap25.width,sourceBitmap25.height,layerState28().layers.at(-1).paste69.geo71]'))
 assert ev("sourceBitmap25.width===640&&sourceBitmap25.height===800")
 p.screenshot(path='tests/350/editor.png',scale='css')
 click('quickExport');click('png33')
 with p.expect_download(timeout=50000) as f:click('imageExport')
 pixels(Image.open(f.value.path()))
 assert not errors,errors
 print('PASS front asymmetric JPEG, 4:5 crop, review, mirror, editor, PNG re-export. Original fixture',sha256(source).hexdigest())
""")
