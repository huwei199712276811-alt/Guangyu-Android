from pathlib import Path
import hashlib,sys,json,csv,re,zipfile
src=Path(sys.argv[1]);target=Path('tests/347');d=next(src.glob('04*'))
doc=next(src.glob('光*txt')).read_text(encoding='utf-8-sig').splitlines()
idx=next(src.glob('参考图*txt')).read_text(encoding='utf-8-sig').splitlines()
rows=lambda f:list(csv.reader(f.open(encoding='utf-8-sig')))
for n,size,h in rows(next(src.glob('文件清单*')))[1:]:
 b=(src/n).read_bytes();assert len(b)==int(size) and hashlib.sha256(b).hexdigest()==h,n
assert len(doc)==616 and len(idx)==336
matches=[]
for l in doc[402:519]:
 k,group,label,key,svg=l.split('｜');matches.append((k,label,key,svg))
for f in d.glob('*.csv'):
 a=rows(f);print(f.name,len(a)-1)
 if f.name.startswith(('全部面板','117条','标准画幅','原50','画幅实时')):(target/f.name).write_bytes(f.read_bytes())
 if f.name.startswith('117条'):
  assert [r[1] for r in a[1:]]==[m[1] for m in matches]
sty=json.load(open('looks344.json'))
for l,s in zip(doc[350:400],sty):assert s['id'] in l and s['name'] in l
assert len(sty)==50 and sum(bool(re.match(r'  D\d+-\d+',l)) for l in doc)==127
for n in range(1,20):
 code='R%02d'%n;assert any(l.startswith(code+' ') for l in idx)
for n in range(1,22):assert any(l.startswith('D%02d '%n) for l in doc)
files=['camera344.js camera347.css','camera344.js','camera344.js LightPreview','camera344.js','camera344.js LightCamera compose347','compose347 jpeg347 LightCamera','LightCamera LightPreview camera344.js','MainActivity LightCamera session347','session347 LightCamera','session347 LightCamera','LightCamera','camera344.js LightPreview','camera344.js LightPreview light47.js']
ids=['S4 D01-D21','S2 D12','S2 11.6','S2 10.T01-02','S2 10.T03','S2 10.T04','S1 M01-M05','S1 10.T05','S1 Q2','S1 15.6','S3 Q1','S5 13.T01','S5 13.T02-06']
with open(target/'requirements.csv','w',encoding='utf-8-sig') as out:
 w=csv.writer(out)
 for i,row in enumerate(rows(next(d.glob('最终需求*')))):
  w.writerow(row+(['工程位置','复测ID'] if not i else [files[i-1],ids[i-1]]))
print('152 SHA OK; 117 controls, 127 design records, 50 profiles; input index',len(idx),'lines')
