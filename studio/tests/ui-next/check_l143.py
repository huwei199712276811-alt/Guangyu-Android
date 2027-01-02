"""L14.3: cross-type decoration priorities, result feedback and shared observation."""
from pathlib import Path
import io
import json
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size
from check_l92 import asset
from check_l112 import camera, recordings
from check_l113 import SETUP
from check_l123 import SET_PREF, PREFERENCE
from check_l133 import TRACK

assert bundle_size(STUDIO) < 100000, "FAIL L14.3 generated UI size"
JS = (STUDIO / "ui-next.js").read_text(encoding="utf-8")
assert "// L14.3:" in JS
assert "localStorage" not in JS and "sessionStorage" not in JS

SETUP2 = r"""()=>{
 const {$,sleep,assert}=T;
 const tick=()=>new Promise(r=>setTimeout(r,0));
 const selector='.uiNextTrail,.uiNextDialogExit,.uiNextGhost,.uiNextToastCut,.uiNextToastExit';
 const q=s=>[...document.querySelectorAll(s)];
 const c=document.createElement('canvas');c.width=20;c.height=20;
 const x=c.getContext('2d');x.fillStyle='#ff00ff';x.fillRect(0,0,20,20);
 const thumb=c.toDataURL();
 const box=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
 const d=$('node69'),savedDialog=d.getAttribute('style');
 let index=0,dockSaved=null;
 const restoreDock=()=>{
  if(dockSaved){for(const [b,on] of dockSaved)b.classList.toggle('on32',on);dockSaved=null}
 };
 const trail=()=>{
  const dock=$('dock32');
  if(!dockSaved)dockSaved=[...dock.querySelectorAll('button')].map(b=>[b,b.classList.contains('on32')]);
  // Keep the test selection consistent with subsequent application synchronization.
  for(const b of dock.querySelectorAll('button[aria-expanded=true]'))b.setAttribute('aria-expanded','false');
  const b=dock.querySelector((index++%2)?'#goedit':'#gohome');
  for(const x of dock.querySelectorAll('button.on32'))x.classList.remove('on32');
  b.classList.add('on32');
  b.classList.add('test143-active');
  try{uiNext.slide(dock,['.test143-active'])}finally{b.classList.remove('test143-active')}
  return q('.uiNextTrail')[0];
 };
 const primeTrail=()=>trail();
 const nextTrail=()=>trail();
 const reset=async(tab='records')=>{
  restoreDock();
  if(d.open)d.close();
  for(const v of q('dialog[open]'))v.close();
  $('toast').style.display='none';
  switchTab(tab);await sleep(320);
  primeTrail();await sleep(300);uiNext.clear();await tick();
 };
 const open=async(top=300,height=180)=>{
  const props={position:'fixed',inset:'auto',left:'10px',right:'auto',bottom:'auto',top:top+'px',
  width:(innerWidth-20)+'px',height:height+'px','max-width':'none','max-height':'none',margin:'0',
  padding:'8px',transform:'none','box-sizing':'border-box'};
 for(const [k,v] of Object.entries(props))d.style.setProperty(k,v,'important');
  d.show();await sleep(300);uiNext.clear();
  d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:4}));
  await tick();
  // Opening the dialog may reset the dock indicator; prime it before producing the exit.
  primeTrail();await tick();uiNext.clear();
  d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:4}));
 };
 const close=async()=>{
   d.close();
   for(let i=0;i<20;i++){
    await sleep(5);
    const e=q('.uiNextDialogExit')[0];if(e)return e;
   }
   return null;
  };
 const shared=(a,b)=>{
  cameraUiNext.fly(a,b,thumb,{duration:1200});
  return q('.uiNextGhost')[0];
 };
 const rect=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
 const alive=(e,name)=>assert(e&&e.isConnected,'missing '+name,q(selector).map(e=>e.className));
 const gone=(e,name)=>assert(!e||!e.isConnected,'retained '+name);
 const hideToast=async(text='已保存在本机项目记录')=>{
  toast(text);await tick();$('toast').style.display='none';await tick();
  const e=q('.uiNextToastExit')[0];alive(e,'toast exit');return e;
 };
 window.M={restoreDock,savedDialog,reset,open,close,trail,shared,rect,alive,gone,hideToast,tick,box,q,d,selector};
 return true;
}"""

MOTION = r"""async()=>{
 const {$,sleep,assert}=T;
 const {reset,open,close,trail,shared,rect,alive,gone,hideToast,tick,box,q}=M;
 const result={};
 const dock=()=>{const r=$('dock32').getBoundingClientRect();return box(r.left,r.top,r.width,r.height)};
 const top=box(10,100,200,100),middle=box(10,300,220,160);

 await reset();
 assert($('dock32').getBoundingClientRect().height>0,'records dock hidden');

 // Non-overlapping decorations of different types remain visible together.
 await open();
 let ex=await close();alive(ex,'separate exit');
 let tr=trail();alive(tr,'separate trail');alive(ex,'separate exit');
 let sh=shared(top,top);alive(sh,'separate shared');alive(tr,'separate trail');alive(ex,'separate exit');
 result.separate=true;

 // Latest action removes older, different decorations only when they overlap.
 await reset();await open();
 tr=trail();alive(tr,'trail');
 sh=shared(dock(),dock());alive(sh,'latest shared');gone(tr,'older trail');

 await reset();
 sh=shared(dock(),dock());alive(sh,'shared');
 tr=trail();alive(tr,'latest trail');gone(sh,'older shared');

 await reset();await open();
 ex=await close();alive(ex,'exit');
 sh=shared(middle,middle);alive(sh,'latest shared');gone(ex,'older exit');

 await reset();await open();
 sh=shared(middle,middle);alive(sh,'shared');
 ex=await close();alive(ex,'latest exit');gone(sh,'older shared');

 await reset();
 let r=dock();await open(r.top-180,220);
 // Opening a dialog clears decorations; create the trail afterwards.
 tr=trail();alive(tr,'trail over dialog area');
 ex=await close();alive(ex,'latest bottom exit');gone(tr,'older bottom trail');

 await reset();await open(r.top-180,220);
 ex=await close();alive(ex,'bottom exit');
 tr=trail();alive(tr,'latest bottom trail');gone(ex,'older bottom exit');
 result.latest=true;

 // Informational messages win regardless of creation order.
 await reset();
 let te=await hideToast();
 r=rect(te);
 let area=box(r[0]-10,r[1]-10,r[2]-r[0]+20,r[3]-r[1]+20);
 sh=shared(area,area);alive(te,'toast exit before shared');alive(sh,'masked shared');
 assert(sh.parentElement.classList.contains('uiNextToastCut'),'shared mask missing');
 assert(sh.parentElement.style.webkitMaskImage.includes('linear-gradient'),'shared mask');

 await reset();
 te=await hideToast();r=rect(te);
 await hideToast();
 // Reopen with a dialog covering the recorded toast position.
 await open(r[1]-20,100);
 te=await hideToast();
 ex=await close();alive(ex,'exit over toast');alive(te,'toast exit');
 assert(ex.style.webkitMaskImage.includes('linear-gradient'),'exit mask before toast end');

 await reset();
 te=await hideToast();r=rect(te);
 await reset();
 await open(r[1]-20,100);
 ex=await close();alive(ex,'exit before toast');
 te=await hideToast();alive(te,'new toast exit');
 // The toast exit lasts 160 ms; masking must already have been applied.
 assert(ex.isConnected&&ex.style.webkitMaskImage.includes('linear-gradient'),'later toast did not mask exit');

 await reset();
 tr=trail();alive(tr,'trail');
 const toastEl=$('toast');
 // The real toast is near the bottom dock. Move it only for this deterministic overlap.
 const saved=toastEl.getAttribute('style');
 te=null;
 toast('导出失败');await tick();
 const original=toastEl.getBoundingClientRect();
 const dr=dock();
 if(!(original.bottom>dr.top&&original.top<dr.bottom)){
   toastEl.style.bottom='auto';toastEl.style.top=(dr.top+4)+'px';await tick();
 }
 alive(tr,'trail before new trail');
 tr=trail();
 if(tr&&tr.isConnected){
   // A newly generated trail must yield to the live message as well.
   const a=tr.getBoundingClientRect(),b=toastEl.getBoundingClientRect();
   const overlap=Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&
                 Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
   assert(!overlap,'trail overlaps live toast');
 }
 alive(toastEl,'live toast');
 assert(toastEl.textContent==='导出失败'&&toastEl.style.display==='block','live toast changed');
 toastEl.setAttribute('style',saved||'');
 await tick();

 await reset();await open();
 te=await hideToast();
 tr=trail();
 sh=shared(top,top);
 alive(te,'non-overlapping toast exit');alive(sh,'non-overlapping shared');
 assert(!sh.parentElement.classList.contains('uiNextToastCut'),'unnecessary shared mask');
 result.toasts=true;

 // Cleanup after backgrounding and natural completion.
 await reset();
 toast('保留提示');await tick();
 r=rect($('toast'));
 sh=shared(box(r[0],r[1],r[2]-r[0],r[3]-r[1]),box(r[0],r[1],r[2]-r[0],r[3]-r[1]));
 alive(sh,'shared under live toast');
 assert(q('.uiNextToastCut').length===1,'live toast mask');
 uiNextLifecycle(false);
 assert(q(M.selector).length===0,'background decoration remains');
 uiNextLifecycle(true);await sleep(200);

 await reset();
 toast('自动清理');await tick();r=rect($('toast'));
 const cv=document.createElement('canvas');cv.width=cv.height=8;
 cameraUiNext.fly(box(r[0],r[1],20,20),box(r[0],r[1],40,40),cv.toDataURL(),{duration:200});
 await sleep(500);
 assert(q('.uiNextGhost,.uiNextToastCut').length===0,'completed shared mask remains');
 result.cleanup=true;
 return result;
}"""

FEEDBACK = r"""async()=>{
 const {$,H,B,sleep,assert,reset,flush,fb,pointer}=T;
 const result={};
 const wait=async()=>{await sleep(80);for(let i=0;i<150&&busy;i++)await sleep(40);await sleep(100)};
 const limits=()=>{
   const h=fb.filter(x=>x!=='click'),s=fb.filter(x=>x==='click');
   assert(s.length<=1,'duplicate click sound',fb);
   assert(h.length<=1,'duplicate haptic',fb);
 };
 switchTab('records');await sleep(300);
 await reset();
 $('save').click();await wait();
 assert($('status').textContent.includes('已保存'),'save status',$('status').textContent);
 limits();result.save=[...fb];

 await reset();
 const put=IDBObjectStore.prototype.put;
 try{
   IDBObjectStore.prototype.put=function(){throw Error('保存失败测试')};
   $('error').textContent='';
   $('save').click();await wait();
 }finally{IDBObjectStore.prototype.put=put}
 assert($('error').textContent.includes('保存失败测试'),'save failure missing');
 limits();result.saveFailure=[...fb];

 switchTab('export');await sleep(300);
 // Suppress only the test browser's download action; rendering and status remain real.
 const nativeClick=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){if(this.download)return;return nativeClick.call(this)};
 try{
   await reset();
   $('error').textContent='';
   $('imageExport').click();await wait();
   assert($('status').textContent.includes('已生成'),'export success',$('status').textContent);
   limits();result.exportSuccess=[...fb];

   await reset();
   const blob=HTMLCanvasElement.prototype.toBlob;
   try{
     HTMLCanvasElement.prototype.toBlob=function(cb){cb(null)};
     $('error').textContent='';
     $('imageExport').click();await wait();
     assert($('error').textContent.length>0,'export failure missing');
   }finally{HTMLCanvasElement.prototype.toBlob=blob}
   limits();result.exportFailure=[...fb];
   assert(fb.includes('warn'),'export failure warning missing',fb);
 }finally{HTMLAnchorElement.prototype.click=nativeClick}

 switchTab('edit');await sleep(300);
 await reset();
 status('导出失败：镜像检查',0);await sleep(90);
 toast('无法导出：镜像检查');await sleep(90);
 assert(fb.join(',')==='warn','mirrored failure feedback',fb);
 result.mirroredWarning=[...fb];

 await reset();
 const b=$('cat75_0'),r=b.getBoundingClientRect();
 const stop=e=>e.stopImmediatePropagation();
 for(const mode of ['cancel','outside','background']){
   await reset();
   pointer(b,'pointerdown',r.left+4,r.top+4);
   if(mode==='cancel')pointer(b,'pointercancel',r.left+4,r.top+4);
   if(mode==='outside'){
     pointer(b,'pointermove',r.right+60,r.top+4);
     pointer(b,'pointerup',r.right+60,r.top+4);
   }
   if(mode==='background'){uiNextLifecycle(false);await sleep(20);uiNextLifecycle(true);await sleep(80)}
   b.addEventListener('click',stop);
   try{b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await flush()}
   finally{b.removeEventListener('click',stop)}
   assert(fb.length===0,'canceled gesture feedback '+mode,fb);
 }
 await reset();
 pointer(b,'pointerdown',r.left+4,r.top+4);pointer(b,'pointerup',r.left+4,r.top+4);
 b.addEventListener('click',stop);
 try{b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await flush()}
 finally{b.removeEventListener('click',stop)}
 assert(fb.includes('tap')&&fb.includes('click'),'next gesture feedback missing',fb);
 result.canceled=true;

 await reset();
 status('已保存：新操作前',100);await sleep(90);
 await reset();
 const raf=window.requestAnimationFrame;
 let held=[],hold=true;
 window.requestAnimationFrame=cb=>hold?(held.push(cb),0):raf.call(window,cb);
 try{
   status('已保存：后台延迟结果',100);
   await sleep(10);
   assert(held.length>0,'no delayed synchronization');
   uiNextLifecycle(false);
   toast('无法导出：后台结果');
   await sleep(20);
   uiNextLifecycle(true);
   hold=false;
   const list=held;held=[];
   for(const cb of list)cb(performance.now());
   await sleep(100);
 }finally{window.requestAnimationFrame=raf}
 assert(fb.length===0,'stale background result feedback',fb);

 await reset();
 uiNext.haptic('confirm');
 Object.defineProperty(document,'hidden',{configurable:true,value:true});
 try{
   document.dispatchEvent(new Event('visibilitychange'));
   status('导出失败：页面隐藏',0);await sleep(80);
   assert(fb.length===0,'hidden page feedback',fb);
 }finally{
   delete document.hidden;
   document.dispatchEvent(new Event('visibilitychange'));
 }
 await sleep(120);
 assert(fb.length===0,'foreground replayed feedback',fb);
 await reset();
 status('已保存：返回前台后的新结果',100);await sleep(100);
 assert(fb.join(',')==='confirm','foreground result feedback missing',fb);
 result.lifecycle=true;
 return result;
}"""

DESCRIPTIONS = r"""async()=>{
 const {$,H,B,sleep,assert}=T;
 const observerLists=window.observers133;
 const body=observerLists.filter(o=>o.targets.some(t=>t.target==='BODY'&&t.options.subtree&&
   t.options.childList&&t.options.characterData&&t.options.attributeFilter?.includes('class')));
 assert(body.length===1,'description and main observer are not shared',body.map(o=>o.targets));
 const filters=body[0].targets.filter(t=>t.target==='BODY'&&t.options.subtree).pop().options.attributeFilter;
 for(const n of ['hidden','open','class','aria-expanded','aria-selected','data-split','id','contenteditable'])
   assert(filters.includes(n),'missing observer filter '+n);

 switchTab('records');await sleep(300);
 const root=$('records'),p=document.createElement('p');
 const original='第一段说明。第二段说明。';
 p.textContent=original;root.append(p);
 try{
   await sleep(120);uiNext.apply();
   assert(p.querySelector('.uiNextSecondary'),'added description not grouped',p.outerHTML);
   assert(p.textContent===original,'description text changed');
   p.textContent='';await sleep(80);
   const text=document.createTextNode('第三段说明。第四段说明。');p.append(text);
   await sleep(100);uiNext.apply();
   assert(p.querySelector('.uiNextSecondary'),'child description not grouped',p.outerHTML);

   const edit=document.createElement('p');edit.setAttribute('contenteditable','true');
   edit.textContent='可编辑说明。保留原文。';root.append(edit);
   try{
     await sleep(100);uiNext.apply();
     assert(!edit.querySelector('.uiNextSecondary'),'editable description changed');
     edit.removeAttribute('contenteditable');uiNext.apply();await sleep(80);
     assert(edit.querySelector('.uiNextSecondary'),'contenteditable change not observed',edit.outerHTML);
     assert(edit.textContent==='可编辑说明。保留原文。','editable text changed');
   }finally{edit.remove()}

   const holder=document.createElement('div'),inner=document.createElement('p');
   inner.textContent='动态容器说明。另一段说明。';holder.append(inner);root.append(holder);
   try{
     await sleep(100);
     inner.replaceChildren(document.createTextNode('初始'));
     uiNext.apply();await sleep(80);
     inner.firstChild.data='同步更新说明。同步更新完成。';
     uiNext.apply();
     assert(inner.textContent==='同步更新说明。同步更新完成。','character data changed');
     assert(inner.querySelector('.uiNextSecondary'),'synchronous description update missing',inner.outerHTML);
   }finally{holder.remove()}

   const dynamic=document.createElement('div'),dp=document.createElement('p');
   dp.textContent='外部说明。等待归入容器。';dynamic.append(dp);B.append(dynamic);
   try{
     await sleep(100);
     const prior=$('fit'),oldId=prior?prior.id:null;
     if(prior)prior.removeAttribute('id');
     try{
       dynamic.id='fit';uiNext.apply();await sleep(80);
       assert(dp.querySelector('.uiNextSecondary'),'id change not observed',dynamic.outerHTML);
     }finally{
       dynamic.removeAttribute('id');
       if(prior)prior.id=oldId;
     }
   }finally{dynamic.remove()}

   // Main observer still opens and closes dialogs through the shared subscription.
     const d=$('node69');
   try{
     uiNext.clear();d.show();await sleep(300);
     d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:8}));
     d.close();await sleep(20);
     assert(document.querySelector('.uiNextDialogExit'),'main observer lost dialog close');
   }finally{if(d.open)d.close();uiNext.clear()}
   return {sharedBodyObservers:body.length,observers:observerLists.length};
 }finally{p.remove();await sleep(80)}
}"""

SCENE = r"""async kind=>{
 const {$,sleep}=T;
 const {reset,open,close,shared,box,rect,hideToast,tick,trail}=M;
 await reset();
 toast('导出失败，请重试');await tick();
 for(const a of $('toast').getAnimations()){try{a.finish()}catch{}}
 await sleep(30);
 let r=rect($('toast'));
 if(kind==='exit'){
   await open(r[1]-35,110);
   toast('导出失败，请重试');await tick();
   for(const a of $('toast').getAnimations()){try{a.finish()}catch{}}
   r=rect($('toast'));
   await close();
 }else{
   shared(box(0,r[1]-100,innerWidth,180),box(0,r[1]-100,innerWidth,180));
 }
 if(kind!=='live'){
   $('toast').style.display='none';await tick();
 }
 for(const a of $('toast').getAnimations()){try{a.finish()}catch{}}
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 r=rect(kind==='live'?$('toast'):document.querySelector('.uiNextToastExit')||$('toast'));
 const els=[...document.querySelectorAll('.uiNextDialogExit,.uiNextGhost,.uiNextToastExit,.uiNextTrail')];
 for(const e of els)for(const a of e.getAnimations()){a.pause();a.currentTime=10}
 return {toast:[Math.round((r[0]+r[2])/2),Math.round((r[1]+r[3])/2)],
   elements:els.map(e=>({cls:e.className,masked:!!(e.style.webkitMaskImage||e.parentElement.style.webkitMaskImage)}))};
}"""


def runtime():
    from playwright.sync_api import sync_playwright
    from PIL import Image
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L14.3 runtime: chromium unavailable")
        return
    shots = os.getenv("L143_SHOTS")
    report = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    key = f"{w}-{theme}"
                    if os.getenv("L143_ONLY") and os.getenv("L143_ONLY") != key:
                        continue
                    ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                              has_touch=True, color_scheme=theme, device_scale_factor=1,
                                              accept_downloads=True)
                    hour = 12 if theme == "light" else 23
                    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                     class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                     static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                    ctx.add_init_script(TRACK)
                    if w == 360:
                        ctx.add_init_script("""(()=>{const s=CSS.supports.bind(CSS);CSS.supports=function(...a){
                          if(a[0]==='height'&&a[1]==='1dvh')return false;
                          if(a[0]==='(height: 1dvh)')return false;return s(...a)}})()""")
                    p = ctx.new_page()
                    p.set_default_timeout(30000)
                    errors = []
                    p.on("pageerror", lambda e: errors.append(str(e)))
                    p.route("https://local.lut.invalid/**", asset)
                    photo = (STUDIO / "sample.jpg").read_bytes()
                    p.route("https://local.lut.invalid/capture/**",
                            lambda r: r.fulfill(body=photo, content_type="image/jpeg"))
                    p.add_init_script("""(()=>{const a=HTMLAnchorElement.prototype.click;
                      HTMLAnchorElement.prototype.click=function(){if(this.download)return;return a.call(this)}})()""")
                    p.goto("https://local.lut.invalid/index.html")
                    p.wait_for_function("window.init31&&!busy")
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files({"name": "photo.jpg", "mimeType": "image/jpeg", "buffer": photo})
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)
                    assert p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light")
                    p.evaluate(SETUP)
                    p.evaluate(SETUP2)

                    def cap(name):
                        overflow = p.evaluate("document.documentElement.scrollWidth-innerWidth")
                        assert overflow <= 1, (key, name, "horizontal overflow", overflow)
                        data = p.screenshot()
                        if shots:
                            dest = Path(shots) / key
                            dest.mkdir(parents=True, exist_ok=True)
                            (dest / (name + ".png")).write_bytes(data)
                        return Image.open(io.BytesIO(data)).convert("RGB")

                    motion = p.evaluate(MOTION)
                    descriptions = p.evaluate(DESCRIPTIONS)
                    feedback = p.evaluate(FEEDBACK)

                    pixels = {}
                    for kind in ["live", "shared", "exit"]:
                        scene = p.evaluate(SCENE, kind)
                        assert scene["elements"] and any(e["masked"] for e in scene["elements"]), (key, kind, scene)
                        shown = cap(kind)
                        # Hide only decorative layers to compare the underlying message pixels.
                        p.evaluate("""()=>{for(const e of document.querySelectorAll(
                          '.uiNextDialogExit,.uiNextGhost,.uiNextToastCut,.uiNextTrail')){
                          e.dataset.testVisibility143=e.style.visibility;e.style.visibility='hidden'}}""")
                        hidden = Image.open(io.BytesIO(p.screenshot())).convert("RGB")
                        cx, cy = scene["toast"]
                        diff = 0
                        total = 0
                        for yy in range(cy - 10, cy + 11, 2):
                            for xx in range(cx - 40, cx + 41, 4):
                                a, b = shown.getpixel((xx, yy)), hidden.getpixel((xx, yy))
                                diff += max(abs(a[i] - b[i]) for i in range(3))
                                total += 1
                        avg = diff / total
                        assert avg < 3, (key, kind, "decoration covers toast", avg, scene)
                        pixels[kind] = round(avg, 3)

                    for tab in ["home", "edit", "filters", "export", "assets"]:
                        p.evaluate("t=>{document.getElementById('toast').style.display='none';switchTab(t)}", tab)
                        p.wait_for_timeout(320)
                        p.evaluate("uiNext.clear()")
                        cap(tab)

                    p.emulate_media(reduced_motion="reduce")
                    p.wait_for_timeout(100)
                    p.evaluate("""async()=>{
                      const c=document.createElement('canvas');c.width=c.height=8;
                      cameraUiNext.fly({left:10,top:10,width:40,height:40},{left:50,top:50,width:80,height:80},c.toDataURL());
                      toast('减少动态效果');await Promise.resolve();await Promise.resolve();
                      document.getElementById('toast').style.display='none';
                      await new Promise(r=>setTimeout(r,50));
                      if(document.querySelector(M.selector))throw Error('reduced motion decoration');
                    }""")
                    p.emulate_media(reduced_motion="no-preference")
                    p.wait_for_timeout(100)
                    p.evaluate("()=>{M.restoreDock();if(M.savedDialog==null)M.d.removeAttribute('style');else M.d.setAttribute('style',M.savedDialog);uiNext.clear();switchTab('home')}")
                    p.wait_for_timeout(300)

                    camera(p)
                    dims = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    assert dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]), (key, dims)
                    cap("camera")
                    recordings(p)
                    assert p.evaluate(PREFERENCE)["found"], (key, "camera preference missing")
                    p.evaluate(SET_PREF, False)
                    recordings(p)
                    camera_result = p.evaluate("""async()=>{
                      const {$,sleep,assert,reset,flush,fb,pointer}=T;
                      await reset();
                      const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
                      const controls=[...document.querySelectorAll(
                        '#movieList352 button,#movieList352 summary,#categories347 button,#zoomRail348 button')];
                      for(const b of controls){
                        await reset();
                        window.addEventListener('click',stop);
                        try{b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await flush()}
                        finally{window.removeEventListener('click',stop)}
                        assert(!fb.length,'camera feedback preference off',{id:b.id,text:b.textContent,fb});
                      }
                      await reset();
                      status('已保存：相机关闭反馈',100);toast('无法保存：相机关闭反馈');
                      await sleep(100);
                      assert(!fb.length,'camera result feedback preference off',fb);
                      uiNextLifecycle(false);await sleep(20);uiNextLifecycle(true);await sleep(100);
                      for(const kind of ['tick','tap','detent','confirm','warn'])uiNext.haptic(kind,true);
                      await flush();
                      assert(!fb.length,'camera lifecycle feedback preference off',fb);
                      return {controls:controls.length,feedback:[...fb]};
                    }""")
                    cap("camera-recordings")
                    p.evaluate("uiNextLifecycle(false)")
                    assert p.evaluate("document.querySelectorAll(M.selector+ ',.uiNext-press').length") == 0
                    p.evaluate("uiNextLifecycle(true)")
                    assert not errors, (key, errors)
                    report[key] = {"motion": motion, "descriptions": descriptions, "feedback": feedback,
                                   "toastPixelDifference": pixels, "camera": camera_result}
                    print("PASS L14.3", key, json.dumps(report[key], ensure_ascii=False), flush=True)
                    ctx.close()
        finally:
            browser.close()
    if os.getenv("L143_REPORT"):
        Path(os.environ["L143_REPORT"]).write_text(
            json.dumps(report, ensure_ascii=False, indent=2) + chr(10), encoding="utf-8")


if __name__ == "__main__":
    runtime()
    print("PASS check_l143", bundle_size(STUDIO), "generated bytes")
