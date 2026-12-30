from pathlib import Path
from zipfile import ZipFile
import hashlib,subprocess,os,re
a=Path('build/Guangyu-3.4.8-beta.5.apk');b=Path('../isolated353')/a
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
print('apk',digest(a),digest(b))
with ZipFile(a) as x,ZipFile(b) as y:
 assert not x.testzip() and not y.testzip()
 keys=set(x.namelist())|set(y.namelist())
 delta=sorted(k for k in keys if k not in x.NameToInfo or k not in y.NameToInfo or x.read(k)!=y.read(k))
 print('entries',len(keys),'different content',delta)
 assert not delta
for p in (a,b):
 s=subprocess.check_output([os.environ['BUILD_TOOLS']+'/apksigner','verify','--print-certs',str(p)],text=True)
 assert 'e8115dbb3e5b101028dd09683cdee13d8817dcf1767d5ca92a11937dce6f02cf' in s
 print(p,'certificate OK')
