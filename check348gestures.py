from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,zipfile
apk=zipfile.ZipFile(os.environ["APK"]) if os.getenv("APK") else None
root=Path(__file__).resolve().parent;shot=root/'tests/348';shot.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
 p.set_default_timeout(8000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 def asset(r):
  name=r.request.url.split('.invalid/')[-1]
  f=root/'assets'/name
  if not f.exists():return r.fulfill(status=404,body='')
  return r.fulfill(body=apk.read("assets/"+name) if apk else f.read_bytes(),content_type={'html':'text/html; charset=UTF-8','mjs':'text/javascript','js':'text/javascript','wasm':'application/wasm','json':'application/json'}.get(f.suffix[1:],'application/octet-stream'))
 p.route('https://local.lut.invalid/**',asset);p.goto('https://local.lut.invalid/index.html');p.wait_for_function('window.init31&&!busy')
 ev=p.evaluate
 ev("""()=>{window.grades=[];window.cmds=[];window.Camera344={start(){},close(){window.closes=(window.closes||0)+1},control(i,x){cmds.push([i,JSON.parse(x)])},configure(x){window.testL=JSON.parse(x)},layout(x){window.testBoxes=JSON.parse(x)},grade(i,t){grades[i]=atob(t).length},shoot(x){window.shot=JSON.parse(x)},album(){}}}""")
 cam=dict(id='0',facing=1,physical=['4','5'],focal=[6],jpeg=['1200x800','960x540'],high=[],raw=[],flash=True,ae=[1,2],ev=[-12,12],step=.333,manual=True,iso=[50,800],time=[10000,100000000],af=[0,1],focus=5,zoom=[.5,10],wb=[0,1,2,5,6],wbManual=True,apertures=[1.8,2.8],ois=[0,1],orientation=90,optics=[dict(eqEstimate=23)])
 matrix=dict(model='offline fixture',camera=[cam,dict(cam,id='1',facing=0,physical=[],optics=[dict(eqEstimate=24)])],pairs=[['0','1']],physical=[dict(cam,id='4',parent='0',jpeg=['1000x750'],focal=[3.5],optics=[dict(eqEstimate=12)]),dict(cam,id='5',parent='0',jpeg=['1000x750'],focal=[6],optics=[dict(eqEstimate=23)])])
 matrix['camera'][0].update(raw=['1200x800'],depth=['320x240'],exclusiveDepth=False,aeLock=True,ae=[1,2,3])
 p.on('dialog',lambda d:d.accept())
 p.locator('#shot344').click();ev("d=>photo344.event('matrix',d)",matrix)
 def ready():
  ev("""()=>{photo344.event('ready',{session:(window.epoch=(window.epoch||20)+1),rotation:0,shared:false,lanes:testL.map((l,i)=>({...l,turn:i?270:90,preview:'1280x720'}))});for(let lane=0;lane<testL.length;lane++){photo344.event('meter',{lane,data:btoa('x'.repeat(96*72*4)),ms:100});photo344.event('status',{lane,meta:{physical:testL[lane].pid||'4',focal:3.5,ns:1e7,aperture:2,iso:100,effectiveZoom:1,geometry:{cropWidth:4000,cropHeight:3000}}})}}""")
 def shotimg(name):
  p.wait_for_timeout(200);p.screenshot(path=str(shot/(name+'.png')),scale='css');print(name,p.locator('#stage344').bounding_box())
 def hit(name):p.locator('#deck344').get_by_role('button',name=name,exact=True).first.click()
 def pick(field,v):
  p.locator(f'[data-field="{field}"]').click()
  p.locator('#picker348 .pickerList348').get_by_role('button',name=v,exact=True).click()
 def slide(n,value):
  return ev("""([n,v])=>{const s=document.querySelector('#tray344 input[aria-label="'+n+'"]');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));return s.nextElementSibling.textContent}""",[n,value])
 def point(n):
  p.locator(n).first.evaluate('e=>e.scrollIntoView({block:"center"})')
 def tap(t):
  ev("""t=>{let b=[...document.querySelectorAll('#tray344 button')].find(x=>x.textContent.trim()===t);if(!b||b.disabled)throw Error(t);b.click()}""",t)
 ready()
 ev("""()=>{window.tick348=setInterval(()=>{if(document.getElementById('fire344')&&!document.querySelector('#deck344[hidden]'))for(let lane=0;lane<testL.length;lane++)photo344.event('meter',{lane,session:epoch,data:btoa('x'.repeat(96*72*4)),ms:100})},650)}""")
 p.wait_for_timeout(250)
 def rectangle():
  p.wait_for_timeout(190)
  return ev('testBoxes.map(b=>[b[1]*innerWidth,b[2]*innerHeight,b[3]*innerWidth,b[4]*innerHeight])')
 x,y,w,h=rectangle()[0];print(x,y,w,h)
 assert x>4 or y>52
 p.touchscreen.tap(x-3 if x>4 else x+w/2,y+h/2 if x>4 else y-3)
 assert not ev('cmds.some(c=>c[1].trigger)')
 p.touchscreen.tap(x+w*.36,y+h*.57)
 assert ev('cmds.some(c=>c[1].trigger&&Math.abs(c[1].fx-.36)<.015&&Math.abs(c[1].fy-.57)<.015)'),ev('cmds.slice(-1)')
 p.wait_for_timeout(60)
 assert p.locator('#ev347').is_visible()
 shotimg('20-focus')
 p.wait_for_timeout(950)
 assert not p.locator('#focus344').is_visible()
 p.locator('#zoomRail348 [data-zoom="1"]').hover();p.mouse.down();p.wait_for_timeout(560);p.mouse.up()
 assert p.locator('#tray344 input[aria-label="变焦 ×"]').is_visible()
 shotimg('21-hold')
 hit('全部拍摄工具');hit('触边范围')
 def state348():
  p.wait_for_timeout(240)
  return ev("JSON.parse(localStorage['lg344.session347']).lanes[0]")
 before=state348()
 assert before['diag']['flags']==5 and before['diag']['enabled']
 hit('自动修复')
 assert state348()['a']['repair347']==dict(high=75,color=70,limit=255)
 hit('切换端点与临界')
 assert state348()['a']['repair347']==dict(high=75,color=70,limit=245)
 hit('关闭修复');assert state348()['a']['repair347']==None
 hit('高光');hit('自动修复')
 assert state348()['a']['repair347']==dict(high=0,color=70,limit=245)
 hit('关闭修复');hit('高光');hit('切换端点与临界')
 assert state348()['settings']==before['settings']
 print('PASS repair 75/70, 0/70, 245/255, camera settings retained')
 hit('修复参数')
 assert p.locator('#repair348').is_visible()
 assert not p.locator('#repair348').evaluate('e=>e.classList.contains("on344")')
 hit('镜头 · 多摄');hit('0 + 1');ready();hit('画幅');hit('左右')
 def drag(x,y,dx,dy):
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=8);p.mouse.up();p.wait_for_timeout(200)
 a=p.locator('#split348').bounding_box()
 drag(a['x']+a['width']/2,a['y']+a['height']*.31,40,0)
 b2=p.locator('#split348').bounding_box()
 assert abs(b2['x']-a['x']-40)<2,(a,b2)
 shotimg('22-divider')
 hit('画中画')
 x,y,w,h=rectangle()[1];drag(x+w*.5,y+h*.5,-60,40)
 u,v,ww,hh=rectangle()[1]
 assert u<x-25 and v>y+20,(x,y,u,v)
 ses=p.context.new_cdp_session(p)
 def touch(mode,pts):
  ses.send('Input.dispatchTouchEvent',{'type':mode,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
 x,y=u+ww/2,v+hh/2
 touch('touchStart',[(x-8,y),(x+8,y)])
 for dx in [9,10,11,12,13]:touch('touchMove',[(x-dx,y),(x+dx,y)])
 touch('touchEnd',[])
 assert rectangle()[1][2]>ww*1.2
 shotimg('23-pip-zoom')
 point('#pipPad348')
 pad=p.locator('#pipPad348');pad.click(position={'x':pad.bounding_box()['width']*.31,'y':76})
 coords=ev("[...'横纵'].map(n=>+document.querySelector('input[aria-label='+n+'向]').value)")
 assert abs(coords[0]-.31)<.015 and abs(coords[1]-.75)<.015,coords
 assert rectangle()[1][0] < u
 slide('横向',.65);assert pad.locator("span").evaluate("e=>e.style.left==='65%'")
 assert pad.locator("span").evaluate("e=>e.offsetWidth===16&&e.offsetHeight===16")
 shotimg('24-position')
 hit('风格');hold=p.locator('#tray344').get_by_role('button',name='按住原图',exact=True)
 hold.hover();p.mouse.down();p.wait_for_timeout(90)
 assert ev('testBoxes.every(b=>b[18]===1)')
 hold.dispatch_event('pointercancel');p.mouse.up()
 assert ev('testBoxes.every(b=>b[18]===0)')
 hit('联动');assert p.locator('#tray344').get_by_role('button',name='联动',exact=True).get_attribute("aria-pressed")=="true"
 with p.expect_download() as down:hit('导出 CUBE')
 cube=down.value.path().read_text().splitlines()
 assert len([s for s in cube if s.startswith('LUT_3D_SIZE 33')])==1 and len(cube)>=33**3
 print("PASS long-press cancel, link and 33³ CUBE data")
 assert not errs,errs
 print('PASS simulated camera, Chromium pointer / touch / pinch only')
