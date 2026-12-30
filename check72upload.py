import json,re,os,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
java=Path('java/WebNode.java').read_text()
assert 'addJavascriptInterface(' not in java
assert '.reload()' not in java[java.index(' void layout()'):java.index(' void menu()')]
line=lambda k:next(l for l in java.splitlines() if k in l)
def strings(k):
 return [json.loads(t) for t in re.findall(r'"(?:[^"\\]|\\.)*"',line(k))]
test=strings('final String test=')[0]
paste=strings('String action=paste?')[0]
put=strings('let f=[...document.querySelectorAll')[0]
guard=strings('String guard=')
start=strings('try{let p=window.')
assert 'location.origin' in guard[0] and len(start)>=4
site='https://www.pinterest.com'
key='__cropTest'
script=guard[0]+json.dumps(site)+guard[-1]+start[0]+key+start[1]+key+start[2]
def send(action):return page.evaluate(script+action+start[3])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 page=b.new_page()
 page.route('**/*',lambda r:r.fulfill(body='<input id="f" type=file accept="image/jpeg"><textarea id=t>unsaved</textarea>',content_type='text/html'))
 data=os.urandom(403359)
 chunks=[base64.b64encode(data[i:i+98304]).decode() for i in range(0,len(data),98304)]
 def seed():page.evaluate('(c)=>window.__cropTest=c',chunks)
 page.goto(site)
 page.evaluate('()=>{window.n=0;f.onchange=()=>n++;t.onpaste=e=>{window.total=e.clipboardData.files[0].size;e.preventDefault()}}')
 for i in (1,2):
  assert page.evaluate(test)
  seed();assert send(put)
  assert page.evaluate('n')==i and page.evaluate('f.files[0].size')==len(data)
  assert page.evaluate('t.value')=='unsaved'
 seed();page.focus('#t');assert send(paste)
 assert page.evaluate('total')==len(data)
 page.evaluate('()=>document.body.append(f.cloneNode())')
 assert not page.evaluate(test)
 page.goto('https://www.pinterest.com.invalid/')
 seed();assert not send(put)
 print('PASS simulated local HTTPS page only, actual Java JS snippets, repeated file input and paste with 5 chunks, retained draft, ambiguous input rejection, wrong origin rejection')
