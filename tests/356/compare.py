import sys,zipfile,hashlib
a,b=[zipfile.ZipFile(x) for x in sys.argv[1:]]
assert set(a.namelist())==set(b.namelist())
for p in a.namelist():
 if p.endswith('/') or p.startswith('META-INF/'):continue
 x=a.read(p);y=b.read(p)
 print(p,len(x),hashlib.sha256(x).hexdigest(),x==y,flush=True)
 assert x==y,p
