"""Offline comparison of the actual packages. Does not claim phone install or data migration."""
from pathlib import Path
import hashlib,os,re,subprocess,sys,zipfile,struct,tempfile
bt=Path(os.environ['BUILD_TOOLS'])
old=Path(sys.argv[1]);apk=Path(sys.argv[2])
def run(cmd,*args):
 return subprocess.check_output([str(bt/cmd),*map(str,args)],text=True)
def props(p):
 x=run('aapt','dump','xmltree',p,'AndroidManifest.xml')
 label=run('aapt','dump','badging',p)
 package=re.search("package: name='([^']+)'",label)[1]
 providers=set(re.findall(r'android:authorities\(.*?\)="(.*?)"',x))
 assert 'sharedUserId' not in x
 perms=set(re.findall("uses-permission: name='([^']+)'",label))
 assert providers=={package+'.crop'} and 'android:grantUriPermissions' in x
 print(package,sorted(providers),sorted(perms))
 return package,providers,perms
a,b,c=props(old);d,e,f=props(apk)
assert a=='studio.lut.testlab323' and d=='studio.lut.guangyu.beta' and b.isdisjoint(e) and f==c|{'android.permission.RECORD_AUDIO'}
cert='e8115dbb3e5b101028dd09683cdee13d8817dcf1767d5ca92a11937dce6f02cf'
for api in [28,29,30,31,32,33,34,35,36]:
 v=run('apksigner','verify','--verbose','--print-certs','--min-sdk-version',api,'--max-sdk-version',api,apk)
 assert 'certificate SHA-256 digest: '+cert in v and 'Number of signers: 1' in v and 'Verified using v3 scheme (APK Signature Scheme v3): true' in v
print('PASS APK signature checks for requested SDK ranges 28 to 36 (host verifier only)')
with zipfile.ZipFile(apk) as z, tempfile.TemporaryDirectory() as td:
 assert z.testzip()==None
 dex=z.extract('classes.dex',td)
 classes=subprocess.check_output([str(bt/'dexdump'),'-l','plain',dex]).replace(bytes([192,128]),bytes([0])).decode('utf-8')
 for name in ('MainActivity','LightCamera','LightPreview','CropProvider','LocalVision','WebNode','Live354','MotionPhoto354','MotionRing354','LiveSound354','MovieSession352','AudioClock354'):
  assert "Class descriptor  : 'Lstudio/lut/printlab/"+name+";'" in classes,name
 print('PASS application and provider DEX class definitions')
 assert b'studio.lut.testlab323' not in z.read('classes.dex')
 assert b'studio.lut.testlab323' not in z.read('assets/index.html')
 for name in z.namelist():
  if name.endswith('.so'):
   data=z.read(name)
   assert data[:6]==b'\x7fELF\x02\x01' and struct.unpack_from('<H',data,18)[0]=={'arm64-v8a':183,'x86_64':62}[name.split('/')[1]]
   ph=struct.unpack_from('<Q',data,32)[0];size,n=struct.unpack_from('<HH',data,54)
   segs=[struct.unpack_from('<IIQQQQQQ',data,ph+size*i) for i in range(n)]
   aligns=[seg[-1] for seg in segs if seg[0]==1]
   print(name,'PT_LOAD alignment',aligns)
   assert aligns and min(aligns)>=16384
 print('PASS permissions, independent package, content authorities and native library checks')
print('Candidate',hashlib.sha256(apk.read_bytes()).hexdigest())
