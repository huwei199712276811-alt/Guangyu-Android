"""L10.3: secondary-page haptics, incremental descriptions and degraded-motion cleanup."""
from pathlib import Path
import json
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path.insert(0, str(STUDIO))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ui_pack import bundle_size, extract, pack
from check_l92 import asset


def check(ok, message):
    if not ok:
        raise SystemExit("FAIL L10.3 " + str(message))


css = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
section = css.split("/* L10.3:", 1)
check(len(section) == 2, "missing L10.3 styles")
for token in [":has(", "container-type", "@container", "color-mix("]:
    check(token not in section[1], "legacy WebView compatibility " + token)

# Vendor-specific file picker selectors must remain separate for older WebViews.
for line in css.splitlines():
    selector = line.split("{", 1)[0]
    check(not ("::file-selector-button" in selector and "::-webkit-file-upload-button" in selector),
          "file picker selectors would invalidate fallback")

repeated = "".join("<p>重复的界面内容 & sample</p>\n" for _ in range(40))
h, j = pack(repeated, "(()=>{window.probe103=" + json.dumps(repeated, ensure_ascii=False) + ";})();", "")
d = extract(h + j)
check(d["css"] == repeated, "nested CSS packing round trip")
check(d["js"] == "(()=>{window.probe103=" + json.dumps(repeated, ensure_ascii=False) + ";})();\n\n",
      "nested script packing round trip")
html = (STUDIO / "assets/index.html").read_text(encoding="utf-8")
packed = extract(html)
check(packed is not None, "UI is not packed")
check(html.index(packed["header"]) < html.index("</head>"), "CSS must be available before first paint")
check(bundle_size(STUDIO) < 100000, "generated UI size")

TEST = r"""async()=>{
 const $=id=>document.getElementById(id),H=document.documentElement,B=document.body;
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const saved=window.FeedbackUI,fb=[];
 window.FeedbackUI={play:k=>fb.push(k),click:()=>fb.push('click')};
 const reset=async()=>{await sleep(120);fb.length=0};
 const selector='#filters .empty36,:is(#home,#records,#filters,#assets,#fit,#export,#lab37,#node,#node69,#nodes31,#detail31) p,#strip71>p';
 const leftovers=()=>document.querySelectorAll('.uiNextTrail,.uiNextGhost,.uiNextToastExit,.uiNextDialogExit,.uiNextCurveHalo,.uiNext-press,.uiNext-morph');
 const results=[];
 let tested=0;
 const qs=document.querySelectorAll,ga=document.getAnimations;
 try{
  for(const page of ['records','filters','export','assets','fit','tray71']){
   if(page!=='tray71')switchTab(page);
   await sleep(180);
   const root=$(page);assert(root,'missing '+page);
   const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&!b.matches(':disabled')&&!b.closest('[inert],[aria-disabled=true]'));
   assert(buttons.length,'no enabled buttons '+page);
   for(const b of buttons){
    await reset();
    let actions=0;
    const stop=e=>{actions++;e.preventDefault();e.stopImmediatePropagation()};
    b.addEventListener('click',stop,true);
    const ev=new MouseEvent('click',{bubbles:true,cancelable:true});
    try{
     b.dispatchEvent(ev);b.dispatchEvent(ev);
     b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
     await sleep(5);
     assert(actions===3,page+' control action count '+actions);
     assert(fb.filter(x=>x==='tap').length===1&&fb.filter(x=>x==='click').length===1,
       page+' #'+b.id+' feedback '+JSON.stringify(fb));
     tested++;
    }finally{b.removeEventListener('click',stop,true)}
   }
   const b=document.createElement('button');b.textContent='test';root.append(b);
   await reset();b.disabled=true;b.dispatchEvent(new MouseEvent('click',{bubbles:true}));await sleep(5);
   assert(fb.length===0,page+' disabled feedback '+JSON.stringify(fb));
   b.disabled=false;b.setAttribute('aria-disabled','true');
   b.click();await sleep(5);assert(fb.length===0,page+' aria-disabled feedback');
   b.removeAttribute('aria-disabled');
   await reset();
   uiNext.haptic('tap');uiNext.haptic('confirm');await sleep(5);
   assert(JSON.stringify(fb)==='["confirm"]',page+' coalesced feedback '+JSON.stringify(fb));
   b.remove();
  }
  results.push('haptics '+tested);

  // Descriptions: new subtrees, text changes, child removal, moving and attribute changes.
  switchTab('records');await sleep(150);
  const outside=document.createElement('div');B.append(outside);
  const p=document.createElement('p');p.textContent='单句说明';outside.append(p);
  uiNext.apply();assert(!p.querySelector('.uiNextSecondary'),'outside paragraph changed');
  $('records').append(p);uiNext.apply();
  assert(!p.querySelector('.uiNextSecondary'),'single sentence changed');
  p.firstChild.data='第一句。第二句，打开「导出」。';
  uiNext.apply();
  assert(p.querySelectorAll('.uiNextSecondary').length===2,'character data update');
  assert(p.querySelector('.uiNextQuote')?.textContent==='「导出」','quoted control name');
  assert(p.textContent==='第一句。第二句，打开「导出」。','text changed');

  p.textContent='更新后的第一句。更新后的第二句。';
  await sleep(100);
  assert(p.querySelectorAll('.uiNextSecondary').length===2,'automatic text replacement');

  const child=document.createElement('b');child.textContent='保留';p.replaceChildren(child);
  uiNext.apply();assert(p.firstChild===child,'existing child changed');
  child.remove();p.textContent='移除子节点。重新处理说明。';uiNext.apply();
  assert(p.querySelectorAll('.uiNextSecondary').length===2,'removed child update');

  const group=document.createElement('div');
  const moved=document.createElement('p');moved.textContent='动态说明一。动态说明二。';group.append(moved);
  $('assets').append(group);await sleep(100);
  assert(moved.querySelectorAll('.uiNextSecondary').length===2,'inserted subtree');

  const empty=document.createElement('div');empty.textContent='空列表说明一。空列表说明二。';
  $('filters').append(empty);uiNext.apply();
  empty.classList.add('empty36');uiNext.apply();
  assert(empty.querySelectorAll('.uiNextSecondary').length===2,'class change');
  empty.remove();

  let scans=0,animations=0;
  document.querySelectorAll=function(s){if(s===selector)scans++;return qs.call(this,s)};
  if(ga)document.getAnimations=function(){animations++;return ga.call(this)};
  uiNext.apply();
  scans=0;animations=0;
  for(let i=0;i<10;i++)uiNext.apply();
  assert(scans===0,'unchanged descriptions rescanned '+scans);

  H.classList.remove('g345');uiNext.apply();
  assert(p.textContent==='移除子节点。重新处理说明。'&&!p.querySelector('.uiNextSecondary'),'original appearance');
  assert(!moved.querySelector('.uiNextSecondary'),'original appearance moved text');
  moved.textContent='原版期间修改。恢复界面后处理。';
  H.classList.add('g345');uiNext.apply();await sleep(150);
  assert(p.querySelectorAll('.uiNextSecondary').length===2&&moved.querySelectorAll('.uiNextSecondary').length===2,
    'reenabled descriptions');
  results.push('incremental descriptions');

  // Reduced motion and degradation clear immediately, then avoid full repeated cleanup.
  const trail=document.createElement('div');trail.className='uiNextTrail';B.append(trail);
  const button=$('noteLink32');button.classList.add('uiNext-press');
  H.classList.add('still345');uiNext.apply();
  assert(!trail.isConnected&&!button.classList.contains('uiNext-press'),'reduced motion cleanup');
  animations=0;
  for(let i=0;i<10;i++)uiNext.apply();
  assert(animations===0,'repeated reduced-motion cleanup '+animations);
  H.classList.remove('still345');uiNext.apply();await sleep(150);
  assert(H.classList.contains('uiNext-motion'),'motion did not recover');

  switchTab('home');await sleep(350);
  const trail2=document.createElement('div');trail2.className='uiNextTrail';B.append(trail2);
  uiNextEnv({powerSave:true});
  assert(!H.classList.contains('uiNext-motion')&&!trail2.isConnected,'degraded cleanup');
  animations=0;
  for(let i=0;i<10;i++){uiNextEnv({powerSave:true});uiNext.apply()}
  assert(animations===0,'repeated degraded cleanup '+animations);

  await reset();
  const probe=document.createElement('button');$('records').append(probe);probe.click();await sleep(5);probe.remove();
  assert(fb.length===0,'degraded feedback '+JSON.stringify(fb));

  // A newly started UI animation is still stopped while degraded.
  const style=document.createElement('style');
  style.textContent='@keyframes uiNextTest103{from{opacity:.2}to{opacity:1}}#test103{animation:uiNextTest103 5s infinite}';
  document.head.append(style);
  const anim=document.createElement('div');anim.id='test103';B.append(anim);
  await sleep(150);
  assert(!anim.getAnimations().some(a=>a.animationName==='uiNextTest103'&&a.playState==='running'),'late degraded animation');
  anim.remove();style.remove();

  animations=0;
  uiNextLifecycle(false);
  assert(animations>0,'background cleanup skipped');
  assert(H.hasAttribute('data-ui-suspended'),'background state');
  uiNextLifecycle(true);await sleep(150);
  assert(!H.hasAttribute('data-ui-suspended'),'foreground state');

  uiNextEnv({});await sleep(3250);uiNext.apply();
  assert(H.classList.contains('uiNext-motion')&&!H.classList.contains('uiNext-degraded'),'degraded recovery');
  const trail3=document.createElement('div');trail3.className='uiNextTrail';B.append(trail3);
  uiNextEnv({powerSave:true});assert(!trail3.isConnected,'second degradation cleanup');
  uiNextEnv({});await sleep(3250);uiNext.apply();
  assert(H.classList.contains('uiNext-motion'),'second recovery');
  results.push('degraded cleanup');

  // Camera remains silent, including controls visually nested in camera.
  $('shot344').click();await sleep(350);
  assert(H.classList.contains('cam344'),'camera did not open');
  const cameraButton=[...$('deck344').querySelectorAll('button')].find(b=>b.textContent.includes('返回'));
  assert(cameraButton,'camera back button');
  await reset();
  const stopCamera=e=>{e.preventDefault();e.stopImmediatePropagation()};
  cameraButton.addEventListener('click',stopCamera,true);
  cameraButton.click();await sleep(5);
  cameraButton.removeEventListener('click',stopCamera,true);
  assert(!fb.includes('click'),'camera sound '+JSON.stringify(fb));
  cameraButton.click();await sleep(150);
  assert(!H.classList.contains('cam344'),'camera did not close');
  assert(leftovers().length===0,'transient elements remain');
  p.remove();group.remove();outside.remove();
  results.push('camera silence');
  return {results,tested};
 }finally{
  document.querySelectorAll=qs;if(ga)document.getAnimations=ga;
  window.FeedbackUI=saved;
 }
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L10.3 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L10.3 runtime: chromium unavailable")
        return
    shots = os.getenv("L103_SHOTS")
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    if os.getenv("L103_ONLY") and os.getenv("L103_ONLY") != f"{w}-{theme}":
                        continue
                    label = f"{w}x{h} {theme}"
                    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                        has_touch=True, color_scheme=theme, device_scale_factor=1)
                    hour = 12 if theme == "light" else 23
                    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                     class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                     static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                    p = ctx.new_page()
                    p.set_default_timeout(15000)
                    errors = []
                    p.on("pageerror", lambda e: errors.append(str(e)))
                    p.route("https://local.lut.invalid/**", asset)
                    p.goto("https://local.lut.invalid/index.html")
                    p.wait_for_function("window.init31&&!busy")
                    check(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light"),
                          label + " unexpected theme")
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.evaluate("""()=>{window.Camera344={start(){},close(){},control(){},configure(){},layout(){},
                      grade(){},shoot(){},album(){},movie352(){},movieList352(){},audioReady352(){return false},
                      play352(){},export(){}}}""")

                    def tab(name):
                        p.evaluate("(n)=>{switchTab(n);document.querySelector('main .right').scrollTop=0}", name)
                        p.wait_for_timeout(350)

                    def cap(name):
                        p.wait_for_timeout(300)
                        overflow = p.evaluate("document.documentElement.scrollWidth-innerWidth")
                        check(overflow <= 1, f"{label} {name} horizontal overflow {overflow}")
                        if shots:
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / f"{name}.png"))

                    for name in ["home", "records", "filters", "assets", "export", "edit"]:
                        tab(name)
                        cap(name)

                    tab("assets")
                    picker = p.evaluate("""()=>{
                      const a=getComputedStyle(document.querySelector('#srcFiles'),'::-webkit-file-upload-button');
                      const b=getComputedStyle(document.querySelector('#projectImport'),'::-webkit-file-upload-button');
                      const files=[...document.querySelectorAll('#assets input[type=file]:not([hidden])')].filter(e=>e.getClientRects().length);
                      return {same:['borderRadius','backgroundColor','color','fontSize','minHeight'].every(k=>a[k]===b[k]),
                        inside:files.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1}),
                        hidden:getComputedStyle(document.querySelector('#files71')).display==='none'};
                    }""")
                    check(all(picker.values()), f"{label} file picker {picker}")
                    with p.expect_file_chooser():
                        p.locator("#srcFiles").dispatch_event("click")

                    tab("home")
                    src = (STUDIO / "check348gestures.py").read_text().splitlines()
                    start = next(i for i, l in enumerate(src) if "window.grades=" in l and l.startswith(" ev("))
                    stop = next(i for i, l in enumerate(src) if l.startswith(" def shotimg"))
                    lines = [l[1:] if l.startswith(" ") else l for l in src[start:stop]]
                    idx = next(i for i, l in enumerate(lines) if "#shot344" in l)
                    lines.insert(idx, """ev('''()=>{Object.assign(Camera344,{movie352(){},movieList352(){},
                      audioReady352(){return false},play352(){},export(){}})}''')""")
                    exec(compile("\n".join(lines) + "\nready()\n", str(STUDIO / "check348gestures.py"), "exec"),
                         {"p": p, "ev": p.evaluate})
                    p.wait_for_timeout(300)
                    dims = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    check(dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]),
                          f"{label} camera dimensions {dims}")
                    cap("camera")
                    p.evaluate("window.back31()")
                    p.wait_for_timeout(300)

                    cdp = ctx.new_cdp_session(p)
                    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
                    try:
                        switched = p.evaluate("""async()=>{
                         const frame=()=>new Promise(r=>requestAnimationFrame(r));
                         const H=document.documentElement,seen=[];
                         for(let i=0;i<4;i++){
                          for(const n of ['home','edit','camera']){
                           if(n==='camera')document.querySelector('#shot344').click();else switchTab(n);
                           await frame();
                           seen.push(n==='camera'?H.classList.contains('cam344'):
                             document.body.dataset.tab23===n&&!H.classList.contains('cam344'));
                           if(n==='camera')window.back31();
                          }
                         }
                         switchTab('home');await new Promise(r=>setTimeout(r,500));
                         return {seen,remaining:document.querySelectorAll(
                           '.uiNextTrail,.uiNextGhost,.uiNextToastExit,.uiNextDialogExit,.uiNextCurveHalo,.uiNext-press').length};
                        }""")
                    finally:
                        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
                    check(all(switched["seen"]) and switched["remaining"] == 0,
                          f"{label} throttled switching {switched}")

                    result = p.evaluate(TEST)
                    check(not errors, f"{label} page errors {errors}")
                    print("PASS L10.3", label, result, flush=True)
                    ctx.close()
        finally:
            b.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l103", bundle_size(STUDIO), "generated bytes")
