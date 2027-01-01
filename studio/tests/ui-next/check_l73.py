"""L7.3 compatibility, feedback deduplication and animation/observer checks."""
from pathlib import Path
import re

from ui_css import expand

STUDIO=Path(__file__).resolve().parents[2]

def static(check):
    css=expand((STUDIO/"ui-next.css").read_text())
    js=(STUDIO/"ui-next.js").read_text()
    cam=(STUDIO/"camera-ui-next.js").read_text()
    html=expand((STUDIO/"assets/index.html").read_text())
    check(":has(" not in css,"L7.3 critical selectors must use attribute markers")
    check("data-uih" in js and "data-uih" in html,"L7.3 compatibility markers missing")
    for old,new in [
        ("--ui-curve28:28vh","--ui-curve28:28dvh"),
        ("--ui-curve41:41vh","--ui-curve41:41dvh"),
        ("--ui-edit8:48vh","--ui-edit8:48dvh"),
    ]:
        check(old in css and new in css and css.index(old)<css.index(new),"L7.3 viewport fallback "+old)
    for sel in ["html.uiNext #focus344::after","html.uiNext.uiNext-motion #deck344 #fire344::before"]:
        m=re.search(re.escape(sel)+r"\{([^}]*)\}",css)
        check(bool(m) and all(x+":" in m[1] for x in ["top","right","bottom","left"]),"L7.3 inset longhands "+sel)
    check("@supports not (aspect-ratio:1){html.uiNext #gradeCanvas24{height:min(200px,54vw)!important}}" in css,"L7.3 aspect-ratio fallback")
    m=re.search(r"@keyframes uiNextShutterPulse\{((?:[^{}]|\{[^{}]*\})*)\}",css)
    check(bool(m),"L7.3 shutter keyframes missing")
    props=set(re.findall(r"[;{]\s*([\w-]+)\s*:",m[1]))
    check(props=={"transform","opacity"},f"L7.3 shutter animates {props}")
    body=re.search(r"watch\.observe\(B,\{([^}]*)\}\)",cam)
    check(bool(body) and "'style'" not in body[1],"L7.3 camera body observer still watches style")
    check("focusWatch.observe(f,{attributes:true,attributeFilter:['style']})" in cam,"L7.3 focus style observer missing")
    sizes=sum((STUDIO/f).stat().st_size for f in ["ui-next.css","ui-next.js","camera-ui-next.js"])
    check(sizes<=99999 and sizes<100000,"L7.3 bundle budget")
    check(cam.strip() in html,"L7.3 assembled camera script stale")

def runtime(p,check,label):
    from check_l7 import asset
    iso=p.context.browser.new_context(viewport=p.viewport_size,is_mobile=True,has_touch=True)
    q=iso.new_page()
    errors=[]
    q.on("pageerror",lambda e:errors.append(str(e)))
    try:
        q.route("https://local.lut.invalid/**",asset)
        q.add_init_script("""window._observerCalls=[];
          const Original=MutationObserver;
          window.MutationObserver=class extends Original{
            observe(t,o){window._observerCalls.push({target:t.id||t.nodeName,options:o});return super.observe(t,o)}
          };""")
        q.goto("https://local.lut.invalid/index.html")
        q.wait_for_function("window.init31 && !busy")
        with q.expect_file_chooser() as fc:
            q.locator("#batch34").click()
        fc.value.set_files([str(STUDIO/"sample.jpg")])
        q.wait_for_function("sourceBitmap25 && !busy")
        q.wait_for_timeout(500)
        q.evaluate("document.getElementById('fold61')?.click()")
        result=q.evaluate(r"""async()=>{
          const $=id=>document.getElementById(id),H=document.documentElement;
          const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out={},fb=[];
          const saved=window.FeedbackUI,savedCamera=window.Camera344;
          window.FeedbackUI={play:k=>fb.push(k),click:()=>fb.push('click')};
          const reset=async()=>{await sleep(140);fb.length=0};
          const input=(t,v)=>{t.value=String(v);t.dispatchEvent(new Event('input',{bubbles:true}))};
          try{
            document.querySelector('#editTabs [data-edit=basic]')?.click();
            await sleep(350);
            const rng=[...document.querySelectorAll('#basic .param input[type=range]')].find(r=>+r.min<0&&+r.max>0);
            input(rng,+rng.max*.5);await reset();input(rng,0);await sleep(10);
            out.zero=fb.slice();
            await reset();
            const b=document.querySelector('#editTabs [data-edit=basic]');
            b.click();b.click();await sleep(10);out.clicks=fb.slice();

            document.querySelector('#editTabs [data-edit=hsl]')?.click();
            await sleep(350);
            out.hsl=[...document.querySelectorAll('#edit .param')].every(e=>e.hasAttribute('data-uih')&&e.getAttribute('data-uih').split(' ').includes('e')===!!e.querySelector('.param-eye26') || !e.querySelector('.param-eye26')&&!(e.getAttribute('data-uih')||'').split(' ').includes('e'));
            out.hslCount=document.querySelectorAll('#edit .param[data-uih~=e]').length;
            const eye=document.querySelector('#edit .param-eye26');
            if(eye){
              const parent=eye.parentElement,next=eye.nextSibling,row=eye.closest('.param');
              eye.remove();window.uiNext.apply();
              out.eyeRemoved=!(row.getAttribute('data-uih')||'').split(' ').includes('e');
              parent.insertBefore(eye,next);window.uiNext.apply();
              out.eyeRestored=(row.getAttribute('data-uih')||'').includes('e');
            }

            const curve=$('curve'),right=document.querySelector('main .right');
            document.querySelector('#editTabs [data-edit=curve]')?.click();
            await sleep(350);
            window.uiNext.apply();
            out.curveVisible=!curve.classList.contains('hidden');
            out.curveMarked=(right.getAttribute('data-uih')||'').includes('c');
            out.curveHeight=parseFloat(getComputedStyle(right).maxHeight);
            out.expectedCurveHeight=innerHeight*.48;
            const sheet=document.getElementById('uiNext').sheet;
            out.fallbackRules=[];
            // Emulate a browser that ignores dvh support blocks.
            const supports=[...sheet.cssRules].filter(r=>r.conditionText==='(height:1dvh)'||r.conditionText==='(height: 1dvh)');
            out.supportCount=supports.length;
            H.style.setProperty('--ui-edit8','48vh');
            out.legacyCurveHeight=parseFloat(getComputedStyle(right).maxHeight);
            H.style.removeProperty('--ui-edit8');
            const cv=$('freeCanvas24'),savedHeight=H.style.getPropertyValue('--ui-curve-h');
            H.style.removeProperty('--ui-curve-h');
            H.style.setProperty('--ui-curve28','28vh');
            out.legacyCanvas=parseFloat(getComputedStyle(cv).height);
            out.expectedCanvas=Math.min(innerWidth*.5625,innerHeight*.28);
            if(savedHeight)H.style.setProperty('--ui-curve-h',savedHeight);
            H.style.removeProperty('--ui-curve28');

            const grade=$('gradeCanvas24');
            out.gradeRatio=getComputedStyle(grade).aspectRatio;
            const fc=getComputedStyle($('focus344'),'::after');
            out.focusInset=[fc.top,fc.right,fc.bottom,fc.left];

            await sleep(350);
            out.panels={};
            for(const id of ['rail75','panel40']){
              const e=$(id),was=e.hidden;
              e.getAnimations().forEach(a=>a.cancel());
              e.hidden=true;await sleep(80);
              e.hidden=false;await sleep(40);
              const first=e.getAnimations().map(a=>a.animationName||'WAAPI');
              e.classList.add('l73-test');await sleep(40);
              const second=e.getAnimations().map(a=>a.animationName||'WAAPI');
              e.classList.remove('l73-test');
              e.hidden=was;
              out.panels[id]={first,second};
            }

            const inserted=document.createElement('div');
            inserted.className='group348';
            $('deck344').append(inserted);
            await sleep(50);
            out.insertedFade=inserted.getAnimations().some(a=>a.effect.getKeyframes().some(k=>k.opacity==='0.35'||k.opacity===.35));
            inserted.getAnimations().forEach(a=>a.cancel());
            inserted.remove();

            out.bodyStyleObservers=window._observerCalls.filter(x=>(x.target==='BODY'||x.target==='HTML')&&x.options?.attributeFilter?.includes('style')).length;
            out.focusStyleObservers=window._observerCalls.filter(x=>x.target==='focus344'&&x.options?.attributeFilter?.includes('style')).length;

            const deck=$('deck344'),deckHidden=deck.hidden,hadCam=H.classList.contains('cam344');
            deck.hidden=false;H.classList.add('cam344');
            const f=$('focus344'),fh=f.hidden,fs=f.dataset.state,fl=f.style.left;
            const focus=async(state)=>{f.hidden=false;f.dataset.state=state;await sleep(60)};
            await focus('search');await reset();
            await focus('ok');out.camNormal=fb.slice();

            await focus('search');await reset();
            f.getAnimations().forEach(a=>a.cancel());
            f.style.left=(parseFloat(fl)||0)+3+'px';await sleep(30);
            out.focusMoved=f.getAnimations().length>0;
            f.style.left=fl;

            await focus('search');await reset();
            Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
            document.dispatchEvent(new Event('visibilitychange'));
            await focus('ok');out.hidden=fb.slice();
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));

            await focus('search');await reset();
            H.classList.remove('g345');window.uiNext.apply();
            await focus('ok');out.original=fb.slice();
            out.originalMarkerCount=document.querySelectorAll('[data-uih]').length;
            const railOriginal=getComputedStyle($('rail75')).animationName;
            out.railOriginal=railOriginal;
            H.classList.add('g345');window.uiNext.apply();await sleep(50);

            // Native zoom owns its confirmation haptic.
            const oldRail=$('zoomRail348');
            if(!oldRail){
              const rail=document.createElement('div');rail.id='zoomRail348';
              rail.innerHTML='<button class="on344" data-zoom="1">1×</button><button data-zoom="2">2×</button>';
              $('stage344').append(rail);
              const [a,z]=rail.children;
              window.Camera344=undefined;
              window.cameraUiNext.apply();await reset();
              a.classList.remove('on344');z.classList.add('on344');
              window.cameraUiNext.apply();await sleep(10);out.zoomBrowser=fb.slice();
              window.Camera344={tick350(){}};
              await reset();
              z.classList.remove('on344');a.classList.add('on344');
              window.cameraUiNext.apply();await sleep(10);out.zoomNative=fb.slice();
              window.Camera344=savedCamera;
              rail.remove();
            }

            let fire=$('fire344'),created=false;
            if(!fire){fire=document.createElement('button');fire.id='fire344';deck.append(fire);created=true}
            fire.classList.add('uiNext-fire-pulse');
            const ps=getComputedStyle(fire,'::before');
            out.shutterName=ps.animationName;
            out.shutterColor=ps.borderTopColor;
            out.shutterFrames=fire.getAnimations({subtree:true}).filter(a=>a.animationName==='uiNextShutterPulse').flatMap(a=>a.effect.getKeyframes().map(k=>Object.keys(k).filter(x=>!['offset','computedOffset','easing','composite'].includes(x))));
            fire.classList.remove('uiNext-fire-pulse');
            if(created)fire.remove();

            await focus('search');
            f.hidden=fh;if(fs===undefined)delete f.dataset.state;else f.dataset.state=fs;
            await sleep(50);f.hidden=fh;
            await focus('search');await reset();
            window.uiNextEnv({powerSave:true});await sleep(50);
            await focus('warn');await focus('ok');out.degraded=fb.slice();
            out.degradedPanel=getComputedStyle($('rail75')).animationName;
            deck.hidden=deckHidden;
            if(!hadCam)H.classList.remove('cam344');
            return out;
          }finally{
            delete document.hidden;
            window.FeedbackUI=saved;
            window.Camera344=savedCamera;
          }
        }""")
        def expect(ok,msg):
            check(ok,f"L7.3 {label}: {msg}; result={result}")
        expect(result["zero"].count("detent")==1 and "tick" not in result["zero"] and result["zero"].count("click")<=1,"slider feedback")
        expect(result["clicks"].count("tap")==1 and result["clicks"].count("click")==1,"duplicate click feedback")
        expect(result["hsl"] and result["hslCount"]>0 and result.get("eyeRemoved") and result.get("eyeRestored"),"dynamic parameter markers")
        expect(result["curveVisible"] and result["curveMarked"],"curve marker")
        expect(abs(result["curveHeight"]-result["expectedCurveHeight"])<1 and abs(result["legacyCurveHeight"]-result["expectedCurveHeight"])<1,"curve drawer fallback")
        expect(abs(result["legacyCanvas"]-result["expectedCanvas"])<2,"curve canvas fallback")
        expect(result["supportCount"]>=1,"viewport support detection")
        expect(result["gradeRatio"]=="1 / 1" and result["focusInset"]==["-7px"]*4,"aspect ratio and inset")
        for id,v in result["panels"].items():
            expect(v["first"]==["uiNextPanelIn"] and v["second"]==["uiNextPanelIn"],f"{id} single entrance")
        expect(result["insertedFade"],"inserted camera panel fade")
        expect(result["bodyStyleObservers"]==0 and result["focusStyleObservers"]==1,"style observer scope")
        expect(result["focusMoved"],"focus position still animates")
        expect(result["camNormal"]==["confirm"],"normal camera haptic")
        for state in ["hidden","original","degraded","zoomNative"]:
            expect(result.get(state)==[],state+" camera haptic suppression")
        expect(result["originalMarkerCount"]==0,"original UI marker cleanup")
        expect(result.get("zoomBrowser")==["detent"],"browser zoom haptic")
        expect(result["shutterName"]=="uiNextShutterPulse" and result["shutterFrames"] and all(set(x)<= {"transform","opacity"} for x in result["shutterFrames"]),"shutter animation")
        expect(result["degradedPanel"]=="none","degraded panel animation")
        expect(not errors,f"page errors {errors}")
        print(f"PASS L7.3 {label}: fallbacks, feedback deduplication, camera guards, animations, observers")
    finally:
        iso.close()
