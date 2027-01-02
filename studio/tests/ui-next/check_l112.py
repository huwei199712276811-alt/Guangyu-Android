"""L11.2: narrow camera zoom, category motion, large-font albums and landscape editor."""
from pathlib import Path
import os
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size
from check_l92 import asset

css = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
section = css.split("/* L11.2:", 1)
assert len(section) == 2, "FAIL L11.2 missing styles"
assert ":has(" not in section[1], "FAIL L11.2 unsupported selector"
size = bundle_size(STUDIO)
assert size < 100000, f"FAIL L11.2 generated UI size {size}"

LARGE=r"""root=>{
 const q=typeof root==='string'?document.querySelector(root):root;if(!q)return;
 const nodes=[q,...q.querySelectorAll('*')].filter(e=>e.getClientRects().length&&!e.closest('svg')&&!e.hasAttribute('data-test-font'));
 const sizes=nodes.map(e=>parseFloat(getComputedStyle(e).fontSize));
 nodes.forEach((e,i)=>{e.setAttribute('data-test-font','');e.style.setProperty('font-size',sizes[i]*1.5+'px','important')});
}"""

def click(p,s,wait=300):
 p.evaluate("s=>{const e=document.querySelector(s);if(!e)throw Error('missing '+s);e.click()}",s)
 p.wait_for_timeout(wait)

def camera(p):
 ev=p.evaluate
 src=(STUDIO/'check348gestures.py').read_text().splitlines()
 start=next(i for i,l in enumerate(src) if 'window.grades=' in l and l.startswith(' ev('))
 stop=next(i for i,l in enumerate(src) if l.startswith(' def shotimg'))
 lines=[l[1:] if l.startswith(' ') else l for l in src[start:stop]]
 idx=next(i for i,l in enumerate(lines) if '#shot344' in l)
 lines.insert(idx,"""ev('''()=>{Object.assign(Camera344,{movie352(){},movieList352(){},
 audioReady352(){return false},play352(){},export(){}})}''')""")
 exec(compile('\n'.join(lines)+'\nready()\n',str(STUDIO/'check348gestures.py'),'exec'),{'p':p,'ev':ev})
 p.wait_for_timeout(300)

def recordings(p):
 p.evaluate("""()=>{document.querySelector('#deck344 [aria-label=收起当前面板]')?.click();
 [...document.querySelectorAll('#categories347>button')].find(b=>b.textContent.trim()==='录像').click()}""")
 p.wait_for_timeout(350)
 p.locator('#deck344').get_by_role('button',name='录像记录',exact=True).first.click()
 p.evaluate("""()=>{photo344.event('clips352',[{id:'abc102',at:13480000,tracks:[
 {file:'Guangyu_20270102_LongRecordingFilename_Camera_A_000001.mp4',bytes:12345},
 {file:'render.mp4',bytes:2345678},{file:'metadata.json',bytes:1234}],measurements:[]}]);
 for(const d of document.querySelectorAll('#movieList352 details'))d.open=true;}""")
 p.wait_for_timeout(300)

def curve(p):
 p.evaluate("switchTab('edit')");p.wait_for_timeout(300)
 click(p,'#goedit');click(p,'#cat75_1');click(p,'#cmd75_1_2',400)
 if not p.evaluate("document.querySelector('main .right').getBoundingClientRect().height>100"):
  click(p,'#fold61',400)
 if p.evaluate("!document.querySelector('#rail75').hidden"):
  click(p,'#cat75_1',350)


LEGACY_CAMERA = r"""(()=>{
 const original=CSS.supports.bind(CSS);
 CSS.supports=function(...args){
   if(args[0]==='height'&&args[1]==='1dvh')return false;
   if(args[0]==='(height: 1dvh)')return false;
   return original(...args);
 };
})();"""

MOTION = r"""async(legacy)=>{
 const $=id=>document.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const micro=async()=>{await Promise.resolve();await Promise.resolve();await new Promise(r=>setTimeout(r,0))};
 const assert=(ok,msg,data)=>{if(!ok)throw Error(msg+(data===undefined?'':': '+JSON.stringify(data)))};
 const box=$('categories347'),deck=$('deck344');
 const feedback=[],counts={};
 const oldFeedback=window.FeedbackUI;
 window.FeedbackUI={play:k=>feedback.push(['play',k]),click:()=>feedback.push(['click'])};
 let max=0;
 const observer=new MutationObserver(()=>{max=Math.max(max,document.querySelectorAll('.uiNextTrail').length)});
 observer.observe(box,{childList:true});
 const trails=()=>document.querySelectorAll('.uiNextTrail').length;
 function capsule(){return box.getAnimations({subtree:true}).filter(a=>{
   if(a.effect?.pseudoElement!=='::after')return false;
   return a.effect.getKeyframes().some(k=>k.transform);
 })}
 async function select(name,wait=35){
   const b=[...box.querySelectorAll(':scope>button')].find(b=>b.textContent.trim()===name);
   assert(b,'missing category '+name);
   b.click();cameraUiNext.apply();uiNext.apply();
   await sleep(wait);
   return b;
 }
 async function start(name='画幅'){
   const previous=name==='专业'?'画幅':'专业';
   if(box.querySelector('button.on344')?.textContent.trim()!==previous)await select(previous,320);
   await sleep(320);
   await select(name,30);
 }
 const clean=msg=>{
   assert(trails()===0,msg+' trails remain',trails());
   assert(capsule().filter(a=>a.playState==='running').length===0,msg+' capsule animation remains');
 };
 try{
   await start('画幅');
   let a=capsule();
   assert(a.length===1,'missing category animation',box.getAnimations({subtree:true}).map(x=>x.effect?.getKeyframes()));
   const f=a[0].effect.getKeyframes();
   if(legacy){
     assert(f[0].transform===f[f.length-1].transform,'legacy capsule should fade',f);
     assert(trails()===0,'legacy trail');
   }else{
     const x=s=>Number(s.match(/translate3d\(([-\d.]+)px/)[1]);
     const dx=x(f[f.length-1].transform)-x(f[0].transform);
     assert(dx>0&&dx<=12.1,'rightward short slide',f);
     assert(trails()===1,'missing category trail');
     const t=box.querySelector('.uiNextTrail');
     assert(t.getAttribute('aria-hidden')==='true'&&getComputedStyle(t).pointerEvents==='none','trail blocks input');
     await start('专业');
     a=capsule();
     assert(a.length===1,'leftward category animation missing',
       {trails:trails(),selected:box.querySelector('button.on344')?.textContent,
        animations:box.getAnimations({subtree:true}).map(x=>[x.effect?.pseudoElement,x.playState,x.currentTime,x.effect?.getKeyframes()])});
     const g=a[0].effect.getKeyframes();
     const back=x(g[g.length-1].transform)-x(g[0].transform);
     assert(back<0&&back>=-12.1,'leftward short slide',g);
   }
   for(const name of ['风格','片边','专业','画幅','风格','画幅']){
     await select(name,20);
     max=Math.max(max,trails());
     assert(trails()<=1,'multiple trails during rapid switching');
   }
   assert(max<=1,'multiple trails observed');
   await sleep(350);clean('settled');
   const cap=getComputedStyle(box,'::after'),m=new DOMMatrix(cap.transform);
   const selected=box.querySelector('button.on344'),br=box.getBoundingClientRect(),sr=selected.getBoundingClientRect();
   assert(Math.abs(br.left+m.e-box.scrollLeft-(sr.left+2))<1.5,'capsule not aligned after settling',
     {cap:m.e,selected:sr.left-br.left});

   if(!legacy){
     await start();assert(trails()===1,'trail before cancellation');
     box.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,isPrimary:true,pointerId:1}));
     clean('pointer cancellation');
     await sleep(100);clean('after cancellation');

     await start();assert(trails()===1,'trail before background');
     window.uiNextLifecycle(false);clean('background');
     await sleep(80);clean('still background');
     window.uiNextLifecycle(true);await sleep(100);clean('foreground');

     await start();assert(trails()===1,'trail before page change');
     const old=deck.dataset.page348;
     deck.dataset.page348=old==='album'?'review':'album';
     await micro();clean('camera page change');
     deck.dataset.page348=old;await micro();await sleep(100);

     await start();assert(trails()===1,'trail before moving outside');
     await start('专业');
     const target=box.querySelector('button.on344'),tr=target.getBoundingClientRect();
     target.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:2,pointerType:'touch',clientX:tr.left+4,clientY:tr.top+4}));
     assert(trails()===1,'trail before leaving category button');
     target.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,isPrimary:true,pointerId:2,pointerType:'touch',clientX:tr.left-30,clientY:tr.top-30}));
     clean('moving outside button');
     target.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,isPrimary:true,pointerId:2}));
   }
   assert(!feedback.some(x=>x[0]==='click'),'camera played click sound',feedback);
   return {feedback,max};
 }finally{
   observer.disconnect();window.FeedbackUI=oldFeedback;
 }
}"""

ZOOM = r"""pos=>{
 const e=document.querySelector('#zoomRail348');if(!e)return null;
 if(pos==='start')e.scrollLeft=0;
 if(pos==='end')e.scrollLeft=e.scrollWidth;
 e.dispatchEvent(new Event('scroll'));uiNext.apply();
 const r=e.getBoundingClientRect(),buttons=[...e.querySelectorAll('button')];
 const item=b=>{const q=b.getBoundingClientRect(),h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
 return {text:b.textContent.trim(),left:q.left,right:q.right,width:q.width,height:q.height,
 mask:getComputedStyle(b).webkitMaskImage,hit:!!h&&(h===b||b.contains(h))}};
 return {left:r.left,right:r.right,width:r.width,height:r.height,scroll:e.scrollLeft,
 max:e.scrollWidth-e.clientWidth,mask:getComputedStyle(e).webkitMaskImage,buttons:buttons.map(item)};
}"""


def restore(p):
    p.evaluate("""()=>{for(const e of document.querySelectorAll('[data-test-font]')){
      e.style.removeProperty('font-size');e.removeAttribute('data-test-font')}
      document.querySelectorAll('dialog[open]').forEach(d=>d.close())}""")


RECTS = r"""sels=>Object.fromEntries(sels.map(s=>{
 const e=document.querySelector(s);if(!e)return [s,null];
 const r=e.getBoundingClientRect();
 const h=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),
                                   Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));
 return [s,{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height,
 visible:!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden',
 hit:!!h&&(h===e||e.contains(h))}];
}))"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L11.2 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L11.2 runtime: chromium unavailable")
        return
    shots = os.getenv("L112_SHOTS")
    with tempfile.TemporaryDirectory(prefix="l112-") as td, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        current = {"w": 390, "h": 844, "theme": "dark"}
        errors = []

        def open_page(legacy=False):
            w, h, theme = current["w"], current["h"], current["theme"]
            ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                      has_touch=True, color_scheme=theme, device_scale_factor=1)
            hour = 12 if theme == "light" else 23
            ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
             class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
             static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
            if legacy:
                ctx.add_init_script(LEGACY_CAMERA)
            p = ctx.new_page()
            p.set_default_timeout(15000)
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.route("https://local.lut.invalid/**", asset)
            p.goto("https://local.lut.invalid/index.html")
            p.wait_for_function("window.init31&&!busy")
            return p

        def cap(p, name):
            if shots:
                p.wait_for_timeout(350)
                p.evaluate("""()=>{for(const a of document.getAnimations()){
                  try{if(a.effect.getComputedTiming().iterations!==Infinity)a.finish()}catch{}}}""")
                dest = Path(shots) / f"{current['w']}-{current['theme']}"
                dest.mkdir(parents=True, exist_ok=True)
                p.screenshot(path=str(dest / (name + ".png")))

        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    if os.getenv("L112_ONLY") and os.getenv("L112_ONLY") != f"{w}-{theme}":
                        continue
                    current.update(w=w, h=h, theme=theme)
                    label = f"{w}x{h} {theme}"

                    def ck(ok, msg, data=None):
                        if not ok:
                            raise AssertionError(f"FAIL L11.2 {label}: {msg}" + ("" if data is None else f" {data}"))

                    p = open_page()
                    ck(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light"),
                       "unexpected theme")
                    longname = "春季照片_GuangyuLongAlbumFilename_20270102_Camera_A_Original_000001.jpg"
                    files = []
                    for name in [longname, "second.jpg"]:
                        f = Path(td) / name
                        f.write_bytes((STUDIO / "sample.jpg").read_bytes())
                        files.append(str(f))
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files(files)
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)
                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(300)

                    click(p, "#albumBtn34", 450)
                    p.evaluate("uiNext.apply()")
                    normal = p.evaluate("""()=>[...document.querySelectorAll('#afoot34 button')].map(e=>{
                      const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})""")
                    ck(max(x[1] for x in normal)-min(x[1] for x in normal)<2 and
                       all(x[0]>=0 and x[2]<=w for x in normal), "normal album footer changed", normal)

                    p.evaluate(LARGE, "#album34")
                    album = p.evaluate("""()=>{
                      const d=document.querySelector('#adesc34'),t=document.querySelector('#agrid34 .thumb34');
                      const r=e=>{const q=e.getBoundingClientRect();return {top:q.top,bottom:q.bottom,left:q.left,right:q.right,height:q.height}};
                      return {text:d.textContent,original:document.querySelector('#pairLabel').textContent+'\\n'+
                        document.querySelector('#dimensions').textContent,title:t.title,aria:t.getAttribute('aria-label'),
                        desc:r(d),grid:r(document.querySelector('#agrid34')),
                        meta:d.querySelector('.uiNextAlbumMeta')?r(d.querySelector('.uiNextAlbumMeta')):null};
                    }""")
                    ck(album["text"] == album["original"] and longname in album["text"], "album text changed", album)
                    ck(album["title"] == longname and longname in album["aria"], "original full filename unavailable", album)
                    ck(album["desc"]["height"] < 120 and album["meta"] and
                       album["meta"]["bottom"] <= album["desc"]["bottom"] + 1 and
                       album["desc"]["bottom"] <= album["grid"]["top"] + 1, "large album description", album)
                    cap(p, "album")
                    restore(p)
                    p.wait_for_function("!document.querySelector('#album34').open && !document.querySelector('#agrid34').children.length")

                    click(p, "#albumBtn34", 450)
                    p.evaluate("""()=>{const f=document.querySelector('#afoot34');
                      const nodes=[f,...f.querySelectorAll('*')].filter(e=>!e.closest('svg'));
                      const sizes=nodes.map(e=>parseFloat(getComputedStyle(e).fontSize));
                      nodes.forEach((e,i)=>{e.setAttribute('data-test-font','');
                        e.style.setProperty('font-size',sizes[i]*2+'px','important')});
                      uiNext.apply();}""")
                    footer = p.evaluate("""()=>{
                      const f=document.querySelector('#afoot34'),fr=f.getBoundingClientRect();
                      return {texts:[...f.querySelectorAll('button')].map(b=>b.textContent),
                       words:[...f.querySelectorAll('.uiNextWord')].map(e=>({text:e.textContent,lines:e.getClientRects().length})),
                       buttons:[...f.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();
                         return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,sw:b.scrollWidth,cw:b.clientWidth}}),
                       footer:{left:fr.left,right:fr.right}};
                    }""")
                    ck(footer["texts"] == ["追加照片", "换单张", "整批替换"], "footer text changed", footer)
                    ck(len(footer["words"]) == 6 and all(x["lines"] == 1 for x in footer["words"]),
                       "footer words split", footer)
                    ck(all(b["left"] >= 0 and b["right"] <= w and b["sw"] <= b["cw"] + 1 for b in footer["buttons"]),
                       "footer overflow", footer)
                    cap(p, "album-footer")
                    p.evaluate("document.querySelector('#agrid34').lastElementChild.click()")
                    p.wait_for_function("!document.querySelector('#album34').open && !document.querySelector('#agrid34').children.length")
                    p.wait_for_timeout(500)
                    click(p, "#albumBtn34", 450)
                    short = p.evaluate("""()=>({text:document.querySelector('#adesc34').textContent,
                      grouped:document.querySelectorAll('#adesc34 .uiNextAlbumName').length,
                      long:document.querySelector('#adesc34').hasAttribute('data-ui-long'),
                      chooser:document.querySelector('#choose35').textContent})""")
                    ck("second.jpg" in short["text"] and not short["grouped"] and not short["long"]
                       and short["chooser"] == "选片导出", "selecting another photo", short)
                    restore(p)

                    # Landscape editor.
                    p.set_viewport_size({"width": h, "height": w})
                    p.wait_for_timeout(400)
                    curve(p)
                    p.wait_for_timeout(400)
                    m = p.evaluate(RECTS, ["main>.left", "main>.right", "#stage", "body>header", "#dock32",
                                          "#editTabs", ".editTop23", "#freeCanvas24", "#freeTabs24", "#fx24", "#fy24",
                                          "#deletePoint24", "#panel40"])
                    ck(m["main>.right"]["left"] >= m["main>.left"]["right"] - 1, "landscape split", m)
                    ck(m["#stage"]["top"] >= m["body>header"]["bottom"] - 1 and
                       m["main>.right"]["top"] >= m["body>header"]["bottom"] - 1, "landscape header overlap", m)
                    ck(m["#editTabs"]["right"] <= m[".editTop23"]["left"] + 1, "landscape tabs overlap", m)
                    for s in ["#freeCanvas24", "#freeTabs24", "#fx24", "#fy24", "#deletePoint24"]:
                        ck(m[s]["visible"] and m[s]["hit"] and m[s]["left"] >= m["main>.right"]["left"] - 1
                           and m[s]["right"] <= m["main>.right"]["right"] + 1
                           and m[s]["bottom"] <= m["#dock32"]["top"] + 1, "landscape curve control " + s, m)
                    ck(m["#freeCanvas24"]["height"] >= 140, "landscape curve too small", m)
                    ck(not m["#panel40"]["visible"], "hidden layer panel became visible", m)
                    cap(p, "landscape-curve")

                    click(p, "#layers40", 400)
                    for west in [False, True]:
                        p.evaluate("""west=>{document.querySelector('#tray40').classList.toggle('west40',west);
                          uiNext.apply()}""", west)
                        p.wait_for_timeout(350)
                        l = p.evaluate(RECTS, ["#panel40", "body>header", "#dock32", "#quickExport", "#side40",
                                               "#add40", "#more40", "#list40"])
                        a = l["#panel40"]
                        ck(a["visible"] and a["top"] >= l["body>header"]["bottom"] - 1 and
                           a["bottom"] <= l["#dock32"]["top"] + 1 and a["left"] >= 0 and a["right"] <= h,
                           "landscape layers bounds", l)
                        ck(l["#more40"]["hit"] and l["#side40"]["height"] >= 35, "landscape layer controls", l)
                        ck(a["left"] < 20 if west else a["right"] > h - 20, "landscape layer side", l)
                    p.evaluate("document.querySelector('#tray40').classList.remove('west40');uiNext.apply()")
                    cap(p, "landscape-layers")
                    click(p, "#layers40", 300)
                    ck(not p.evaluate(RECTS, ["#panel40"])["#panel40"]["visible"], "layer panel did not close")

                    p.evaluate("document.querySelector('#choose43').showModal()")
                    ck(p.evaluate(RECTS, ["#choose43"])["#choose43"]["visible"], "mask chooser missing")
                    p.evaluate("document.querySelector('#choose43').close();document.querySelector('#opts43').showModal()")
                    p.wait_for_timeout(400)
                    masks = p.evaluate("""()=>{const d=document.querySelector('#opts43'),a=d.getBoundingClientRect();
                     return {top:a.top,bottom:a.bottom,left:a.left,right:a.right,scroll:d.scrollHeight,client:d.clientHeight,
                      items:[...d.querySelectorAll('button,input')].filter(e=>e.getClientRects().length).map(e=>{
                       const r=e.getBoundingClientRect();return {id:e.id,left:r.left,right:r.right,top:r.top,bottom:r.bottom}})}}""")
                    ck(masks["top"] >= 0 and masks["bottom"] <= w and masks["scroll"] <= masks["client"] + 1,
                       "landscape mask settings require scrolling", masks)
                    ck(all(e["left"] >= masks["left"] - 1 and e["right"] <= masks["right"] + 1 and
                           e["top"] >= masks["top"] - 1 and e["bottom"] <= masks["bottom"] + 1 for e in masks["items"]),
                       "landscape mask control clipped", masks)
                    cap(p, "landscape-mask")
                    p.evaluate("document.querySelector('#opts43').close()")

                    click(p, "#openLab37", 500)
                    p.wait_for_timeout(300)
                    dark = p.evaluate(RECTS, ["#lab37", "#proofArea37", ".labInfo37", "#reset37", "#hold37",
                                              "#bottom37", "#commit37", "#paper37"])
                    ck(dark["#proofArea37"]["bottom"] <= dark[".labInfo37"]["top"] + 1, "darkroom preview overlaps info", dark)
                    for s in ["#reset37", "#hold37", "#commit37"]:
                        ck(dark[s]["hit"] and dark[s]["bottom"] <= w, "darkroom control " + s, dark)
                    ck(dark["#reset37"]["top"] >= dark[".labInfo37"]["top"] - 1 and
                       dark["#hold37"]["bottom"] <= dark[".labInfo37"]["bottom"] + 1, "darkroom info controls clipped", dark)
                    ck(dark["#paper37"]["bottom"] <= dark["#bottom37"]["bottom"] + 1, "darkroom paper selector clipped", dark)
                    cap(p, "landscape-darkroom")
                    p.evaluate("document.querySelector('#lab37').close()")

                    # Returning to portrait restores the stacked editor; folding remains available.
                    click(p, "#fold61", 350)
                    ck(p.evaluate("document.body.dataset.drawer61") == "closed", "landscape fold failed")
                    click(p, "#fold61", 350)
                    p.set_viewport_size({"width": w, "height": h})
                    p.wait_for_timeout(400)
                    portrait = p.evaluate(RECTS, ["main>.left", "main>.right"])
                    ck(portrait["main>.right"]["top"] >= portrait["main>.left"]["bottom"] - 1,
                       "portrait editor not restored", portrait)
                    p.context.close()

                    p = open_page()
                    camera(p)
                    dims = p.evaluate(RECTS, ["#stage344", "#fire344"])
                    ck(dims["#fire344"]["width"] == 70 and dims["#fire344"]["height"] == 70, "shutter size", dims)
                    if w == 390:
                        ck(dims["#stage344"]["width"] == 390 and dims["#stage344"]["height"] == 633, "camera stage size", dims)
                    z0 = p.evaluate(ZOOM, "start")
                    p.wait_for_timeout(80)
                    z0 = p.evaluate(ZOOM, "start")
                    ck(z0 is not None, "zoom rail missing")
                    if w == 360:
                        first = z0["buttons"][0]
                        ck(first["left"] >= z0["left"] + 11 and first["hit"] and first["mask"] == "none",
                           "first zoom control faded", z0)
                        ck(any("linear-gradient" in b["mask"] for b in z0["buttons"]), "zoom edge fade missing", z0)
                        ck(z0["mask"] == "none", "zoom capsule itself faded", z0)
                        cap(p, "camera")
                        p.evaluate(ZOOM, "end")
                        p.wait_for_timeout(100)
                        z1 = p.evaluate(ZOOM, "end")
                        last = z1["buttons"][-1]
                        ck(abs(z1["scroll"] - z1["max"]) <= 1 and last["right"] <= z1["right"] - 11
                           and last["hit"] and last["mask"] == "none", "last zoom control faded", z1)
                        ck(all(b["width"] >= 47 and b["height"] >= 47 for b in z1["buttons"]), "zoom touch targets", z1)
                        cap(p, "camera-end")
                    else:
                        ck(all(b["mask"] == "none" for b in z0["buttons"]), "390 zoom changed", z0)
                        cap(p, "camera")
                    p.evaluate(ZOOM, "start")
                    p.evaluate(MOTION, False)
                    z2 = p.evaluate(RECTS, ["#stage344", "#fire344"])
                    ck(all(abs(z2[s][k] - dims[s][k]) <= .1 for s in ["#fire344"] for k in ["width", "height"]),
                       "shutter changed", z2)

                    recordings(p)
                    for mode in ["normal", "large", "landscape"]:
                        if mode == "large":
                            p.evaluate(LARGE, "#movieList352")
                        elif mode == "landscape":
                            restore(p)
                            p.set_viewport_size({"width": h, "height": w})
                        p.wait_for_timeout(300)
                        p.evaluate("document.querySelector('#movieList352 details:last-child>.row344:last-child').scrollIntoView({block:'center'})")
                        rec = p.evaluate("""()=>[...document.querySelectorAll('#movieList352 .row344')].map(row=>{
                          const c=getComputedStyle(row),r=row.getBoundingClientRect();
                          return {left:r.left+parseFloat(c.paddingLeft),right:r.right-parseFloat(c.paddingRight),
                           name:row.querySelector('small').getBoundingClientRect().bottom,
                           buttons:[...row.querySelectorAll('button')].map(b=>{const q=b.getBoundingClientRect();
                            return {text:b.textContent,left:q.left,right:q.right,top:q.top,bottom:q.bottom,height:q.height}})}} )""")
                        for row in rec:
                            bs = row["buttons"]
                            ck(bs and row["name"] <= bs[0]["top"] + 1, "recording filename overlaps actions", rec)
                            ck(abs(bs[0]["left"] - row["left"]) <= 1 and abs(bs[-1]["right"] - row["right"]) <= 1,
                               "recording actions misaligned " + mode, rec)
                            ck(all(b["height"] >= 44 and abs(b["top"] - bs[0]["top"]) <= 1 for b in bs),
                               "recording action row " + mode, rec)
                        if mode == "large":
                            p.evaluate("""()=>{const r=document.querySelectorAll('#movieList352 .row344')[2];
                              r.scrollIntoView({block:'center'})}""")
                            cap(p, "recordings")
                    p.set_viewport_size({"width": w, "height": h})
                    p.wait_for_timeout(300)
                    p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                    p.wait_for_timeout(200)
                    restored = p.evaluate("""()=>({on:document.documentElement.classList.contains('uiNext'),
                      marks:document.querySelectorAll('#zoomRail348 [data-ui-edge],.uiNextAlbumName,.uiNextAlbumMeta,.uiNextWord,[data-ui-long]').length,
                      trails:document.querySelectorAll('.uiNextTrail').length})""")
                    ck(not restored["on"] and restored["marks"] == 0 and restored["trails"] == 0,
                       "original presentation not restored", restored)
                    p.context.close()
                    ck(not errors, "page errors", errors)
                    print("PASS L11.2", label, flush=True)

            p = open_page(legacy=True)
            camera(p)
            p.evaluate(MOTION, True)
            p.emulate_media(reduced_motion="reduce")
            p.wait_for_timeout(150)
            reduced = p.evaluate("""async()=>{
              uiNext.apply();
              for(const n of ['专业','画幅']){
                [...document.querySelectorAll('#categories347>button')].find(b=>b.textContent.trim()===n).click();
                cameraUiNext.apply();await new Promise(r=>setTimeout(r,40));
              }
              return document.querySelectorAll('#categories347 .uiNextTrail').length;
            }""")
            if reduced or errors:
                raise AssertionError(f"FAIL L11.2 reduced motion/legacy {reduced} {errors}")
            print("PASS L11.2 legacy WebView simulation and reduced motion", flush=True)
            p.context.close()
        finally:
            browser.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l112", size, "generated bytes")
