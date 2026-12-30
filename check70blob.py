"""Exercise download-only pages without sending a photo or making a network request."""
from playwright.sync_api import sync_playwright
import os,zipfile,json,base64
with zipfile.ZipFile(os.environ['APK']) as z:
 reader=z.read('assets/extension67/reader.js').decode()
 mf=json.loads(z.read('assets/extension67/manifest.json'))
 assert mf['version']=='3.3.7' and '<all_urls>' not in mf['permissions']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--disable-gpu'])
 for host in ['www.pinterest.com','i.pinimg.com','unsplash.com','images.unsplash.com']:
  assert 'https://'+host+'/*' in mf['content_scripts'][0]['matches']
  p=b.new_page()
  p.route('**/*',lambda r:r.fulfill(content_type='text/html',body='<input type=file accept="image/*" id="photo"><a download="demo.png" id="link">Download</a>'))
  p.goto('https://'+host+'/')
  p.evaluate("""()=>{window.browser={runtime:{connectNative(){return {onMessage:{addListener(fn){window.recv=fn}},onDisconnect:{addListener(){}},postMessage(m){window.msg=m}}}}}}""")
  p.add_script_tag(content=reader);p.wait_for_timeout(480)
  assert p.evaluate('!window.msg && photo.files.length===0')
  p.evaluate("""()=>{const c=document.createElement('canvas');c.width=32;c.height=16;c.getContext('2d').fillRect(0,0,14,16);return new Promise(r=>c.toBlob(x=>{link.href=URL.createObjectURL(x);r()}))}""")
  p.locator('#link').click()
  p.wait_for_function("msg.op==='blob'",timeout=6000)
  p.evaluate("recv({op:'download',key:'demo',pos:0})")
  assert base64.b64decode(p.evaluate('msg.chunk')).startswith(b'\x89PNG')
  assert p.evaluate("photo.files.length===0")
  print('PASS isolated page',host,'received PNG, no file injection')
  p.close()
