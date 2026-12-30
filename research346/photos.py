"""Authorized original archive only. Run at project root."""
import sys,io,struct,hashlib,zipfile,json,collections,pathlib,numpy as np
from PIL import Image
p=pathlib.Path(sys.argv[1]);sha=lambda b:hashlib.sha256(b).hexdigest()
assert p.name=='(原片).zip' and p.stat().st_size==222445842
digest=sha(p.read_bytes());assert digest=='07353a0f029324b934692970b4c332b55c66c7e3a1904be366f54cf3c35ec6fc'
z=zipfile.ZipFile(p)
assert len(z.infolist())==35 and set(z.namelist())=={f'{i}.JPG' for i in range(1,36)}
rows=[]
def stats(im):
 im.draft('RGB',(1536,1536));im.thumbnail((768,768),Image.Resampling.BICUBIC)
 a=np.asarray(im).reshape(-1,3).astype(float);x=a/255
 y=x@[.2126,.7152,.0722]
 rgb=np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
 xyz=rgb@np.array([[.4124564,.3575761,.1804375],[.2126729,.7151522,.072175],[.0193339,.119192,.9503041]]).T/[.95047,1,1.08883]
 d=6/29;X,Y,Z=np.where(xyz>d**3,np.cbrt(xyz),xyz/(3*d*d)+4/29).T
 L=116*Y-16;A=500*(X-Y);B=200*(Y-Z);C=np.hypot(A,B)
 v=x.max(1);u=x.min(1);diff=np.maximum(v-u,1e-9);s=(v-u)/np.maximum(v,1e-9)
 r,g,b=x.T;h=60*(np.where(v==r,(g-b)/diff,np.where(v==g,2+(b-r)/diff,4+(r-g)/diff))%6)
 proxies={}
 for key,m in {'bright':(C<12)&(L>85),'dark':(C<12)&(L<20),'orange':(h<=55)&(s>.25),'green':(h>=65)&(h<=155)&(s>.25),'cyan':(h>=170)&(h<=250)&(s>.25)}.items():
  if m.sum()>=256:proxies[key]=[int(m.sum())]+[float(np.median(t[m])) for t in (L,A,B,C,h,s)]
 return dict(sample_size=im.size,percentiles=np.percentile([L,y,C,s],[5,25,50,75,95],axis=1).T.tolist(),clipping_pct=[100*float(t.mean()) for t in (a.max(1)<=4,a.min(1)>=251,a.max(1)>=254)],proxy=proxies)
for j in range(1,36):
 name=f'{j}.JPG';data=z.read(name);im=Image.open(io.BytesIO(data))
 ex=im.getexif();e=ex.get_ifd(34665);m=e[37500];t=im.info['exif'][6:]
 assert (im.format,im.mode,ex[271],ex[272],e[40961],im.info.get('icc_profile'))==('JPEG','RGB','Canon','Canon EOS 5D Mark III',1,None)
 o='<' if t[:2]==b'II' else '>';fields={}
 for i in range(struct.unpack_from(o+'H',m)[0]):
  k,f,n,pos=struct.unpack_from(o+'HHII',m,2+12*i)
  if k in [1,160]:
   assert f==3
   fields[k]=struct.unpack_from(o+str(n)+'h',t,pos)
 a,b=fields[1],fields[160];assert (a[13],a[14],b[1],b[10])==(-4,3,0,129)
 rows.append(dict(id=f'PHOTO-{j:02}',file=name,sha256=sha(data),exif_sha256=sha(im.info['exif']),size=im.size,make=ex[271],model=ex[272],orientation=ex.get(274),colorSpace=e[40961],icc=False,mm=float(e[37386]),f=float(e[33437]),iso=e[34855],seconds=float(e[33434]),contrast=a[13],sat=a[14],tone=b[1],sharp_raw_untrusted=b[2],WB_raw=b[8],K=b[9],style=b[10],AB=b[12],GM=b[13],**stats(im)))
counts={k:dict(collections.Counter(r[k] for r in rows)) for k in ['K','AB','GM','WB_raw']}
assert counts==dict(K={6700:1,6900:10,7100:1,7300:14,8100:9},AB={-8:12,-6:3,-5:20},GM={4:3,5:6,6:4,7:22},WB_raw={-1:35})
summary={k:np.median([r[k] for r in rows],axis=0).tolist() for k in ['percentiles','clipping_pct']}
print(counts,summary)
out=dict(archive=p.name,sha256=digest,bytes=p.stat().st_size,classification='OUTPUT_ONLY',source='user authorized PHOTO set 2026-12-05T22:37:11+08:00',scene='outdoor wedding series; illumination unknown',method='Pillow draft 1536 BICUBIC 768; D65 sRGB; equal image median; L*, Yprime, C*, S; P05/25/50/75/95; proxy=[count,L,a,b,C,H,S]',version='346.1',counts=counts,summary=summary,photos=rows)
pathlib.Path('tests/346/PHOTO.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
