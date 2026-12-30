from pathlib import Path
import re,csv,hashlib,zipfile,io,json
from PIL import Image,ImageDraw
d=Path('tests/351');ref=Path('tests/348/reference')
m=next(Path('../upload').glob('*最终标准化*'),d/'master.txt')
raw=m.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
assert len(raw)==320449 and sha(raw)=='837898302579fa7020e6354ee6f6d42ba53f8a7a999567c752d87579434dc04a'
assert (ref/'stages.txt').read_bytes() in raw and len((ref/'stages.txt').read_bytes())==279987
(d/'master.txt').write_bytes(raw)
lines=raw.decode('utf-8-sig').splitlines()
old=Path('tests/350/master.tsv').read_text().splitlines()
assert len(old)==len(lines)==1677
for n,s in enumerate(lines,1):assert old[n-1].split('\t',2)==[str(n),sha(s.encode()),s]
with zipfile.ZipFile(ref/'brief.zip') as z:
 pics=[]
 with (d/'inputs.csv').open('w',encoding='utf-8-sig') as out:
  w=csv.writer(out);w.writerow(['文件','字节','SHA256','解码尺寸'])
  for f,size,h in list(csv.reader(z.read('文件清单_SHA256.csv').decode('utf-8-sig').splitlines()))[1:]:
   dat=z.read(f);assert len(dat)==int(size) and sha(dat)==h
   dim=''
   if f.lower().endswith(('.png','.jpg','.jpeg','.webp')):
    im=Image.open(io.BytesIO(dat));im.load();dim=str(im.size);im.thumbnail((100,124));pics.append((Path(f).name.split('_')[0],im.convert('RGB')))
   w.writerow([f,size,h,dim])
 tile=Image.new('RGB',(1100,146*((len(pics)+9)//10)),'#505050');dr=ImageDraw.Draw(tile)
 for i,(name,im) in enumerate(pics):
  x=i%10*110;y=i//10*146;tile.paste(im,(x,y));dr.text((x,y+125),name[:10],fill='white')
 tile.save(d/'refs.jpg',quality=82)
print('decoded',len(pics))
design=list(csv.reader(next(ref.glob('*全部*csv')).read_text(encoding='utf-8-sig').splitlines()))[1:]
ctrl=list(csv.reader(next(ref.glob('*117*csv')).read_text(encoding='utf-8-sig').splitlines()))[1:]
panels='render lenses lenses render render hardware hardware hardware hardware hardware instrument layoutTools layoutTools boxes347 pipState347 creative creative creative drawAlbum outputTools diagnose'.split()
labels='fire mirrors350 render wheel350 focus350 hardware hardware instrument fire remember pins350 outputSize choose configure showMount349 configure crop350'.split()
ch=[3,17,17,13,12,12,4,10,4,4,12,7,8]
q=[3,4,5,1,2,17,9,12]
groups=[(1587,1),(1592,2),(1597,3),(1601,4),(1605,5),(1609,6),(1613,7),(1617,8),(1621,9),(1625,10),(1629,11),(1633,12),(1637,13),(1641,14),(1645,15),(1649,16),(1663,17)]
sec='';D=0;key='';part='';output=[]
for i,s in enumerate(lines,1):
 t=s.strip()
 if re.match('^(第.{1,4}[章篇部]|【|附录|[一二三四五六七八九]、)',t):sec=t[:60]
 dm=re.match(r'D(\d\d)(-\d+)?',t)
 if dm and 117<=i<406:D=int(dm[1])
 if i in (406,591,876,1226,1354,1476):D=0
 c=0;key='';method='';expected='';params='';src=''
 if not t:continue
 if i in [1226,1358]:key='表头'
 elif 1227<=i<=1353:
  r=design[i-1227];assert next(csv.reader([s]))==r
  key=r[0];D=int(key[1:3]);params=r[3];expected=r[4];src=r[6]
 elif 1359<=i<=1475 or 474<=i<=590:
  j=i-(1359 if i>=1359 else 474);r=ctrl[j];key='CTRL%03d'%(j+1);D=int(r[3].split()[0][1:]);params=r[5];expected=r[8];src=r[4]
  if i>=1359:assert next(csv.reader([s]))==r,(i,key)
  else:assert s.split('｜')[2]==r[1],(i,key)
 elif i in [1354,1476,591]:D=0
 elif 117<=i<406 and dm and dm[2]:
  key=dm[0];r=next((r for r in design if r[0]==key),None)
  if r:params=r[3];expected=r[4];src=r[6]
 elif 422<=i<=471:key='LG%02d'%(i-421);method='creative';params=json.dumps(json.load(open('looks344.json'))[i-422],ensure_ascii=False)
 elif 81<=i<=93:key='REQ%02d'%(i-80);c=ch[i-81]
 elif i>=1587:c=next(v for a,v in reversed(groups) if i>=a);key=('T' if t.startswith(('T','验收T')) or 1672<=i<=1676 else 'C')+'%02d'%c
 elif 1479<=i<=1580:key='G4'
 elif i in range(7,22,2):key=t[:3];c=q[(i-7)//2]
 elif 611<=i<=678:c=next(v for a,v in [(671,4),(661,4),(652,8),(642,13),(633,17),(611,13)] if i>=a)
 elif 706<=i<=875:
  if re.search(r'D\d\d',t):D=int(re.search(r'D(\d\d)',t)[1])
 elif 884<=i<=1225:
  match=re.match(r'([RED]\d\d)',t)
  if match:part=match[1]
  key=part
 if 1178<=i<=1225: key="参考"
 if D and D<=21:
  method=panels[D-1];key=key or 'D%02d'%D;c=[3,4,13,9,12,6,6,5,6,7,8,17,2,13,13,7,7,7,12,12,14][D-1]
 if c and not method:method=labels[c-1]
 if not key:key='C%02d'%c if c else '原文'
 clauses=[t] if (1226<=i<=1475 or 'https://' in t or '｜' in t and t.startswith('D')) else re.split('(?<=[。；])',t)
 assert ''.join(clauses)==t
 for j,item in enumerate(clauses,1):
  if item:output.append([i,j,sec,key,c,method,item,params,expected,src])
with (d/'requirements.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['原文行','分句','章','关联ID','C','查找函数','原文','参数','预期','参考']);w.writerows(output)
print(len(lines),len(output),len(set(a[0] for a in output)))
