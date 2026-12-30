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
 im=Image.new('RGB',(1200,800),(173,53,110))
 im.paste((45,240,95),(600,0,1200,800))
 buf=io.BytesIO();im.save(buf,'JPEG',quality=91)
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='channels.jpg',mimeType='image/jpeg',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 click('goLooks35');p.locator('#swatches35 .look35').nth(1).click();ready()
 ev('document.getElementById("zoom10025").click()')
 p.wait_for_timeout(280)
 r=ev("""async()=>{
 const el=$('stage'),b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 const send=(a,type,pointerId,d=0)=>a.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId,clientX:x+d,clientY:y,cancelable:true,bubbles:true}));
 const eye=$('holdBefore'),c=$('original68'),tick=()=>new Promise(ok=>requestAnimationFrame(ok));
 const rows=[];
 for(let i=0;i<3;i++){
  send(el,'pointerdown',51,-85);send(el,'pointerdown',52,85);
  send(el,'pointermove',51,-58+i*6);send(el,'pointermove',52,88+i*8);
  await tick();send(el,'pointerup',51,-58+i*6);send(el,'pointerup',52,88+i*8);
  const prev=JSON.stringify([view25,mode]);send(eye,'pointerdown',43);
  const g=c.getContext('2d'),data=g.getImageData(0,Math.round(c.height/2),c.width,1).data;
  let edge=-1;
  for(let k=0;k<c.width;k++)if(data[4*k+1]>190){edge=k;break}
  const expected=c.width*(.5+view25.panX/b.width);
  const diff=Math.abs(edge-expected),show=c.style.display;
  if(i<2)send(eye,i?'pointercancel':'pointerup',43);else window.dispatchEvent(new Event('blur'));
  rows.push([view25.scale,diff,show,c.style.display,prev===JSON.stringify([view25,mode])]);await tick()
 }
 return rows
 }""")
 print('eye [scale, pixel delta, hold, release, stable]',r)
 assert len(set(v[0] for v in r))>=2 and all(v[1]<3 and v[2:]==['block','none',True] for v in r)
 p.wait_for_timeout(800)
 ev("$('openLab37').click()");wait("$('lab37').dataset.ready==='1'");ev("$('tab37_6').click()")
 wait("document.querySelectorAll('.strip68 canvas[data-ok]').length===8")
 print('8 proofs complete')
 ev("Array.from(document.querySelectorAll('#options37 button')).find(x=>x.textContent==='包围曝光').click()")
 wait("document.querySelectorAll('.strip68 canvas[data-ok]').length===7")
 ev("$('tab37_7').click();document.querySelectorAll('#options37 .proofKeys68 button')[3].click();$('commit37').click()")
 wait("!$('lab37').open");ready()
 print('border',ev("layerState28().layers.at(-1).lab37.frame68"))
 click('quickExport');click('png33')
 with p.expect_download(timeout=35000) as d:click('imageExport')
 im=Image.open(d.value.path()).convert('RGB')
 print('output',im.size,im.getpixel((3,3)),im.getpixel((300,400)))
 assert im.size==(1264,888) and max(im.getpixel((3,3)))<90
 assert not errors
 print('PASS eye after three pinches, up/cancel/blur, proofs and full resolution frame export')
