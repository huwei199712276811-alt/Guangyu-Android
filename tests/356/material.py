from pathlib import Path
import json,csv,struct,hashlib
d=Path('tests/356')
def output(name,headers):
 f=(d/name).open('w',encoding='utf-8-sig',newline='')
 w=csv.writer(f);w.writerow(headers);return f,w
def render(x):
 return json.dumps(x,separators=(',',':'),ensure_ascii=False)
def digest(x):return hashlib.sha256(x).hexdigest()
schema=json.loads((d/'native-schema.json').read_text())['fields']
keys=[x['name'] for x in schema]
assert len(set(keys))==len(keys)==140
f,w=output('defaults.csv',['胶片','相纸']+keys)
pairs=(d/'combinations.txt').read_text().splitlines()
params=(d/'material-defaults.jsonl').read_text().splitlines()
assert len(set(pairs))==len(pairs)==len(params)==639
for pair,line in zip(pairs,params):
 x=json.loads(line);assert set(keys)==set(x)
 assert pair.split()==[x['film_stock'],x['print_stock']],pair
 w.writerow(pair.split()+[render(x[k]) for k in keys])
f.close()
f,w=output('parameters.csv',['字段','路径','类型','默认','范围','层','实时'])
for x in schema:w.writerow([x['name'],x['path'],x['type'],render(x['default']),render(x.get('range')),x['layer'],x['live']])
f.close()
f,w=output('materials.csv',['工程来源','材料键','二进制起点','字节数','原文SHA256'])
g,v=output('fields.csv',['工程来源','路径','类型','维度','标量值','规范JSON的SHA256'])
count=0
def walk(x,p):
 global count
 if isinstance(x,dict) and x:
  for k,val in x.items():walk(val,p+'/'+k)
  return
 dims=[];b=x
 while isinstance(b,list):
  dims.append(len(b))
  if not b:break
  b=b[0]
 value=render(x)
 v.writerow([src,p,type(x).__name__,str(dims),'' if dims else value,digest(value.encode())]);count+=1
o=open('assets/lab/materials.bin','rb')
src=Path('darkroom/resources/spektralab_constants.bin')
n=int.from_bytes(o.read(4),'little');b=o.read(n);assert b==src.read_bytes()
w.writerow([src,'SPKR',4,n,digest(b)])
sources=[Path('darkroom/neutral_print_filters.json')]+sorted(Path('darkroom').glob('resources*/profiles/*.json'),key=lambda f:f.stem)
for src in sources:
 k,n=struct.unpack('<II',o.read(8));key=o.read(k).decode()
 start=o.tell();b=o.read(n)
 assert key==src.stem and b==src.read_bytes(),(src,key)
 w.writerow([src,key,start,n,digest(b)])
 walk(json.loads(b),'')
assert not o.read(1)
print('PASS schema and defaults',len(schema),len(pairs),'materials',len(sources)+1,'fields',count)
g.close();f.close()
