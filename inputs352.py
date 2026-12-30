from pathlib import Path
import hashlib,csv,zipfile,collections
h=lambda x:hashlib.sha256(x).hexdigest()
p=Path('tests/352');p.mkdir(exist_ok=True)
files=sorted(Path('../upload').glob('*.txt'))+[Path('tests/pending/web-workbench.txt')]
with (p/'input.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['文件','行','行SHA256','条文'])
 for file in files:
  data=file.read_bytes();lines=data.decode('utf-8-sig').splitlines()
  print(file.name,len(data),len(lines),h(data))
  for i,line in enumerate(lines,1):w.writerow([file.name,i,h(line.encode()),line])
  if '网页' in file.name or 'web-' in file.name:assert all(any(l.startswith(str(n)+'.') for l in lines) for n in range(1,11))
  if 'Compositor' in file.name:assert all(any(l.startswith('【7.'+str(n)+' ') for l in lines) for n in range(1,13))
assert len(files)==6
with zipfile.ZipFile('../deliver/Guangyu-3.4.8-beta.4-Source.zip') as z, zipfile.ZipFile('../deliver/Guangyu-3.4.8-beta.4.apk') as apk:
 changes=[]
 for path in z.namelist():
  if path.endswith('/'):continue
  if path.startswith('tests/'):continue
  if z.read(path)!=Path(path).read_bytes():changes.append(path)
 print('compared base',len(z.namelist()),'changes',changes)
 assert z.read('assets/index.html')==apk.read('assets/index.html')
rows=list(csv.reader(open('tests/351/逐条对照.csv',encoding='utf-8-sig')))[1:]
d=collections.defaultdict(str)
for row in rows:d[int(row[0])]+=row[6]
assert len(rows)==2749 and all(d[k]==s.strip() for k,s in enumerate(Path('tests/351/master.txt').read_text(encoding='utf-8-sig').splitlines(),1))
print(collections.Counter(row[18] for row in rows))
