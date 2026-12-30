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
 print(ev("""async()=>{
 const orig=worker(),rows=[];let count=0,high=0;
 for(let i=0;i<4;i++){
  const p=neutral(),b=identity(65);b.name='same-name.cube';b.data[12+i]=.6;
  rows.push({id:'q'+i,params:p,base:b,size:65,opacity:85-i,blend:'normal',type:'cube',visible:true})
 }
 const load=async()=>{
  applyRecord({...getRecord(),size:65,stack28:rows,selected28:'q3',params:rows[3].params,base:rows[3].base});
  await latest()
 };
 const test=async()=>{
  const s=layerPerf64.worker;
  if(!s||layerPerf64.fallback||s.bytes>33554432)throw Error(JSON.stringify(layerPerf64));
  high=Math.max(high,s.bytes);
  const r=await runWorker(orig,{job:'stack28',layers:layerState28().layers,selected:'q3',n:65,draft:false});
  if(compiled.n!==65||!compiled.data.every((v,i)=>v===r.lut.data[i]))throw Error('65 mismatch '+count);
  count++;return s
 };
 await load();await test();
 $('opacity28').oninput({target:{value:77}});await latest();
 const top=await test();if(top.skip!==3||top.compiled!==0)throw Error('65 miss');
 // New object, same ID and file name, different samples.
 rows[1].base=identity(65);rows[1].base.name='same-name.cube';rows[1].base.data[250]=.834;
 await load();const changed=await test();
 if(changed.compiled!==1||changed.skip!==0)throw Error('unexpected eviction '+JSON.stringify(changed));
 for(let i=0;i<4;i++){params.v.ev=i*.05+.1;requestCompile();await latest();await test()}
 for(let i=0;i<12;i++){params.v.ev=.3+i*.04;requestCompile()}
 await latest();await test();
 orig.terminate();return {count,high,top,changed,final:layerPerf64.worker}
 }"""))
 assert not errors
 print('PASS 65^3 replacement with same name, eviction, burst edits and full equivalence')
