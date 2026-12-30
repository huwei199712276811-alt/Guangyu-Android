"""Audit captured group, optionally measure colour patches in EXIF-oriented sRGB output.
Python 3, Pillow, numpy. Never modifies files or installs guessed calibration.
"""
import json,sys,argparse,hashlib,csv
from pathlib import Path
from PIL import Image,ImageOps
import numpy as np
def lab(x):
 x=np.asarray(x,dtype=float)/255
 v=np.where(x>.04045,((x+.055)/1.055)**2.4,x/12.92)
 u=np.array([[.4124564,.3575761,.1804375],[.2126729,.7151522,.072175],[.0193339,.119192,.9503041]]) @ v / [.95047,1,1.08883]
 d=6/29
 X,Y,Z=np.where(u>d**3,np.cbrt(u),u/(3*d*d)+4/29)
 return np.array([116*Y-16,500*(X-Y),200*(Y-Z)])
def patches(image,table):
 with Image.open(image) as src,open(table,encoding='utf-8-sig') as csvfile:
  im=ImageOps.exif_transpose(src).convert('RGB')
  out=[]
  for row in csv.DictReader(csvfile):
   x,y,w,h=[int(row[k]) for k in ('x','y','w','h')]
   if min(x,y)<0 or min(w,h)<1 or x+w>im.width or y+h>im.height:raise ValueError('patch outside image')
   data=np.asarray(im.crop((x,y,x+w,y+h)))
   value=np.median(data,axis=(0,1));expected=np.array([float(row[k]) for k in ('L','a','b')])
   if not np.isfinite(expected).all():raise ValueError('invalid D65 reference')
   obs=lab(value)
   out.append(dict(name=row['name'],measured=obs.tolist(),deltaE76=float(np.linalg.norm(obs-expected)),clipped_low=float((data.min(axis=-1)==0).mean()),clipped_high=float((data.max(axis=-1)==255).mean())))
  if not out:raise ValueError('empty patch table')
  return dict(patches=out,mean_deltaE76=np.mean([p['deltaE76'] for p in out]))
def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('meta',type=Path);p.add_argument('--a',type=Path,required=True);p.add_argument('--b',type=Path)
 p.add_argument('--srgb');p.add_argument('--patches')
 a=p.parse_args()
 m=json.loads(a.meta.read_text())
 report=dict(group=m['captureGroupId'],complete=m['complete'],model=m['model'],elapsed_ms=m.get('elapsedMs'),sync=m.get('sync'),images=[])
 if not m['complete']:raise SystemExit('Incomplete group. Inspect per-lane errors first.')
 for i in range(m['count']):
  name='AB'[i];meta=m[name];f=[a.a,a.b][i]
  if not f or f.stat().st_size!=meta['bytes']:raise ValueError('missing file or byte length mismatch '+name)
  with Image.open(f) as im:
   if im.format!='JPEG' or list(im.size)!=[meta['width'],meta['height']]:raise ValueError('unexpected dimensions')
   im.load();ex=im.getexif()
   report['images'].append(dict(lane=name,size=im.size,orientation=ex.get(274),asset=meta['assetId'],camera=meta['camera'],physical=meta.get('physical'),ISO=meta.get('iso'),focal=meta.get('focal'),sha256=hashlib.sha256(f.read_bytes()).hexdigest()))
 if m['count']==2:
  if m['A']['assetId']==m['B']['assetId'] or report['images'][0]['sha256']==report['images'][1]['sha256']:raise ValueError('Duplicate image or ID. Investigate.')
  if not m['shared'] and all(m[k].get('clock')==1 for k in 'AB'):
   ms=abs(int(m['A']['jpegNs'])-int(m['B']['jpegNs']))/1e6
   if abs(ms-m['deltaMs'])>1e-5:raise ValueError('Timestamp mismatch')
   report['timestamp_gap_ms']=ms
 if a.srgb and a.patches:report['color']=patches(a.srgb,a.patches)
 print(json.dumps(report,ensure_ascii=False,indent=2))
if __name__=='__main__':main()
