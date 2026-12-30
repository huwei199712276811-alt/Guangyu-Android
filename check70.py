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
 def click(k):
  links={'mode70_0': (6, 0), 'mode70_3': (6, 2)}
  if k in links and p.locator('#cat75_8').is_visible():
   group,cmd=links[k]
   p.locator(f'#cat75_{group}').click()
   p.locator(f'#cmd75_{group}_{cmd}').click()
  else:p.locator('#'+k).click()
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
 p.wait_for_timeout(750)
 ev("""()=>{window.Cutout65={
 search70(id,k,q,w,h){window.task70=[id,k,q,w,h];return true},
 begin(id){window.crop70=id;return true},webTools69(k){window.site70=k;return true},
 part(){return true},panel(){return true},cancel(){},take(id,i){return btoa(data70.slice(i,i+98304))}
 };const c=document.createElement('canvas');c.width=80;c.height=120;
 const t=c.getContext('2d');t.fillStyle='#0044ff';t.fillRect(0,0,80,120);window.data70=atob(c.toDataURL('image/png').split(',')[1])}""")
 click('more32');p.get_by_text('模式选项',exact=True).first.click()
 p.locator('#sheet32 button[title="以图搜图"]').click()
 assert ev("$('find69').getAttribute('aria-pressed')==='true'&&$('sites69').firstChild.dataset.site==='pinterest'")
 click('go69');wait('window.crop70>0');assert ev("site70==='pinterest'&&!window.task70")
 click('exit69');p.wait_for_timeout(500)
 ev("window.crop70=0;window.site70=null")
 click('mode70_0');p.locator('[data-site=web]').click();p.fill('#query70','http://example.org');click('go69')
 assert ev("!window.task70&&$('status69').textContent.includes('HTTPS')")
 p.fill('#query70','https://example.org/images');click('go69');wait("window.task70")
 assert ev("task70[1]==='web'&&!window.crop70")
 click('local69');p.wait_for_timeout(300);click('exit69');p.wait_for_timeout(350)
 click('mode70_3');assert ev("!$('query70').hidden&&$('limit69').hidden&&$('text70').getAttribute('aria-pressed')==='true'")
 for site in ['bing','yandex','unsplash','pinterest']:p.locator('[data-site='+site+']').click()
 p.fill('#query70','天空 & #x+');p.locator('#query70').blur();p.screenshot(path='build/material.png')
 print('layout',ev("[$('node69').clientWidth,$('node69').scrollWidth,$('node69').scrollHeight,$('node69').clientHeight]"))
 assert ev("$('node69').scrollWidth<=$('node69').clientWidth")
 p.select_option('#fit69','contain');click('go69');wait("task70[1]==='pinterest'")
 print('search',ev('task70'))
 assert ev("task70[2]==='天空 & #x+'&&task70[3]===840&&task70[4]===540&&!window.crop70&&!window.site70")
 ev("return65(task70[0],200,data70.length);return65(task70[0],200,data70.length)")
 wait("!$('node69').open");ready()
 assert ev("layerState28().layers.filter(l=>l.paste69).length===1")
 print(ev("layerState28().layers.map(l=>l.name)"))
 assert ev("""async()=>{const layer=(await unpackProject(packProject(getRecord()))).stack28.at(-1);
 return layer.name.startsWith('Pinterest')&&layer.paste69.fit==='contain'&&layer.paste69.file.size===data70.length&&layer.paste69.roi.join()==='280,180,840,540'}""")
 click('quickExport');click('png33')
 with p.expect_download(timeout=35000) as d:click('imageExport')
 out=Image.open(d.value.path()).convert('RGB')
 assert out.getpixel((700,370))[2]>240 and out.getpixel((320,370))[2]<100
 assert not errors
 print('PASS mode menu, Pinterest crop route, private keyword route, custom URL, duplicate ignored, project and contained PNG')
