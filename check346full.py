from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import os,io,zipfile,tempfile
root=Path(__file__).resolve().parent
apk=None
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
 import base64,sys,hashlib
 photo=zipfile.ZipFile(sys.argv[1]).read('1.JPG')
 original=Image.open(io.BytesIO(photo));size=original.size
 original.draft('RGB',(192,144));thumb=original.resize((96,72),Image.Resampling.BICUBIC).convert('RGBA')
 cam['jpeg']=['%dx%d'%size];cam['raw']=['%dx%d'%size]
 click('shot344');ev("d=>photo344.event('matrix',d)",matrix)
 assert not ev('testL[0].raw')
 ev("""v=>{photo344.event('ready',{shared:false,lanes:testL.map(l=>({...l,turn:0,preview:l.size}))});photo344.event('status',{lane:0,meta:{physical:'OFFLINE',wb:1,iso:200,ns:10000000,effectiveZoom:1,focal:61,geometry:{}}});photo344.event('meter',{lane:0,data:v,ms:100,frameNs:'1'})}""",base64.b64encode(thumb.tobytes()).decode())
 wait('grades[0]');click('fire344')
 recipe=ev('shot');state=recipe['lanes'][0]['colorState']
 print('recipe',state['captureSnapshotId'],state['path'],state['previewSubmission'],state['fallbackReason'],state['confidence'])
 assert state['path']=='default' and state['algorithmVersion']=='346.1' and state['previewSubmission']=='submitted'
 ev("photo344.event('saved',{complete:true,elapsedMs:23})")
 hit('拍摄记录')
 uid='ad24f09d-6eb7-46f8-a721-001ab8923820'
 def capture(r):
  if r.request.url.endswith('meta.json'):return r.fulfill(json=dict(recipe=recipe,count=1,captureGroupId=uid,A=dict(jpeg='A.jpg',assetId='a',exifOrientation=1,physical='OFFLINE'),complete=True,elapsedMs=73))
  r.fulfill(body=photo,content_type='image/jpeg')
 p.route('https://local.lut.invalid/capture/**',capture)
 ev("id=>photo344.event('album',[{id,complete:true,count:1,time:100}])",uid);hit('查看与编辑')
 with p.expect_download(timeout=180000) as down:hit('中性成片')
 out=Image.open(down.value.path());out.load();space=out.getexif().get_ifd(34665).get(40961)
 print('PHOTO-01',size,out.size,space,bool(out.info.get('icc_profile')),hashlib.sha256(down.value.path().read_bytes()).hexdigest())
 assert size==out.size and (space==1 or out.info.get('icc_profile')) and not errors
 print('PASS offline full resolution JPEG')
 b.close()
