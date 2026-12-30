from pathlib import Path
import json,hashlib
p=Path('core/blob.cpp')
s=p.read_text()
if 'mobile_blob' not in s:
 s=s[:s.index('#ifdef')]+'''// LUT Studio Mobile 2026-12-18. Memory resources replace mmap on WebAssembly.
extern unsigned char* mobile_blob;
extern size_t mobile_bytes;
'''+s[s.index('#include <cmath>'):]
 s=s[:s.index('Blob::~Blob')]+'''Blob::~Blob() = default;
bool Blob::open(const std::string& path,std::string& error) {
    base_=mobile_blob; size_=mobile_bytes;
    if(!base_ || size_<16) return false;
'''+s[s.index('    if (std::memcmp(base_'):]
 p.write_text(s)
p=Path('core/profile.cpp');s=p.read_text()
if 'mobile_read' not in s:
 s='// LUT Studio Mobile 2026-12-18. Profiles are loaded from a read-only memory bundle.\n'+s[:s.index('namespace spk')]+'''extern bool mobile_read(const std::string&,std::string&);
'''+s[s.index('namespace spk'):s.index('    std::ifstream')]+'''    if(mobile_read(path,out))return true;
    error="profile missing "+path;return false;'''+s[s.index('\n}',s.index('    std::ifstream')):]
 p.write_text(s)
files=sorted(Path('.').glob('resources*/profiles/*.json'),key=lambda f:f.stem)
neutral=json.loads(Path('resources/neutral_print_filters.json').read_text())
for name in ('neutral_print_filters','neutral_print_filters_colour'):
 for key,row in json.loads(Path('resources_product/'+name+'.json').read_text()).items():
  for lamp,film in row.items():neutral.setdefault(key,{}).setdefault(lamp,{}).update(film)
Path('neutral_print_filters.json').write_text(json.dumps(neutral))
assert len(set(f.stem for f in files))==len(files)
stocks=[[],[]]
for f in files:
 data=json.loads(f.read_text())
 info=data['info']
 if 'derived_from' in data:
  info={**json.loads(next(p for p in files if p.stem==data['derived_from']).read_text())['info'],**info}
 stocks[int(info.get('stage','filming')=='printing')].append([f.stem,info['name'],info.get('type')=='positive',info.get('channel_model')=='bw'])
Path('stocks.json').write_text(json.dumps(stocks,ensure_ascii=False))
dst=Path('../assets/lab')
dst.mkdir(exist_ok=True)
b=Path('resources/spektralab_constants.bin').read_bytes()
import struct
with open(dst/'materials.bin','wb') as out:
 out.write(struct.pack('<I',len(b)));out.write(b)
 for f in [Path('neutral_print_filters.json'),*files]:
  k=f.stem.encode();v=f.read_bytes();out.write(struct.pack('<II',len(k),len(v)));out.write(k);out.write(v)
