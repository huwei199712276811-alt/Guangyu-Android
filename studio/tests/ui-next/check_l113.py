"""L11.3: darkroom, album, recording and file-picker feedback; incremental sync."""
from pathlib import Path
import os
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size
from check_l92 import asset
from check_l112 import camera, recordings, curve, click, RECTS

assert bundle_size(STUDIO) < 100000, "FAIL L11.3 generated UI size"

SETUP = r"""()=>{
 const $=id=>document.getElementById(id),H=document.documentElement,B=document.body;
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const assert=(ok,msg,data)=>{if(!ok)throw Error(msg+(data===undefined?'':': '+JSON.stringify(data)))};
 const real=performance.now.bind(performance);
 window.FeedbackUI={play:k=>T.fb.push(k),click:()=>T.fb.push('click')};
 let offset=0,fixed=null;
 Object.defineProperty(performance,'now',{configurable:true,value:()=>fixed===null?real()+offset:fixed});
 const T=window.T={$,H,B,sleep,assert,fb:[],tested:0};
 T.reset=async()=>{fixed=null;offset+=1000;await sleep(2);T.fb.length=0};
 T.freeze=()=>{fixed=performance.now()};
 T.advance=ms=>{fixed+=ms};
 T.thaw=()=>{fixed=null;offset+=1000};
 T.flush=async()=>{await Promise.resolve();await Promise.resolve()};
 T.tap=async(b,expected,name)=>{
   assert(b,'missing control '+(name||''));
   await T.reset();
   let actions=0;
   const stop=e=>{actions++;e.preventDefault();e.stopImmediatePropagation()};
   b.addEventListener('click',stop,true);
   try{
     const ev=new MouseEvent('click',{bubbles:true,cancelable:true});
     b.dispatchEvent(ev);b.dispatchEvent(ev);
     await T.flush();
     assert(actions===2||(actions===0&&expected.length===0&&T.disabled(b)),'action count '+(name||b.id)+' '+actions);
     const got=[...T.fb].sort().join(','),want=[...expected].sort().join(',');
     assert(got===want,(name||b.id||b.textContent.trim())+' feedback',{got,want});
   }finally{b.removeEventListener('click',stop,true)}
   T.tested++;
 };
 T.disabled=b=>!!b.disabled||!!b.closest('[hidden],[inert],[aria-disabled=true]')||b.matches(':disabled');
 T.controls=s=>[...$(s).querySelectorAll('button,summary,[role=button],[role=tab],input[type=checkbox]')];
 T.pointer=(el,type,x=5,y=5)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,isPrimary:true,pointerId:1,pointerType:'touch',clientX:x,clientY:y}));
 return true;
}"""

EDITOR = r"""async()=>{
 const {$,H,B,sleep,assert,fb,reset,flush,tap,pointer}=T;
 const both=['tap','click'],none=[];
 const counts={};
 switchTab('edit');await sleep(150);
 $('albumBtn34').click();await sleep(300);
 assert($('album34').open,'album open');
 const album=T.controls('album34');
 for(const b of album)await tap(b,T.disabled(b)?none:both,'album '+b.id);
 counts.album=album.length;
 $('choose35').click();await sleep(150);
 for(const id of ['all35','cancel35','accept35']){
   const b=$(id);await tap(b,T.disabled(b)?none:both,'album selection '+id);
 }
 // Album selection handles clicks in capture phase on the grid itself.
 for(const b of [...$('agrid34').children]){
   await reset();
   const before=b.getAttribute('aria-pressed');
   const ev=new MouseEvent('click',{bubbles:true,cancelable:true});
   b.dispatchEvent(ev);await flush();
   assert(b.getAttribute('aria-pressed')!==before,'album selection did not change');
   assert([...fb].sort().join(',')==='click,tap','album selection thumbnail',fb);
   await reset();
   b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await flush();
   assert(b.getAttribute('aria-pressed')===before,'album selection restore');
   T.tested++;
 }
 $('album34').close();await sleep(100);

 $('openLab37').click();await sleep(400);
 assert($('lab37').open,'darkroom open');
 let dark=0,selects=0;
 for(let i=0;i<8;i++){
   $('tab37_'+i).click();await sleep(80);
   for(const b of [...$('lab37').querySelectorAll('#options37 button,#options37 summary')]){
     await tap(b,T.disabled(b)?none:both,'darkroom '+i+' '+(b.id||b.title));
     dark++;
   }
 }
 $('tab37_0').click();await sleep(100);
 for(const b of [$('dismiss37'),$('commit37'),$('proofHint37'),$('reset37'),$('hold37')])
   await tap(b,T.disabled(b)?none:both,'darkroom '+b.id);
 for(const s of $('lab37').querySelectorAll('select')){
   await tap(s,none,'select opening '+s.id);
   await reset();
   const stop=e=>e.stopImmediatePropagation();
   s.addEventListener('change',stop,true);
   try{
     s.dispatchEvent(new Event('change',{bubbles:true}));await flush();
     assert([...fb].sort().join(',')==='click,tap','select change '+s.id,fb);
     s.disabled=true;await reset();
     s.dispatchEvent(new Event('change',{bubbles:true}));await flush();
     assert(fb.length===0,'disabled select '+s.id,fb);
   }finally{s.disabled=false;s.removeEventListener('change',stop,true)}
   selects++;
 }
 $('tab37_1').click();await sleep(100);
 const range=$('lab37').querySelector('input[type=range]');
 await reset();
 const stopRange=e=>e.stopImmediatePropagation();
 range.addEventListener('change',stopRange,true);
 range.dispatchEvent(new Event('change',{bubbles:true}));await flush();
 assert([...fb].sort().join(',')==='click,tap','darkroom range',fb);
 range.removeEventListener('change',stopRange,true);
 $('bottom37').inert=true;
 await tap($('tab37_0'),none,'inert darkroom');
 $('bottom37').inert=false;
 $('lab37').close();await sleep(150);
 Object.assign(counts,{dark,selects});

 // Every existing file input, including hidden inputs opened by other buttons.
 let files=0;
 for(const f of document.querySelectorAll('input[type=file]')){
   const parent=f.parentElement,next=f.nextSibling,holder=document.createElement('div');
   const hidden=f.hidden;
   // Use a visible wrapper so hidden attribute itself can be tested independently.
   B.append(holder);holder.append(f);f.hidden=false;
   try{
     await tap(f,both,'file '+f.id);
     f.disabled=true;await tap(f,none,'disabled file '+f.id);f.disabled=false;
     f.setAttribute('aria-disabled','true');await tap(f,none,'aria disabled file '+f.id);
     f.removeAttribute('aria-disabled');
     holder.inert=true;await tap(f,none,'inert file '+f.id);holder.inert=false;
     await reset();
     f.dispatchEvent(new Event('cancel',{bubbles:true}));
     await flush();assert(!fb.length,'file cancellation feedback '+f.id,fb);
     files++;
   }finally{
     f.hidden=hidden;parent.insertBefore(f,next&&next.parentNode===parent?next:null);holder.remove();
   }
 }
 counts.files=files;
 // A visible trigger outside the previous haptic containers opens a hidden picker.
 switchTab('edit');await sleep(150);
 const trigger=document.createElement('button');trigger.textContent='打开文件';B.append(trigger);
 const hiddenFile=$('solo34');
 let pickerClicks=0;
 const hideStop=e=>{pickerClicks++;e.preventDefault();e.stopImmediatePropagation()};
 const launch=()=>hiddenFile.click();
 hiddenFile.addEventListener('click',hideStop,true);
 trigger.addEventListener('click',launch);
 try{
   await reset();trigger.click();await flush();
   assert(pickerClicks===1&&[...fb].sort().join(',')==='click,tap','indirect hidden file picker',{pickerClicks,fb});
   hiddenFile.disabled=true;
   await reset();trigger.click();await flush();
   assert(!fb.includes('tap'),'indirect disabled file picker',fb);
 }finally{
   hiddenFile.disabled=false;hiddenFile.removeEventListener('click',hideStop,true);trigger.remove();
 }

 // Native label forwarding must produce only one set of feedback.
 switchTab('records');await sleep(200);
 const input=$('projectImport'),label=input.labels[0];
 for(const disabled of [false,true]){
   input.disabled=disabled;await reset();
   let forwarded=0;
   const stop=e=>{forwarded++;e.preventDefault();e.stopImmediatePropagation()};
   input.addEventListener('click',stop,true);
   try{
     label.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
     await flush();
     if(disabled)assert(fb.length===0,'disabled file label',fb);
     else assert(forwarded===1&&[...fb].sort().join(',')==='click,tap','file label forwarding',{forwarded,fb});
   }finally{input.removeEventListener('click',stop,true);input.disabled=false}
 }

 // Exact deduplication boundaries.
 const b=document.createElement('button');b.textContent='L11.3';$('lab37').append(b);
 $('lab37').show();
 const halt=e=>{e.preventDefault();e.stopImmediatePropagation()};
 b.addEventListener('click',halt,true);
 const fire=async()=>{b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));await flush()};
 try{
   for(const state of ['disabled','aria','hidden','inert']){
     if(state==='disabled')b.disabled=true;
     if(state==='aria')b.setAttribute('aria-disabled','true');
     if(state==='hidden')b.hidden=true;
     if(state==='inert')b.parentElement.setAttribute('inert','');
     await tap(b,none,state);
     b.disabled=false;b.hidden=false;b.removeAttribute('aria-disabled');b.parentElement.removeAttribute('inert');
   }
   await reset();T.freeze();
   await fire();assert([...fb].sort().join(',')==='click,tap','initial dedupe',fb);
   fb.length=0;T.advance(69);await fire();assert(!fb.length,'69ms feedback',fb);
   T.advance(1);await fire();assert(fb.join(',')==='tap','70ms haptic',fb);
   fb.length=0;T.advance(9);await fire();assert(!fb.length,'79ms sound',fb);
   T.advance(1);await fire();assert(fb.join(',')==='click','80ms sound',fb);
   T.thaw();

   for(const kind of ['pointercancel','dragstart','outside']){
     await reset();
     const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
     pointer(b,'pointerdown',x,y);
     if(kind==='outside'){
       pointer(b,'pointermove',x,y); 
       b.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,isPrimary:true,pointerId:1,clientX:r.right+30,clientY:y}));
     }else if(kind==='dragstart')b.dispatchEvent(new Event('dragstart',{bubbles:true}));
     else pointer(b,'pointercancel',x,y);
     await fire();assert(!fb.length,kind+' feedback',fb);
     await reset();
     pointer(b,'pointerdown',x,y);pointer(b,'pointerup',x,y);
     await fire();assert([...fb].sort().join(',')==='click,tap',kind+' recovery',fb);
   }

   await reset();uiNextLifecycle(false);await fire();
   assert(!fb.length,'background feedback',fb);
   uiNextLifecycle(true);await sleep(150);
   await reset();await fire();assert([...fb].sort().join(',')==='click,tap','foreground recovery',fb);

   await reset();
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
   document.dispatchEvent(new Event('visibilitychange'));
   try{await fire();assert(!fb.length,'hidden document feedback',fb)}
   finally{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));}
   await sleep(150);

   await reset();
   b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
   uiNextLifecycle(false);await flush();
   assert(!fb.includes('tap'),'queued feedback after background',fb);
   uiNextLifecycle(true);await sleep(150);

   await reset();H.classList.remove('g345');uiNext.apply();
   await fire();assert(!fb.length,'original appearance feedback',fb);
   H.classList.add('g345');uiNext.apply();await sleep(100);
 }finally{b.remove();$('lab37').close()}
 return counts;
}"""

PERFORMANCE = r"""async()=>{
 const {$,H,B,sleep,assert}=T;
 switchTab('records');await sleep(200);uiNext.apply();
 const selector='#filters .empty36,:is(#home,#records,#filters,#assets,#fit,#export,#lab37) p,#strip71>p';
 const matches=Element.prototype.matches,qa=Element.prototype.querySelectorAll;
 let scanned=0;
 Element.prototype.matches=function(s){
   if(s===selector&&this.closest?.('#deck344,#stage344'))scanned++;
   return matches.call(this,s);
 };
 Element.prototype.querySelectorAll=function(s){
   if(s===selector&&this.closest?.('#deck344,#stage344'))scanned++;
   return qa.call(this,s);
 };
 const box=document.createElement('div');
 try{
   $('tray344').append(box);
   for(let i=0;i<30;i++){
     const p=document.createElement('p');p.textContent='相机说明'+i+'。保持原样。';box.append(p);
   }
   box.firstChild.firstChild.data='相机文字更新。保持原样。';
   uiNext.apply();
   assert(scanned===0,'camera subtree scanned',scanned);
   assert(!box.querySelector('.uiNextSecondary'),'camera text changed');
   const moved=box.firstChild;$('records').append(moved);uiNext.apply();
   assert(moved.querySelectorAll('.uiNextSecondary').length===2,'moved out of camera');
   assert(moved.textContent==='相机文字更新。保持原样。','moved text changed');
   moved.remove();
 }finally{Element.prototype.matches=matches;Element.prototype.querySelectorAll=qa;box.remove()}

 switchTab('home');await sleep(350);uiNext.apply();
 const dock=$('dock32'),orig=Element.prototype.getBoundingClientRect;
 let reads=0;
 Element.prototype.getBoundingClientRect=function(){if(this===dock)reads++;return orig.call(this)};
 try{uiNext.apply()}finally{Element.prototype.getBoundingClientRect=orig}
 assert(reads===1,'home dock geometry reads '+reads);
 const active=dock.querySelector('button.uiNext-cap-on');
 if(active&&dock.getClientRects().length){
   const d=dock.getBoundingClientRect(),a=active.getBoundingClientRect();
   const sx=parseFloat(dock.style.getPropertyValue('--ui-cap-sx'));
   if(a.width>=2)assert(Math.abs(sx*100-Math.max(28,a.width-4))<.2,'dock capsule width',{sx,width:a.width});
   assert(d.width>0,'dock missing');
 }
 switchTab('edit');await sleep(200);uiNext.apply();
 assert(dock.getBoundingClientRect().width>0,'editor dock');
 H.classList.remove('g345');uiNext.apply();
 assert(!H.classList.contains('uiNext'),'original UI');
 H.classList.add('g345');uiNext.apply();await sleep(100);
 assert(H.classList.contains('uiNext'),'reenabled UI');
 return {scanned,reads};
}"""

CAMERA = r"""async(kind)=>{
 const {$,H,B,sleep,assert,fb,tap}=T;
 let n=0;
 const root=kind==='recordings'?$('movieList352'):$('list344');
 assert(root,'missing camera '+kind);
 const controls=[...root.querySelectorAll('button,summary,[role=button],[role=tab],select')];
 if(kind==='recordings'){
   const opener=[...root.parentElement.children].find(e=>e.tagName==='BUTTON'&&e.textContent.trim()==='录像记录');
   assert(opener,'recording list button');controls.unshift(opener);
 }
 assert(controls.length>0,'no camera controls '+kind);
 for(const b of controls){
   const native=b.hasAttribute('aria-pressed')&&!!window.Camera344?.tick350;
   await tap(b,T.disabled(b)||native?[]:['tap'],kind+' '+(b.getAttribute('aria-label')||b.textContent.trim()));
   n++;
 }
 const b=root.querySelector('button');assert(b,'camera button');
 b.disabled=true;await tap(b,[],'disabled '+kind);b.disabled=false;
 b.setAttribute('aria-disabled','true');await tap(b,[],'aria disabled '+kind);b.removeAttribute('aria-disabled');
 const setting=document.createElement('details');setting.className='config350';
 setting.innerHTML='<label><input type="checkbox">轻触反馈</label>';
 $('deck344').append(setting);
 try{
   await tap(b,[],'camera vibration preference '+kind);
   setting.querySelector('input').checked=true;
   await tap(b,b.hasAttribute('aria-pressed')&&window.Camera344?.tick350?[]:['tap'],'camera vibration enabled '+kind);
 }finally{setting.remove()}
 await T.reset();uiNextLifecycle(false);
 await tap(b,[],'background '+kind);
 uiNextLifecycle(true);await sleep(150);
 await T.reset();T.pointer(b,'pointerdown');T.pointer(b,'pointercancel');
 await tap(b,[],'canceled '+kind);
 await T.reset();T.pointer(b,'pointerdown',1,1);T.pointer(b,'pointerup',1,1);
 await tap(b,b.hasAttribute('aria-pressed')&&window.Camera344?.tick350?[]:['tap'],'recovered '+kind);

 if(kind==='recordings'){
   const other=[...$('categories347').querySelectorAll('button')].find(x=>x.textContent.trim()==='录像');
   if(other)await tap(other,[],'ordinary camera control');
 }
 return n;
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L11.3 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L11.3 runtime: chromium unavailable")
        return
    shots = os.getenv("L113_SHOTS")
    with tempfile.TemporaryDirectory(prefix="l113-") as td, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    label = f"{w}x{h} {theme}"
                    if os.getenv("L113_ONLY") and os.getenv("L113_ONLY") != f"{w}-{theme}":
                        continue
                    ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                              has_touch=True, color_scheme=theme, device_scale_factor=1)
                    hour = 12 if theme == "light" else 23
                    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                     class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                     static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                    if w == 360:
                        ctx.add_init_script("""(()=>{const s=CSS.supports.bind(CSS);CSS.supports=function(...a){
                          if(a[0]==='height'&&a[1]==='1dvh')return false;
                          if(a[0]==='(height: 1dvh)')return false;return s(...a)}})()""")
                    p = ctx.new_page()
                    p.set_default_timeout(15000)
                    errors = []
                    p.on("pageerror", lambda e: errors.append(str(e)))
                    p.route("https://local.lut.invalid/**", asset)
                    photo = (STUDIO / "sample.jpg").read_bytes()
                    p.route("https://local.lut.invalid/capture/**",
                            lambda r: r.fulfill(body=photo, content_type="image/jpeg"))
                    p.goto("https://local.lut.invalid/index.html")
                    p.wait_for_function("window.init31&&!busy")
                    assert p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light")
                    files = []
                    for i in range(2):
                        f = Path(td) / f"{w}-{theme}-{i}.jpg"
                        f.write_bytes(photo)
                        files.append(str(f))
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files(files)
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)

                    def cap(name):
                        p.wait_for_timeout(300)
                        assert p.evaluate("document.documentElement.scrollWidth-innerWidth") <= 1, label + " overflow " + name
                        if shots:
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / (name + ".png")))

                    p.evaluate(SETUP)
                    editor = p.evaluate(EDITOR)
                    perf = p.evaluate(PERFORMANCE)

                    # Actual touch activation and native file chooser cancellation.
                    p.evaluate("switchTab('records')")
                    p.wait_for_timeout(250)
                    p.locator("#projectImport").scroll_into_view_if_needed()
                    p.wait_for_timeout(150)
                    p.evaluate("T.fb.length=0")
                    with p.expect_file_chooser():
                        p.locator("#projectImport").tap()
                    p.wait_for_timeout(150)
                    fb = p.evaluate("T.fb")
                    assert fb.count("tap") == 1 and fb.count("click") == 1, (label, "touch file picker", fb)
                    p.evaluate("""()=>{T.fb.length=0;document.querySelector('#projectImport').dispatchEvent(new Event('cancel'))}""")
                    p.wait_for_timeout(50)
                    assert p.evaluate("T.fb") == [], (label, "picker cancel")
                    cap("file-picker")

                    # Indirect picker opened by a button outside the previous haptic containers.
                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(200)
                    click(p, "#albumBtn34", 350)
                    cap("album")
                    click(p, "#closeA34", 200)
                    p.evaluate("document.querySelector('#openLab37').click()")
                    p.wait_for_timeout(500)
                    cap("darkroom")
                    p.evaluate("document.querySelector('#lab37').close()")

                    p.evaluate("switchTab('home')")
                    p.wait_for_timeout(300)
                    camera(p)
                    dims = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    assert dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]), (label, dims)
                    recordings(p)
                    rec = p.evaluate(CAMERA, "recordings")
                    cap("recordings")

                    p.evaluate("""()=>{document.querySelector('#deck344 [aria-label=收起当前面板]')?.click();
                      [...document.querySelectorAll('#deck344 button')].find(b=>
                        b.textContent.trim()==='拍摄记录'&&b.getClientRects().length)?.click()}""")
                    p.wait_for_timeout(300)
                    if p.evaluate("document.querySelector('#deck344').dataset.page348") != "album":
                        p.evaluate("""()=>{[...document.querySelectorAll('#deck344 button')]
                          .find(b=>b.textContent.trim()==='拍摄记录')?.click()}""")
                        p.wait_for_timeout(300)
                    p.evaluate("""()=>photo344.event('album',[{id:'ad24f09d-6eb7-46f8-a721-001ab8923820',
                      complete:true,count:1,time:100}])""")
                    p.wait_for_timeout(300)
                    p.evaluate("Object.assign(window.Camera344,{tick350(){window.nativeTicks=(window.nativeTicks||0)+1}})")
                    cam_album = p.evaluate(CAMERA, "camera album")
                    cap("camera-album")

                    p.evaluate("window.back31()")
                    p.wait_for_timeout(250)
                    if p.evaluate("!document.querySelector('#deck344').hidden"):
                        p.evaluate("window.back31()")
                        p.wait_for_timeout(250)

                    p.set_viewport_size({"width": h, "height": w})
                    p.wait_for_timeout(350)
                    curve(p)
                    p.wait_for_timeout(300)
                    p.evaluate("uiNext.apply()")
                    before = p.evaluate(RECTS, ["#stage", "#picture", "main>.left", "main>.right", "#dock32"])
                    p.evaluate("uiNext.apply()")
                    after = p.evaluate(RECTS, ["#stage", "#picture", "main>.left", "main>.right", "#dock32"])
                    assert before == after, (label, "unstable landscape geometry", before, after)
                    assert after["main>.right"]["left"] >= after["main>.left"]["right"] - 1, (label, after)
                    cap("landscape-curve")
                    assert not errors, (label, errors)
                    print("PASS L11.3", label, {"editor": editor, "recordings": rec,
                          "cameraAlbum": cam_album, "performance": perf}, flush=True)
                    ctx.close()
        finally:
            browser.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l113", bundle_size(STUDIO), "generated bytes")
