"""Usage: python3 audit345.py v344.apk v345.apk. Works on archives, no device access."""
import csv,sys,zipfile,hashlib,json,pathlib,re
from PIL import Image,ImageChops
P=pathlib.Path
D=P('tests/345')
def digest(a):return hashlib.sha256(a).hexdigest()
old,new=map(zipfile.ZipFile,sys.argv[1:])
def resources(apk):return {k:digest(apk.read(k)) for k in apk.namelist() if k.startswith(('assets/','lib/'))}
o,n=resources(old),resources(new)
diff=[k for k in sorted(o.keys()|n.keys()) if o.get(k)!=n.get(k)]
print('asset/lib count before, after, changed:',len(o),len(n),diff[:12])
assert diff==['assets/index.html']
page=new.read('assets/index.html').decode()
assert '关于光屿调色 · 3.4.5' in page and '34500 · frame345' in page
print('index sha256',n[diff[0]])
svg=json.JSONDecoder().raw_decode(page.split('const vectors345=')[1])[0]
assert len(svg)==136 and all(svg.values())
rows=list(csv.reader(next(P('design345').glob('04*/*.csv')).open(encoding='utf-8-sig')))[1:]
print('mapping controls, groups, vectors:',len(rows),len(set(r[0] for r in rows)),len(svg))
with (D/'mapping.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(('目录','控件','设计键','源码','范围','对应矢量','核验范围'))
 for r in rows:
  key=r[2].replace('face:','face_')
  w.writerow([*r[:5],key if key in svg else '', '打包路径可用，未逐控件验收' if key in svg else '手工核对'])
print('unique unmatched',set(r[2] for r in rows if r[2].replace('face:','face_') not in svg))
menu=(D/'new-commands.json').read_bytes()
assert menu==(D/'old-commands.json').read_bytes()
m=json.loads(menu);print('Exact menu labels, IDs, order, click handler types',len(m),sum(len(a['items']) for a in m))
a,b=[Image.open(D/(x+'-editor.png')).convert('RGB').crop((0,206,360,476)) for x in ['old','new']]
print('editor screenshot diff bbox in photo rectangle',ImageChops.difference(a,b).getbbox())
assert a.tobytes()==b.tobytes()
(D/'asset-manifest.json').write_text(json.dumps(n,indent=2))
print('PASS')
