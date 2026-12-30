from pathlib import Path
import csv,hashlib,difflib,re,zipfile,json
d=Path("tests/351")
sha=lambda b:hashlib.sha256(b).hexdigest()
old=Path('../beta3-frozen')
assert old.exists()
def files(root):
 for f in sorted(root.rglob('*')):
  if not f.is_file():continue
  name=f.relative_to(root)
  if name.parts[0] in ['tests','build','assets'] or '__pycache__' in name.parts:continue
  yield name
with (d/'源码变更.csv').open('w',encoding='utf-8-sig') as t,(d/'beta3-to-4.diff').open('w') as out:
 w=csv.writer(t);w.writerow(['路径','旧SHA256','新SHA256','增行','删行','位置'])
 for f in sorted(set(files(old))|set(files(Path('.')))):
  assert f.exists(),f
  a=(old/f).read_bytes() if (old/f).exists() else b'';b=f.read_bytes()
  if a==b:continue
  diff=list(difflib.unified_diff(a.decode().splitlines(True),b.decode().splitlines(True),'a/'+str(f),'b/'+str(f),n=2))
  out.writelines(diff)
  w.writerow([str(f),sha(a) if a else '',sha(b),sum(l.startswith('+') for l in diff[2:]),sum(l.startswith('-') for l in diff[2:]),' '.join(re.findall('^@@ .+? @@',''.join(diff),re.M))])
  print(str(f))
with (d/'包内文件.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['包内路径','Beta 3 SHA256','Beta 4 SHA256','相同'])
 with zipfile.ZipFile('../deliver/Guangyu-3.4.8-beta.3.apk') as prev,zipfile.ZipFile('build/Guangyu-3.4.8-beta.4.apk') as cur:
  assert set(prev.namelist())<=set(cur.namelist())
  for k in sorted(cur.namelist()):
   a=sha(prev.read(k)) if k in prev.namelist() else ''
   b=sha(cur.read(k));w.writerow([k,a,b,a==b])
spec=d/'spec';spec.mkdir(exist_ok=True)
with (d/'输入原文索引.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['原文','行','SHA256(不含行尾)','内容','状态'])
 for p in sorted(Path('../upload').glob('*.txt'))+[Path('tests/pending/web-workbench.txt')]:
  b=p.read_bytes();text=b.decode('utf-8-sig');print(p.name,len(b),sha(b))
  if p.name=='web-workbench.txt':
   assert sha(b)=='3d9516b6f8422a2b760cde3e41c34b0829f3d18afd8b69b5734b47881c6a4661'
   assert re.findall(r'^(\d+)\. ',text,re.M)==[str(x) for x in range(1,11)]
  else:(spec/p.name).write_bytes(b)
  label='见逐条对照.csv' if '相机UI' in p.name else '原片边链路仅回归，未全项验收' if '片边' in p.name else '既有资源保留，升级尚未验收' if '光谱' in p.name else '等待相机阶段完成，未动网页专项'
  for n,s in enumerate(text.splitlines(),1): w.writerow([p.name,n,sha(s.encode()),s,label])
