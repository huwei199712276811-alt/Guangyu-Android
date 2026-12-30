from playwright.sync_api import sync_playwright
import os,zipfile,base64
with zipfile.ZipFile(os.environ['APK']) as z:
 reader=z.read('assets/extension67/reader.js').decode()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--disable-gpu'])
 for url,ok in [('https://www.pinterest.com/',False),('https://www.pinterest.com/search/pins/?q=test',False),('https://www.pinterest.com/pin-creation-tool/',False),('https://i.pinimg.com/test',False),('https://unsplash.com/s/photos/wave',False),('https://www.photopea.com/', True), ('https://pixlr.com/e/', True), ('https://lens.google.com/', True), ('https://www.bing.com/visualsearch', True), ('https://yandex.com/images/', True), ('https://www.photopea.com.example.net/', False), ('https://yandex.com/login', False),('https://www.canva.cn/features/remove-background/',True),('https://www.remove.bg/zh/upload',True),('https://www.canva.cn/login/',False),('https://www.canva.cn.unknown.invalid/features/remove-background/',False)]:
  p=b.new_page()
  p.route('**/*',lambda r:r.fulfill(content_type='text/html',body='<input type=file accept="image/*" id="photo"><a download="a.png" id="link">download</a>'))
  p.goto(url)
  p.evaluate("""()=>{window.browser={runtime:{connectNative(){return {onMessage:{addListener(fn){window.recv=fn}},onDisconnect:{addListener(){}},postMessage(m){window.msg=m}}}}};window.changes=0;photo.onchange=()=>changes++}""")
  p.add_script_tag(content=reader)
  p.wait_for_timeout(520)
  assert p.evaluate("window.msg?.op==='ready'")==ok
  p.evaluate("recv({op:'file',url:location.href,key:'demo',pos:0,length:6,data:btoa('abc')})")
  if ok:
   assert p.evaluate("msg.op==='more'&&msg.pos===3")
   p.evaluate("recv({op:'file',url:location.href,key:'demo',pos:3,length:6,data:btoa('def')})")
   assert p.evaluate("async()=>msg.op==='filled'&&changes===1&&await photo.files[0].text()==='abcdef'")
   p.evaluate("recv({op:'file',url:location.href,key:'demo',pos:2,length:6,data:btoa('abc')})")
   assert p.evaluate("msg.op==='failed'&&changes===1")
   p.evaluate("""()=>{const c=document.createElement('canvas');c.width=32;c.height=16;c.getContext('2d').fillRect(0,0,14,16);return new Promise(r=>c.toBlob(x=>{link.href=URL.createObjectURL(x);r()}))}""")
   p.locator('#link').click()
   p.wait_for_function("msg.op==='blob'")
   p.evaluate("recv({op:'download',key:'demo',pos:0})")
   assert base64.b64decode(p.evaluate('msg.chunk')).startswith(b'\x89PNG')
  else:assert p.evaluate("msg.op==='failed'&&changes===0")
  print('PASS intercepted HTML',url,'permitted',ok)
  p.close()
