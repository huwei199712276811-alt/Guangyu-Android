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
 im=Image.new('RGB',(1400,900),(35,195,35));im.paste((185,10,20),(700,0,1400,900))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='edge.png',mimeType='image/png',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 p.wait_for_timeout(750);click('layers40');p.screenshot(path='build/layers.png');click('layerWeb69');wait("$('node69').open")
 click('find69');p.screenshot(path='build/webnode.png')
 assert ev("$('node69').scrollWidth<=$('node69').clientWidth && document.querySelector('.title69').getBoundingClientRect().bottom<=$('area66').getBoundingClientRect().top")
 print(ev("[$('node69').scrollWidth,$('node69').clientWidth,$('dim69').textContent]"))
 assert ev("$('sites69').children.length===4")
 ev("""()=>{window.Cutout65={webTools69(k){window.tool69=k;return true},begin(id,len){window.nid69=id;return true},part(){return true},cancel(){},panel(){window.sent69=true;return true},take(id,i){return btoa(buf69.slice(i,i+98304))}};const c=document.createElement('canvas');c.width=180;c.height=90;const q=c.getContext('2d');q.fillStyle='#002eff';q.fillRect(0,0,180,90);window.buf69=atob(c.toDataURL('image/jpeg').split(',')[1])}""")
 ev("""()=>{Object.assign(Cutout65,{piece72(id,index,i){return btoa(buf69.slice(i,i+98304))},ack72(i,s,m){window.result72=[i,s,m]}})}""")
 click('go69');wait("window.sent69",timeout=6000);ev('started72(nid69)');wait("!$('node69').open")
 def send(n,ok=True):
  assert ev("()=>{window.result72=null;return receive72(nid69,Array("+str(n)+").fill(buf69.length))}")
  wait("window.result72!=null",timeout=5000);print(ev('result72'));assert ev('result72[1]')==ok
  if ok:ready()
 send(2)
 assert ev("layerState28().layers.length===3&&layerState28().layers.slice(1).every(l=>l.paste69.roi.join()==='280,180,840,540')")
 p.wait_for_timeout(300)
 ev("""()=>{window.events73=[];Object.assign(Cutout65,{
  stage73(i,n){window.b73='';window.n73=n;return true},
  write73(i,k,s){if(k!==b73.length)return false;window.b73+=atob(s);return true},
  commit73(i,w,h){window.dims73=[w,h];return b73.length===n73&&!window.fail73},
  finishCrop73(i,changed){events73.push(changed)}
 })}""")
 ev("""()=>{window.seen76=[];Object.assign(Cutout65,{
 beginLive76(id,v){window.version76=v;return true},
 live76(id,v,w,h,m){if(v!==version76||b73.length!==n73)return false;seen76.push([v,w,h,JSON.parse(m),btoa(b73)]);return true}
 })}""")
 assert ev("recrop73(nid69,true)")
 p.wait_for_timeout(250);p.screenshot(path='build/live76.png')
 p.wait_for_timeout(550)
 assert ev('seen76.length===0')
 ev("for(let i=0;i<10;i++){$('full66').click();$('square66').click()}")
 p.wait_for_timeout(180)
 assert ev('seen76.length===0')
 wait('seen76.length===1',timeout=9500)
 assert ev("$('node69').open && seen76[0][1]===seen76[0][2]")
 ev("$('square66').click()");p.wait_for_timeout(600);assert ev('seen76.length===1')
 click('full66');wait('seen76.length===2',timeout=9500)
 click('free66')
 box=p.locator('#frame66').bounding_box();x=box['x']+box['width']*.5;y=box['y']+box['height']-3
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y-30,steps=8);p.wait_for_timeout(600)
 assert ev('seen76.length===2')
 p.mouse.up();wait('seen76.length===3',timeout=9500)
 import base64
 snapshots=ev('seen76')
 for v,w,h,m,buf in snapshots:
  img=Image.open(io.BytesIO(base64.b64decode(buf)))
  assert img.format=='JPEG' and img.size==(w,h) and m['revision']==v
  print(v,w,h,m['rect'])
 assert len({tuple(m['rect']) for v,w,h,m,buf in snapshots})==3
 ev("$('square66').click();$('local69').click()");wait('events73.length===1');p.wait_for_timeout(600)
 assert ev('seen76.length===3')
 assert ev("""()=>{window.result72=null;return receive72(nid69,seen76.map(()=>buf69.length),seen76.map(([v,w,h,m],i)=>({...m,pin:String(11234+i),searchId:'task'+i})))}""")
 wait("window.result72!=null",timeout=10000)
 assert ev('result72[1]'),ev('result72')
 ready()
 assert ev("layerState28().layers.slice(-3).every(({paste69:l},i)=>l.roi.join()===seen76[i][3].rect.join()&&l.provenance76.request==='task'+i)")
 assert ev("()=>{window.result72=null;return receive72(nid69,[buf69.length],[{...seen76[1][3],key:'wrong'}])}")
 wait('window.result72!=null')
 assert ev("!result72[1]&&layerState28().layers.length===6")
 assert not errors
 print('PASS browser fixture, mock bridge only. 3 JPEGs, debounce, no mid-drag send, cancel, per-layer provenance and reject foreign key')
