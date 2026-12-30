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
 p.on('dialog',lambda d:d.accept('25') if d.type=='prompt' else d.accept())
 p.route('https://local.lut.invalid/**',asset)
 ev=p.evaluate;wait=p.wait_for_function
 def click(k):
  links={'goLooks35': (2, 0)}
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
 old='beta.1' in os.environ.get('APK','')
 D=Path('tests/frames')/('before' if old else 'after');D.mkdir(exist_ok=True)
 im=Image.open('../frame-ref/1000070589.jpg').convert('RGB').resize((1080,2400))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='reference.png',mimeType='image/png',buffer=buf.getvalue()),dict(name='second.png',mimeType='image/png',buffer=secondary.getvalue())]);wait('sourceBitmap25&&!busy')
 p.wait_for_timeout(700)
 def shot(n):p.wait_for_timeout(400);p.screenshot(path=str(D/(n+'.png')))
 for i,style in enumerate(('film','paper')):
  ev("$('openLab37').click()");wait("$('lab37').dataset.ready==='1'")
  if not i:
   p.select_option('#category37','电影负片');p.select_option('#film37','kodak_vision_800t');p.select_option('#paper37','kodak_2383');wait("$('lab37').dataset.ready==='1'")
  else:assert ev("layerState28().layers.at(-1).lab37.frame68.style==='film'")
  click('tab37_7')
  p.locator('#options37 .proofKeys68 button').nth([3,1][i]).click()
  if i:ev("for(let x of ['pad68','bottom68']){$(x).value=$(x).max;$(x).dispatchEvent(new Event('input'))}")
  shot(style+'-lab')
  click('commit37');wait("!$('lab37').open");ready();shot(style+'-main')
  print(style,ev("({layer:layerState28().layers.at(-1).name,frame:layerState28().layers.at(-1).lab37.frame68,zoom:$('zoomValue25').textContent})"))
  if not old:
   assert ev("Math.abs(+$('edge349').dataset.fit-Math.min(($('stage').getBoundingClientRect().width-4)/"+str([1166,1340][i])+",($('stage').getBoundingClientRect().height-Math.min(86,$('stage').getBoundingClientRect().height*.22)-39)/"+str([2518,2822][i])+"))<1e-6")
   click('quickExport');click('png33')
   with p.expect_download(timeout=80000) as d:click('imageExport')
   out=Image.open(d.value.path()).convert('RGBA');print('export',out.size,out.getpixel((1,1)))
   assert out.size==[(1166,2518),(1340,2822)][i]
   assert out.getpixel((1,1))==[(16,16,16,255),(246,243,235,255)][i]
   ev("switchTab('edit')");p.wait_for_timeout(460)
 assert not errors
 if not old:
  ev("$('undo').click()");ready();print('HISTORY',ev("[$('undo').disabled,$('edge349').dataset.shape,layerState28().layers.at(-1).lab37?.frame68,$('caption349').textContent]"));assert ev("$('edge349').dataset.shape==='1166×2518'")
  ev("$('redo').click()");ready();print('HISTORY',ev("[$('undo').disabled,$('edge349').dataset.shape,layerState28().layers.at(-1).lab37?.frame68,$('caption349').textContent]"));assert ev("$('edge349').dataset.shape==='1340×2822'")
  ev("document.querySelector('#layerList28 .layerEye28').click()");ready();assert ev("$('caption349').hidden")
  ev("document.querySelector('#layerList28 .layerEye28').click()");ready();assert ev("!$('caption349').hidden")
  print('undo redo visibility passed')
  ev("navigate(1)");wait('sourceWidth25===510&&!busy');p.wait_for_timeout(480)
  assert ev("$('caption349').hidden")
  ev("navigate(-1)");wait('sourceWidth25===1080&&!busy');p.wait_for_timeout(480)
  assert ev("!$('caption349').hidden")
  click('caption349');wait("$('lab37').open")
  ev("document.querySelector('[data-template=F05]').click()");shot('BH');click('dismiss37')
  assert ev("!$('caption349').hidden&&$('edge349').dataset.shape==='1340×2822'")
  print('navigation and cancel passed')
  ev("saveSession62()");p.reload();wait('window.init31&&!busy&&!status62().loading')
  if not ev('sourceBitmap25!=null'):ev("$('resume62').click()")
  wait("sourceWidth25===1080&&!busy&&!$('caption349').hidden")
  print('restart', ev("$('caption349').innerText"))
  assert ev("$('edge349').dataset.shape==='1340×2822'")
  assert not errors
