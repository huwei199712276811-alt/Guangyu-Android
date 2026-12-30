"""在同一目录放置已交付的 APK 和 Source.zip，比较其内容摘要。需要另用 apksigner 验签。"""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import json
root='Guangyu-3.4.8-beta.4'
p=Path(root+'.apk')
def digest(data):return sha256(data).hexdigest()
assert digest(p.read_bytes())=='42fac97d37b0da6a8446c19b52d3fa5f62a0753cf432d73b8471a9910ad1173d'
s=Path(root+'-Source.zip')
assert digest(s.read_bytes())=='da05c549f65e814eb821964178f3fe9370621df8fcab1638c51a07164eb4a555'
with ZipFile(p) as apk,ZipFile(s) as src:
 assert apk.testzip() is None and src.testzip() is None
 manifest=json.loads(src.read('tests/348/host-evidence.json'))
 assert manifest['candidate']==digest(p.read_bytes())
 assert not any(k.endswith(('.p12','.pass','.keystore','.jks','.apk')) for k in src.namelist())
 for key,value in manifest['hashes'].items():assert digest(src.read(key))==value,key
 assets=0
 for k in apk.namelist():
  if not k.endswith('/') and k.startswith('assets/') and k in src.namelist():
   assert apk.read(k)==src.read(k),k
   assets+=1
 print('PASS identity and CRC,',len(manifest['hashes']),'host evidence file hashes;',assets,'direct source assets identical; clean build comparison separately in repro.log')
