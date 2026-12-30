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
 p.set_default_timeout(18000)
 def shot(name):
  p.wait_for_timeout(350);p.screenshot(path='tests/348/fixture-'+name+'.png',scale='css')
 matrix['camera'][0].update(orientation=90,physical=['4','5'],zoom=[.5,10])
 matrix['physical']=[dict(cam,id=i,parent='0',jpeg=['1000x750'],focal=[3.5],optics=[dict(eqEstimate=16)]) for i in ('4','5')]
 click('shot344');ev("d=>photo344.event('matrix',d)",matrix)
 def readyCamera():
  ev("""()=>{photo344.event('ready',{session:27,rotation:0,shared:false,lanes:testL.map((l,i)=>({...l,turn:i?270:90,preview:'1280x720'}))});
   for(let lane=0;lane<testL.length;lane++)photo344.event('meter',{lane,data:btoa('x'.repeat(96*72*4)),ms:100})}""")
  assert ev("$('fire344').disabled")
  ev("""()=>{for(let lane=0;lane<testL.length;lane++)photo344.event('status',{lane,meta:{physical:testL[lane].pid||'4',focal:3.5,ns:1e7,aperture:2,iso:100,effectiveZoom:1,geometry:{cropWidth:4000,cropHeight:3000}}})}""")
  assert not ev("$('fire344').disabled")
 def meter():
  ev("""()=>{const a=testBoxes.find(x=>x[16]);window.m={mode:a[16],lane:a[0],session:27,rev:a[17],n:76800,h:320,w:240,bins:Array.from({length:4},(_,j)=>Array.from({length:256},(_,k)=>k===40+j*50?76800:0))};photo344.event('bins',m)}""")
  assert ev("$('hist344').width===376&&$('hist344').height===172")
  assert ev("""()=>{const a=$('hist344'),x=a.toDataURL();photo344.event('bins',{...m,bins:m.bins.map(a=>a.slice().reverse()),rev:m.rev-1});return a.toDataURL()===x}""")
 def check():
  data=ev('testBoxes');print(data)
  for a in data:
   if a[3]>0 and a[4]>0:
    r=a[3]*360/(a[4]*740);q=a[7]/a[8]*(9/16 if a[9]%2 else 16/9)
    assert abs(r-q)<.0001,(r,q)
 readyCamera();check();meter()
 hit('镜头 · 多摄');meter();shot('lenses')
 hit('2×');assert ev("$('fire344').disabled")
 ev("photo344.event('status',{lane:0,meta:{effectiveZoom:2,geometry:{cropWidth:4000,cropHeight:3000}}})")
 assert ev("document.querySelector('[data-zoom=\"2\"]').getAttribute('aria-pressed')==='true'")
 p.locator('.lensCard348[data-lens="0_4"]').click()
 assert ev("testL[0].pid==='4'&&testL[0].size==='1000x750'")
 readyCamera();hit('0 + 1');readyCamera();check();hit('画幅')
 for name in ['左右','上下','画中画','独立双图']:
  hit(name);check();meter()
 hit('B');meter();assert ev('m.lane===1')
 hit('风格');ev("photo344.event('meter',{lane:1,data:btoa('x'.repeat(96*72*4)),ms:800})");shot('style')
 hit('专业');p.locator('[data-field="直方图来源"]').click();hit('风格后');meter();assert ev('m.mode===2')
 hit('收起参数');meter();shot('dual')
 hit('仪表');assert ev('testBoxes.every(a=>a[16]===0)')
 assert not errors,errors
 print('PASS 2 lanes, actual vs requested zoom, physical JPEG, layouts, histogram modes, revision guard, aid off')
