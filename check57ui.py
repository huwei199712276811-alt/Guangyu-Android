from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import io,os,zipfile
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,accept_downloads=True)
 p.set_default_timeout(180000)
 errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,e.stack[:300])))
 p.on('console',lambda e:print('notice',e.text[:180]) if '降级' in e.text or e.type=='error' else None)
 p.on('dialog',lambda d:d.accept())
 z=zipfile.ZipFile('build/LUT-Studio-3.3.3.apk')
 def asset(r):
  f=r.request.url.split('.invalid/')[-1];data=z.read('assets/'+f)
  assert data==(root/'assets'/f).read_bytes()
  r.fulfill(body=data,content_type={'html':'text/html; charset=UTF-8','mjs':'text/javascript','js':'text/javascript','wasm':'application/wasm','tflite':'application/octet-stream','task':'application/octet-stream','bin':'application/octet-stream'}[f.split('.')[-1]])
 p.route('https://local.lut.invalid/**',asset)
 ev=p.evaluate;wait=p.wait_for_function
 def click(k):p.locator('#'+k).click(timeout=12000)
 def btn(k):return p.locator('[data-a="'+k+'"]')
 def tap(k):btn(k).click(timeout=10000)
 def ready():wait("$('person36').open&&!$('tools36').hidden&&!$('person36').classList.contains('working38')")
 def center():
  if ev("$('audit48').hidden"):click('count48')
  click('train51')
  wait("document.querySelector('#center56 [data-a=list]') && !document.querySelector('#center56 [data-a=list]').disabled")
 def state():
  p.wait_for_timeout(160)
  wait("!document.querySelector('#center56 [data-a=list]').disabled",timeout=30000)
  out=btn('status').inner_text()
  print(out)
  assert '操作失败' not in out
  return out
 def status():return ev("$('times48').textContent")
 from testbridge import attach;attach(p)
 p.goto('https://local.lut.invalid/index.html');wait('window.init31&&!busy')
 try:
  with p.expect_file_chooser() as fc:click('batch34')
  buf=io.BytesIO();Image.open(os.environ['PORTRAIT']).crop((0,277,691,737)).save(buf,'PNG')
  fc.value.set_files(dict(name='portrait.png',mimeType='image/png',buffer=buf.getvalue()));wait('sourceBitmap25&&!busy')
  click('direct38');ready()
  click('count48');click('mode57');assert ev("localStorage.quality57==='fast'")
  click('mode57');assert ev("localStorage.quality57==='detail'")
  click('collapse48');click('parts38');ready();print(status())
  assert '场景模型 已参与' in status()
  assert '场景分区 1' in status() and '相对深度 1' in status()
  click('count48');click('preview57');p.wait_for_timeout(300);p.screenshot(path='build/preview.png')
  for k in range(5):
   p.locator('#chips57 button').nth(k).click()
   n=ev('''()=>{const c=$('channel57');return new Set(c.getContext('2d').getImageData(0,0,c.width,c.height).data.filter((v,i)=>i%4===0)).size}''')
   print('preview',k,n);assert n>1
  click('mode57');ready();assert '快速模式' in ev("$('mobileState57').textContent");print(status())
  prior=status().split('次 ·')[0];click('count48');click('mode57');ready();print(status())
  assert prior==status().split('次 ·')[0] and '复用部分缓存' in status()
  assert '场景分区 1' in status() and '相对深度 1' in status()
  center()
  assert btn('list').locator('option').count()==0
  tap('current');state();assert btn('list').locator('option').count()==1
  tap('delete');state();tap('close');p.wait_for_timeout(350);center()
  assert btn('list').locator('option').count()==0
  tap('current');state()
  p.screenshot(path='build/train.png')
  for width in [320,360,430]:
   p.set_viewport_size({'width':width,'height':740})
   for k in ['label','fit','model']:
    tap(k+'Page')
    assert ev("()=>{let d=$('center56');return d.scrollWidth<=d.clientWidth+2}")
  p.set_viewport_size({'width':360,'height':740})
  p.screenshot(path='build/models.png')
  tap('verify');assert state().count('SHA256通过')==7
  assert '电脑' not in p.locator('#center56').inner_text()
  tap('scene')
  tap('labelPage')
  for n in range(3):
   im=Image.new('RGB',(160,100),(10+n,230,20));im.paste((245,30+n,18),(80,0,160,100))
   buf=io.BytesIO();im.save(buf,'PNG')
   with p.expect_file_chooser() as ch:tap('import')
   ch.value.set_files(dict(name='sample%d.png'%n,mimeType='image/png',buffer=buf.getvalue()))
   state();btn('group').fill('group%d'%n)
   def stroke(x,k):
    tap(k);p.locator('#center56 canvas').click(position={'x':x,'y':51},timeout=5000)
   stroke(120,'person');tap('undo');stroke(120,'person');stroke(40,'other')
   tap('save');assert '已保存' in state()
  tap('fitPage');tap('train');assert '达到初步门槛' in state()
  assert ev("JSON.parse(localStorage.candidate51).weights.length===88")
  tap('activate');assert '已启用' in state()
  tap('close');p.wait_for_timeout(300);ready();print(status())
  assert '个人训练适配器参与' in status() and '场景模型 已关闭' in status()
  assert not errors
  print('PASS APK real photo + five channel views and quick/detail switching + manual annotation + 88 features + adapter recalculation + UI widths')
 finally:
  p.screenshot(path='build/finalui.png');b.close()
