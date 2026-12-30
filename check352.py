from pathlib import Path
s=Path('check348gestures.py').read_text().split(' x,y,w,h=rectangle()')[0].replace('layout(x){window.testBoxes=', 'layout(x){window.layouts=(window.layouts||0)+1;window.testBoxes=')
exec(s+"""
 hit('专业')
 p.wait_for_timeout(220)
 ev('window.n0=layouts;window.initCount=cmds.length')
 for k in range(12):hit('锁 AE')
 print('12 toggles, layouts, commands',ev('[layouts-n0,cmds.length-initCount]'))
 if not os.environ.get('BASE352'):
  assert ev('layouts===n0&&cmds.length-initCount===12')
  ev("photo344.event('display',{rotation:90,session:epoch-1})")
  assert ev('layouts===n0')
  ev("photo344.event('display',{rotation:90,session:epoch})")
  assert ev('layouts>n0')
 for w,h in [(320,568),(360,800),(412,915),(780,360)]:
  p.set_viewport_size(dict(width=w,height=h))
  ev("document.documentElement.style.fontSize='130%'")
  p.wait_for_timeout(160)
  for num,label in enumerate(['镜头 · 多摄','专业','画幅','风格','片边']):
   if ev("!!document.querySelector('#tray344:not([hidden])')"):hit('收起参数')
   hit(label);p.wait_for_timeout(120)
   boxes=ev('''()=>['stage344','categories347','fire344'].map(id=>{let b=$(id).getBoundingClientRect();return [b.x,b.y,b.width,b.height,b.bottom].map(Math.round)})''')
   print('viewport',w,h,label,boxes,flush=True)
   assert boxes[0][3]>0 and boxes[2][4]<=h+1 and boxes[2][3]>=44
   if not os.environ.get('BASE352'):p.screenshot(path=f'tests/352/sheet-{w}-{num}.png')
 assert not errs,errs
 print('PASS layout and controls in browser fixture')
""")
