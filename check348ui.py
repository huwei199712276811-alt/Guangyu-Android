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
 ev("""()=>{window.grades=[];window.cmds=[];window.Camera344={start(){},close(){},control(i,x){cmds.push([i,JSON.parse(x)])},configure(x){window.testL=JSON.parse(x)},layout(x){window.testBoxes=JSON.parse(x)},grade(i,t){grades[i]=atob(t).length},shoot(x){window.shot=JSON.parse(x)},album(){}}}""")
 cam=dict(id='0',facing=1,physical=['4','5'],focal=[6],jpeg=['1200x800','960x540'],high=[],raw=[],flash=True,ae=[1,2],ev=[-12,12],step=.333,manual=True,iso=[50,800],time=[10000,100000000],af=[0,1],focus=5,zoom=[.5,10],wb=[0,1,2,5,6],wbManual=True,apertures=[1.8,2.8],ois=[0,1],orientation=90,optics=[dict(eqEstimate=23)])
 matrix=dict(model='offline fixture',camera=[cam,dict(cam,id='1',facing=0,physical=[],optics=[dict(eqEstimate=24)])],pairs=[['0','1']],physical=[dict(cam,id='4',parent='0',jpeg=['1000x750'],focal=[3.5],optics=[dict(eqEstimate=12)]),dict(cam,id='5',parent='0',jpeg=['1000x750'],focal=[6],optics=[dict(eqEstimate=23)])])
 p.locator('#shot344').click();ev("d=>photo344.event('matrix',d)",matrix)
 def ready():
  ev("""()=>{photo344.event('ready',{session:27,rotation:0,shared:false,lanes:testL.map((l,i)=>({...l,turn:i?270:90,preview:'1280x720'}))});for(let lane=0;lane<testL.length;lane++){photo344.event('meter',{lane,data:btoa('x'.repeat(96*72*4)),ms:100});photo344.event('status',{lane,meta:{physical:testL[lane].pid||'4',focal:3.5,ns:1e7,aperture:2,iso:100,effectiveZoom:1,geometry:{cropWidth:4000,cropHeight:3000}}})}}""")
 def shotimg(name):
  p.wait_for_timeout(200);p.screenshot(path=str(shot/(name+'.png')),scale='css');print(name,p.locator('#stage344').bounding_box())
 def hit(name):p.locator('#deck344').get_by_role('button',name=name,exact=True).first.click()
 ready()
 assert ev("!$('fire344').disabled")
 shotimg('01-home')
 assert ev("!!$('zoomRail348')&&$('zoomRail348').children.length>=4")
 hit('全部拍摄工具');shotimg('02-tools')
 hit('完成')
 hit('专业');shotimg('03-pro')
 assert ev("!!document.querySelector('.ruler348')&&document.querySelector('[aria-label=\"补偿步数\"]').nextElementSibling.textContent.endsWith('EV')")
 ev("""()=>{const s=document.querySelector('[aria-label="补偿步数"]');s.value='3';s.dispatchEvent(new Event('input',{bubbles:true}))}""")
 assert ev("cmds.at(-1)[1].ev===3")
 p.locator('[aria-label="传感器白平衡 · 选择"]').click()
 shotimg('04-picker');hit('手动白平衡')
 assert ev("!!document.querySelector('[aria-label=\"色温 K\"]')")
 shotimg('05-wb');ev("""()=>{const s=document.querySelector('[aria-label="色温 K"]');s.value='6000';s.dispatchEvent(new Event('input',{bubbles:true}))}""")
 assert ev("cmds.at(-1)[1].kelvin===6000")
 p.locator('[aria-label="色温 K"]').evaluate('e=>e.scrollIntoView({block:"center"})');shotimg('05b-temperature');hit('画幅');shotimg('06-ratio');hit('4:5');assert ev("testBoxes.length===1")
 hit('镜头 · 多摄');shotimg('07-lens');hit('0 + 1');ready()
 hit('画幅');hit('左右');shotimg('08-dual')
 hit('画中画');shotimg('09-pip')
 hit('风格');shotimg('10-styles')
 assert ev("document.querySelectorAll('.strip345 canvas').length===51")
 assert ev("!!document.querySelector('[aria-label=\"风格浓度\"]')")
 p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(600);shotimg('11-landscape')
 assert not errs,errs
 print('PASS: live control, actual commands, UI groups, 50 styles, ratios, and dual layout with simulated camera only.')
