"""APK web resources, simulated native callbacks, never a photograph or on-device proof."""
from pathlib import Path
import os
assert os.environ.get('APK')
d=Path('tests/364/ui')
for path,marks in [
 ('checkLive354.py',[(7,'single-live'),(11,'dual'),(20,'dual-live')]),
 ('checkMovie352.py',[(10,'rates'),(23,'video'),(30,'recording'),(33,'jpeg-requested'),(39,'history')])]:
 src=Path(path).read_text().splitlines()
 for row,label in reversed(marks):
  src.insert(row,f""" p.wait_for_timeout(260)
 p.screenshot(path='tests/364/ui/{label}.png')
 print('{label}',ev("[innerWidth,innerHeight,document.documentElement.scrollWidth]"))
 assert ev("document.documentElement.scrollWidth<=innerWidth")""")
 code='\n'.join(src).replace('tests/352/codec/recording.png','tests/364/ui/recording-first.png')
 exec(code,dict(__name__='__main__',__file__=str(Path(path).resolve())))
