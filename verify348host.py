"""Bind local host evidence to the actual independently signed beta. Not a release gate."""
from pathlib import Path
import hashlib,json,sys,platform,zipfile
d=Path('tests/348')
p=Path('build/Guangyu-3.4.8-beta.5.apk')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def read(name):return (d/name).read_text()
def result(s):return next(x for x in read(s).splitlines() if x.startswith('RESULT '))
assert result('before/export347.log')==result('check75export.log')
assert 'layers 12' in read('before/export347.log') and 'layers 12' in read('check75export.log')
assert sha(p) in read('package.log') and sha(p) in read('baseline.log')
assert 'e8115dbb3e5b101028dd09683cdee13d8817dcf1767d5ca92a11937dce6f02cf' in read('package.log')
assert 'repeat signing produced identical APK bytes' in read('reuse.log')
assert 'PASS permissions, independent package' in read('isolation.log') and sha(p) in read('isolation.log')
assert 'PASS packaged assets' in read('package.log')
assert 'DOES NOT VERIFY' in read('signature-gate.log')
assert '93b9ded8b8bbce190e6b27d3cf86bd6d2dbbbea035c41eaf4943bbd68b364ac2' in read('original-cert.txt')
expected=[v for row in Path('regress348.sh').read_text().splitlines() if row.startswith('testset ') for v in row.split()[1:] if v!='&']
items=[l.split() for l in read('status').splitlines()]
assert sorted(expected)==sorted(k for k,v in items) and all(v=='0' for k,v in items),items
logs=[d/(Path(k).name+'.log') for k,v in items]
assert all(file.stat().st_size and file.stat().st_mtime>=p.stat().st_mtime for file in logs)
with zipfile.ZipFile(p) as z:
 assert z.read('assets/index.html')==Path('assets/index.html').read_bytes()
for fn,token in [('large','PASS full size editor source import 6528'),('largeMeter','42614784 有效'),('check348still','PASS isolated post-capture layers'),('check348output','PASS diagnostic metadata'),('check348gl','PASS 8x8 host EGL pixels'),('check348pixels.js','PASS 108 x 1024'),('check348optical','PASS synthetic 2x'),('check348recovery','PASS unreported white balance')]:
 assert token in read(fn+'.log'),fn
sources=[Path(n) for n in 'assets/index.html assemble.py AndroidManifest.xml build.sh browser/prepare.py studio35.js verify348.sh verify348beta.py camera344.js camera350.js camera351.js java/CameraMath351.java java/PreviewTiming351.java camera349.js camera348.css camera348.js glass345.js compose347.js session347.js tools347.js nodes69.js light47.js java/LightPreview.java java/LightCamera.java java/MainActivity.java'.split()]
aux=[d/n for n in 'before/export347.log baseline.log package.log isolation.log reuse.log adb.log signature-gate.log original-cert.txt status build.log input-audit.log tracking.csv reference/stages.txt'.split()]
record=dict(version='3.4.8-beta.5',package='studio.lut.guangyu.beta',date='2026-12-29',host=platform.platform(),candidate=sha(p),tests=len(items),sensor='NOT_RUN',xiaomi14Ultra='NOT_RUN',release='SIGNED_TEST_ONLY',upgrade='BETA4_TO_5_NOT_RUN',installation='SEE_AVD_LOGS',signing='NEW_BETA_V3_VERIFIED',stage1='NOT_ACCEPTED',laterStages='NOT_STARTED',hashes={str(f):sha(f) for f in sources+logs+aux})
(d/'host-evidence.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print('PASS',len(items),'host test groups only. Independent beta signed. Physical tests outstanding.',result('check75export.log'))
