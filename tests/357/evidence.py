from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,sys
d=Path('tests/357')
out=Path('/mnt/data')
prefix='Guangyu-34806-AV357-'
files=[out/(prefix+n) for n in ['Source.zip','internal-test.apk','requirements.csv','tests.zip']]
def sha(p):return hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
assert sha(files[1])==(d/'control/installed.sha256').read_text().split()[0]==(d/'current.sha256').read_text().split()[0]
assert files[2].read_bytes()==(d/'ledger.csv').read_bytes()
with ZipFile(files[0]) as z:
 assert all(p.read_bytes()==z.read(str(p)) for f in ['java','assets'] for p in Path(f).rglob('*') if p.is_file())
 assert not z.testzip()
with ZipFile(files[3],'w',compression=ZIP_DEFLATED) as z:
 for path in [Path('tests/354'),Path('tests/356'),d]:
  for p in sorted(path.rglob('*')):
   if p.is_file() and '__pycache__' not in str(p):
    assert p.suffix not in ['.p12','.jks','.apk','.pass','.key']
    z.write(p)
 for f in ['tests/348/status','tests/350/frames.log','tests/355/source-hashes.log','tests/353/manual/build.sh','tests/353/manual/Probe.java','tests/353/manual/AndroidManifest.xml','tests/353/mux/build.sh','tests/353/mux/Probe.java','tests/353/mux/AndroidManifest.xml','verifyMovie354.py']:z.write(f)
with ZipFile(files[3]) as z:
 assert not z.testzip()
 print(len(z.namelist()),'files')
(out/(prefix+'SHA256.txt')).write_text(''.join(sha(p)+'  '+p.name+'\n' for p in files))
