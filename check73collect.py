from playwright.sync_api import sync_playwright
import os,io,zipfile
from PIL import Image
from pathlib import Path
script=zipfile.ZipFile(os.environ['APK']).read('assets/collect73.js').decode() if os.getenv('APK') else Path('assets/collect73.js').read_text()
b=io.BytesIO()
Image.new('RGB',(280,210),(12,30,42)).save(b,'PNG')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 p=browser.new_page(viewport={'width':360,'height':740})
 p.route('**/*',lambda r:r.fulfill(body=b.getvalue(),content_type='image/png'))
 p.set_content('<img src="https://local.invalid/1"><img src="https://local.invalid/1"><img style="display:none" src="https://local.invalid/2"><img width="28" src="https://local.invalid/3"><img src="https://local.invalid/4"><img src="http://local.invalid/5">')
 results=p.evaluate(script)
 assert [(x[0][-1],x[1],x[2]) for x in results]==[('1',280,210),('4',280,210)],results
 print('PASS simulated result scan, dedup, skip HTTP/tiny/hidden, dimensions')
