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
 hit('画幅');hit('左右');hit('3:2');hit('裁满画框');click('fire344')
 recipe=ev('shot');assert [l['a']['profile'] for l in recipe['lanes']]==[35,43]
 print('mock GL LUT sizes and composition',ev('grades'),ev('testBoxes'))
 assert len(ev('testBoxes'))==2
 ev("photo344.event('saved',{complete:true,elapsedMs:23})")
 hit('拍摄记录')
 uid='ad24f09d-6eb7-46f8-a721-001ab8923820'
 def capture(r):
  n=r.request.url.split('/')[-1]
  if n=='meta.json':return r.fulfill(json=dict(recipe=recipe,count=2,captureGroupId=uid,A=dict(jpeg='A.jpg',assetId='a'),B=dict(jpeg='B.jpg',assetId='b'),complete=True,elapsedMs=73))
  buf=io.BytesIO();Image.new('RGB',(1200,800),(235,130,80) if n=='A.jpg' else (30,200,100)).save(buf,'JPEG')
  r.fulfill(body=buf.getvalue(),content_type='image/jpeg')
 p.route('https://local.lut.invalid/capture/**',capture)
 ev("id=>photo344.event('album',[{id,complete:true,count:2,time:100}])",uid)
 p.screenshot(path='tests/348/348-album.png',scale='css');hit('查看与编辑');p.wait_for_timeout(550);p.screenshot(path='tests/348/348-review.png',scale='css')
 with p.expect_download() as down:hit('按构图导出')
 im=Image.open(down.value.path());print('layout',im.size,im.getpixel((300,400)),im.getpixel((900,400)))
 assert im.size==(1200,800) and im.getpixel((300,400))!=im.getpixel((900,400))
 hit('独立图层')
 p.wait_for_timeout(1800);print('commit',ev("[$('note344').textContent,$('deck344').hidden,layerState28().layers?.length]"))
 wait("$('deck344').hidden");ready()
 out=ev("""async()=>{const q=await unpackProject(packProject(getRecord()));const z=q.stack28.slice(-2);return z.map(l=>[l.name,l.paste69.file.size,l.paste69.cam344.asset,l.paste69.geo71.dst,l.base.n])}""")
 print('project',out);assert [i[2] for i in out]==['a','b']
 ev("$('undo').click()");ready();assert not ev('layerState28().layers?.some(x=>x.paste69)')
 ev("$('redo').click()");ready();assert ev('layerState28().layers.filter(x=>x.paste69).length')==2
 ev("photo344.style()");p.locator('[data-field="摄影风格"]').click();p.locator('.pickerList348 button').filter(has_text='LG50').click();hit('新建调色图层');ready()
 assert ev("layerState28().layers.at(-1).camera344.a.profile") == 50
 assert not errors,errors
 print('PASS offline dual UI, distinct recipes, project pack/unpack, undo/redo and adjustment')
