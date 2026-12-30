from pathlib import Path
s=Path('check348flow.py').read_text().split(" click('shot344');")[0].replace('cropHeight:2000','cropHeight:3000').replace('image=Image.new(\'RGB\',(side,int(count)),c)','image=card.crop((0,int(start),side,int(start)+int(count)))')
exec(s+'''
 import math,hashlib,statistics
 from PIL import ImageDraw
 side=4000
 card=Image.new('RGB',(4000,3000),(210,50,32));d=ImageDraw.Draw(card);d.rectangle((2000,0,3999,2999),fill=(24,44,218))
 for x in range(0,4000,200):
  for y in range(0,3000,200):d.text((x+10,y+10),str(x)+','+str(y),fill='white')
 card.save('tests/350/card.png')
 digest=hashlib.sha256(card.tobytes()).hexdigest()
 cam.update(jpeg=['4000x3000'],aeLock=True,maxAf=1,maxAe=1,facing=0)
 matrix['camera']=[cam]
 ev("()=>{window.sent=[];window.cmds=[];window.albums=0;Camera344.shoot=x=>sent.push(JSON.parse(x));Camera344.album=()=>albums++;Camera344.control=(i,x)=>cmds.push(JSON.parse(x))}")
 click('shot344');ev("d=>photo344.event('matrix',d)",matrix);connect()
 ev("window.timer350=setInterval(()=>photo344.event('meter',{lane:0,session:testEpoch,data:btoa('x'.repeat(96*72*4)),ms:100}),550)")
 def ack():
  p.wait_for_timeout(130)
  ev("photo344.event('applied',{session:testEpoch,rev:testBoxes[0][17]})")
 def loc():
  return ev('()=>{let b=testBoxes[0];return [innerWidth*(b[1]+.24*b[3]),innerHeight*(b[2]+.54*b[4])]}')
 x,y=loc()
 for _ in range(4):
  p.touchscreen.tap(x,y);ack()
 assert ev('Math.abs(cmds.at(-1).fx-.76)<.02')
 p.mouse.move(x,y);p.mouse.down();p.wait_for_timeout(630);p.mouse.up();ack()
 assert ev("cmds.length===5&&cmds.at(-1).hold&&cmds.at(-1).lock"),ev('cmds')
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+36,y);p.wait_for_timeout(540);p.mouse.up();ack()
 assert ev("cmds.length===5&&!sent.length&&!albums")
 hit('专业');hit('手动曝光');hit('手动对焦');hit('收起参数');ack()
 x,y=loc();p.touchscreen.tap(x,y);ack()
 assert ev('cmds.at(-1).mf&&cmds.at(-1).pro&&!sent.length&&!albums')
 hit('专业');hit('恢复自动');hit('收起参数');ack()
 print('PASS T01 browser pointer tap, hold, drag, MF and manual AE retained; no photo or album')
 def press(hold):
  ack()
  if hold:
   p.locator('#fire344').hover();p.mouse.down();p.wait_for_timeout(640);p.mouse.up()
  else:click('fire344')
  assert ev('sent.length===1'),ev('sent.length')
  return ev('sent.pop()')
 def ratio(name):
  if not p.locator('#tray344 button').count():hit('画幅')
  if not p.locator('#tray344').get_by_role('button',name=name,exact=True).count():hit('更多画幅')
  hit(name);p.wait_for_timeout(220)
  assert ev("$('fire344').disabled")
  ev("photo344.event('applied',{session:testEpoch,rev:testBoxes[0][17]-1})")
  assert ev("$('fire344').disabled")
 for j,name in enumerate(['4:3','4:5','1:1','16:9','9:16','3:2','3:4','2:3','5:4','21:9','9:6','3:9','1:3','1.85:1','2.35:1','2.39:1','1:1','1:1','1:1','1:1']):
  preview,out=((True,False),(True,True),(False,True),(False,False))[(j-16)%4] if j>=16 else (True,False)
  if j>=17:
   if not p.locator('#tray344').get_by_role('button',name='自拍成片镜像',exact=True).count():hit('画幅')
   hit('前置取景镜像' if j==18 else '自拍成片镜像')
  ratio(name)
  a,b=[round(float(t)*100) for t in name.split(':')];k=math.gcd(a,b);a//=k;b//=k;k=min(4000//a,3000//b);w,h=a*k,b*k
  assert ev("testBoxes[0][10]")==int(preview)
  p.screenshot(path='tests/350/ratio%d.png'%j,scale='css')
  r=press(j==0)
  assert r['geometry']['output']==[w,h] and r['geometryRevision']==r['geometry']['revision'],r['geometry']
  assert r['lanes'][0]['mirrorOutput']==out and r['lanes'][0]['mirrorPreview']==preview
  for key in ['areas','composition']:
   u,v,U,V=r['geometry'][key][0]['uv']
   assert abs(4000*U-w)<.01 and abs(3000*V-h)<.01 and abs(u*4000-(4000-w)/2)<.51 and abs(v*3000-(3000-h)/2)<.51
  meta=dict(recipe=r,count=1,complete=True,elapsedMs=300,captureGroupId=uid,A=dict(jpeg='A.jpg',width=4000,height=3000,shotTurn=0,exifOrientation=1))
  with p.expect_download(timeout=45000) as dl:
   ev('m=>photo344.event("saved",m)',meta)
  im=Image.open(dl.value.path());im.load()
  assert im.size==(w,h) and im.getexif().get(274,1)==1
  for x,right in [(w//4,out),(3*w//4,not out)]:
   rr,gg,bb=im.getpixel((x,h//2));assert (bb>rr)==right,(name,x,right,rr,bb)
  print('PASS T02/T17 JPEG decoded',name,w,h,preview,out,r['geometryRevision'])
 assert not errors and hashlib.sha256(card.tobytes()).hexdigest()==digest
 print('source fixture intact',digest)
''')
