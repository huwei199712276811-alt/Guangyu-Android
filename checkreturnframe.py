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
 click('shot344');ev("d=>photo344.event('matrix',d)",matrix)
 hit('镜头 · 多摄');hit('0 + 1')
 ev("""()=>{photo344.event('ready',{shared:false,lanes:testL.map(l=>({...l,turn:0,preview:l.size}))});for(let lane of [0,1])photo344.event('meter',{lane,data:btoa('x'.repeat(96*72*4)),ms:100})}""")
 wait('grades[1]&&grades[0]')
 assert ev('grades')==[143748,143748]
 hit('专业');hit('手动曝光');hit('风格');p.locator('[data-field="摄影风格"]').click();p.locator('.pickerList348 button').filter(has_text='LG35').click()
 hit('B');p.locator('[data-field="摄影风格"]').click();p.locator('.pickerList348 button').filter(has_text='LG43').click()
 hit('画幅');hit('左右');hit('3:2');hit('裁满画框');hit('片边');p.locator('[data-mount=film]').click();hit('完成并收起');p.wait_for_timeout(240);click('fire344')
 recipe=ev('shot');assert [l['a']['profile'] for l in recipe['lanes']]==[35,43]
 print('mock GL LUT sizes and composition',ev('grades'),ev('testBoxes'))
 assert len(ev('testBoxes'))==2
 ev("photo344.event('saved',{complete:true,elapsedMs:23})")
 hit('拍摄记录')
 high=os.getenv('LARGE_METER')=='1'
 size=(6528,3264) if high else (1200,800)
 if high:
  recipe['layout'].update(mode='tb',aspect=1,ratioTitle='1:1',split=.5)
  for lane in recipe['lanes']:lane.update(size='6528x3264',fit='cover')
 downloads=[];p.on('download',lambda d:downloads.append(d.suggested_filename))
 uid='ad24f09d-6eb7-46f8-a721-001ab8923820'
 def capture(r):
  n=r.request.url.split('/')[-1]
  if n=='meta.json':return r.fulfill(json=dict(recipe=recipe,count=2,captureGroupId=uid,A=dict(jpeg='A.jpg',assetId='a'),B=dict(jpeg='B.jpg',assetId='b'),complete=True,elapsedMs=73))
  buf=io.BytesIO();Image.new('RGB',size,(235,130,80) if n=='A.jpg' else (30,200,100)).save(buf,'JPEG')
  r.fulfill(body=buf.getvalue(),content_type='image/jpeg')
 p.route('https://local.lut.invalid/capture/**',capture)
 ev("id=>photo344.event('album',[{id,complete:true,count:2,time:100}])",uid)
 if not high:p.screenshot(path='tests/frames/returned-album.png',scale='css')
 hit('查看与编辑');p.wait_for_timeout(550)
 if not high:p.screenshot(path='tests/frames/returned-review.png',scale='css')
 wait("!!$('stillMeter345')")
 hit('当前路成片直方图')
 def verify(n):
  wait(f"$('riskReport348')?.dataset.total==='{n}'&&!$('stillMeter345').hidden",timeout=120000)
  info=ev("$('riskReport348').textContent")
  assert '端点 255' in info and '临界 245' in info and info.count(str(n)+' 有效')==2,info
  assert ev("$('stillMeter345').width")>0 and not errors and not downloads
  print(info)
 verify(size[0]*size[1])
 if high:
  hit('合成成片直方图');wait("!!$('abort347')")
  hit('取消统计');wait("!$('abort347')");assert ev("$('stillMeter345').hidden")
  hit('合成成片直方图');verify(6528**2)
  assert ev("$('riskReport348').textContent.startsWith('合成 · 6528 × 6528')")
  print('PASS cancel/retry and full 42,614,784-pixel pre-encode composition, no downloads')
 else:
  print('PASS 1200x800 full first-lane sRGB output; fixture only')
  hit('B');hit('风格');hit('自动修复');hit('反相负片');hit('输出');hit('独立图层')
  wait("sourceBitmap25&&!busy&&layerState28().layers.at(-1)?.paste69?.cam344?.pipeline348===1");ready()
  assert ev("layerState28().layers.at(-1).photoFrame349.style==='film'&&!$('caption349').hidden")
  ev("$('caption349').click()")
  p.locator('.frameDialog349 [data-mount=black]').click()
  p.locator('.frameDialog349').get_by_text('保存片边').click();ready()
  assert ev("layerState28().layers.at(-1).photoFrame349.style==='black'")
  print('preserved and edited camera frame without baking')
  print('editor',ev('layerState28().layers.map(l=>l.name)'))
  assert ev("layerState28().layers.at(-1).paste69.cam344.lane.a.repair347.high===75&&layerState28().layers.at(-1).paste69.cam344.lane.a.negative===1")
  assert ev("layerState28().layers.filter(l=>l.paste69?.cam344).length===2&&!layerState28().layers.some(l=>l.repair47)")
  if not p.locator('#switchRepair348').is_visible():click('layers40')
  click('switchRepair348');ready()
  assert ev("layerState28().layers.at(-1).paste69.cam344.bypassed348&&$('high47').disabled")
  click('switchRepair348');ready()
  click('range47');ready()
  assert ev("layerState28().layers.at(-1).paste69.cam344.lane.a.repair347.limit===245")
  ev("""()=>{const e=$('high47');e.value=33;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))}""");ready()
  assert ev("layerState28().layers.at(-1).paste69.cam344.lane.a.repair347.high===33")
  ev("$('undo').click()");ready();assert ev('layerState28().layers.at(-1).paste69.cam344.lane.a.repair347.high===75')
  ev("$('redo').click()");ready();assert ev('layerState28().layers.at(-1).paste69.cam344.lane.a.repair347.high===33')
  assert ev("""async()=>{const data=await unpackProject(packProject(getRecord()));
    const camera=data.stack28.filter(l=>l.paste69?.cam344).map(l=>l.paste69.cam344);
    return data.stack28.at(-1).photoFrame349.style==="black"&&camera.length===2&&!camera[0].lane.a.repair347&&camera[1].lane.a.repair347.high===33&&camera[1].lane.a.negative===1}""")
  assert not errors,errors
  print('PASS isolated post-capture layers, bypass, threshold, strength, undo, redo and project round trip')
