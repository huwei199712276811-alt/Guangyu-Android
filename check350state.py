from pathlib import Path
s=Path('check348gestures.py').read_text().split(' x,y,w,h=rectangle()')[0]
exec(s+"""
 ev('''()=>{window.calls=[];Camera344.shoot=x=>calls.push('shoot');Camera344.album=()=>calls.push('album');Camera344.close=()=>calls.push('close')}''')
 c=p.context.new_cdp_session(p)
 def touch(mode,pts):
  c.send('Input.dispatchTouchEvent',{'type':mode,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
 for mode in ['single','dual','lr','pip']:
  if mode=='dual':
   hit('镜头 · 多摄');hit('0 + 1');ready();hit('收起参数')
  if mode in ['lr','pip']:
   hit('画幅');hit('左右' if mode=='lr' else '画中画');hit('收起参数')
  for j,(x,y,w,h) in enumerate(rectangle()):
   for u,v in [(.5,.5),(.07,.08),(.93,.08),(.07,.91),(.93,.91)]:
    p.touchscreen.tap(x+u*w,y+v*h)
   a,bx=x+w*.3,y+h*.4
   touch('touchStart',[(a,bx)]);touch('touchCancel',[]);p.wait_for_timeout(520)
   touch('touchStart',[(a,bx)]);touch('touchMove',[(a+33,bx)]);touch('touchEnd',[])
   touch('touchStart',[(a,bx)]);p.wait_for_timeout(560);touch('touchEnd',[])
   p.wait_for_timeout(240)
   assert not ev("calls"),ev('calls')
  hit('全部拍摄工具');p.touchscreen.tap(180,640);p.wait_for_timeout(150)
  ev("document.querySelector('#more348:not([hidden]) .moreHead348 button')?.click()")
  assert not ev("calls")
  print('PASS simulated pointers',mode,'no shoot/album/close')
 hit('B');hit('画幅')
 if not p.locator('#tray344').get_by_role('button',name='自拍成片镜像').count():raise ValueError('front unavailable')
 hit('自拍成片镜像');hit('前置取景镜像');hit('主副交换');p.wait_for_timeout(240)
 x=ev("JSON.parse(localStorage['lg344.session347'])")
 assert [(q['id'],q['mirrorPreview'],q['mirrorOutput']) for q in x['lanes']]==[('0',False,False),('1',False,True)],x
 assert not any('fx' in q['settings'] or 'trigger' in q['settings'] for q in x['lanes'])
 ev("photo344.event('pause',{});photo344.event('resume',{})");ev("d=>photo344.event('matrix',d)",matrix);ready();p.wait_for_timeout(300)
 y=ev("JSON.parse(localStorage['lg344.session347'])")
 assert x['lanes']==y['lanes'] and y['layout']['swap']
 print('PASS B mirror independent of A under swap and foreground restore, ephemeral AF stripped')
 p.locator('#fire344').hover();p.mouse.down();p.mouse.move(5,80);p.mouse.up();p.wait_for_timeout(560)
 assert ev("!calls.includes('shoot')")
 assert not errs,errs
 print('PASS shutter drag-out does not fire')
""")
