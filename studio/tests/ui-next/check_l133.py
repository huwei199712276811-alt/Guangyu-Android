
"""L13.3: consolidated motion, shared observers and feedback across the app."""
from pathlib import Path
import json
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size
from check_l92 import asset
from check_l112 import camera, recordings, curve, click
from check_l113 import SETUP, CAMERA
from check_l123 import SET_PREF, REDUCED, PREFERENCE

assert bundle_size(STUDIO) < 100000, "FAIL L13.3 generated UI size"
JS = (STUDIO / "ui-next.js").read_text(encoding="utf-8")
assert "// L13.3:" in JS
assert "localStorage" not in JS and "sessionStorage" not in JS

TRACK = r"""(()=>{
 const Original=window.MutationObserver;
 window.observers133=[];
 window.MutationObserver=class extends Original{
   observe(target,options){
     let o=window.observers133.find(x=>x.instance===this);
     if(!o){o={instance:this,targets:[]};window.observers133.push(o)}
     o.targets.push({target:target.id||target.nodeName,options});
     return super.observe(target,options);
   }
 };
 const state=window.motion133={trails:0,exits:0,toasts:0,trailCreated:0,exitCreated:0,scenes:{}};
 const visible=e=>{
   if(!e.isConnected)return false;
   const c=getComputedStyle(e);
   return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0;
 };
 window.sample133=(scene='general')=>{
   const trails=[...document.querySelectorAll('.uiNextTrail')];
   const exits=[...document.querySelectorAll('.uiNextDialogExit')];
   const s=state.scenes[scene]||(state.scenes[scene]={trails:0,exits:0});
   s.trails=Math.max(s.trails,trails.filter(visible).length);
   s.exits=Math.max(s.exits,exits.filter(visible).length);
   state.trails=Math.max(state.trails,trails.length);
   state.exits=Math.max(state.exits,exits.length);
   state.toasts=Math.max(state.toasts,document.querySelectorAll('.uiNextToastExit').length);
   if(trails.length>1||exits.length>1)state.error={scene,trails:trails.length,exits:exits.length};
   return {trails:trails.length,exits:exits.length};
 };
 window.scene133='general';
 new Original(rows=>{
   let changed=false;
   for(const r of rows){
     for(const n of r.addedNodes)if(n.nodeType===1){
       if(n.classList.contains('uiNextTrail')){state.trailCreated++;changed=true}
       if(n.classList.contains('uiNextDialogExit')){state.exitCreated++;changed=true}
     }
   }
   if(changed)window.sample133(window.scene133);
 }).observe(document,{subtree:true,childList:true});
})()"""

EDITOR = r"""async()=>{
 const {$,H,B,sleep,assert}=T;
 const tick=()=>new Promise(r=>setTimeout(r,0));
 const sample=scene=>{window.scene133=scene;const v=sample133(scene);
   assert(v.trails<=1&&v.exits<=1,'overlapping decoration '+scene,v);return v};
 const reset=async(tab='edit')=>{
   for(const d of document.querySelectorAll('dialog[open]'))d.close();
   $('cubeImportModal27').classList.add('hidden');
   switchTab(tab);await sleep(300);uiNext.clear();
 };
 const exits=()=>[...document.querySelectorAll('.uiNextDialogExit')];
 const folds=ds=>{
   for(const d of ds){
     d.open=true;
   }
 };
 const closeFold=async d=>{
   const sum=d.querySelector(':scope>summary');
   assert(sum,'missing summary');
   // Capture the same geometry as a user closing the section.
   sum.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:4}));
   d.open=false;await tick();
 };
 const trail=(id,index)=>{
   const box=$(id);if(!box)return;
   const bs=[...box.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>=2&&r.height>=2});
   if(bs.length<2)return;
   const b=bs[index%bs.length];
   b.classList.add('test133-active');
   try{uiNext.slide(box,['.test133-active'])}finally{b.classList.remove('test133-active')}
   sample133(window.scene133);
 };
 const result={};

 await reset();
 // Nested dialogs using the actual album and node dialogs.
 for(const outerId of ['album34','node69','lab37']){
   await reset();
   const outer=$(outerId);
   const inner=document.createElement('dialog');
   inner.id='nested133';
   inner.style.cssText='position:fixed;left:12px;top:0;width:calc(100vw - 24px);height:240px;margin:0;background:#fff';
   inner.innerHTML='<details open><summary>内层折叠</summary><p>内层内容</p></details><details open><summary>另一折叠</summary><p>另一内容</p></details>';
   outer.append(inner);
   try{
     window.scene133='nested-'+outerId;
     outer.show();inner.show();await sleep(330);uiNext.clear();
     const before=motion133.exitCreated;
     const ds=[...inner.querySelectorAll('details')];
     await closeFold(ds[0]);sample(window.scene133);
     await sleep(25);
     await closeFold(ds[1]);sample(window.scene133);
     await sleep(25);
     inner.close();await sleep(45);sample(window.scene133);
     outer.close();await sleep(45);sample(window.scene133);
     assert(!inner.open&&!outer.open,'nested close delayed');
     assert(motion133.exitCreated>before,'nested exit not created '+outerId);
   }finally{
     if(inner.open)inner.close();inner.remove();
     if(outer.open)outer.close();uiNext.clear();
   }
 }

 // Close different existing dialogs within one task, then across separate tasks.
 await reset();
 window.scene133='nodes';
 const a=$('node69'),b=$('cubeImportModal27'),c=$('lab37');
 a.show();c.show();b.classList.remove('hidden');await sleep(330);uiNext.clear();
 let before=motion133.exitCreated;
 a.close();b.classList.add('hidden');c.close();
 await sleep(55);
 assert(sample('nodes').exits===1,'simultaneous node exits',exits().length);
 assert(motion133.exitCreated>before,'node exit missing');

 await reset();
 a.show();b.classList.remove('hidden');await sleep(330);uiNext.clear();
 b.classList.add('hidden');await tick();await tick();
 assert(sample('nodes').exits===1,'CUBE exit missing');
 a.close();await sleep(45);
 assert(sample('nodes').exits===1,'node exit missing');
 await sleep(350);
 assert(!exits().length,'exit remains');

 // Layers and editor panels.
 await reset();
 window.scene133='layers';
 const saved=[];
 const reveal=e=>{
   for(let x=e;x&&x!==B;x=x.parentElement){
     if(x.hidden){saved.push([x,'hidden']);x.hidden=false}
   }
 };
 const panels=['stackBody28','fp31','panel40','rail75','zoomControls25'].map($).filter(Boolean);
 const initial=new Map(panels.map(p=>[p,p.hidden]));
 try{
   for(const p of panels){reveal(p);p.hidden=false}
   await sleep(330);uiNext.clear();
   let shown=0;
   for(const p of panels){
     if(p.getBoundingClientRect().width<2||p.getBoundingClientRect().height<2)continue;
     shown++;
     p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:3}));
   }
   const layerBefore=motion133.exitCreated;
   for(const p of panels){p.hidden=true;await tick();sample('layers');await sleep(20)}
   result.layers={shown,exits:motion133.exitCreated-layerBefore};
   assert(shown>0,'no visible layer panels');
   assert(result.layers.exits>0,'layer exits missing',result.layers);
 }finally{
   for(const p of panels)p.hidden=initial.get(p);
   for(const [x] of saved.reverse())x.hidden=true;
   await sleep(80);uiNext.clear();
 }

 // Trails across dock, editor tabs and darkroom tabs.
 await reset();
 $('lab37').show();await sleep(330);uiNext.clear();
 window.scene133='trails';
 before=motion133.trailCreated;
 for(let i=0;i<4;i++){
   for(const id of ['dock32','editTabs','tabs37']){trail(id,i);sample('trails')}
   await sleep(15);
 }
 // At least the darkroom tabs are visible while the darkroom is open.
 if(motion133.trailCreated===before){
   const tabs=[...$('tabs37').querySelectorAll('button')];
   for(let i=0;i<Math.min(tabs.length,4);i++){tabs[i].click();await sleep(35);sample('trails')}
 }
 result.trailCreated=motion133.trailCreated-before;
 assert(result.trailCreated>=2,'insufficient trail samples',result);
 $('lab37').close();await sleep(40);sample('trails');

 // Home disclosures move; retain the original content.
 await reset('home');
 window.scene133='home';
 const home=[$('note61'),...document.querySelectorAll('#home details')].filter((d,i,arr)=>d&&arr.indexOf(d)===i);
 const note=$('note61');
 note.open=false;await sleep(300);uiNext.clear();
 note.open=true;await tick();await tick();
 const homeAnims=note.getAnimations({subtree:true}).filter(a=>!a.animationName&&!a.transitionProperty);
 assert(homeAnims.some(a=>a.effect.getKeyframes().some(k=>k.transform&&k.transform!=='none')),
   'home disclosure should move');
 await sleep(320);
 for(const d of home)d.open=true;
 await sleep(330);uiNext.clear();
 // Close only adjacent compact sections to avoid the large license document.
 for(const d of home){
   if(d.querySelector(':scope>pre'))continue;
   await closeFold(d);sample('home');
 }
 uiNext.clear();
 for(const d of home)d.open=false;
 await sleep(80);uiNext.clear();

 // Cross-page rapid switching and theme changes.
 const tabs=['home','edit','records','filters','export','assets','home'];
 window.scene133='pages';
 for(let i=0;i<tabs.length;i++){
   switchTab(tabs[i]);await sleep(20);sample('pages');
   trail('dock32',i);
 }
 switchTab('edit');await sleep(320);uiNext.clear();
 a.show();await sleep(300);
 switchTab('home');await tick();await tick();
 assert(!exits().length&&!document.querySelector('.uiNextTrail'),'navigation retained decoration');
 if(a.open)a.close();

 // Theme synchronization remains correct after dark/light changes.
 const hourDate=Date;
 let themeReads={};
 for(const tab of ['home','edit','filters','records']){
   switchTab(tab);await sleep(300);uiNext.clear();
   const dock=$('dock32');
   dock.classList.remove('milk345');
   await sleep(80);
   assert(!H.classList.contains('uiNext-milk'),'dark theme sync '+tab);
   theme345();await sleep(80);
   assert(H.classList.contains('uiNext-milk')===dock.classList.contains('milk345'),'theme mismatch '+tab);
   const counts={};
   const orig=Element.prototype.getBoundingClientRect,desc=Object.getOwnPropertyDescriptor(Element.prototype,'scrollWidth');
   let total=0;
   Element.prototype.getBoundingClientRect=function(...args){total++;return orig.apply(this,args)};
   Object.defineProperty(Element.prototype,'scrollWidth',{...desc,get(){
     if(this===dock)counts.dockScrollWidth=(counts.dockScrollWidth||0)+1;
     return desc.get.call(this);
   }});
   try{uiNext.apply()}finally{
     Element.prototype.getBoundingClientRect=orig;
     Object.defineProperty(Element.prototype,'scrollWidth',desc);
   }
   assert((counts.dockScrollWidth||0)<=1,'repeated dock scroll width read',counts);
   themeReads[tab]={rects:total,dockScrollWidth:counts.dockScrollWidth||0};
 }
 result.sync=themeReads;

 // Backgrounding and cancellation clear the latest decorations.
 await reset();
 a.show();b.classList.remove('hidden');await sleep(320);
 a.close();await sleep(35);
 uiNextLifecycle(false);
 assert(!exits().length&&!document.querySelector('.uiNextTrail'),'background retained decoration');
 uiNextLifecycle(true);await sleep(180);
 b.classList.add('hidden');await sleep(80);
 for(const id of ['records','filters','export']){
   switchTab(id);await sleep(60);
 }
 await sleep(400);uiNext.clear();
 assert(!motion133.error,'recording saw multiple decorations',motion133.error);
 return result;
}"""

FEEDBACK = r"""async()=>{
 const {$,H,B,sleep,assert,tap,reset,flush,fb}=T;
 const result={};
 const groups={
   editor:'#compactHead34,#quickExport,#zoomControls25',
   darkroom:'#lab37',
   album:'#album34',
   records:'#records',
   filters:'#filters',
   export:'#export',
   assets:'#assets',
   nodes:'#node69'
 };
 for(const [name,selector] of Object.entries(groups)){
   const tab=['records','filters','export','assets'].includes(name)?name:'edit';
   switchTab(tab);await sleep(100);
   let root=null;
   const controls=[];
   const saved=[];
   const reveal=e=>{
     for(let x=e;x&&x!==B;x=x.parentElement){
       saved.push({x,hidden:x.hasAttribute('hidden'),cls:x.getAttribute('class'),
         inert:x.hasAttribute('inert'),open:x.tagName==='DIALOG'?x.open:null});
       x.removeAttribute('hidden');x.removeAttribute('inert');x.classList.remove('hidden');
       if(x.tagName==='DIALOG'&&!x.open)x.setAttribute('open','');
     }
   };
   try{
     for(root of document.querySelectorAll(selector)){
       const ctl='button,summary,[role=button],[role=tab],input[type=checkbox]';
       if(root.matches(ctl))controls.push(root);
       controls.push(...root.querySelectorAll(ctl));
     }
     let picked=0,disabled=0;
     for(const b of [...new Set(controls)]){
       if(picked>=4&&disabled>=1)break;
       reveal(b);
       const off=T.disabled(b);
       if(off&&disabled>=1||!off&&picked>=4)continue;
       await tap(b,off?[]:['tap','click'],name+' '+(b.id||b.textContent.trim().slice(0,30)));
       if(off)disabled++;else{
         picked++;
         await reset();
         const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
         b.addEventListener('click',stop,true);
         try{
           b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
           b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
           await flush();
           assert([...fb].sort().join(',')==='click,tap','forwarded feedback '+name,fb);
         }finally{b.removeEventListener('click',stop,true)}
       }
     }
     assert(picked>0,'no enabled feedback controls '+name);
     result[name]={enabled:picked,disabled};
   }finally{
     for(const v of saved.reverse()){
       const {x}=v;
       if(x.hasAttribute('hidden')!==v.hidden)x.toggleAttribute('hidden',v.hidden);
       if(x.hasAttribute('inert')!==v.inert)x.toggleAttribute('inert',v.inert);
       if(x.getAttribute('class')!==v.cls){if(v.cls===null)x.removeAttribute('class');else x.setAttribute('class',v.cls)}
       if(x.tagName==='DIALOG'&&x.open!==v.open){if(v.open)x.setAttribute('open','');else x.removeAttribute('open')}
     }
     await sleep(40);uiNext.clear();
   }
 }
 switchTab('edit');await sleep(250);
 return result;
}"""

CAMERA_MOTION = r"""async([scene,legacy])=>{
 const {$,H,B,sleep,assert}=T;
 window.scene133=scene;
 uiNext.clear();
 const stage=$('stage344'),shutter=$('fire344');
 const rect=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(v=>Math.round(v*100)/100)};
 const base=rect(stage);
 const root=scene==='camera-album'?$('list344'):$('movieList352');
 assert(root,'missing '+scene);
 // Use a temporary disclosure inside the existing camera panel if the panel has none.
 let ds=[...root.querySelectorAll('details')].filter(d=>d.querySelector(':scope>summary'));
 let fixtures=[];
 if(ds.length<2){
   for(let i=ds.length;i<2;i++){
     const d=document.createElement('details');
     d.innerHTML='<summary>相机折叠测试</summary><p>相机折叠内容</p>';
     root.append(d);fixtures.push(d);ds.push(d);
   }
 }
 ds=ds.slice(0,2);
 try{
   for(const d of ds)d.open=false;
   await sleep(300);uiNext.clear();
   for(const d of ds)d.open=true;
   await Promise.resolve();await Promise.resolve();
   let moved=0,animated=0;
   for(const d of ds)for(const a of d.getAnimations({subtree:true})){
     if(a.animationName||a.transitionProperty)continue;
     animated++;
     if(a.effect.getKeyframes().some(k=>k.transform&&k.transform!=='none'))moved++;
   }
   const insideCamera=ds.every(d=>!!d.closest('#stage344,#deck344')&&d.id!=='list344');
   assert(animated>0,'camera disclosures did not animate '+scene);
   if(insideCamera)assert(moved===0,'camera disclosure moved '+scene);
   assert(JSON.stringify(rect(stage))===JSON.stringify(base)||scene!=='camera','camera stage moved');
   await sleep(320);uiNext.clear();
   const before=motion133.exitCreated;
   for(const d of ds){
     d.querySelector(':scope>summary').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:5}));
   }
   for(const d of ds){
     d.open=false;await new Promise(r=>setTimeout(r,0));
     const v=sample133(scene);
     assert(v.trails<=1&&v.exits<=1,'camera overlap '+scene,v);
     await sleep(20);
   }
   // Camera category switching generates its own short trail.
   const cats=[...$('categories347').querySelectorAll('button')];
   for(let i=0;i<3&&cats.length>1;i++){
     const b=cats[i%cats.length];
     b.classList.add('test133-active');
     try{uiNext.slide($('categories347'),['.test133-active'])}
     finally{b.classList.remove('test133-active')}
     if(legacy){
       for(const a of $('categories347').getAnimations({subtree:true}))
         if(a.effect?.pseudoElement==='::after'){
           const frames=a.effect.getKeyframes();
           if(frames[0]&&frames[0].opacity!==undefined)
             assert(frames.every(k=>k.transform===frames[0].transform),'legacy camera category moved',frames);
         }
     }
     const v=sample133(scene);
     assert(v.trails<=1&&v.exits<=1,'camera category overlap',v);
     await sleep(20);
   }
   for(const el of [stage,$('deck344')]){
     for(const a of el.getAnimations()){
       assert(!a.effect.getKeyframes().some(k=>k.transform&&k.transform!=='none'),'camera viewfinder animated with movement');
     }
   }
   await sleep(350);
   // A canceled pointer clears any remaining camera motion.
   uiNext.clear();
   assert(!document.querySelector('.uiNextTrail,.uiNextDialogExit'),'camera decorations remain');
   return {details:ds.length,fixtures:fixtures.length,moved,animated,exits:motion133.exitCreated-before};
 }finally{for(const d of fixtures)d.remove();uiNext.clear()}
}"""


def runtime():
    from playwright.sync_api import sync_playwright
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L13.3 runtime: chromium unavailable")
        return
    shots = os.getenv("L133_SHOTS")
    report = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    key = f"{w}-{theme}"
                    if os.getenv("L133_ONLY") and os.getenv("L133_ONLY") != key:
                        continue
                    ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                              has_touch=True, color_scheme=theme, device_scale_factor=1)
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
                    p.set_default_timeout(15000)
                    errors = []
                    p.on("pageerror", lambda e: errors.append(str(e)))
                    p.route("https://local.lut.invalid/**", asset)
                    photo = (STUDIO / "sample.jpg").read_bytes()
                    p.route("https://local.lut.invalid/capture/**",
                            lambda r: r.fulfill(body=photo, content_type="image/jpeg"))
                    p.goto("https://local.lut.invalid/index.html")
                    p.wait_for_function("window.init31&&!busy")
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files({"name": "photo.jpg", "mimeType": "image/jpeg", "buffer": photo})
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)
                    assert p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light")

                    def cap(name):
                        overflow = p.evaluate("document.documentElement.scrollWidth-innerWidth")
                        assert overflow <= 1, (key, name, "horizontal overflow", overflow)
                        if shots:
                            dest = Path(shots) / key
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / (name + ".png")))

                    observers = p.evaluate("""()=>observers133.map(o=>o.targets.map(t=>
                      ({target:t.target,filter:t.options?.attributeFilter||[],subtree:!!t.options?.subtree})))""")
                    disclosures = [o for o in observers if any(t["target"] == "cubeImportModal27" for t in o)]
                    assert len(disclosures) == 1, disclosures
                    targets = disclosures[0]
                    assert {"BODY", "HTML", "deck344", "cubeImportModal27"} <= {t["target"] for t in targets}, targets
                    assert len([o for o in observers if len(o) == 2 and {t["target"] for t in o} == {"BODY", "HTML"}]) == 2

                    p.evaluate(SETUP)
                    feedback = p.evaluate(FEEDBACK)
                    motion = p.evaluate(EDITOR)

                    p.emulate_media(reduced_motion="reduce")
                    p.wait_for_timeout(100)
                    p.evaluate(REDUCED)
                    p.emulate_media(reduced_motion="no-preference")
                    p.wait_for_timeout(150)
                    p.evaluate("uiNext.apply()")

                    for tab in ["home", "edit", "filters"]:
                        p.evaluate("t=>{switchTab(t)}", tab)
                        p.wait_for_timeout(350)
                        p.evaluate("uiNext.clear()")
                        cap(tab)
                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(300)
                    p.evaluate("""()=>{const a=document.querySelector('#album34'),b=document.querySelector('#node69');
                      a.show();b.show()}""")
                    p.wait_for_timeout(330)
                    cap("node")
                    p.evaluate("""async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
                      uiNext.clear();document.querySelector('#album34').close();await sleep(35);
                      document.querySelector('#node69').close();await sleep(35);
                      for(const e of document.querySelectorAll('.uiNextDialogExit'))
                        for(const a of e.getAnimations()){a.pause();a.currentTime=40}}""")
                    assert p.locator(".uiNextDialogExit").count() <= 1
                    cap("exit")

                    # Restore the native time before enabling camera content.
                    p.evaluate("""()=>{uiNext.clear();
                      for(const d of document.querySelectorAll('dialog[open]'))d.close();
                      switchTab('home')}""")
                    p.wait_for_timeout(300)
                    camera(p)
                    dims = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    assert dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]), (key, dims)
                    cap("camera")

                    recordings(p)
                    rec_motion = p.evaluate(CAMERA_MOTION, ["camera-recordings", w == 360])
                    recordings(p)
                    assert p.evaluate(PREFERENCE)["found"], (key, "camera preference missing")
                    p.evaluate(SET_PREF, True)
                    recordings(p)
                    rec_on = p.evaluate(CAMERA, "recordings")
                    cap("camera-recordings")
                    p.evaluate(SET_PREF, False)
                    recordings(p)
                    p.evaluate("""async()=>{
                      const {$,assert,tap,reset,flush,fb}=T;
                      for(const b of $('movieList352').querySelectorAll('button,summary,[role=button]'))
                        await tap(b,[],'recording preference off');
                      for(const b of $('deck344').querySelectorAll('#categories347 button,#zoomRail348 button'))
                        await tap(b,[],'camera control preference off');
                      for(const kind of ['tick','tap','detent','confirm','warn']){
                        await reset();uiNext.haptic(kind);await flush();
                        assert(!fb.length,'camera haptic preference off '+kind,fb);
                      }
                    }""")

                    def album():
                        p.evaluate("""()=>{photo344.album();photo344.event('album',[
                          {id:'photo0',time:1798850000000,count:1,complete:true,motions:[]},
                          {id:'photo1',time:1798849999000,count:2,complete:true,motions:['LiveA.mp4']}
                        ]);}""")
                        p.wait_for_timeout(350)

                    album()
                    alb_motion = p.evaluate(CAMERA_MOTION, ["camera-album", w == 360])
                    album()
                    p.evaluate("""async()=>{
                      const {$,tap}=T;
                      for(const b of $('list344').querySelectorAll('button,summary,[role=button],[role=tab]'))
                        await tap(b,[],'camera album preference off');
                    }""")
                    cap("camera-album")
                    # Re-enable only the read result to compare album feedback; restore it afterwards.
                    p.evaluate("""()=>{window.savedGetter133=window.uiNextCameraBuzz;
                      window.uiNextCameraBuzz=()=>true;}""")
                    try:
                        alb_on = p.evaluate(CAMERA, "album")
                    finally:
                        p.evaluate("window.uiNextCameraBuzz=window.savedGetter133")
                    assert p.evaluate("window.uiNextCameraBuzz()") is False

                    dims2 = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{
                      const e=document.querySelector(s);if(!e)return null;
                      const r=e.getBoundingClientRect();return [r.width,r.height]})""")
                    for before, after in zip(dims, dims2):
                        if after and after[0] and after[1]:
                            assert before == after, (key, "camera dimensions changed", dims, dims2)
                    p.evaluate("uiNextLifecycle(false)")
                    assert p.evaluate("""document.querySelectorAll('.uiNextTrail,.uiNextGhost,.uiNextToastExit,.uiNextDialogExit,.uiNext-press').length""") == 0
                    p.evaluate("uiNextLifecycle(true)")
                    final = p.evaluate("motion133")
                    assert not final.get("error"), (key, final)
                    assert not errors, (key, errors)
                    report[key] = {"feedback": feedback, "motion": motion, "camera": {
                        "recordings": rec_motion, "album": alb_motion,
                        "recordingFeedback": rec_on, "albumFeedback": alb_on},
                        "counts": final, "observerCount": len(observers)}
                    print("PASS L13.3", key, json.dumps(report[key], ensure_ascii=False), flush=True)
                    ctx.close()
        finally:
            browser.close()
    if os.getenv("L133_REPORT"):
        Path(os.environ["L133_REPORT"]).write_text(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    runtime()
    print("PASS check_l133", bundle_size(STUDIO), "generated bytes")
