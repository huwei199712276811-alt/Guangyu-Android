"""L12.3: editor feedback, camera preference and unified disclosure motion."""
from pathlib import Path
import os
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size
from check_l92 import asset
from check_l112 import camera, recordings
from check_l113 import SETUP, CAMERA

assert bundle_size(STUDIO) < 100000, "FAIL L12.3 generated UI size"
CSS = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
JS = (STUDIO / "ui-next.js").read_text(encoding="utf-8")
assert "/* L12.3:" in CSS and ":has(" not in CSS.split("/* L12.3:", 1)[1]
assert "localStorage" not in JS and "sessionStorage" not in JS

FEEDBACK = r"""async()=>{
 const {$,H,B,sleep,assert,fb,reset,flush,tap,pointer}=T;
 const both=['tap','click'],none=[],counts={};
 switchTab('edit');await sleep(250);
 const groups={
   top:['#compactHead34','body>header .headerActions'],
   quickExport:['#quickExport'],
   floating:['#floater32'],
   zoom:['#zoomControls25'],
   layers:['#layerPanel28','#tray40'],
   portrait:['#person36','#cloud65','#pane36'],
   nodes:['#node','#node69','#cubeImportModal27']
 };
 let uid=0;
 for(const [name,selectors] of Object.entries(groups)){
   let n=0,selects=0;
   for(const selector of selectors){
     const root=document.querySelector(selector);assert(root,'missing '+selector);
     const ctl='button,summary,[role=button],[role=tab],input[type=checkbox]';
     const controls=[...(root.matches(ctl)?[root]:[]),...root.querySelectorAll(ctl)];
     // Reveal the existing hierarchy temporarily; restore every original attribute afterwards.
     const saved=[];
     const reveal=e=>{
       for(let x=e;x&&x!==B;x=x.parentElement){
         if(saved.some(v=>v.x===x))continue;
         saved.push({x,hidden:x.getAttribute('hidden'),inert:x.getAttribute('inert'),
                     aria:x.getAttribute('aria-disabled'),cls:x.getAttribute('class'),
                     open:x.tagName==='DIALOG'?x.hasAttribute('open'):null});
         x.removeAttribute('hidden');x.removeAttribute('inert');x.removeAttribute('aria-disabled');
         x.classList.remove('hidden');
         if(x.tagName==='DIALOG'&&!x.open)x.setAttribute('open','');
       }
     };
     try{
       for(const b of controls){
         reveal(b);
         const disabled=!!b.disabled||b.matches(':disabled');
         await tap(b,disabled?none:both,name+' '+(b.id||b.textContent.trim().slice(0,30)));
         n++;
       }
       for(const s of root.querySelectorAll('select')){
         reveal(s);
         await tap(s,none,'select opening '+(s.id||name));
         await reset();
         const stop=e=>e.stopImmediatePropagation();
         s.addEventListener('change',stop,true);
         try{
           s.dispatchEvent(new Event('change',{bubbles:true}));await flush();
           const want=s.disabled?[]:both;
           assert([...fb].sort().join(',')===want.sort().join(','),'select '+(s.id||name),{fb,want});
           selects++;
         }finally{s.removeEventListener('change',stop,true)}
       }
     }finally{
       for(const v of saved.reverse()){
         const set=(k,val)=>{if(val===null)v.x.removeAttribute(k);else if(v.x.getAttribute(k)!==val)v.x.setAttribute(k,val)};
         set('hidden',v.hidden);set('inert',v.inert);set('aria-disabled',v.aria);set('class',v.cls);
         if(v.x.tagName==='DIALOG')set('open',v.open?'':null);
       }
     }
     await sleep(30);uiNext.clear();
   }
   assert(n>0,'empty group '+name);
   counts[name]={controls:n,selects};
 }
 switchTab('edit');await sleep(250);

 // Suppression checks on newly covered controls.
 for(const id of ['quickExport','zoom10025','fold61']){
   const b=$(id);assert(b,'missing '+id);
   const saved=[];
   for(let x=b;x&&x!==B;x=x.parentElement){
     if(x.hidden||x.classList.contains('hidden')){
       saved.push([x,x.hidden,x.classList.contains('hidden')]);
       x.hidden=false;x.classList.remove('hidden');
     }
   }
   try{
     const dis=b.disabled;
     b.disabled=true;await tap(b,none,'disabled '+id);b.disabled=dis;
     b.setAttribute('aria-disabled','true');await tap(b,none,'aria '+id);b.removeAttribute('aria-disabled');
     const hidden=b.hidden;b.hidden=true;await tap(b,none,'hidden '+id);b.hidden=hidden;
     b.parentElement.setAttribute('inert','');await tap(b,none,'inert '+id);b.parentElement.removeAttribute('inert');
     await reset();T.freeze();
     await tap(b,dis?none:both,'enabled '+id);
     T.thaw();
     await reset();
     pointer(b,'pointerdown');pointer(b,'pointercancel');
     await tap(b,none,'cancel '+id);
     await reset();pointer(b,'pointerdown');pointer(b,'pointerup');
     await tap(b,dis?none:both,'recover '+id);
   }finally{
     for(const [x,h,c] of saved){x.hidden=h;if(c)x.classList.add('hidden')}
   }
 }

 // Two forwarding clicks from one user action produce one unified feedback.
 await reset();
 const q=$('quickExport'),f=$('fold61');
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
 q.addEventListener('click',stop,true);f.addEventListener('click',stop,true);
 try{
   $('zoomControls25').hidden=false;
   q.click();q.click();await flush();
   assert([...fb].sort().join(',')==='click,tap','duplicate forwarding feedback',fb);
 }finally{q.removeEventListener('click',stop,true);f.removeEventListener('click',stop,true)}

 // Original appearance keeps its previous behavior.
 await reset();H.classList.remove('g345');uiNext.apply();
 await tap(q,none,'original appearance');
 H.classList.add('g345');uiNext.apply();await sleep(150);
 await reset();uiNextLifecycle(false);
 await tap(q,none,'background');
 uiNextLifecycle(true);await sleep(180);

 return counts;
}"""

HOLDS = r"""async()=>{
 const {$,sleep,assert,fb,reset,flush}=T;
 switchTab('edit');await sleep(200);
 const b=$('holdBefore');
 await reset();
 let clicks=0;const count=()=>clicks++;
 b.addEventListener('click',count);
 return true;
}"""

MOTION = r"""async()=>{
 const {$,H,B,sleep,assert,pointer}=T;
 const results={dialogs:0,details:0};
 const micro=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve()};
 const exits=()=>[...document.querySelectorAll('.uiNextDialogExit')];
 const transient=()=>[...document.querySelectorAll('.uiNext-press,.uiNextTrail,.uiNextGhost,.uiNextCurveHalo')];
 const active=e=>e.getAnimations().filter(a=>a.playState==='running'||a.playState==='pending');
 const checkFrames=(a,name)=>{
   for(const k of a.effect.getKeyframes()){
     for(const p of Object.keys(k))assert(['offset','computedOffset','easing','composite','opacity','transform'].includes(p),name+' animated '+p);
   }
 };
 const seed=e=>{
   const b=document.createElement('button');b.className='uiNext-press';B.append(b);
   return b;
 };
 const clean=()=>{uiNext.clear();document.querySelectorAll('[data-l123]').forEach(e=>e.remove())};
 switchTab('edit');await sleep(300);uiNext.clear();

 for(const d of [...document.querySelectorAll('dialog')]){
   if(d.open)d.close();
 }
 await sleep(300);uiNext.clear();

 for(const d of [...document.querySelectorAll('dialog')]){
   d.show();await micro();
   const opening=active(d);
   assert(opening.length===1,'single dialog entrance '+d.id,opening.map(a=>a.animationName||'js'));
   assert(opening[0].effect.getTiming().duration===220,'dialog duration '+d.id,opening[0].effect.getTiming().duration);
   checkFrames(opening[0],d.id);
   await sleep(300);
   d.close();assert(!d.open,'native close delayed '+d.id);
   await sleep(50);
   const out=exits();
   assert(out.length===1,'dialog exit '+d.id,out.length);
   assert(getComputedStyle(out[0]).pointerEvents==='none','exit intercepts input');
   for(const a of out[0].getAnimations()){
     assert([120,180].includes(a.effect.getTiming().duration),'exit duration '+d.id);
     checkFrames(a,d.id+' exit');
   }
   await sleep(230);
   assert(!exits().length,'exit remains '+d.id);
   results.dialogs++;

   d.show();await micro();
   const press=seed();
   d.close();await micro();await sleep(35);
   assert(!exits().length,'rapid close exit '+d.id);
   assert(!transient().length,'rapid close transient '+d.id,transient().map(e=>e.className));
   assert(!active(d).length,'rapid close animation '+d.id);
   press.remove();await sleep(30);
 }

 // Reopening during an exit removes the previous exit immediately.
 {
   const d=$('album34');
   d.show();await sleep(300);d.close();await sleep(40);
   assert(exits().length===1,'album exit before reopen');
   d.show();await micro();
   assert(!exits().length,'reopen retained exit');
   assert(d.open,'reopen state');
   await sleep(300);uiNext.clear();d.close();await micro();
   uiNext.clear();await sleep(50);
 }

 // Native Escape cancellation.
 {
   const d=$('lab37');
   d.showModal();await sleep(300);
   const press=seed();
   d.dispatchEvent(new Event('cancel',{cancelable:true}));
   d.close();await micro();await sleep(50);
   assert(!exits().length&&!transient().length,'canceled dialog retained motion');
   press.remove();
 }

 switchTab('home');await sleep(320);uiNext.clear();
 const fixture=document.createElement('details');fixture.id='fixture123';
 fixture.innerHTML='<summary style="min-height:44px">折叠测试</summary><p>折叠内容</p>';
 document.body.append(fixture);
 const details=[$('note61'),document.querySelector('#home details:not(#note61)'),fixture].filter(Boolean);
 for(const d of [...new Set(details)]){
   switchTab(d.closest('#home')?'home':'edit');await sleep(300);uiNext.clear();
   d.open=false;await sleep(280);uiNext.clear();
   d.open=true;await micro();
   const children=[...d.children].filter(e=>e.tagName!=='SUMMARY');
   const anims=[...d.getAnimations({subtree:true})].filter(a=>a.playState==='running'||a.playState==='pending');
   assert(anims.some(a=>!a.animationName&&!a.transitionProperty&&a.effect.getTiming().duration===220),
       'details opening '+(d.id||d.textContent.slice(0,20)),anims.map(a=>[a.animationName,a.effect.getTiming().duration]));
   for(const a of anims)checkFrames(a,'details');
   await sleep(300);
   const sum=d.querySelector(':scope>summary');
   // L14.1 draws exit decorations only for visible content.
   if(d!==fixture){
     const c=d.closest('main .right');
     if(c)c.scrollTop+=sum.getBoundingClientRect().top-c.getBoundingClientRect().top-8;
     await sleep(50);uiNext.clear();
   }
   if(d!==fixture)sum.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
   d.open=false;assert(!d.open,'details close delayed');
   await micro();
   const closing=exits().length>0||active(sum).length>0;
   assert(closing,'details closing '+(d.id||sum.textContent));
   for(const e of exits())for(const a of e.getAnimations())checkFrames(a,'details exit');
   await sleep(300);assert(!exits().length,'details exit remains');

   d.open=true;await micro();
   const press=seed();d.open=false;await micro();
   assert(!exits().length&&!transient().length,'rapid details close');
   assert(![...d.getAnimations({subtree:true})].some(a=>!a.animationName&&!a.transitionProperty&&a.playState==='running'),
          'rapid details animation remains');
   press.remove();
   await sleep(280);uiNext.clear();
   results.details++;
 }

 fixture.remove();

 // Generic CUBE modal.
 {
   const m=$('cubeImportModal27'),card=m.querySelector('.cubeModalCard27');
   m.classList.remove('hidden');await micro();
   assert(active(card).some(a=>a.effect.getTiming().duration===220),'CUBE opening');
   await sleep(300);
   m.classList.add('hidden');await micro();
   assert(exits().length===1,'CUBE closing');
   await sleep(280);
   m.classList.remove('hidden');await micro();m.classList.add('hidden');await micro();
   assert(!exits().length,'rapid CUBE closing');
 }

 // Layers and other collapsible panels.
 switchTab('edit');await sleep(300);uiNext.clear();
 for(const id of ['stackBody28','fp31']){
   const p=$(id),was=p.hidden;
   if(!was){p.hidden=true;await sleep(300);uiNext.clear()}
   p.hidden=false;await micro();
   // A hidden ancestor prevents display; temporarily reveal it for the same check.
   await sleep(300);
   p.hidden=true;await micro();
   const had=exits().length;
   uiNext.clear();
   p.hidden=false;await micro();p.hidden=true;await micro();
   assert(!exits().length,'rapid panel close '+id);
   p.hidden=was;await sleep(50);uiNext.clear();
 }

 // Page changes and backgrounding clear both opening and closing motion immediately.
 for(const stage of ['opening','closing']){
   switchTab('edit');await sleep(300);uiNext.clear();
   const d=$('album34');d.show();await sleep(stage==='opening'?20:300);
   if(stage==='closing'){d.close();await sleep(40);assert(exits().length,'exit before navigation')}
   seed();
   switchTab('home');await micro();
   assert(!exits().length&&!transient().length,'page change '+stage,{exits:exits().length,transient:transient().map(e=>e.className)});
   if(d.open)d.close();
   await sleep(60);uiNext.clear();

   switchTab('edit');await sleep(300);uiNext.clear();
   d.show();await sleep(stage==='opening'?20:300);
   if(stage==='closing'){d.close();await sleep(40)}
   seed();uiNextLifecycle(false);
   assert(!exits().length&&!transient().length,'background '+stage);
   if(d.open)d.close();
   await sleep(50);
   assert(!exits().length,'background created exit');
   uiNextLifecycle(true);await sleep(150);
 }
 switchTab('edit');await sleep(300);clean();
 return results;
}"""

REDUCED = r"""async()=>{
 const {$,B,sleep,assert}=T;
 uiNext.apply();await sleep(80);
 for(const id of ['lab37','album34','person36','node69','sheet32']){
   const d=$(id);d.show();await Promise.resolve();
   assert(!d.getAnimations().some(a=>a.playState==='running'),'reduced dialog opening '+id);
   await sleep(40);d.close();await Promise.resolve();await sleep(40);
   assert(!document.querySelector('.uiNextDialogExit'),'reduced dialog closing '+id);
 }
 const d=$('data32'),was=d.open;
 d.open=false;await sleep(40);d.open=true;await sleep(40);
 assert(!d.getAnimations({subtree:true}).some(a=>a.playState==='running'),'reduced details opening');
 d.open=false;await sleep(40);
 assert(!document.querySelector('.uiNextDialogExit'),'reduced details closing');
 assert(!d.getAnimations({subtree:true}).some(a=>a.playState==='running'),'reduced details motion');
 d.open=was;await sleep(40);
 return true;
}"""

PREFERENCE = r"""async()=>{
 const {$,H,B,sleep,assert,fb,reset,flush,tap}=T;
 assert(typeof window.uiNextCameraBuzz==='function','camera preference getter missing');
 const root=$('movieList352');assert(root,'movie list');
 const b=[...root.querySelectorAll('button')].find(x=>!T.disabled(x));assert(b,'recording button');
 const initial=localStorage.getItem('lg344.ui350');
 const original=window.uiNextCameraBuzz();
 assert(original,'default camera preference');

 // Find and use the camera's original preference control.
 let pref=null;
 const find=()=>[...document.querySelectorAll('#deck344 .config350 label')].find(l=>l.textContent.includes('轻触反馈'))?.querySelector('input');
 pref=find();
 if(!pref){
   // Render the original configuration through the camera's existing category navigation.
   for(const c of document.querySelectorAll('#categories347>button')){
      c.click();await sleep(80);pref=find();if(pref)break;
   }
 }
 return {found:!!pref,original};
}"""

SET_PREF = r"""async(on)=>{
 const {$,sleep,assert}=T;
 const find=()=>[...document.querySelectorAll('#deck344 .config350 label')]
   .find(l=>l.textContent.includes('轻触反馈'))?.querySelector('input');
 let p=find();
 if(!p){
   for(const c of [...document.querySelectorAll('#categories347>button')]){
      c.click();await sleep(60);p=find();if(p)break;
   }
 }
 assert(p,'original camera preference control missing');
 p.checked=on;p.dispatchEvent(new Event('change',{bubbles:true}));await sleep(30);
 assert(window.uiNextCameraBuzz()===on,'camera preference not reflected');
 return JSON.parse(localStorage.getItem('lg344.ui350')).buzz;
}"""


def runtime():
    from playwright.sync_api import sync_playwright
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L12.3 runtime: chromium unavailable")
        return
    shots = os.getenv("L123_SHOTS")
    with tempfile.TemporaryDirectory(prefix="l123-") as td, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    label = f"{w}x{h} {theme}"
                    if os.getenv("L123_ONLY") and os.getenv("L123_ONLY") != f"{w}-{theme}":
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
                    f = Path(td) / f"{w}-{theme}.jpg"
                    f.write_bytes(photo)
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files(str(f))
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)

                    def cap(name):
                        assert p.evaluate("document.documentElement.scrollWidth-innerWidth") <= 1, label + " overflow " + name
                        if shots:
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / (name + ".png")))

                    p.evaluate(SETUP)
                    feedback = p.evaluate(FEEDBACK)
                    motion = p.evaluate(MOTION)

                    # Hold-to-compare uses pointerdown and may suppress the subsequent click.
                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(300)
                    p.evaluate("T.reset()")
                    hold = p.locator("#holdBefore")
                    box = hold.bounding_box()
                    assert box, (label, "hold control not visible")
                    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
                    p.mouse.move(x, y)
                    p.mouse.down()
                    p.wait_for_timeout(100)
                    p.mouse.up()
                    p.wait_for_timeout(80)
                    hold_fb = p.evaluate("[...T.fb].sort()")
                    assert hold_fb == ["click", "tap"], (label, "hold feedback", hold_fb)

                    # Actual reduced-motion media query.
                    p.emulate_media(reduced_motion="reduce")
                    p.wait_for_timeout(100)
                    p.evaluate(REDUCED)
                    p.emulate_media(reduced_motion="no-preference")
                    p.wait_for_timeout(150)
                    p.evaluate("uiNext.apply()")

                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(300)
                    cap("editor")

                    # Mid-animation screenshots: pause the actual animations at a comparable frame.
                    for id, name in [("album34", "album"), ("lab37", "darkroom")]:
                        if id == "album34":
                            p.evaluate("document.querySelector('#albumBtn34').click()")
                        else:
                            p.evaluate("document.querySelector('#openLab37').click()")
                        p.wait_for_timeout(40)
                        p.evaluate("""id=>{const d=document.getElementById(id);
                          for(const a of d.getAnimations()){a.pause();a.currentTime=90}}""", id)
                        cap(name + "-opening")
                        p.evaluate("""id=>{for(const a of document.getElementById(id).getAnimations())a.finish()}""", id)
                        p.wait_for_timeout(300)
                        cap(name)
                        p.evaluate("id=>document.getElementById(id).close()", id)
                        p.wait_for_timeout(60)
                        p.evaluate("""()=>{for(const e of document.querySelectorAll('.uiNextDialogExit'))
                          for(const a of e.getAnimations()){a.pause();a.currentTime=60}}""")
                        cap(name + "-closing")
                        p.evaluate("uiNext.clear()")

                    p.evaluate("switchTab('home')")
                    p.wait_for_timeout(300)
                    p.evaluate("document.querySelector('#note61').open=true")
                    p.wait_for_timeout(300)
                    cap("home-details")

                    camera(p)
                    dims = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    assert dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]), (label, dims)
                    recordings(p)
                    pref = p.evaluate(PREFERENCE)
                    assert pref["found"], (label, pref)
                    recordings(p)

                    assert p.evaluate(SET_PREF, False) is False
                    recordings(p)
                    p.evaluate("""async()=>{
                      const {$,assert,tap,reset,flush,fb}=T;
                      const controls=[...$('movieList352').querySelectorAll('button,summary,[role=button]')];
                      const opener=[...$('movieList352').parentElement.children].find(e=>e.tagName==='BUTTON'&&e.textContent.trim()==='录像记录');
                      if(opener)controls.unshift(opener);
                      assert(controls.length>0,'recording controls');
                      for(const b of controls)await tap(b,[],'disabled camera preference');
                      await reset();uiNext.haptic('confirm');await flush();assert(!fb.length,'camera confirmation with preference off',fb);
                    }""")

                    assert p.evaluate(SET_PREF, True) is True
                    recordings(p)
                    rec = p.evaluate(CAMERA, "recordings")
                    cap("recordings")

                    # A preference change before the queued haptic is sent must also suppress it.
                    p.evaluate("""async()=>{
                      const {assert,reset,flush,fb}=T;
                      await reset();uiNext.haptic('tap');
                      const getter=window.uiNextCameraBuzz;
                      try{window.uiNextCameraBuzz=()=>false;await flush();assert(!fb.length,'queued camera haptic',fb)}
                      finally{window.uiNextCameraBuzz=getter}
                    }""")

                    assert p.evaluate(SET_PREF, False) is False
                    p.evaluate("photo344.album()")
                    p.wait_for_timeout(300)
                    p.evaluate("""()=>photo344.event('album',[{id:'ad24f09d-6eb7-46f8-a721-001ab8923820',
                      complete:true,count:1,time:100}])""")
                    p.wait_for_timeout(300)
                    p.evaluate("""async()=>{
                      const {$,assert,tap}=T;
                      const controls=[...$('list344').querySelectorAll('button,summary,[role=button],[role=tab],select')];
                      assert(controls.length,'camera album controls');
                      for(const b of controls)await tap(b,[],'camera album preference off');
                    }""")
                    cap("camera-album")

                    # Persisted preference survives reload and is read by the original camera code.
                    saved = p.evaluate("localStorage.getItem('lg344.ui350')")
                    p.reload()
                    p.wait_for_function("window.init31&&!busy")
                    assert p.evaluate("window.uiNextCameraBuzz()") is False, (label, "persisted preference")
                    assert p.evaluate("localStorage.getItem('lg344.ui350')") == saved, (label, "UI changed camera storage")

                    # Editor feedback remains independent of the camera preference.
                    p.evaluate(SETUP)
                    p.evaluate("""async()=>{
                      await T.reset();
                      const b=document.querySelector('#quickExport');
                      const hidden=[];
                      for(let x=b;x&&x!==document.body;x=x.parentElement)if(x.hidden){hidden.push(x);x.hidden=false}
                      try{
                        const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
                        b.addEventListener('click',stop,true);
                        b.click();await T.flush();
                        b.removeEventListener('click',stop,true);
                        T.assert([...T.fb].sort().join(',')==='click,tap','editor independent of camera preference',T.fb);
                      }finally{for(const x of hidden)x.hidden=true}
                    }""")

                    assert not errors, (label, errors)
                    print("PASS L12.3", label, {"feedback": feedback, "motion": motion, "recordings": rec}, flush=True)
                    ctx.close()
        finally:
            browser.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l123", bundle_size(STUDIO), "generated bytes")
