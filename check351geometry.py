from pathlib import Path
s=Path('check348gestures.py').read_text().split(' x,y,w,h=rectangle()')[0]
exec(s+"""
 hit('画幅');hit('更多画幅')
 for n,v in [('画幅宽','2.39'),('画幅高','1')]:
  p.locator('#tray344 [aria-label="'+n+'"]').fill(v)
 hit('互换');p.wait_for_timeout(250)
 swapped=ev("JSON.parse(localStorage['lg344.session347']).layout.ratioTitle||''")
 print('swap expected 1:2.39, actual',swapped)
 hit('原始');hit('镜头 · 多摄');hit('0 + 1');ready();hit('画幅');hit('画中画')
 slide('边线',.09);slide('横向',.5);slide('纵向',.5);hit('收起参数')
 a,bx=rectangle()
 x,y,w,h=bx
 ev('cmds.length=0')
 p.touchscreen.tap(x+min(w,h)*.04,y+h*.5);p.wait_for_timeout(160)
 leaked=ev('cmds.map(a=>a[0])');print('border commands expected [], actual',leaked)
 p.touchscreen.tap(x+.5*w,y+.5*h);p.wait_for_timeout(160)
 assert ev('cmds.at(-1)[0]')==1
 assert not errs,errs
 assert not leaked and swapped=='1:2.39'
 print('PASS T01/T05 PiP border no AF leak, center lane B, T17 pending custom swap')
""")
