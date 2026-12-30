from pathlib import Path
import json,subprocess
d=Path('tests/366')
v=json.loads((d/'before/meta-on-device.json').read_bytes())
a=v['A']
assert not v['complete'] and '超时' in v['error0'] and a['jpegNs']==a['sensorNs'] and a['width']==640 and a['height']==480
s=Path('java/LightCamera.java').read_text()
assert 'g.writes[index].begin()' in s and 'writes[i].recover(' in s and 'snapshotDeadline(true)' in s
b=Path('build/hosts366');b.mkdir(exist_ok=True,parents=True)
p=b/'SnapshotWrite366.java'
p.write_text('package studio.lut.printlab;\n'+s[s.index('final class SnapshotWrite366'):])
subprocess.run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-d',b,p,d/'SnapshotTest.java'],check=True)
subprocess.run(['java','-cp',b,'studio.lut.printlab.SnapshotTest',a['sensorNs'],a['jpegNs'],str(a['bytes']),str(v['saveMs0']-v['elapsedMs'])],check=True)
