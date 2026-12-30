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
 import hashlib
 digest=hashlib.sha256(Path("sample.jpg").read_bytes()).hexdigest()
 def run(action):
  return p.evaluate('()=>('+js+')("'+action+'","key",'+str(Path("sample.jpg").stat().st_size)+',1,"'+digest+'")')
 def setup(doc):
  run('stop')
  p.set_content(doc)
 svg='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3C/svg%3E'
 setup('<button>Log in</button><input type=file aria-label="Profile avatar">')
 assert run('seek')=='guest'
 setup('<header><input type=file aria-label="camera"><input type=file aria-label="camera"></header>')
 assert run('seek')=='ambiguous'
 setup('<form><input type=password></form><input type=file aria-label="Lens">')
 assert run('seek')=='login'
 setup('<header><button aria-label="Pinterest Lens" onclick="document.querySelector(\'input\').disabled=false">X</button><input disabled type=file accept="image/jpeg" aria-label="Lens"></header><a href="/pin/1122/"><img src=\''+svg+'\'></a>')
 assert run('seek')=='clicked'
 with p.expect_file_chooser() as f:assert run('seek')=='input'
 assert run('arm')=='armed'
 assert run('watch')=='waiting'
 f.value.set_files({'name':'sample.jpg','mimeType':'image/jpeg','buffer':bytes(Path('sample.jpg').stat().st_size)})
 assert run('watch')=='waiting' # untrusted synthetic input must not count
 p.locator('input').set_input_files(str(Path('sample.jpg').absolute()))
 p.wait_for_function("window.key.proof==='match'")
 assert run('watch')=='changed'
 p.evaluate("""src=>{let e=new Image();e.src=src;document.querySelector("header").append(e);return e.decode()}""",svg)
 assert run('watch')=='preview'
 p.evaluate('()=>history.pushState({}, "", "/search/visual/")')
 assert run('watch')=='preview'
 p.evaluate("""src=>{let e=new Image(),a=document.createElement("a");a.href="/pin/234/";e.src=src;a.append(e);document.body.append(a);return e.decode()}""",svg)
 assert run('watch')=='results'
 run('stop')
 assert run('watch')=='lost'
 p.goto('https://www.pinterest.com.example.org/')
 assert run('seek')=='unsafe'
 browser.close()
print('PASS offline only: guest, ambiguous, login, trigger, browser file event, preview, stale pin rejection, fresh pin evidence, cleanup, foreign host')
