"""python3 audit343.py original-source-342.zip main.apk clean.apk"""
from pathlib import Path
from zipfile import ZipFile
import sys,hashlib
orig,app,clean=map(ZipFile,sys.argv[1:4])
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='269ea56c56ebb5d71c62ff186d870234a9d32e42ec09e338a45bac19683e41a6'
changed=[]
for file in orig.namelist():
 if file.endswith('/'):continue
 if Path(file).read_bytes()!=orig.read(file):changed.append(file)
print('Baseline files changed:',len(changed),sorted(changed))
delta={n for n in changed if n.startswith('assets/')}
assert delta=={'assets/index.html','assets/lens74.js'}
assert set(app.namelist())==set(clean.namelist())
for name in app.namelist():
 assert app.read(name)==clean.read(name),name
 if name.startswith('assets/') and not name.endswith('/'):assert app.read(name)==Path(name).read_bytes(),name
print('Identical clean build payload:',len(app.namelist()),'entries')
assets={n for n in app.namelist() if n.startswith('assets/') and not n.endswith('/')}
assert assets=={n for n in orig.namelist() if n.startswith('assets/') and not n.endswith('/')}
print('Packaged assets match:',len(assets),'Unchanged:',len(assets-delta))
