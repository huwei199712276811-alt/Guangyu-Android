"""L9.3: interrupted motion, unified feedback and older WebView fallbacks."""
from pathlib import Path
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path.insert(0, str(STUDIO))
from ui_pack import bundle_size


def check(ok, message):
    if not ok:
        raise AssertionError("FAIL L9.3 " + str(message))


def static():
    css = (STUDIO / "ui-next.css").read_text()
    native = (STUDIO / "java/FeedbackUI.java").read_text()
    main = (STUDIO / "java/MainActivity.java").read_text()
    check("@supports not (scale:1.3)" in css, "slider transform fallback")
    check("addListener" in (STUDIO / "ui-next.js").read_text(), "legacy media query listener")
    check(native.count("android.os.SystemClock.uptimeMillis()") == 2, "native monotonic clock")
    check("recent(now,lastHaptic,70)" in native, "native unified haptic deduplication")
    check("feedback.lifecycle(false)" in main and "feedback.lifecycle(true)" in main, "native lifecycle hooks")
    check(bundle_size(STUDIO) < 100000, "generated UI budget")


def asset(r):
    f = r.request.url.split(".invalid/")[-1]
    p = STUDIO / "assets" / f
    if not p.is_file():
        return r.fulfill(status=404, body="")
    ct = {"html": "text/html; charset=UTF-8", "js": "text/javascript", "mjs": "text/javascript"}.get(
        p.suffix[1:], "application/octet-stream")
    r.fulfill(body=p.read_bytes(), content_type=ct)


LEGACY = r"""(()=>{
 Object.defineProperty(Element.prototype,'checkVisibility',{configurable:true,value:undefined});
 Object.defineProperty(Element.prototype,'getAnimations',{configurable:true,value:undefined});
 Object.defineProperty(Document.prototype,'getAnimations',{configurable:true,value:undefined});
 Object.defineProperty(window,'queueMicrotask',{configurable:true,value:undefined});
 const proto=window.KeyframeEffect.prototype;
 delete window.KeyframeEffect.prototype.pseudoElement;
 // Older pseudo-element animation implementations may ignore the option.
 delete proto.pseudoElement;
 window.legacyMedia=[];
 const mm=window.matchMedia.bind(window);
 window.matchMedia=q=>{
   const m=mm(q);
   if(q.includes('prefers-reduced-motion')){
     const listeners=[];
     Object.defineProperty(m,'addEventListener',{value:undefined});
     Object.defineProperty(m,'addListener',{value:fn=>listeners.push(fn)});
     const original=EventTarget.prototype.addEventListener;
     original.call(m,'change',()=>listeners.forEach(fn=>fn.call(m,{})));
     window.legacyMedia.push(m);
   }
   return m;
 };
 const animate=Element.prototype.animate;
 Element.prototype.animate=function(frames,opts){
   if(opts&&opts.pseudoElement){const o={...opts};delete o.pseudoElement;return animate.call(this,frames,o)}
   return animate.call(this,frames,opts);
 };
})();"""


SCENARIO = r"""async()=>{
 const $=id=>document.getElementById(id),H=document.documentElement,B=document.body;
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const results=[];
 const assert=(ok,msg,data)=>{if(!ok)throw new Error(msg+(data===undefined?'':' '+JSON.stringify(data)));};
 const pass=msg=>results.push(msg);
 const ptr=(el,type,id=1,primary=true,x=30,y=30)=>el.dispatchEvent(new PointerEvent(type,{
   bubbles:true,cancelable:true,pointerId:id,isPrimary:primary,pointerType:'touch',clientX:x,clientY:y}));
 const leftovers=()=>[...document.querySelectorAll('.uiNext-press,.uiNextTrail,.uiNextGhost,.uiNextToastExit,.uiNextDialogExit,.uiNextCurveHalo,.uiNext-beam,.uiNext-morph,.uiNext-fire-pulse,.uiNext-rec-end')].map(e=>e.id||e.className);
 const uiAnimations=()=>document.getAnimations().filter(a=>a.playState==='running'&&(
   /^uiNext/.test(a.animationName||'')||a.effect?.target?.matches?.('.uiNextTrail,.uiNextGhost,.uiNextCurveHalo,.uiNextDialogExit,.uiNextToastExit'))).map(a=>a.animationName||a.effect.target.className);
 const tabs=[...document.querySelectorAll('#editTabs button')];
 const b=tabs[0],c=tabs[1];
 let turn=0;
 const trail=async()=>{uiNext.clear();b.click();await sleep(300);c.click();await Promise.resolve();await new Promise(r=>requestAnimationFrame(r));};
 const saved=window.FeedbackUI,fb=[];
 window.FeedbackUI={play:k=>fb.push(k),click:()=>fb.push('click')};
 const reset=async()=>{await sleep(150);fb.length=0};
 const visible=()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))};
 const hidden=()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))};
 try{
   switchTab('edit');await sleep(350);
   assert(H.classList.contains('uiNext-motion'),'initial motion');

   // Normal quick taps retain a brief press before releasing.
   ptr(b,'pointerdown');assert(b.classList.contains('uiNext-press'),'press missing');
   ptr(b,'pointerup');
   await sleep(130);assert(!b.classList.contains('uiNext-press'),'released press remains');
   pass('normal press');

   await trail();
   const trailCount=document.querySelectorAll('.uiNextTrail').length;
   ptr(c,'pointerdown');
   ptr(c,'pointercancel');
   assert(!c.classList.contains('uiNext-press'),'canceled press remains');
   assert(document.querySelectorAll('.uiNextTrail').length===0,'canceled trail remains');
   await sleep(130);
   assert(!c.classList.contains('uiNext-press'),'canceled press restored later');
   pass('pointer cancellation');

   // A secondary touch must not release the primary pointer.
   ptr(b,'pointerdown',1,true);
   ptr(c,'pointerdown',2,false);
   ptr(c,'pointerup',2,false);
   await sleep(120);
   assert(b.classList.contains('uiNext-press'),'secondary pointer released primary press',{connected:b.isConnected,rects:b.getClientRects().length,html:H.className,body:B.className,tab:B.dataset.tab23,hidden:!!b.closest('[hidden]'),disabled:b.disabled});
   ptr(b,'pointercancel',1,true);
   assert(!b.classList.contains('uiNext-press'),'primary cancellation');

   // Moving outside a pressed control clears its pressed appearance.
   const r=b.getBoundingClientRect();
   ptr(b,'pointerdown',1,true,r.left+5,r.top+5);
   ptr(b,'pointermove',1,true,r.left-30,r.top-30);
   assert(!b.classList.contains('uiNext-press'),'dragged press remains');
   ptr(b,'pointerup',1,true);
   pass('multi-touch and drag');

   // Rapid switching across the same navigation bar leaves only the newest trail.
   uiNext.clear();await sleep(80);
   for(let i=0;i<12;i++){
     tabs[i%4].click();await sleep(20);
     const n=document.querySelectorAll('#editTabs .uiNextTrail').length;
     assert(n<=1,'multiple trails',n);
   }
   await sleep(450);
   assert(document.querySelectorAll('.uiNextTrail').length===0,'rapid trails remain');
   assert(document.querySelectorAll('#editTabs .uiNext-cap-on').length===1,'capsule selection');
   pass('rapid switching');

   // Primary pressed controls cleared when removed or hidden by navigation.
   const temp=document.createElement('button');temp.textContent='test';temp.style.cssText='position:fixed;left:0;top:0;z-index:99999';
   B.append(temp);ptr(temp,'pointerdown');
   assert(temp.classList.contains('uiNext-press'),'temporary press');
   temp.hidden=true;uiNext.apply();
   assert(!temp.classList.contains('uiNext-press'),'hidden control remains pressed');
   temp.remove();

   for(const page of ['home','records','filters','export','assets','edit']){
     switchTab(page);await sleep(300);
     const controls=[...B.querySelectorAll('button')].filter(e=>e.getClientRects().length&&!e.disabled&&e.id!=='fire344'&&!e.closest('canvas')&&getComputedStyle(e).visibility!=='hidden');
     const target=controls[0];
     assert(target,'no visible button on '+page);
     ptr(target,'pointerdown');
     assert(target.classList.contains('uiNext-press'),'press missing on '+page,target.id||target.className);
     hidden();
     assert(leftovers().length===0,'hidden leftovers on '+page,leftovers());
     visible();await sleep(80);
     assert(leftovers().length===0,'resumed leftovers on '+page,leftovers());
   }
   pass('all main pages');

   await trail();
   ptr(b,'pointerdown');
   window.uiNextLifecycle(false);
   assert(leftovers().length===0,'native pause leftovers',leftovers());
   assert(H.hasAttribute('data-ui-suspended'),'native pause marker');
   c.click();await sleep(80);
   ptr(b,'pointerdown');
   assert(!b.classList.contains('uiNext-press'),'press while paused');
   window.uiNextLifecycle(true);await sleep(100);
   assert(!H.hasAttribute('data-ui-suspended'),'native resume marker');
   assert(uiAnimations().length===0,'resume replayed UI animation',uiAnimations());
   pass('native lifecycle');

   for(const event of ['blur','pagehide']){
     await trail();ptr(b,'pointerdown');
     window.dispatchEvent(new Event(event));
     assert(leftovers().length===0,event+' leftovers',leftovers());
     if(event==='pagehide')window.dispatchEvent(new Event('pageshow'));
     await sleep(80);
   }
   pass('blur and page lifecycle');

   switchTab('edit');
   document.querySelector('#editTabs [data-edit=curve]').click();await sleep(300);
   ptr($('freeCanvas24'),'pointerdown');
   assert(document.querySelector('.uiNextCurveHalo'),'curve halo missing');
   ptr($('freeCanvas24'),'pointercancel');
   assert(!document.querySelector('.uiNextCurveHalo'),'canceled curve halo remains');
   pass('curve cancellation');

   // An old shared-element animation must not remove a newer one.
   uiNext.clear();
   const real=Element.prototype.animate,captured=[];
   Element.prototype.animate=function(...args){
     const a=real.apply(this,args);
     if(this.className==='uiNextGhost')captured.push(a);
     return a;
   };
   try{
     const r1={left:10,top:10,width:100,height:100},r2={left:10,top:200,width:120,height:120};
     cameraUiNext.fly(r1,r2,'');
     const first=captured[0];
     const old=first.onfinish;
     cameraUiNext.fly(r1,r2,'');
     old();
     assert(document.querySelectorAll('.uiNextGhost').length===1,'old ghost callback removed new ghost');
     await sleep(400);
     assert(document.querySelectorAll('.uiNextGhost').length===0,'ghost remains');
   }finally{Element.prototype.animate=real}

   // Timer fallback removes trails even if the animation never reports completion.
   await trail();
   for(const t of document.querySelectorAll('.uiNextTrail'))for(const a of t.getAnimations())a.pause();
   await sleep(400);
   assert(document.querySelectorAll('.uiNextTrail').length===0,'unfinished trail timeout');
   pass('shared elements and timeout');

   // Camera, album and dialog presentation share the same cleanup.
   const deck=$('deck344'),deckHidden=deck.hidden,hadCam=H.classList.contains('cam344');
   deck.hidden=false;H.classList.add('cam344');await sleep(100);
   const camButton=[...deck.querySelectorAll('button')].find(e=>e.getClientRects().length&&!e.disabled&&e.id!=='fire344');
   if(camButton)ptr(camButton,'pointerdown');
   const f=$('focus344');
   f.hidden=false;f.style.left=(parseFloat(f.style.left)||0)+2+'px';cameraUiNext.apply();
   cameraUiNext.fly({left:10,top:10,width:80,height:80},{left:10,top:100,width:100,height:100},'');
   $('split348')?.classList.add('uiNext-beam');
   window.uiNextLifecycle(false);
   assert(leftovers().length===0,'camera leftovers',leftovers());
   assert(!f.getAnimations().some(a=>a.playState==='running'&&!a.animationName&&!a.transitionProperty),'camera focus animation remains');
   window.uiNextLifecycle(true);f.hidden=true;
   deck.hidden=deckHidden;if(!hadCam)H.classList.remove('cam344');
   await sleep(100);

   const dlg=document.createElement('dialog');dlg.style.cssText='width:160px;height:100px';
   dlg.textContent='dialog';B.append(dlg);dlg.showModal();await sleep(300);dlg.close();
   await Promise.resolve();
   hidden();
   assert(!document.querySelector('.uiNextDialogExit'),'dialog exit remains');
   visible();dlg.remove();await sleep(80);
   pass('camera and dialog');

   // A single click produces one haptic and one sound, even if it immediately confirms.
   switchTab('edit');await sleep(350);
   await reset();b.click();await sleep(5);
   assert(fb.filter(x=>x==='click').length===1&&fb.filter(x=>x!=='click').length===1,'single click feedback',fb);
   uiNext.haptic('confirm');await sleep(5);
   assert(fb.filter(x=>x==='click').length===1&&fb.filter(x=>x!=='click').length===1,'same action duplicate feedback',fb);

   await reset();
   const disabled=document.createElement('fieldset');disabled.disabled=true;
   const db=document.createElement('button');disabled.append(db);$('home').append(disabled);
   db.dispatchEvent(new MouseEvent('click',{bubbles:true}));
   await sleep(5);assert(fb.length===0,'disabled fieldset feedback',fb);disabled.remove();

   await reset();
   uiNext.haptic('tap');window.uiNextLifecycle(false);await sleep(5);
   assert(fb.length===0,'pending feedback after pause',fb);
   window.uiNextLifecycle(true);await sleep(80);

   await reset();
   const now=Date.now;let offset=0;Date.now=()=>now()+offset;
   try{
     b.click();await sleep(5);
     offset=-5000;await sleep(140);fb.length=0;c.click();await sleep(5);
     assert(fb.includes('tap')&&fb.includes('click'),'clock change suppressed feedback',fb);
   }finally{Date.now=now}
   pass('feedback deduplication');

   await trail();ptr(b,'pointerdown');
   window.uiNextEnv({powerSave:true});
   assert(leftovers().length===0,'low power leftovers',leftovers());
   assert(!H.classList.contains('uiNext-motion'),'low power motion');
   await reset();b.click();await sleep(5);
   assert(fb.length===0,'low power feedback',fb);
   pass('low power');
   return {results};
 }finally{
   delete document.hidden;
   window.FeedbackUI=saved;
 }
}"""


def runtime():
    static()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L9.3 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L9.3 runtime: chromium unavailable")
        return

    src = (STUDIO / "check348ui.py").read_text().splitlines()
    start = next(i for i, l in enumerate(src) if l.startswith(" cam=dict"))
    end = next(i for i, l in enumerate(src) if l.startswith(" def shotimg"))
    mock = next(l for l in src if l.startswith(' ev("""()=>{window.grades'))
    setup = "\n".join(l[1:] if l.startswith(" ") else l for l in [mock] + src[start:end])

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            def new_page(w, h, theme, legacy=False):
                ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                          has_touch=True, color_scheme=theme)
                hour = 12 if theme == "light" else 23
                ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                 class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                 static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                if legacy:
                    ctx.add_init_script(LEGACY)
                p = ctx.new_page()
                errors = []
                p.set_default_timeout(15000)
                p.on("pageerror", lambda e: errors.append(str(e)))
                p.route("https://local.lut.invalid/**", asset)
                p.goto("https://local.lut.invalid/index.html")
                p.wait_for_function("window.init31&&!busy")
                return p, errors

            def load(p):
                with p.expect_file_chooser() as fc:
                    p.locator("#batch34").click()
                fc.value.set_files([str(STUDIO / "sample.jpg")])
                p.wait_for_function("sourceBitmap25&&!busy")
                p.wait_for_timeout(400)
                p.evaluate("switchTab('edit')")
                p.wait_for_timeout(300)
                if not p.evaluate("!!document.querySelector('#editTabs button')?.getClientRects().length"):
                    p.evaluate("document.getElementById('fold61')?.click()")
                    p.wait_for_timeout(350)

            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    label = f"{w}x{h} {theme}"
                    p, errors = new_page(w, h, theme)
                    load(p)
                    try:
                        p.emulate_media(reduced_motion="no-preference")
                        # Reduced motion is checked before the scenario, which ends in low-power mode.
                        p.evaluate("""async()=>{
                         const t=[...document.querySelectorAll('#editTabs button')];
                         t[0].click();await new Promise(r=>setTimeout(r,300));t[1].click();
                         await new Promise(r=>requestAnimationFrame(r));
                         t[1].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:1}));
                        }""")
                        p.emulate_media(reduced_motion="reduce")
                        p.wait_for_function("!document.documentElement.classList.contains('uiNext-motion')", timeout=3000)
                        reduced = p.evaluate("""()=>({
                          left:document.querySelectorAll('.uiNextTrail,.uiNextGhost,.uiNext-press,.uiNextCurveHalo').length,
                          running:document.getAnimations().filter(a=>a.playState==='running'&&/^uiNext/.test(a.animationName||'')).length,
                          transition:getComputedStyle(document.querySelector('#editTabs button')).transitionDuration
                        })""")
                        check(reduced["left"] == 0 and reduced["running"] == 0, f"{label} reduced motion {reduced}")
                        p.emulate_media(reduced_motion="no-preference")
                        p.wait_for_function("document.documentElement.classList.contains('uiNext-motion')")
                        result = p.evaluate(SCENARIO)
                        check(not errors, f"{label} page errors {errors}")
                        print("PASS L9.3", label, ", ".join(result["results"]), flush=True)
                    except AssertionError:
                        raise
                    except Exception as e:
                        check(False, f"{label}: {e}; page errors={errors}")
                    finally:
                        p.context.close()

                    p, errors = new_page(w, h, theme)
                    try:
                        exec(setup, {"p": p, "ev": p.evaluate})
                        p.wait_for_timeout(300)
                        camera = p.evaluate("""async()=>{
                          const $=id=>document.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms));
                          const buttons=[...document.querySelectorAll('#categories347 button')].filter(b=>b.getClientRects().length&&!b.disabled);
                          const out=[];
                          for(let i=0;i<Math.min(4,buttons.length);i++){
                            const b=buttons[i];
                            b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:1}));
                            const pressed=b.classList.contains('uiNext-press');
                            if(i%2)b.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,isPrimary:true,pointerId:1}));
                            else window.uiNextLifecycle(false);
                            out.push({pressed,remaining:document.querySelectorAll('.uiNext-press,.uiNextTrail,.uiNextGhost').length});
                            window.uiNextLifecycle(true);await sleep(60);
                          }
                          const size=s=>{const r=$(s).getBoundingClientRect();return [r.width,r.height]};
                          return {out,stage:size('stage344'),fire:size('fire344'),overflow:document.documentElement.scrollWidth-innerWidth};
                        }""")
                        check(camera["out"] and all(x["pressed"] and x["remaining"] == 0 for x in camera["out"]),
                              f"{label} actual camera cleanup {camera}")
                        if w == 390:
                            check(camera["stage"] == [390, 633], f"{label} camera stage {camera}")
                        check(camera["fire"] == [70, 70], f"{label} shutter {camera}")
                        check(not errors, f"{label} camera errors {errors}")
                        print("PASS L9.3 camera", label, flush=True)
                    finally:
                        p.context.close()

            p, errors = new_page(360, 800, "light", legacy=True)
            try:
                load(p)
                legacy = p.evaluate("""async()=>{
                  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
                  const t=[...document.querySelectorAll('#editTabs button')],fb=[];
                  window.FeedbackUI={play:k=>fb.push(k),click:()=>fb.push('click')};
                  document.querySelector('#editTabs [data-edit=curve]').click();await sleep(350);
                  t[0].click();await sleep(350);fb.length=0;await sleep(100);
                  t[1].click();await sleep(40);
                  const box=document.getElementById('editTabs');
                  const whole=box.getAnimations?.(); 
                  return {enabled:document.documentElement.classList.contains('uiNext'),
                    motion:document.documentElement.classList.contains('uiNext-motion'),
                    selected:box.querySelectorAll('.uiNext-cap-on').length,
                    capsule:box.style.getPropertyValue('--ui-cap-sx'),
                    transform:getComputedStyle(box).transform,
                    fb:fb.slice(),
                    curve:document.documentElement.style.getPropertyValue('--ui-curve-h'),
                    media:window.legacyMedia.length,
                    pseudo:'pseudoElement' in KeyframeEffect.prototype};
                }""")
                check(legacy["enabled"] and legacy["motion"] and legacy["selected"] == 1 and legacy["capsule"],
                      f"legacy runtime {legacy}")
                check(legacy["transform"] == "none", f"legacy animation moved entire container {legacy}")
                check(sorted(legacy["fb"]) == ["click", "tap"], f"legacy feedback {legacy}")
                check(legacy["media"] > 0 and not legacy["pseudo"], f"legacy simulation {legacy}")
                p.emulate_media(reduced_motion="reduce")
                p.wait_for_function("!document.documentElement.classList.contains('uiNext-motion')", timeout=3000)
                p.emulate_media(reduced_motion="no-preference")
                p.wait_for_function("document.documentElement.classList.contains('uiNext-motion')", timeout=3000)

                # Decorative animation creation failure must not leave visible elements.
                failed = p.evaluate("""async()=>{
                  window.uiNext.clear();
                  const real=Element.prototype.animate;
                  Element.prototype.animate=function(...args){
                     if(this.matches('.uiNextGhost,.uiNextTrail'))throw new Error('unsupported animation');
                     return real.apply(this,args);
                  };
                  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
                  try{
                    cameraUiNext.fly({left:10,top:10,width:80,height:80},{left:10,top:100,width:100,height:100},'');
                    const box=document.getElementById('editTabs');
                    const tabs=[...box.querySelectorAll('button')];
                    tabs[0].click();await sleep(100);tabs[2].click();await sleep(100);
                    return document.querySelectorAll('.uiNextGhost,.uiNextTrail').length;
                  }finally{Element.prototype.animate=real}
                }""")
                check(failed == 0, f"failed animation leftovers {failed}")
                p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                check(p.evaluate("!document.documentElement.hasAttribute('u')&&!document.documentElement.classList.contains('uiNext')"),
                      "legacy original appearance")
                check(not errors, f"legacy page errors {errors}")
                print("PASS L9.3 legacy WebView simulation", flush=True)
            finally:
                p.context.close()
        finally:
            browser.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l93")
