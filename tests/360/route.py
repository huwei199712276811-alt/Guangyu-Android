from pathlib import Path
s=Path('checkMovie352.py').read_text()
line=' assert ev("$(\'movieRoute352\').textContent.includes(\'长间隔 5\')'
assert s.count(line)==1
s=s.replace(line,''' assert ev("!$('movieRoute352').textContent.includes('undefined')")
 ev("photo344.event('record352',{session:epoch,state:'recording',timeMs:1522,freeMb:1333,width:720,height:1280,targetFps:30,optics:'4 · 6 mm',longIntervals:5,periodNotice:' · A 路快门限制 ≤4.00 fps'})")
 assert ev("$('movieRoute352').textContent.includes('A 路快门限制 ≤4.00 fps') && $('movieRoute352').textContent.includes('目标 30 fps')")
 ev("photo344.event('record352',{session:epoch-1,state:'recording',periodNotice:'错误路',width:5})")
 assert ev("!$('movieRoute352').textContent.includes('错误路')")
'''+line)
exec(s,dict(__name__='__main__',__file__=str(Path('checkMovie352.py').resolve())))
print('PASS old and new bridge timing fields, slow shutter visible beside target, stale event ignored')
