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
 print('Host storage round trip and 4-lane UI contract only.')
 matrix.update(camera=[dict(cam,id=str(i)) for i in range(4)],concurrentSets=[list("0123")])
 def resume():
  ev("""()=>{photo344.event('pause',{});photo344.event('resume',{})}""")
  ev("d=>photo344.event('matrix',d)",matrix)
 def ready4():
  ev("""()=>{const stamp=window.sessionTest=(window.sessionTest||100)+1;photo344.event('ready',{ack347:true,session:stamp,lanes:testL.map(l=>({...l,turn:0,preview:l.size}))});
   for(let lane=0;lane<testL.length;lane++){
    photo344.event('meter',{lane,session:stamp,data:btoa('x'.repeat(96*72*4)),ms:100});
    photo344.event('status',{lane,meta:{effectiveZoom:1,geometry:{session:stamp,cropWidth:4000,cropHeight:2000}}})}
   photo344.event('applied',{session:stamp-1,rev:testBoxes[0][17]})}""")
  assert ev("$('fire344').disabled")
  ev("photo344.event('applied',{session:sessionTest,rev:testBoxes[0][17]})")
  assert not ev("$('fire344').disabled")
 click('shot344');ev("d=>photo344.event('matrix',d)",matrix);ready4()
 hit('镜头 · 多摄');hit('选择镜头')
 for i in range(1,4):
  p.locator('#tray344 button:not(.lensCard348)').filter(has_text=f'系统 {i}').first.click()
 hit('验证组合 · 4 路');ready4();hit('画幅');hit('主副交换');hit('更多画幅');hit('2.39:1')
 assert ev('testBoxes.map(k=>k[0]).join("")')=='3210'
 hit('画中画');hit('C')
 assert ev("testBoxes.find(k=>k[16])[0]===2")
 hit('专业');hit('全部拍摄工具');hit('触边范围')
 p.locator('[data-field="触边阈值"]').click();hit('接近 245')
 p.locator('[data-field="画面通道"]').click();hit('绿 G')
 assert ev("testBoxes.find(k=>k[0]===2).slice(19).join(',')==='3,245,5,0'")
 hit('风格');hit('自动修复')
 for i in range(20):
  resume();ready4()
  assert ev("testBoxes.length===4&&testBoxes.find(k=>k[0]===2).slice(19).join(',')==='3,245,5,0'&&testBoxes[0][0]===3")
 click('fire344')
 v=ev('shot')
 assert len(v['lanes'])==4 and v['layout']['ratioTitle']=='2.39:1' and v['lanes'][2]['a']['repair347']==dict(high=75,color=70,limit=245)
 assert all(not l['a'].get('repair347') for k,l in enumerate(v['lanes']) if k!=2)
 print("PASS four synthetic lanes, stale session rejected, reordered PiP, selected C repair and channel, 20 event replays")
 ev("photo344.event('failed',{text:'test failure'})")
 matrix['camera']=matrix['camera'][:3];resume()
 assert '原组合未公开' in ev("$('note344').textContent")
 assert ev("JSON.parse(localStorage.getItem('lg344.session347')).lanes.length===4")
 assert not errors,errors
 print('PASS missing route retains requested set')
 b.close()
