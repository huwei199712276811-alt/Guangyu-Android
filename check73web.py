import os,json,base64,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
def asset(name):
 path='assets/'+name
 return (apk.read(path) if apk else Path(path).read_bytes()).decode()
js='('+asset('transfer73.js')+')'
doc=asset('photopea73.html')
java=Path('java/WebNode.java').read_text()
assert 'addJavascriptInterface(' not in java and 'closeTab()' in java
mock="""<script>
parent.postMessage('done','https://photopea.lut.invalid');
onmessage=e=>{
 if(e.data instanceof ArrayBuffer)window.n=e.data.byteLength;
 else if(e.data.includes('saveToOE'))parent.postMessage(new Uint8Array([137,80,78,71]).buffer,'https://photopea.lut.invalid');
 parent.postMessage('done','https://photopea.lut.invalid')
}
</script>"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
 p.set_default_timeout(4500)
 errors=[];p.on('pageerror',lambda err:errors.append(str(err)))
 p.route('**/*',lambda r:r.fulfill(content_type='text/html',body=doc if r.request.url.startswith('https://photopea.lut.invalid/') else mock if r.request.url.startswith('https://www.photopea.com/') else '<body></body>'))
 p.goto('https://www.pinterest.com/')
 pieces=[base64.b64encode(os.urandom(98304)).decode() for i in range(5)]
 def run(site='pinterest',ready=False,op='file'):
  if ready:p.evaluate('c=>window.testraw=c',pieces)
  return p.evaluate("()=>{try{return "+js+"("+','.join(map(json.dumps,[site,op,'testraw' if ready else '',True]))+")}catch(e){return e.message}}")
 p.set_content('<input type=file name=avatar><button id=l aria-label="Pinterest Lens" onclick="this.outerHTML=\'<label>Search by Image<input id=f type=file accept=image/jpeg></label>\'">Lens</button><textarea id=t>draft</textarea>')
 assert run()=='triggered'
 assert run()=='ready'
 for j in (1,2):
  assert run(ready=True)=='filled'
  assert p.evaluate("f.files[0].size===5*98304&&t.value==='draft'&&document.querySelector('[name=avatar]').files.length===0&&!window.testraw")
 p.evaluate("()=>{t.onpaste=e=>{e.preventDefault();window.parsed=e.clipboardData.files[0].size};t.focus()}")
 assert run(ready=True,op='paste')=='pasted' and p.evaluate('parsed')==5*98304
 p.set_content('<div id=x></div>')
 p.evaluate("""()=>{x.attachShadow({mode:'open'}).innerHTML='<input type=file accept="image/*" id=visualsearch>'}""")
 for k in ('bing','yandex','lens','canva','remove','pixlr'):
  assert run(k)=='ready' and run(k,True)=='filled'
 p.set_content('<input type=file accept="image/*"><input type=file accept="image/*">')
 assert run('bing')=='ambiguous'
 p.set_content('<input type=file accept="image/*" name="avatar">')
 assert run()=='waiting'
 p.evaluate('()=>document.body.addEventListener("drop",e=>e.preventDefault())')
 assert run('bing',True,'paste')=='dropped'
 print('PASS simulated Lens trigger, repeated file fill, paste, drop, shadow roots, ambiguity, profile field exclusion, no refresh')
 def until(q):
  for i in range(110):
   if p.evaluate(q):return
   p.wait_for_timeout(40)
  raise AssertionError((q,errors))
 p.goto('https://photopea.lut.invalid/editor')
 until('pp73.state()==="ready"')
 assert run('photopea',True)=='opening'
 until("pp73.result()==='loaded'")
 assert p.frames[1].evaluate('window.n')==5*98304
 assert p.evaluate("pp73.save()")
 until("pp73.state()==='ready'")
 assert p.evaluate('async()=>{const res=await fetch(pp73.result());return (await res.arrayBuffer()).byteLength}')==4
 assert not errors,errors
 print('PASS local Photopea frame protocol double, checked done, ArrayBuffer, saveToOE and blob readback')
