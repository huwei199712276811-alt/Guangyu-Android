from pathlib import Path
import re
s=Path('java/LightPreview.java').read_text()
d=Path('tests/363')
old=(d/'before/LightPreview.java').read_text()
lookups=re.findall(r'loc\("(\w+)"\)',s)
names=re.findall(r'"(\w+)"',s[s.index('private void resolveUniforms'):s.index(' int loc(')])
assert len(names)==len(set(names)) and set(names)==set(lookups)
assert s.count('glGetUniformLocation(')==1
assert 'resolveUniforms();' in s[s.index('glUseProgram'):s.index('loc("image")')]
assert s[s.index(' void draw('):s.index(' void dispatch(')]==old[old.index(' void draw('):old.index(' void dispatch(')]
assert old[old.index('static final String V='):old.index(' LightPreview(')]==s[s.index('static final String V='):s.index(' LightPreview(')]
print('PASS static uniform resolution',sorted(names),'matching all draw and setup references. Shader strings and draw body unchanged.')
