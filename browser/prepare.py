from pathlib import Path
import os,shutil,subprocess,hashlib,zipfile,xml.etree.ElementTree as E
B=Path('build/engine');D=Path('browser/deps')
B.mkdir(parents=True,exist_ok=True)
ns='http://schemas.android.com/apk/res/android'
E.register_namespace('android',ns)
A='{'+ns+'}';T='{http://schemas.android.com/tools}'

mf=E.parse('AndroidManifest.xml')
m=mf.getroot();app=m.find('application')
appid=m.attrib['package']
assert appid=='studio.lut.guangyu.beta'
assert app.find('provider').get(A+'authorities')==appid+'.crop'
def copytag(dst,child):
 if child.tag=='uses-permission' and child.attrib.get(A+'name') not in ('android.permission.INTERNET','android.permission.WAKE_LOCK','android.permission.ACCESS_NETWORK_STATE','android.permission.MODIFY_AUDIO_SETTINGS'):return
 if child.tag=='provider' and child.attrib.get(A+'name','').endswith('InitializationProvider'):
  same=next((v for v in dst if v.get(A+'name')=='androidx.startup.InitializationProvider'),None)
  if same is not None:
   for c in child:copytag(same,c)
   return
 if any(s.tag==child.tag and s.attrib.get(A+'name') and s.attrib.get(A+'name')==child.attrib.get(A+'name') for s in dst):return
 if child.tag=='activity' and A+'exported' not in child.attrib:child.set(A+'exported','false')
 dst.append(child)
jars=B/'jars';jars.mkdir(exist_ok=True)
res=[];packages=set();BT=os.environ['BT']
def compile_res(root):
 dest=B/('r'+str(len(res))+'.zip')
 subprocess.run([BT+'/aapt2','compile','--dir',str(root),'-o',str(dest)],check=True);res.append(str(dest))
for p in [Path('native/onnxruntime-android-1.22.0.aar')]:
 if p.suffix=='.jar':
  shutil.copyfile(p,jars/p.name);continue
 if p.suffix!='.aar':continue
 z=zipfile.ZipFile(p)
 if 'AndroidManifest.xml' in z.namelist():
  r=E.fromstring(z.read('AndroidManifest.xml').decode().replace('${applicationId}',appid))
  pkg=r.get('package');packages.add(pkg)
  for t in r:
   if t.tag=='application':
    if A+'zygotePreloadName' in t.attrib:app.set(A+'zygotePreloadName',t.get(A+'zygotePreloadName'))
    for c in t:copytag(app,c)
   elif t.tag in ['uses-feature','uses-permission','permission','queries']:copytag(m,t)
 for i in z.namelist():
  if i.endswith('/'):continue
  if i=='classes.jar' or (i.startswith('libs/') and i.endswith('.jar')):
   if len(z.read(i))>30:(jars/(p.stem+'-'+Path(i).name)).write_bytes(z.read(i))
  if i.startswith('res/'):z.extract(i,B/p.stem)
  if i.startswith(('jni/arm64-v8a/','jni/x86_64/')) or i.startswith('assets/'):
   out=B/(i.replace('jni/','lib/'));out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(z.read(i))
 if (B/p.stem/'res').exists():compile_res(B/p.stem/'res')
for t in m.iter():
 for k in list(t.attrib):
  if k.startswith(T):del t.attrib[k]
m.remove(app);m.append(app)
mf.write(B/'AndroidManifest.xml',encoding='utf-8',xml_declaration=True)
compile_res('res')
subprocess.run([BT+'/aapt2','link','-o',str(B/'core.apk'),'-I',os.environ['JAR'],'--manifest',str(B/'AndroidManifest.xml'),'--java',str(B/'gen'),'--extra-packages',':'.join(sorted(packages)),'--auto-add-overlay','--min-sdk-version','28','--target-sdk-version','35']+[item for name in res for item in ('-R',name)],check=True)
