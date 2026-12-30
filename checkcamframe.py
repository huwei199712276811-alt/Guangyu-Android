from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import os,io,zipfile,tempfile
root=Path(__file__).resolve().parent
apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
def asset(r):
 f=r.request.url.split('.invalid/')[-1]
 if f=='index.html' and os.getenv('OLD'):data=Path(os.environ['OLD']).read_bytes()
 else:data=apk.read('assets/'+f) if apk else (root/'assets'/f).read_bytes()
 if not os.getenv('OLD') and not os.getenv('APK'):assert data==(root/'assets'/f).read_bytes()
 r.fulfill(body=data,content_type={'html':'text/html; charset=UTF-8','mjs':'text/javascript','js':'text/javascript','wasm':'application/wasm','tflite':'application/octet-stream','task':'application/octet-stream','bin':'application/octet-stream'}[f.split('.')[-1]])
def fixture():
 data=io.BytesIO()
 if os.getenv('PORTRAIT'):
  im=Image.open(os.environ['PORTRAIT'])
  if os.getenv('CROP'):im=im.crop(tuple(map(int,os.getenv('CROP').split(','))))
  im.save(data,'PNG')
 else: data.write((root/'sample.jpg').read_bytes())
 return dict(name='sample.png',mimeType='image/png',buffer=data.getvalue())
secondary=io.BytesIO()
Image.new('RGB',(510,300),(95,95,95)).save(secondary,'PNG')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,device_scale_factor=2,accept_downloads=True)
 p.set_default_timeout(45000)
 errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,e.stack[:300])))
 p.on('console',lambda e:print('warning',e.text[:180]) if e.type in ['warning','error'] else None)
 p.on('dialog',lambda d:d.accept())
 p.route('https://local.lut.invalid/**',asset)
 ev=p.evaluate;wait=p.wait_for_function
 def click(k):p.locator('#'+k).click()
 def snap(k):p.wait_for_timeout(310);p.screenshot(path=str(root/'tests'/('46'+k+'.png')))
 def ready():
  wait('()=>{const s=layerState28();return !busy&&s.ready===s.revision&&s.ready>0}');p.wait_for_timeout(210)
 def go():
  p.goto('https://local.lut.invalid/index.html');wait('window.init31&&!busy')
 def photo():
  with p.expect_file_chooser() as fc:click('batch34')
  fc.value.set_files([fixture(),dict(name='two.png',mimeType='image/png',buffer=secondary.getvalue())]);wait('sourceBitmap25&&!busy');p.wait_for_timeout(280)
 apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
 go()
 print('OFFLINE Android bridge contract and editor integration only, not device tests')
 cam=dict(id='0',facing=1,physical=[],focal=[6],jpeg=['1200x800','960x540'],high=[],raw=[],flash=True,ae=[1,2],ev=[-12,12],step=.333,manual=True,iso=[50,800],time=[10000,100000000],af=[0,1],focus=5,zoom=[1,4],wb=[1,2],apertures=[1.8],ois=[0,1])
 matrix=dict(model='offline fixture',camera=[cam,dict(cam,id='1',facing=0)],pairs=[['0','1']])
 ev("""()=>{window.grades=[];window.Camera344={start(){},close(){},control(){},configure(x){window.testL=JSON.parse(x)},layout(x){window.testBoxes=JSON.parse(x)},grade(i,t){grades[i]=atob(t).length},shoot(x){window.shot=JSON.parse(x)},album(){}}}""")
 def hit(t):print(t);p.locator('#deck344').get_by_role('button',name=t,exact=True).first.click()
 import sys,base64
 side=int(sys.argv[1]) if len(sys.argv)>1 else 1200
 uid='ad24f09d-6eb7-46f8-a721-001ab8923820'
 cam['jpeg']=[f'{side}x{side//2}'];matrix['camera'][1]['jpeg']=cam['jpeg']
 def capture(r):
  name=r.request.url.split('/')[-1]
  if name=='A.thumb.jpg':
   assert r.request.url.endswith('/'+uid+'/A.thumb.jpg')
   buf=io.BytesIO();Image.new('RGB',(96,48),(215,92,87)).save(buf,'JPEG')
   return r.fulfill(body=buf.getvalue(),content_type='image/jpeg')
  lane,start,count=name[:-4].split('_')
  c=(215,92,87) if lane=='A' else (40,180,100)
  image=Image.new('RGB',(side,int(count)),c)
  buf=io.BytesIO();image.save(buf,'PNG')
  r.fulfill(body=buf.getvalue(),content_type='image/png')
 p.route('https://local.lut.invalid/capture/**',capture)
 ev("""()=>{window.Camera344.merge347=(id,data,w,h)=>{
 if(w===-2)window.merged=[];if(w===0)merged.push(Uint8Array.from(atob(data),x=>x.charCodeAt(0)));
 if(w>0){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(merged,{type:'image/jpeg'}));a.download='result.jpg';a.click()}return true}}""")
 def connect():
  ev("""()=>{window.testEpoch=(window.testEpoch||122)+1;photo344.event('ready',{ack347:true,session:testEpoch,lanes:testL.map(l=>({...l,turn:0,preview:l.size}))});
   for(let lane=0;lane<testL.length;lane++){
    photo344.event('meter',{lane,session:testEpoch,data:btoa('x'.repeat(96*72*4)),ms:100});
    photo344.event('status',{lane,meta:{effectiveZoom:1,geometry:{session:testEpoch,cropWidth:4000,cropHeight:2000}}})}}""")
  p.wait_for_timeout(280)
  ev("photo344.event('applied',{session:testEpoch,rev:testBoxes[0][17]-1})")
  assert ev("$('fire344').disabled")
  ev("photo344.event('applied',{session:testEpoch,rev:testBoxes[0][17]})")
  assert not ev("$('fire344').disabled")
 click('shot344');ev("d=>photo344.event('matrix',d)",matrix);connect()
 hit('镜头 · 多摄');hit('0 + 1');connect()
 hit('画幅');hit('1:1');hit('上下');hit('B');hit('风格');hit('反相负片');wait('grades[1]')
 hit('片边');p.locator('[data-mount=paper]').click();p.wait_for_timeout(320);p.screenshot(path='tests/frames/camera.png',scale='css');hit('完成并收起');assert ev("!$('surround349').hidden")
 hit('专业');hit('全部拍摄工具');hit('触边范围')
 assert ev("testBoxes[1].slice(19).join(',')==='0,255,5,0'")
 ev("""()=>{photo344.event('pause',{});photo344.event('resume',{})}""")
 ev('d=>photo344.event("matrix",d)',matrix);connect()
 assert ev("testL.length===2&&testBoxes[1][20]===255")
 print('PASS stale revision gated, dual resume, diagnostics, negative')
 p.set_viewport_size({'width':780,'height':360});p.wait_for_timeout(360)
 if side==1200:p.screenshot(path='tests/frames/camera-landscape.png',scale='css')
 p.set_viewport_size({'width':360,'height':740});p.wait_for_timeout(360)
 ev("photo344.event('applied',{session:testEpoch,rev:testBoxes[0][17]})")
 click('fire344')
 recipe=ev("shot")
 assert recipe['geometry']['output']==[side,side] and recipe['lanes'][1]['a']['negative']==1
 print('frozen',recipe['geometry']['composition'])
 meta=dict(recipe=recipe,count=2,complete=True,elapsedMs=300,captureGroupId=uid)
 for l in 'AB':meta[l]=dict(jpeg=l+'.jpg',width=side,height=side//2,shotTurn=0,exifOrientation=1)
 with p.expect_download(timeout=180000) as d:
  ev('m=>photo344.event("saved",m)',meta)
  p.wait_for_function("!document.querySelector('#abort347')",timeout=180000)
  print('return',ev("$('result347')?.textContent||$('note344').textContent"))
  assert '已生成合成件' in ev("$('result347')?.textContent||$('note344').textContent")
 wait("document.querySelector('#foot344 img.recent348')?.naturalWidth===96")
 print('PASS A thumbnail routed from the saved group')
 out=Image.open(d.value.path());out.load();assert out.size==(1296,1332),out.size;assert min(out.getpixel((5,5)))>222
 pixels=[out.getpixel((side//2,y)) for y in [side//4,side//2-2,side//2+2,3*side//4]]
 print('PASS JPEG',out.size,pixels,'ICC',len(out.info.get('icc_profile',b'')),'EXIF',out.getexif().get_ifd(34665).get(40961))
 assert pixels[0][0]>pixels[0][2] and pixels[3][0]>pixels[3][1] and pixels[3][2]>120
 ev("""()=>{photo344.event('back',{})}""")
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files(dict(name='composite.jpg',mimeType='image/jpeg',buffer=d.value.path().read_bytes()))
 p.wait_for_function('sourceBitmap25&&!busy',timeout=180000)
 assert ev('[sourceWidth25,sourceHeight25]')==[1296,1332]
 print('PASS full size editor source import',out.size)
 assert not errors,errors
 b.close()
