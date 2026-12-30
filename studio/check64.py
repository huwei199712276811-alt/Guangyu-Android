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
 # Worker round trip. Use identical 6-layer 33^3 data in old and new pages.
 metrics=ev("""async()=>{
 const w=worker(),entries=[];
 for(let i=0;i<6;i++){
  const p=neutral(),base=identity(33);p.v.ev=(i-2)*.12;p.v.contrast=10-i;
  base.data[300+i]=.29;
  entries.push({id:'l'+i,base,params:p,ref:i%2?neutral():null,visible:true,opacity:87-i,blend:'normal',size:33,type:'cube'})
 }
 const jobs=[],send=(ls)=>runWorker(w,{job:'stack28',layers:ls,selected:'l5',n:33,draft:false});
 const has64=!!window.layerPerf64;
 let last=null;
 // Submit through the real main-thread layer route for 3.3.3.
 const load=async()=>{applyRecord({...getRecord(),stack28:entries,selected28:'l5',params:entries[5].params,base:entries[5].base,ref:entries[5].ref});await latest()};
 await load();
 const timed=async(cmd)=>{
   const start=performance.now();cmd();await latest();
   const t=performance.now()-start;
   if(has64&&layerPerf64.fallback)throw Error(JSON.stringify(layerPerf64));
   const state=layerState28();
   const expected=await send(state.layers);
   if(!compiled||compiled.data.length!==expected.lut.data.length)throw Error('length');
   for(let i=0;i<compiled.data.length;i++)if(compiled.data[i]!==expected.lut.data[i])throw Error('table mismatch '+i+' '+compiled.data[i]+' '+expected.lut.data[i]);
   jobs.push([Math.round(t*10)/10,has64?{...layerPerf64.worker}:null])
 };
 for(let j=0;j<5;j++)await timed(()=>{$('opacity28').oninput({target:{value:51+j}})});
 for(let j=0;j<5;j++)await timed(()=>{params.v.ev=.7+j*.05;requestCompile()});
 await timed(()=>$('undo').click());await timed(()=>$('redo').click());
 const first=layerState28();
 document.querySelectorAll('.layerName28')[2].click();await latest();
 await timed(()=>{params.v.ev=.9;requestCompile()});
 const mid=layerState28();
 for(const i of [0,1,2,4,5])if(JSON.stringify(first.layers[i].params)!==JSON.stringify(mid.layers[i].params))throw Error('sibling changed');
 await timed(()=>{$('blend28').onchange({target:{value:'multiply'}})});
 await timed(()=>$('upLayer28').click());
 await timed(()=>document.querySelectorAll('.layerEye28')[3].click());
 await timed(()=>document.querySelectorAll('.layerEye28')[3].click());
 await timed(()=>$('copyLayer28').click());
 await timed(()=>$('deleteLayer28').click());
 w.terminate();return [jobs,compiled.n]
 }""")
 from statistics import median
 jobs,n=metrics
 print('dimension',n,'rounds',len(jobs))
 for name,cases in [('opacity',jobs[:5]),('grade',jobs[5:10]),('undo',jobs[10:11]),('redo',jobs[11:12]),('mid',jobs[12:13]),('blend',jobs[13:14]),('reorder',jobs[14:15]),('hide',jobs[15:16]),('show',jobs[16:17]),('copy',jobs[17:18]),('delete',jobs[18:])]:
  print(name,[r[0] for r in cases],median(r[0] for r in cases),cases[-1][1])
 assert n==33
 if not os.getenv('OLD'):
  for i,(_,s) in enumerate(jobs[:10]+jobs[12:13]):
   assert s['skip']==(5 if i<10 else 3) and s['mix']==(1 if i<10 else 3)
   assert s['compiled']==s['uploads']==s['downloads']==(0 if i<5 else 1)
 assert not errors,errors
 print('PASS full recomputation matched, sibling parameters preserved')
