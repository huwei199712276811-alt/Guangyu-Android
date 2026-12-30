# Anonymous startup probe only. No device attribution or uploads.
import os,time
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['CHROME'],args=['--disable-gpu','--no-sandbox'])
 for url in ['https://www.pinterest.com/','https://www.photopea.com/','https://www.remove.bg/','https://lens.google.com/','https://yandex.com/images/']:
  p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  t=time.monotonic()
  try:
   r=p.goto(url,wait_until='domcontentloaded',timeout=15000)
   print(url,r.status,p.title()[:60],round(time.monotonic()-t,2))
  except Exception as e:print(url,type(e).__name__,str(e).splitlines()[0])
  p.close()
 b.close()
