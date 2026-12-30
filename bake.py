"""LUT Studio mobile print baker. Requires numpy, scipy, colour-science==0.4.7.
Profiles (c) Andrea Volpato, https://github.com/andreavolpato/spektrafilm
Data and converted LUTs CC BY-SA 4.0. See assets/CHANGELOG.txt.
"""
from pathlib import Path
import hashlib,json,base64
import numpy as np
from scipy.optimize import least_squares
import colour
root=Path(__file__).parent
films='kodak_portra_400 kodak_gold_200 kodak_ektar_100 fujifilm_c200 fujifilm_pro_400h kodak_vision3_500t'.split()
papers='kodak_portra_endura kodak_supra_endura fujifilm_crystal_archive_typeii kodak_2383'.split()
shape=colour.SpectralShape(380,780,5)
def illum(k):
 return colour.SDS_ILLUMINANTS[k].copy().align(shape).values
cmf=colour.MSDS_CMFS['CIE 1931 2 Degree Standard Observer'].copy().align(shape).values
basis=colour.recovery.MSDS_BASIS_FUNCTIONS_sRGB_MALLETT2019.copy().align(shape).values
view=cmf*illum('D50')[:,None]
view/=view[:,1].sum()
xyz_rgb=colour.XYZ_to_sRGB(np.eye(3),illuminant=colour.XYZ_to_xy(view.sum(0)),apply_cctf_encoding=False)
def profile(key):
 p=json.loads((root/'profiles'/(key+'.json')).read_text())
 a=p['data']
 assert a['wavelengths']==list(range(380,781,5))
 def ar(k):
  return np.array(a[k],float)
 # Some published dye and sensitivity data have missing end samples.
 d=ar('channel_density'); base=ar('base_density'); sens=np.nan_to_num(10**ar('log_sensitivity'))
 for q in [*d.T,base]:
  ok=np.isfinite(q);q[:]=np.interp(np.arange(81),np.flatnonzero(ok),q[ok])
 def transmit(log_e):
  c=np.stack([np.interp(log_e[:,i],ar('log_exposure'),ar('density_curves')[:,i]) for i in range(3)],axis=1)
  return 10**(-base-c@d.T)
 return sens,transmit
def negative(key,rgbs):
 s,develop=profile(key)
 lamp=illum('A' if key.endswith('500t') else 'D55')
 m=basis.T@(lamp[:,None]*s)
 m/=m.sum(0)
 return develop(np.log10(np.maximum(1e-9,rgbs@m/.184)))
def print_to_rgb(key,negative):
 s,dev=profile(key)
 e=np.log10(np.maximum(1e-10,negative@(s*illum('A')[:,None])))
 def scan(h):
  return dev(h)@view@xyz_rgb
 # Printer light balance on a synthetic 18.4% grey, independent of the user's photo.
 fit=least_squares(lambda x:scan(x[None,:])[0]-.184,np.zeros(3),bounds=(-2.9,3.9))
 assert fit.cost<1e-6
 rgb=scan(e-e[0]+fit.x)
 return np.clip(colour.cctf_encoding(rgb,function='sRGB'),0,1)
def build():
 n=33;grid=np.linspace(0,1,n)
 samples=np.stack(np.meshgrid(grid,grid,grid,indexing='ij'),-1).reshape(-1,3)[:,::-1]
 src=np.vstack([[.184]*3,colour.cctf_decoding(samples,function='sRGB')])
 bank={};logs={}
 for i,f in enumerate(films):
  neg=negative(f,src)
  for j,p in enumerate(papers):
   out=print_to_rgb(p,neg)[1:]
   assert np.isfinite(out).all()
   grey=out[::n*n+n+1]
   assert np.min(np.diff(grey.mean(1)))>-0.002
   raw=np.round(out*65535).astype('<u2').tobytes()
   key=str(i)+str(j)
   bank[key]=base64.b64encode(raw).decode()
   logs[key]=dict(film=f,print=p,sha256=hashlib.sha256(raw).hexdigest(),grey8bit=np.rint(grey[::8]*255).astype(int).tolist())
   print(key,logs[key]['grey8bit'],flush=True)
 (root/'bank.json').write_text(json.dumps(bank,separators=(',',':')))
 (root/'bakes.json').write_text(json.dumps(logs,indent=2))
if __name__=='__main__':build()
