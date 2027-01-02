"""L14.1: light editor preview transition and visible disclosure exit decorations."""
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

BASELINE = os.getenv("L14_BASELINE") == "1"
if not BASELINE:
    assert bundle_size(STUDIO) <= 90000, ("FAIL L14.1 generated UI size", bundle_size(STUDIO))
    CSS = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
    assert "/* L14.1:" in CSS
    assert not any(t in CSS.split("/* L14.1:", 1)[1] for t in
                   [":has(", "inset:", ":focus-visible", "color-mix(", "@container"])

SETUP = r"""()=>{
 const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const assert=(v,m,d)=>{if(!v)throw Error(m+(d===undefined?'':': '+JSON.stringify(d)))};
 const arr=r=>[r.left,r.top,r.left+r.width,r.top+r.height].map(v=>Math.round(v*100)/100);
 const exits=()=>[...document.querySelectorAll('.uiNextDialogExit')];
 const get=kind=>{
   if(kind==='long')return $('#home details.credits31');
   if(kind==='short')return $('#note61');
   if(kind==='darkroom')return $('#lab37 details');
   if(kind==='camera')return $('#movieList352 details');
   return $(kind);
 };
 const bounds=d=>{
   let l=0,t=0,r=innerWidth,b=innerHeight;
   const clips=v=>['auto','scroll','hidden','clip'].includes(v);
   for(let a=d.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
     const c=getComputedStyle(a),q=a.getBoundingClientRect();
     const left=q.left+a.clientLeft,top=q.top+a.clientTop;
     if(clips(c.overflowX)){l=Math.max(l,left);r=Math.min(r,left+a.clientWidth)}
     if(clips(c.overflowY)){t=Math.max(t,top);b=Math.min(b,top+a.clientHeight)}
     if(a.matches('dialog[open]'))break;
   }
   return [l,t,Math.max(l,r),Math.max(t,b)];
 };
 const scroller=d=>{
   for(let a=d.parentElement;a&&a!==document.body;a=a.parentElement){
     if(['auto','scroll'].includes(getComputedStyle(a).overflowY))return a;
   }
   return document.scrollingElement;
 };
 const position=(d,desired)=>{
   const s=d.querySelector(':scope>summary'),c=scroller(d);
   c.scrollTop+=s.getBoundingClientRect().top-desired;
 };
 const photo=()=>{
   const c=$('#after'),copy=document.createElement('canvas');
   copy.width=c.width;copy.height=c.height;
   const ctx=copy.getContext('2d');ctx.drawImage(c,0,0,c.width,c.height);
   const data=ctx.getImageData(0,0,c.width,c.height).data;
   let h=2166136261;for(let i=0;i<data.length;i++)h=Math.imul(h^data[i],16777619);
   const st=$('#stage').getBoundingClientRect(),w=sourceWidth25*view25.scale,hh=sourceHeight25*view25.scale;
   return {canvas:[c.width,c.height,h>>>0],stage:arr(st),
     photo:[st.left+(st.width-w)/2+view25.panX,st.top+(st.height-hh)/2+view25.panY,w,hh],
     header:arr($('body>header').getBoundingClientRect()),clip:$('#sky345').style.clipPath};
 };
 const open=async(kind,mode='visible')=>{
   uiNext.clear();
   const d=get(kind);assert(d,'missing disclosure '+kind);
   if(d.open){d.open=false;await sleep(300);uiNext.clear()}
   d.open=true;await sleep(340);uiNext.clear();
   if(!d.open)throw Error('could not open '+kind);
   const c=scroller(d),q=c.getBoundingClientRect();
   if(mode==='hidden'){
     // Move the complete disclosure below its containing scroll area.
     const top=Math.max(0,q.top);
     position(d,Math.min(innerHeight,q.bottom)+20);
   }else if(mode==='partial'){
     position(d,Math.min(innerHeight,q.bottom)-100);
   }else{
     position(d,Math.max(0,q.top)+8);
   }
   await sleep(80);uiNext.clear();
   return d;
 };
 const close=async(d,hold=false)=>{
   const s=d.querySelector(':scope>summary');
   const dr=d.getBoundingClientRect(),sr=s.getBoundingClientRect();
   const original=[dr.left,Math.min(dr.bottom,sr.bottom),dr.right,dr.bottom];
   const beforeBounds=bounds(d);
   s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:4}));
   const originalTimeout=window.setTimeout;
   if(hold){
     // Keep paused exit frames available while taking a screenshot.
     window.setTimeout=function(fn,ms,...args){
       if(ms===280)ms=15000;
       return originalTimeout.call(window,fn,ms,...args);
     };
   }
   try{
     d.open=false;
     assert(!d.open,'native disclosure close delayed');
     await sleep(0);await sleep(0);
   }finally{window.setTimeout=originalTimeout}
   const afterBounds=bounds(d),afterSummary=s.getBoundingClientRect();
   const es=exits(),modal=d.closest('dialog[open]');
   const measured=es.map(e=>{
     const animations=e.getAnimations({subtree:true});
     const frames=[];
     for(const a of animations){
       for(const k of a.effect.getKeyframes())
         for(const key of Object.keys(k))
           assert(['offset','computedOffset','easing','composite','opacity','transform'].includes(key),
             'non-compositor exit animation',key);
       a.pause();
       for(const t of [0,45,90,135,179]){a.currentTime=t;frames.push(arr(e.getBoundingClientRect()))}
       a.currentTime=0;
     }
     const c=getComputedStyle(e);
     return {rect:arr(e.getBoundingClientRect()),height:parseFloat(e.style.height),
       parent:e.parentElement.id||e.parentElement.tagName,
       expectedParent:modal?(modal.id||modal.tagName):'BODY',
       position:c.position,pointer:c.pointerEvents,aria:e.getAttribute('aria-hidden'),
       shadow:c.boxShadow,frames,
       relativeTop:Math.round((parseFloat(e.style.top)-afterSummary.bottom)*100)/100};
   });
   return {summary:s.textContent.trim().slice(0,60),closed:!d.open,
     original:original.map(v=>Math.round(v*100)/100),beforeBounds,afterBounds,
     summaryAfter:arr(afterSummary),exits:measured};
 };
 window.L14={$,sleep,assert,arr,exits,get,bounds,scroller,position,photo,open,close};
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image, ImageChops
    except ImportError:
        print("SKIP L14.1 runtime: playwright or Pillow unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L14.1 runtime: chromium unavailable")
        return

    shots = os.getenv("L14_SHOTS")
    report = {}
    baseline_studio = Path(os.environ["L14_STUDIO"]) if BASELINE else STUDIO

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    key = f"{w}-{theme}"
                    if os.getenv("L14_ONLY") and os.getenv("L14_ONLY") != key:
                        continue
                    errors = []
                    ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                              has_touch=True, color_scheme=theme, device_scale_factor=1)
                    hour = 12 if theme == "light" else 23
                    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                     class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                     static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                    p = ctx.new_page()
                    p.set_default_timeout(15000)
                    p.on("pageerror", lambda e: errors.append(str(e)))

                    def route(r):
                        if not BASELINE:
                            return asset(r)
                        f = baseline_studio / "assets" / r.request.url.split(".invalid/")[-1]
                        if not f.is_file():
                            return r.fulfill(status=404, body="")
                        ct = {"html": "text/html; charset=UTF-8", "js": "text/javascript",
                              "mjs": "text/javascript"}.get(f.suffix[1:], "application/octet-stream")
                        return r.fulfill(body=f.read_bytes(), content_type=ct)

                    p.route("https://local.lut.invalid/**", route)
                    p.route("https://local.lut.invalid/capture/**",
                            lambda r: r.fulfill(body=(STUDIO / "sample.jpg").read_bytes(),
                                                content_type="image/jpeg"))
                    p.goto("https://local.lut.invalid/index.html")
                    p.wait_for_function("window.init31&&!busy")

                    def ck(ok, msg, data=None):
                        if not ok:
                            raise AssertionError(f"FAIL L14.1 {key}: {msg}" +
                                                 ("" if data is None else f" {json.dumps(data, ensure_ascii=False)}"))

                    def cap(name):
                        if shots:
                            dest = Path(shots) / key
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / f"{name}.png"))

                    def screen():
                        return Image.open(io.BytesIO(p.screenshot())).convert("RGB")

                    ck(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") ==
                       (theme == "light"), "unexpected theme")
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(700)
                    p.evaluate("uiNext.clear()")
                    p.evaluate(SETUP)

                    initial = p.evaluate("L14.photo()")
                    im = screen()
                    x, y = w // 2, 0
                    hb = int(initial["header"][3])
                    colors = {str(yy): list(im.getpixel((x, yy))) for yy in
                              [5, hb - 15, hb - 5, hb - 1, hb, hb + 10, hb + 30, hb + 60,
                               hb + 100, hb + 140, hb + 170]}
                    styles = p.evaluate("""()=>{const h=L14.$('body>header'),s=L14.$('#sky345');
                      return {header:getComputedStyle(h).backgroundImage,
                        headerColor:getComputedStyle(h).backgroundColor,
                        headerShadow:getComputedStyle(h).boxShadow,
                        matte:getComputedStyle(s).backgroundColor,
                        transition:getComputedStyle(s,'::after').backgroundImage,
                        content:getComputedStyle(s,'::after').content,
                        pointer:getComputedStyle(s,'::after').pointerEvents}}""")
                    cap("editor")
                    if not BASELINE:
                        if theme == "light":
                            ck(styles["headerColor"] == "rgb(244, 247, 250)", "light header", styles)
                            ck(styles["content"] not in ["none", "normal"], "missing preview transition", styles)
                            ck(im.getpixel((x, hb))[0] >= 235, "abrupt header boundary", colors)
                            ck(im.getpixel((x, hb + 30))[0] > im.getpixel((x, hb + 100))[0] + 20,
                               "transition does not fade", colors)
                            ck(im.getpixel((x, hb + 145))[0] < 110, "preview contrast not preserved", colors)
                        else:
                            ck(styles["content"] in ["none", "normal"], "dark editor changed", styles)

                    # Toggle only the new decorative gradient on this page to verify that
                    # rendered photo pixels beneath the clipped matte are unaffected.
                    photo_box = initial["photo"]
                    interior = (int(max(0, photo_box[0]) + 3), int(max(0, photo_box[1]) + 3),
                                int(min(w, photo_box[0] + photo_box[2]) - 3),
                                int(min(h, photo_box[1] + photo_box[3]) - 3))

                    def run_fold(kind, mode="visible", expected=True, screenshot=None):
                        data = p.evaluate("""async([kind,mode,hold])=>{
                          const d=await L14.open(kind,mode);return await L14.close(d,hold)}""", [kind, mode, bool(screenshot and shots)])
                        ck(data["closed"], f"{kind} close delayed", data)
                        if not BASELINE:
                            ck(len(data["exits"]) == (1 if expected else 0),
                               f"{kind} {mode} exit count", data)
                            for e in data["exits"]:
                                b = data["afterBounds"]
                                for f in e["frames"] or [e["rect"]]:
                                    ck(f[0] >= b[0] - 1 and f[1] >= b[1] - 1 and
                                       f[2] <= b[2] + 1 and f[3] <= b[3] + 1,
                                       f"{kind} {mode} exit outside visible area", data)
                                ck(e["parent"] == e["expectedParent"], f"{kind} parent", data)
                                ck(e["pointer"] == "none" and e["aria"] == "true",
                                   f"{kind} exit accessibility", data)
                                if data["closed"]:
                                    ck(e["relativeTop"] >= -1, f"{kind} detached from summary", data)
                        if screenshot:
                            if data["exits"]:
                                p.evaluate("""()=>{for(const e of L14.exits())
                                  for(const a of e.getAnimations()){a.pause();a.currentTime=30}}""")
                            cap(screenshot)
                        p.evaluate("uiNext.clear()")
                        return data

                    result = {"editor": initial, "colors": colors, "styles": styles, "folds": {}}

                    # Zoom the photo beneath the header temporarily is avoided here;
                    # capture the rendered photo and compare with the gradient disabled.
                    disabled = p.add_style_tag(content="html #stage #sky345.mat345::after{display:none!important}")
                    without = screen()
                    diff = ImageChops.difference(im.crop(interior), without.crop(interior))
                    ck(diff.getbbox() is None, "preview transition changed rendered photo")
                    disabled.evaluate("e=>e.remove()")

                    p.evaluate("switchTab('home')")
                    p.wait_for_timeout(350)
                    result["folds"]["long"] = run_fold("long", screenshot="home-long-exit")
                    result["folds"]["short"] = run_fold("short", screenshot="home-short-exit")
                    result["folds"]["long-hidden"] = run_fold("long", "hidden", False)
                    result["folds"]["short-partial"] = run_fold("short", "partial")

                    # Native summary click and rapid reopening.
                    native = p.evaluate("""async()=>{
                      const {get,sleep,exits,position,assert}=L14,d=get('short'),s=d.querySelector('summary');
                      uiNext.clear();d.open=true;await sleep(330);position(d,90);await sleep(50);uiNext.clear();
                      s.click();assert(!d.open,'native click did not close');
                      await sleep(0);
                      const created=exits().length;
                      s.click();await sleep(0);
                      assert(d.open,'native reopen failed');
                      assert(!exits().length,'reopen retained exit');
                      await sleep(330);uiNext.clear();
                      s.click();await sleep(0);
                      assert(!d.open&&exits().length<=1,'close after reopening');
                      await sleep(350);
                      assert(!exits().length,'native exit did not clean up');
                      d.open=true;await sleep(0);
                      d.open=false;await sleep(0);
                      assert(!d.open&&!exits().length,'rapid close retained exit');
                      await sleep(300);uiNext.clear();
                      return {created};
                    }""")
                    if not BASELINE:
                        ck(native["created"] == 1, "native click exit missing", native)

                    # Controlled nested scrolling verifies both axes and invisible content.
                    def nested(scope):
                        p.evaluate("""scope=>{
                          const root=document.querySelector(scope);
                          const c=document.createElement('div');c.id='fixture14';
                          c.style.cssText='position:fixed;left:35px;top:180px;width:260px;height:170px;overflow:auto;'+
                            'border:2px solid #888;z-index:100;background:#fff;';
                          c.innerHTML='<div style="height:20px"></div><details><summary style="min-height:44px">滚动裁剪测试</summary>'+ 
                            '<div style="height:600px">长内容</div></details><div style="height:900px"></div>';
                          root.append(c);
                        }""", scope)
                        try:
                            out = {}
                            for mode in ["visible", "above"]:
                                data = p.evaluate("""async mode=>{
                                  const c=L14.$('#fixture14'),d=c.querySelector('details');
                                  uiNext.clear();d.open=true;await L14.sleep(330);uiNext.clear();
                                  c.scrollTop=mode==='above'?850:0;
                                  await L14.sleep(40);
                                  return await L14.close(d);
                                }""", mode)
                                if not BASELINE:
                                    ck(len(data["exits"]) == (1 if mode == "visible" else 0),
                                       f"nested {scope} {mode}", data)
                                    for e in data["exits"]:
                                        b = data["afterBounds"]
                                        for f in e["frames"]:
                                            ck(f[0] >= b[0]-1 and f[1] >= b[1]-1 and
                                               f[2] <= b[2]+1 and f[3] <= b[3]+1,
                                               f"nested {scope} overflow", data)
                                p.evaluate("uiNext.clear()")
                                out[mode] = data
                            return out
                        finally:
                            p.evaluate("document.querySelector('#fixture14')?.remove();uiNext.clear()")

                    result["folds"]["home-nested"] = nested("#home")

                    p.evaluate("()=>{switchTab('edit');}")
                    p.wait_for_timeout(300)
                    p.evaluate("document.querySelector('#openLab37').click()")
                    p.wait_for_timeout(500)
                    p.evaluate("document.querySelector('#tab37_2').click()")
                    p.wait_for_timeout(300)
                    result["folds"]["darkroom"] = run_fold("darkroom", screenshot="darkroom-exit")
                    result["folds"]["darkroom-nested"] = nested("#lab37")
                    ck(p.evaluate("document.querySelector('#lab37').open"), "darkroom unexpectedly closed")
                    p.evaluate("()=>{uiNext.clear();document.querySelector('#lab37').close();switchTab('edit')}")
                    p.wait_for_timeout(400)
                    p.evaluate("uiNext.clear()")
                    final_photo = p.evaluate("L14.photo()")
                    ck(final_photo == initial, "photo pixels or coordinates changed",
                       {"before": initial, "after": final_photo})
                    result["editorAfter"] = final_photo

                    # Reduced motion: native close, no exit decoration.
                    p.emulate_media(reduced_motion="reduce")
                    p.wait_for_timeout(120)
                    p.evaluate("switchTab('home')")
                    p.wait_for_timeout(200)
                    reduced = p.evaluate("""async()=>{
                      const out={};
                      for(const kind of ['long','short']){
                        const d=await L14.open(kind);
                        out[kind]=await L14.close(d);
                        out[kind].animations=d.getAnimations({subtree:true}).filter(a=>a.playState==='running').length;
                      }
                      switchTab('edit');await L14.sleep(250);
                      document.querySelector('#openLab37').click();await L14.sleep(250);
                      document.querySelector('#tab37_2').click();await L14.sleep(100);
                      out.darkroom=await L14.close(await L14.open('darkroom'));
                      uiNext.clear();document.querySelector('#lab37').close();
                      switchTab('home');await L14.sleep(250);
                      return out;
                    }""")
                    for kind, data in reduced.items():
                        ck(data["closed"] and not data["exits"] and not data.get("animations", 0),
                           f"reduced motion {kind}", data)

                    p.emulate_media(reduced_motion="no-preference")
                    p.wait_for_timeout(150)
                    p.evaluate("uiNext.apply()")
                    camera(p)
                    p.evaluate("uiNext.clear()")
                    cam_dims = """()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.left,r.top,r.width,r.height]})"""
                    dims = p.evaluate(cam_dims)
                    ck(dims[1][2:] == [70, 70] and (w != 390 or dims[0][2:] == [390, 633]),
                       "camera dimensions", dims)
                    cap("camera")
                    recordings(p)
                    result["folds"]["camera"] = run_fold("camera", screenshot="camera-exit")

                    p.emulate_media(reduced_motion="reduce")
                    p.wait_for_timeout(120)
                    recordings(p)
                    reduced["camera"] = p.evaluate("""async()=>L14.close(await L14.open('camera'))""")
                    ck(reduced["camera"]["closed"] and not reduced["camera"]["exits"],
                       "reduced motion camera", reduced["camera"])
                    p.emulate_media(reduced_motion="no-preference")
                    p.wait_for_timeout(150)
                    p.evaluate("uiNext.apply()")
                    recordings(p)

                    # Leaving the foreground removes an active disclosure exit.
                    p.evaluate("""async()=>{await L14.close(await L14.open('camera'));uiNextLifecycle(false)}""")
                    ck(p.locator(".uiNextDialogExit").count() == 0, "background retained exit")
                    p.evaluate("uiNextLifecycle(true)")
                    p.evaluate("""()=>{document.querySelector('#deck344 [aria-label=收起当前面板]')?.click()}""")
                    p.wait_for_timeout(300)
                    cam_state = p.evaluate("""()=>{
                      const d=document.querySelector('#deck344');
                      return {camera:document.documentElement.classList.contains('cam344'),
                        overflow:document.documentElement.scrollWidth>innerWidth,
                        sky:document.querySelector('#sky345')?
                          getComputedStyle(document.querySelector('#sky345'),'::after').content:null};
                    }""")
                    ck(cam_state["camera"], "camera state lost", cam_state)
                    ck(not cam_state["overflow"], "horizontal overflow", cam_state)
                    ck(not errors, "page errors", errors)
                    result["camera"] = dims
                    result["reduced"] = {k: {"closed": v["closed"], "exits": len(v["exits"])}
                                         for k, v in reduced.items()}
                    report[key] = result
                    summary = {k: ([e["height"] for e in v["exits"]] if "exits" in v else
                                   {m: [e["height"] for e in z["exits"]] for m, z in v.items()})
                               for k, v in result["folds"].items()}
                    print("PASS L14.1", key, json.dumps(summary, ensure_ascii=False), flush=True)
                    ctx.close()
        finally:
            browser.close()
    if os.getenv("L14_REPORT"):
        Path(os.environ["L14_REPORT"]).write_text(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    runtime()
    print("PASS check_l14", bundle_size(STUDIO), "generated bytes")
