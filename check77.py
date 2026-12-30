"""Offline Chromium only. Exercise the exact packaged observer. Blocks every network request."""
import json,os,hashlib,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
jpeg=Path('sample.jpg').read_bytes()
digest=hashlib.sha256(jpeg).hexdigest()
script=zipfile.ZipFile(os.environ['APK']).read('assets/lens74.js').decode() if os.getenv('APK') else Path('assets/lens74.js').read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(15000)
 def fixture(r):
  if r.request.resource_type=='image':r.fulfill(body=jpeg,content_type='image/jpeg')
  else:r.fulfill(body='<header data-test-id="lens"><input type=file accept="image/jpeg" aria-label="Lens"></header><main></main>',content_type='text/html')
 p.route('**/*',fixture)
 def op(action,*args):
  return p.evaluate('a=>('+script+')(a[0],"job",'+str(len(jpeg))+',1,...a.slice(1))',[action,*args])
 def load():
  p.goto('https://www.pinterest.com/')
 def showPin(pin,region=False):
  p.evaluate("""async ([id,r])=>{
   const tag=document.createElement('div');if(r)tag.dataset.testId='lens-results';
   tag.innerHTML='<div data-pin-id="'+id+'"><img width=200 src="https://i.pinimg.com/a.jpg" srcset="https://i.pinimg.com/b.jpg 2x, https://i.pinimg.com/c.jpg 1x, https://i.pinimg.com:444/d.jpg 3x"></div>';
   document.querySelector('main').append(tag); await tag.querySelector('img').decode();
  }""",[pin,region])
 def choose(data,expected):
  with p.expect_file_chooser() as c:assert op('seek')=='input'
  p.evaluate("history.pushState({},'', '/?view=1')")
  assert op('claim')=='claimed' and op('claim')=='unconfirmed'
  assert op('arm',digest)=='armed'
  import tempfile
  with tempfile.TemporaryDirectory() as d:
   f=Path(d)/'fixture.jpg';f.write_bytes(data);c.value.set_files(str(f))
   p.wait_for_function("['match','mismatch','unavailable'].includes(window.job.proof)")
  p.wait_for_function('window.job.proof==="'+expected+'"')
  assert op('digest')==expected
 load();choose(jpeg[:-1]+bytes([jpeg[-1]^1]),'mismatch')
 assert op('watch')=='mismatch'
 print('PASS same size / wrong hash rejected')
 load();showPin('42');choose(jpeg,'match')
 assert op('watch')=='changed'
 showPin('41');assert op('watch')=='changed' and op('rows')=='[]'
 snap=op('snapshot')
 p.evaluate("history.pushState({},'', '/search/visual/test')")
 showPin('42',True)
 assert op('watch')=='results'
 rows=json.loads(op('rows'))
 assert len(rows)==1 and rows[0][3]=='42' and rows[0][0].endswith('b.jpg') and rows[0][4].endswith('c.jpg'),rows
 print('PASS new visual region with same previous Pin, data-pin-id, density srcset, port and feed exclusion')
 p.evaluate("""async()=>{let e=document.querySelector('[data-test-id=lens-results] img');e.srcset='https://i.pinimg.com/large.jpg 820w, https://i.pinimg.com/thumb.jpg 200w, https://i.pinimg.com/micro.jpg 96w';await e.decode()}""")
 rows=json.loads(op('rows'))
 assert rows[0][0].endswith('large.jpg') and rows[0][4].endswith('thumb.jpg'),rows
 assert op('stop')=='stopped' and op('rows')=='lost'
 print('PASS width srcset and task teardown')
 p.goto('https://www.pinterest.com/search/visual/test2')
 assert op('resume',snap,False,False,False)=='unconfirmed'
 showPin('234',True);assert op('watch')=='lost'
 print('PASS URL-only after document replacement cannot confirm receipt')
 load();p.evaluate("""document.querySelector('header').setAttribute('data-test-id','create-pin')""")
 assert op('seek') not in ['input','clicked']
 print('PASS non-Lens upload destination excluded')
 load();p.evaluate("""document.body.innerHTML='<header><div></div></header>';document.querySelector('header div').attachShadow({mode:'open'}).innerHTML='<input type=file aria-label="Lens">'""")
 with p.expect_file_chooser() as c:assert op('seek')=='input'
 assert op('claim')=='claimed'
 print('PASS open shadow root file input discovery only')
 b.close()
