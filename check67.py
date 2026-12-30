from playwright.sync_api import sync_playwright
from PIL import Image
import os,zipfile,base64,io
with zipfile.ZipFile(os.environ['APK']) as z:
 reader=z.read('assets/extension67/reader.js').decode()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':390,'height':850})
 p.set_content('<canvas style="width:360px;height:270px" width="640" height="480"></canvas>')
 p.evaluate("""() => {
  window.browser={runtime:{connectNative(name){if(name!=='lutPreview')throw Error();return {onMessage:{addListener(fn){window.receive67=fn}},onDisconnect:{addListener(fn){}},postMessage(o){window.msg=o}}}}};
  window.c=document.querySelector("canvas");window.ctx=c.getContext('2d');ctx.fillRect(0,0,c.width,c.height);
 }""")
 p.add_script_tag(content=reader)
 def read(ratio=4/3):
  return p.evaluate("""async(ratio)=>{let result='';do{window.msg=null;await receive67({key:'abc',op:result?'continue':'start',pos:result.length,ratio});if(!msg||msg.pos!==result.length||msg.key!=='abc')throw Error();result+=msg.chunk}while(result.length<msg.len);return result}""",ratio)
 assert not read()
 p.evaluate("""()=>{const a=ctx.getImageData(20,20,600,440);for(let i=0;i<a.data.length;i+=4){for(let j=0;j<3;j++)a.data[i+j]=Math.random()*256}ctx.clearRect(0,0,c.width,c.height);ctx.putImageData(a,20,20)}""")
 assert not read(1.1)
 p.evaluate("c.style.visibility='hidden'");assert not read()
 p.evaluate("c.style.visibility='visible';c.style.marginTop='1200px'");assert not read()
 p.evaluate("c.style.marginTop='0px'")
 data=read();im=Image.open(io.BytesIO(base64.b64decode(data)))
 assert len(data)>131072*3 and im.size==(640,480) and im.getbbox()==(20,20,620,460)
 print('PASS packaged reader script, mock native port, rejects opaque, mismatched, hidden, offscreen, correct alpha and position after',(len(data)+131071)//131072,'chunks')
 b.close()
