# Equivalent synthetic CFA test without tifffile. A minimal uncompressed, single-strip DNG.
import struct,io,numpy as np
buf=io.BytesIO()
arr=(np.indices((240,320))[1].astype('<u2')*11+150)
tags=[(256,4,[320]),(257,4,[240]),(258,3,[16]),(259,3,[1]),(262,3,[32803]),(271,2,b'GY\0'),(272,2,b'LUT Bayer\0'),(273,4,[4096]),(274,3,[1]),(277,3,[1]),(278,4,[240]),(279,4,[arr.nbytes]),(284,3,[1]),(33421,3,[2,2]),(33422,1,[0,1,1,2]),(50706,1,[1,4,0,0]),(50707,1,[1,1,0,0]),(50708,2,b'LUT Bayer\0'),(50717,4,[4095]),(50721,10,[j for i in range(9) for j in (int(i%4==0),1)]),(50778,3,[21])]
buf.write(b'II*\0'+struct.pack('<IH',8,len(tags)))
ext=bytearray()
for k,t,v in tags:
 n=len(v)//(2 if t==10 else 1)
 d=v if t==2 else struct.pack('<'+{1:'B',3:'H',4:'I',10:'i'}[t]*len(v),*v)
 if len(d)>4:
  pos=14+len(tags)*12+len(ext)
  ext.extend(d);ext.extend(bytes(len(ext)%2));d=struct.pack('<I',pos)
 buf.write(struct.pack('<HHI4s',k,t,n,d))
buf.write(bytes(4)+ext);buf.write(bytes(4096-buf.tell()));buf.write(arr.tobytes())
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
 ev("""async bytes=>{let f=new File([new Uint8Array(bytes)],'sensor.dng');window.bayer68=await decode(f)}""",list(buf.getvalue()))
 data=ev("""()=>{let c=document.createElement('canvas');c.width=320;c.height=240;let g=c.getContext('2d');g.drawImage(bayer68,0,0);return [bayer68.width,bayer68.height,g.getImageData(20,100,1,1).data[0],g.getImageData(300,100,1,1).data[0]]}""")
 print('DNG width height and gray ramp',data)
 assert data[:2]==[320,240] and data[3]>data[2]+50 and not errors
