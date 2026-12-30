import os,tempfile
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
from pathlib import Path
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 page=b.new_page();page.add_script_tag(path='jpeg347.js')
 page.on('download',lambda d:d.save_as(Path(tmp,d.suggested_filename)))
 page.evaluate("""async()=>{
 let w=6528,h=6528,a=writer347(w,h),c=document.createElement('canvas'),g=c.getContext('2d');c.width=w;
 function save(b,name){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click()}
 for(let y=0;y<h;y+=256){
 c.height=Math.min(256,h-y);
 let fill=g.createLinearGradient(0,-y,w,h-y);fill.addColorStop(0,'#fa8041');fill.addColorStop(1,'#327bfc');g.fillStyle=fill;g.fillRect(0,0,w,c.height);
 for(let k=0;k<w;k+=127){g.fillStyle=k%2?'#223760':'white';g.fillRect(k,0,12,c.height);g.fillText('光屿 '+y,k+22,50)}
 let blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.98));a.add(new Uint8Array(await blob.arrayBuffer()));
 if(y<512||y+256>=h)save(blob,y+'.jpg')
 }
 save(a.finish(),'out.jpg')
 }""")
 for _ in range(150):
  if Path(tmp,'out.jpg').exists() and Path(tmp,'out.jpg').stat().st_size>0:page.wait_for_timeout(500);break
  page.wait_for_timeout(80)
 im=Image.open(Path(tmp,'out.jpg'));im.load();assert im.size==(6528,6528)
 print('Chromium baseline .98 → restart JPEG → Pillow full decode',im.size,'bytes',Path(tmp,'out.jpg').stat().st_size)
 for y in [0,256,6400]:
  ref=Image.open(Path(tmp,f'{y}.jpg'));diff=ImageChops.difference(im.crop((0,y,6528,y+ref.height)),ref)
  print(y,'max diff per channel',diff.getextrema(),'difference box',diff.getbbox());assert diff.crop((0,2,6528,ref.height-2)).getbbox()==None
 b.close()
