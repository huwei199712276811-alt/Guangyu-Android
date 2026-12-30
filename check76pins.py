"""Offline adapter regression only. Never evidence of real Pinterest or Android behavior."""
import os,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
js=zipfile.ZipFile(os.environ['APK']).read('assets/lens74.js').decode() if os.getenv("APK") else Path('assets/lens74.js').read_text()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 p=browser.new_page()
 p.set_default_timeout(3000)
 p.route('**/*',lambda r:r.fulfill(content_type='text/html',body='<html><body></body></html>'))
 p.goto('https://www.pinterest.com/')
 import json
 p.route('https://i.pinimg.com/**',lambda r:r.fulfill(content_type='image/jpeg',body=Path('sample.jpg').read_bytes()))
 def run(action,*args):
  return p.evaluate("args=>("+js+")(args[0],'job',"+str(Path('sample.jpg').stat().st_size)+",1,...args.slice(1))",[action,*args])
 def add(pin):
  p.evaluate("""async id=>{let e=new Image(),a=document.createElement('a');a.href='/pin/'+id+'/';e.src='https://i.pinimg.com/'+id+'.jpg';a.append(e);document.body.append(a);await e.decode()}""",pin)
 add(101);p.evaluate("""()=>{document.body.insertAdjacentHTML('beforeend','<header data-test-id="visual-search"><input type=file accept="image/jpeg" aria-label="Lens"></header>')}""")
 with p.expect_file_chooser() as f:assert run('seek')=='input'
 assert run('claim')=='claimed'
 assert run('claim')=='unconfirmed'
 import hashlib
 assert run('arm',hashlib.sha256(Path('sample.jpg').read_bytes()).hexdigest())=='armed'
 snapshot=run('snapshot')
 f.value.set_files(str(Path('sample.jpg').absolute()))
 p.wait_for_function("window.job.proof==='match'")
 assert run('watch')=='changed'
 add(202)
 assert run('watch')=='changed' and json.loads(run('rows'))==[]
 p.goto('https://www.pinterest.com/search/visual/newtask')
 assert run('watch')=='lost'
 assert run('resume',snapshot,True,False,False)=='armed'
 add(101)
 assert run('watch')=='changed' and json.loads(run('rows'))==[]
 add(202);add(202)
 assert run('watch')=='results'
 assert [x[3] for x in json.loads(run('rows'))]==['202']
 add(303);assert run('watch')=='results'
 assert [x[3] for x in json.loads(run('rows'))]==['202','303']
 assert run('stop')=='stopped' and run('watch')=='lost'
 p.goto('https://www.pinterest.com/')
 p.set_content('<form aria-label="Create Pin"><input type=file aria-label="profile avatar"></form>')
 assert run('seek') not in ['input','clicked']
 p.set_content('<form><input type=password></form>')
 assert run('seek')=='login'
 print('PASS local interception only. One claim, file event, feed suppressed, document replaced, previous Pin rejected, duplicate ignored, incremental IDs 202 303, cancel and login block.')
 browser.close()
