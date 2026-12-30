import hashlib,sys,zipfile
from pathlib import Path
ev='evidence' in sys.argv
name='Guangyu-3.4.8-beta.5-'+('Tests' if ev else 'Source')+'.zip'
target=Path('../deliver')/name
def keep(f):
 if not f.is_file() or f.is_symlink() or '__pycache__' in f.parts or f.suffix in ('.p12','.pass','.jks','.keystore','.key','.apk','.idsig','.pyc'):return False
 if f.suffix=='.mp4' and not (str(f).startswith('tests/353/manual/') and f.name in {'A.mp4','render.mp4'}):return False
 if f.name in {'crash.log','boot-errors.log','chrome-avd.log','recheck.log'}:return False
 if f.parts[0]=='build':return str(f)=='build/old.html' and not ev
 if not ev and (f.name.startswith(('avd35','api35','emulator35')) or f.name in ['rebuild-final.log','repro.log']):return False
 if ev:return f.parts[0]=='tests' and f.parts[1] in ('348','350','351','352','353','frames','pending') or len(f.parts)==1 and f.suffix in ('.py','.sh','.md')
 return True
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 paths=sorted(f for f in Path('.').rglob('*') if keep(f))
 for f in paths:z.write(f)
with zipfile.ZipFile(target) as z:
 assert z.testzip() is None
 print(target,len(paths),target.stat().st_size,hashlib.sha256(target.read_bytes()).hexdigest())
