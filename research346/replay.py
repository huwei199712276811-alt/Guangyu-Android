"""No pictures stored. Real JPEG downsample paired with synthetic Camera2 state; no cross-device claim."""
import sys,io,json,hashlib,zipfile,subprocess
from PIL import Image
record=json.load(open("tests/346/PHOTO.json"))
z=zipfile.ZipFile(sys.argv[1]);data=[]
for r in record['photos']:
 image=z.read(r['file']);assert hashlib.sha256(image).hexdigest()==r['sha256']
 im=Image.open(io.BytesIO(image));im.draft('RGB',(192,144))
 data.append(im.resize((96,72),Image.Resampling.BICUBIC).convert('RGBA').tobytes())
js="""
const C=require('./color344.js')(),S=require('./sensor346.js')(require('./camera346.json'),C),buf=require('fs').readFileSync(0);
const rows=[];
for(let i=0;i<35;i++){
 const d=buf.subarray(i*27648,(i+1)*27648),m=C.stats(d,96),s=S.analyze(d,m,{key:'REPLAY',awbMode:1});
 const a={profile:0,haze:'auto'},grid=S.grid(33,null,a,m,s);
 if(!grid.every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error('range');
 let changed=0,peak=0,clipped=0;
 for(let j=0;j<d.length;j+=4){
  const v=[d[j],d[j+1],d[j+2]].map(x=>C.lin(x/255)),t=S.pixel(v,s,m,a);
  for(let k=0;k<3;k++){
   const y=Math.round(C.enc(t[k])*255),x=d[j+k];if(x!==y)changed++;peak=Math.max(peak,Math.abs(y-x));
   if(x>0&&x<255&&(y===0||y===255))clipped++
  }
 }
 rows.push({id:i+1,state:s,changed,peak,clipped})
}
console.log(JSON.stringify(rows))
"""
rows=json.loads(subprocess.check_output(['node','-e',js],input=b''.join(data)))
json.dump(dict(scope='Real PHOTO 96x72 host replay; hypothetical auto WB; reset between images. Not device capture or fitted color accuracy.',rows=rows),open('tests/346/replay.json','w'),indent=1)
from collections import Counter
print(Counter(r['state']['scene'] for r in rows),sum(r['changed']>0 for r in rows),sum(r['clipped'] for r in rows),max(r['peak'] for r in rows))
