from pathlib import Path
src=Path('checkMovie352.py').read_text()
token=" p.screenshot(path='tests/352/codec/recording.png')"
assert src.count(token)==1
src=src.replace(token,""" p.wait_for_timeout(260)
 for n in [1,2,4]:
  ev("n=>photo344.event('record352',{session:epoch,state:'recording',timeMs:1522,freeMb:1333,width:720,height:1280,targetFps:30,optics:'A 4 · 6 mm',longIntervals:5,periodNotice:' · A 路快门限制 ≤4.00 fps',submittedRates:Array.from({length:n},(_,i)=>({lane:i,width:720,height:1280,fps:i==0?3.72:i==1?0:3.68}))})",n)
  p.wait_for_timeout(140)
  m=ev("()=>{const a=$('movieRoute352'),b=$('fire344'),r=b.getBoundingClientRect(),x=a.getBoundingClientRect();return [a.textContent,x.top,x.bottom,r.top,r.bottom,innerHeight,a.scrollHeight,a.clientHeight,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b]}")
  print(n,m)
  p.screenshot(path='tests/365/ui/route'+str(n)+'.png')
  assert '3.72 fps' in m[0] and '目标 30 fps' in m[0] and '≤4.00 fps' in m[0] and ('等待帧' in m[0])==(n>=2)
  assert m[2]<=m[3] and m[4]<=m[5] and m[8],m
  assert 'undefined' not in m[0]
 ev("photo344.event('record352',{session:epoch-1,state:'recording',timeMs:2,freeMb:1333,width:720,height:1280,targetFps:24,submittedRates:[]})")
 assert '已提交' in ev("$('movieRoute352').textContent")""")
exec(src,dict(__name__='__main__',__file__=str(Path('checkMovie352.py').resolve())))
