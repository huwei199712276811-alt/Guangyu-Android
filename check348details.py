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
 for w,h in [(360,640),(393,852),(480,960),(740,360),(844,390)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(120)
  for t in ['专业','风格','画幅','镜头 · 多摄','收起参数']:
   hit(t)
   x=ev("""()=>{const d=document.querySelector('#deck344'),rect=e=>e.getBoundingClientRect(),on=e=>rect(e).width>0;return {overflow:d.scrollWidth-d.clientWidth,shutter:rect(document.getElementById('fire344')).bottom,stage:rect(document.getElementById('stage344')).height,small:[...d.querySelectorAll('button:not(:disabled),input[type=range],input[type=number],summary')].filter(e=>on(e)&&(rect(e).height<47.9||rect(e).width<47.9)).map(e=>[e.ariaLabel||e.textContent.slice(0,18),rect(e).width,rect(e).height])}}""")
   assert x['overflow']<=1 and x['shutter']<=h+.1 and x['stage']>=90,(w,t,x)
   assert not x['small'],(w,t,x['small'][:5])
 print('5 viewports x 5 panels: shutter and preview visible')
 p.set_viewport_size(dict(width=390,height=844))
 hit('全部拍摄工具');pick('定时','3 秒');hit('全部拍摄工具');pick('连拍','连拍 3')
 hit('全部拍摄工具');p.locator('[data-field="取景辅助"]').click();ev("photo344.event('back',{})")
 assert ev("!$('picker348')&&!$('more348').hidden&&!window.closes")
 ev("photo344.event('back',{})");assert ev("$('more348').hidden&&!window.closes")
 pick('闪光灯','自动闪');assert ev("cmds.at(-1)[1].flash==='auto'")
 p.locator('.primary348 .size348').click()
 assert ev("document.querySelector('[data-field=\"JPEG 尺寸\"]').getBoundingClientRect().top<$('tray344').getBoundingClientRect().bottom")
 shotimg('12-formats'); hit('RAW + JPEG');assert ev('testL[0].raw');ready()
 hit('深度图');assert ev('!testL[0].raw&&testL[0].depth');ready()
 hit('深度图');ready();hit('专业');hit('锁 AE');assert ev("cmds.at(-1)[1].lock")
 hit('手动曝光');assert ev("cmds.at(-1)[1].pro&&cmds.at(-1)[1].flash==='off'")
 assert slide('曝光 ms',7)=='10.00 ms'
 assert slide('ISO',640)=='640' and ev("cmds.at(-1)[1].iso===640&&cmds.at(-1)[1].ns===10000000")
 point('[aria-label="ISO"]');shotimg('13-manual')
 hit('手动对焦');assert slide('焦点 D',0)=='∞ · 0 D';slide('焦点 D',2.21);assert ev('cmds.at(-1)[1].diopter===2.21')
 pick('镜头光圈','ƒ 2.8');pick('光学防抖','防抖开')
 assert ev('cmds.at(-1)[1].ois===1&&cmds.at(-1)[1].f===2.8')
 pick('传感器白平衡','手动白平衡');slide('色温 K',6400);slide('色偏',-23)
 assert ev("cmds.at(-1)[1].kelvin===6400&&cmds.at(-1)[1].bias===-23")
 point('[aria-label="色温 K"]');shotimg('14-optics')
 hit('恢复自动')
 pick('直方图来源','风格后');pick('直方图通道','亮度 Y′');pick('纵轴','对数')
 hit('全部拍摄工具');hit('触边范围');pick('触边阈值','接近 245');point('#diag347');shotimg('15-warnings')
 assert ev("testBoxes[0][20]===245")
 hit('画幅')
 ratios='原始 1:1 4:3 3:4 3:2 2:3 4:5 5:4 16:9 9:16 21:9 9:6 3:9 1:3 1.85:1 2.35:1 2.39:1'.split()
 for rep in range(5):
  for t in ratios+['1:1','9:16','原始']:
   if not p.locator('#tray344 button').count():hit('画幅')
   tap(t)
   a,b=(800,1200) if t=='原始' else map(float,t.split(':'))
   x=ev("""()=>{let r=$('frame344').getBoundingClientRect();return [r.width,r.height,testL[0].size,document.querySelector('.primary348').textContent]}""")
   assert x[2]=='1200x800' and abs(x[0]-x[1]*a/b)<1 and t in x[3],(t,x)
 hit('画幅')
 print('100 ratio changes, unchanged requested capture size')
 for k,v in [('宽','0'),('高','7')]:p.locator(f'[aria-label="画幅{k}"]').fill(v)
 hit('应用');assert '请输入有效宽高' in ev("$('note344').textContent")
 p.locator('[aria-label="画幅宽"]').fill('11.5');hit('应用');hit('存模板');hit('互换')
 assert '7:11.5' in ev("document.querySelector('.primary348').textContent")
 hit('读取模板');assert '11.5:7' in ev("document.querySelector('.primary348').textContent")
 tap('原始');hit('画幅');hit('裁满画框');slide('水平位置',.12);hit('居中');assert ev("document.querySelector('input[aria-label=水平位置]').value==='0.5'")
 hit('风格');pick('摄影风格','LG35 高级肤色');hit('收藏风格');assert ev("JSON.parse(localStorage['lg344.faves']).includes(35)")
 hit('手动');slide('去灰量',.31);hit('保存配方');hit('读取配方')
 import csv,re
 rows=list(csv.reader(next((shot/'reference').glob('*全部*.csv')).open(encoding='utf-8-sig')))
 entries=[r for r in rows if r[0].startswith('D18-')][:27]
 assert len(entries)==27
 for idx,r in enumerate(entries):
  n=r[2];tag=r[3];bounds,step=tag.split('，')[:2];lo,hi=map(float,bounds.split('..'));inc=float(step[2:])
  s=p.locator(f'#tray344 input[aria-label="{n}"]')
  assert s.evaluate('e=>[+e.min,+e.max,+e.step]')==[lo,hi,inc],n
  key=tag.split('键')[1]
  for v in [lo,hi]:
   slide(n,v);p.wait_for_function("""([key,v])=>{const x=JSON.parse(localStorage['lg344.session347']).lanes[0].a[key];return Number.isFinite(x)&&Math.abs(x-v)<.000001}""",arg=[key,v],timeout=3000)
   assert abs(ev("JSON.parse(localStorage['lg344.session347']).lanes[0].a")[key]-v)<.000001,n
  if idx in [0,7,18,26]:point(f'#tray344 input[aria-label="{n}"]');shotimg('16-creative-'+key)
 print('27 D18 controls, endpoints, steps and persisted parameter keys')
 hit('冲洗近似');hit('相纸近似');hit('反相负片');hit('自动修复')
 point('[aria-label="高光恢复"]');shotimg('17-repair')
 assert slide('高光恢复',75)=='75%'
 hit('镜头 · 多摄');p.locator('summary').filter(has_text='镜头能力').click();shotimg('18-diagnostics')
 ev("photo344.event('pause',{});photo344.event('resume',{})")
 ev("d=>photo344.event('matrix',d)",matrix)
 assert ev("testL.length===1");ready()
 ev("photo344.event('error',{text:'测试 · 设备暂时占用'})")
 assert ev("$('fire344').disabled");shotimg('19-retry')
 assert not errs,errs
 print('PASS UI contract, host only')
