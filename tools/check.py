"""Read-only verification for the local Codex checkout. Python 3.9+ and git."""
import csv, hashlib, subprocess, sys, zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(name):
 with (root/name).open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(1048576),b''):h.update(b)
 return h.hexdigest()
def require(ok,why):
 if not ok:raise SystemExit('FAIL '+str(why))
def git(*args):
 return subprocess.check_output(['git','-C',str(root),*args])
def verify_file(path,expected):
 require(path.is_file() and sha(path)==expected,path)
def verify():
 archives=read('history/archives.csv');items=read('history/members.csv')
 expected={}
 for row in items:
  tag,k,n,h,obj=row.values()
  expected.setdefault(tag,{})[k]=obj
 for row in archives:
  tag,name,size,h,count,old,tree=row.values()
  require(git('rev-parse',tag+'^{tree}').strip().decode()==tree,tag)
  files={}
  for rec in git('ls-tree','-rz',tag).split(b'\0')[:-1]:
   head,path=rec.split(b'\t',1);files[path.decode()]=head.split()[-1].decode()
  require(len(files)==int(count) and files==expected[tag],tag)
  if name.startswith('Guangyu-34805-'):
   p=root/'history'/name
   verify_file(p,h)
   with zipfile.ZipFile(p) as z: require(z.testzip() is None,p)
 require(sum(int(r['继承清单一致数']) for r in archives)==4310,'inheritance')
 print('Archive trees, file entries, prior matched entries:',len(archives),len(items),4310)
 ledger=read('evidence/requirements.csv')
 require(len(ledger)==8587 and len(set(i['文件'] for i in ledger))==8,'requirements index')
 print('Indexed rows:',len(ledger),'including headings and duplicated statements; not passes')
 for line in (root/'evidence/baseline.sha256').read_text(encoding='utf-8').splitlines():
  h,k=line.split('  ',1);verify_file(root/k,h)
 print('Baseline sources, tests and requirements verified')
 if '--legacy' in sys.argv:
  for line in (root/'evidence/legacy.sha256').read_text().splitlines():
   h,k=line.split('  ',1);verify_file(root/k,h)
  print('Legacy regression fixtures verified')
 if '--full' in sys.argv:
  git('fsck','--full','--no-dangling')
  print('Git object integrity verified')
 print('Active branch:',git('branch','--show-current').decode().strip())
 print('Stage 1 OPEN. Device acceptance outstanding. Stage 2 and 3 NOT STARTED.')
if __name__=='__main__':verify()
