"""L12.1: camera recording visibility, filename wrapping and camera album presentation."""
from pathlib import Path
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size
from check_l92 import asset
from check_l112 import camera, RECTS, LARGE

size = bundle_size(STUDIO)
assert size < 100000, f"FAIL L12.1 generated UI size {size}"
section = (STUDIO / "ui-next.css").read_text(encoding="utf-8").split("/* L12.1:", 1)
assert len(section) == 2, "FAIL L12.1 styles missing"
for unsupported in [":has(", "container-type", "@container", "color-mix("]:
    assert unsupported not in section[1], f"FAIL L12.1 unsupported CSS {unsupported}"

LONG = "Guangyu_20270102_LongRecordingFilename_Camera-A.Original_000001_ExtraPart_End.mp4"
UNBROKEN = "GuangyuUnbrokenRecordingFilenameWithoutAnySeparatorForNarrowScreens0123456789.mp4"

LOAD = r"""([mode,filename,longname])=>{
 const $=id=>document.getElementById(id);
 const g=document.querySelector('#tray344 .group348[aria-label="录像设置"]');
 const h=g.querySelector(':scope>h3');
 if(h.getAttribute('aria-expanded')==='false')h.click();
 $('tray344').scrollTop=0;
 if(mode==='settings'){
   filename=filename||'render.mp4';
 }
 [...$('movieList352').parentElement.querySelectorAll(':scope>button')]
   .find(b=>b.textContent==='录像记录').click();
 if(mode==='empty'){
   photo344.event('clips352',[]);
 }else{
   photo344.event('clips352',[
    {id:'abc102',at:1798850000000,tracks:[
      {file:mode==='long'?longname:filename,bytes:2345678},
      {file:'A.mp4',bytes:2345678},
      {file:'metadata.json',bytes:1234}],measurements:[]},
    {id:'def103',at:1798840000000,tracks:[
      {file:longname,bytes:2345678},
      {file:'camera-B_original-recording.mp4',bytes:12345}],measurements:[]}
   ]);
   for(const d of document.querySelectorAll('#movieList352 details'))d.open=mode!=='settings';
 }
 uiNext.apply();
 if(mode==='records'){
   // Records are nested in the recording settings group. Bring the existing
   // record list directly below the sticky header, leaving the settings above it.
   const tray=$('tray344'),head=tray.querySelector('.sheetHead348');
   tray.scrollTop+=$('movieList352').getBoundingClientRect().top-head.getBoundingClientRect().bottom-4;
 }
}"""

MEASURE = r"""sel=>{
 const e=document.querySelector(sel);if(!e)return null;
 const c=getComputedStyle(e),r=e.getBoundingClientRect();
 return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height,
 visible:!!e.getClientRects().length,scroll:e.scrollTop,max:e.scrollHeight-e.clientHeight,
 scrollX:e.scrollWidth-e.clientWidth,mask:c.webkitMaskImage,
 state:e.getAttribute('data-ui-scroll'),padding:c.padding,radius:c.borderRadius,
 background:c.backgroundColor,marginBottom:c.marginBottom,color:c.color,
 display:c.display,align:c.alignItems,textAlign:c.textAlign,text:e.textContent.trim()};
}"""

BUTTONS = r"""()=>{
 const tray=document.querySelector('#tray344'),cat=document.querySelector('#categories347');
 const tr=tray.getBoundingClientRect(),cr=cat.getBoundingClientRect();
 const head=tray.querySelector('.sheetHead348').getBoundingClientRect();
 return [...document.querySelectorAll('#movieList352 .row344>button')].map(b=>{
   const r=b.getBoundingClientRect();
   const points=[[r.left+r.width/2,r.top+r.height/2],[r.left+r.width/2,r.top+3],[r.left+r.width/2,r.bottom-3]];
   return {text:b.textContent,top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,
    gap:cr.top-r.bottom,trayTop:tr.top,trayBottom:tr.bottom,headBottom:head.bottom,catTop:cr.top,
    fully:r.top>=head.bottom-.5&&r.bottom<=tr.bottom+.5,
    hit:points.every(([x,y])=>{const h=document.elementFromPoint(x,y);return !!h&&(h===b||b.contains(h))})};
 });
}"""

REVEAL = r"""i=>{
 const b=document.querySelectorAll('#movieList352 .row344>button')[i],tray=document.querySelector('#tray344');
 if(!b)throw Error('missing record action '+i);
 const t=tray.getBoundingClientRect(),r=b.getBoundingClientRect();
 const head=tray.querySelector('.sheetHead348').getBoundingClientRect();
 // Center the action as closely as the existing scroll range permits.
 const delta=(r.top+r.bottom)/2-(head.bottom+t.bottom)/2;
 tray.scrollTop+=delta;
 tray.dispatchEvent(new Event('scroll'));
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L12.1 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L12.1 runtime: chromium unavailable")
        return
    shots = os.getenv("L12_SHOTS")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        errors = []

        def open_page():
            ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                      has_touch=True, color_scheme=theme, device_scale_factor=1,
                                      locale="zh-CN")
            hour = 12 if theme == "light" else 23
            ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
             class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
             static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
            p = ctx.new_page()
            p.set_default_timeout(15000)
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.route("https://local.lut.invalid/**", asset)
            p.route("https://local.lut.invalid/capture/**",
                    lambda r: r.fulfill(body=(STUDIO / "sample.jpg").read_bytes(), content_type="image/jpeg"))
            p.goto("https://local.lut.invalid/index.html")
            p.wait_for_function("window.init31&&!busy")
            return p

        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    if os.getenv("L12_ONLY") and os.getenv("L12_ONLY") != f"{w}-{theme}":
                        continue
                    label = f"{w}x{h} {theme}"

                    def ck(ok, msg, data=None):
                        if not ok:
                            raise AssertionError(f"FAIL L12.1 {label}: {msg}" +
                                                 ("" if data is None else f" {data}"))

                    p = open_page()
                    ck(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light"),
                       "unexpected theme")
                    camera(p)
                    p.evaluate("""()=>{window.l12actions=[];window.l12sounds=[];
                      Camera344.play352=(...a)=>l12actions.push(['play',...a]);
                      Camera344.export=(...a)=>l12actions.push(['export',...a]);
                      window.FeedbackUI={play:k=>l12sounds.push(['play',k]),click:()=>l12sounds.push(['click'])};}""")
                    base = p.evaluate(RECTS, ["#stage344", "#fire344"])
                    ck(base["#fire344"]["width"] == 70 and base["#fire344"]["height"] == 70,
                       "shutter dimensions", base)
                    if w == 390:
                        ck(base["#stage344"]["width"] == 390 and base["#stage344"]["height"] == 633,
                           "viewfinder dimensions", base)

                    def settle():
                        p.wait_for_timeout(180)
                        p.evaluate("""()=>{uiNext.apply();for(const a of document.getAnimations()){
                          try{if(a.effect.getComputedTiming().iterations!==Infinity)a.finish()}catch{}}
                          uiNext.apply()}""")

                    def cap(name):
                        if shots:
                            settle()
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / (name + ".png")))

                    def measure(sel):
                        return p.evaluate(MEASURE, sel)

                    def enter_recording():
                        p.evaluate("""()=>{document.querySelector('#deck344 [aria-label=收起当前面板]')?.click();
                         [...document.querySelectorAll('#categories347>button')]
                          .find(b=>b.textContent.trim()==='录像').click()}""")
                        settle()

                    def load(mode):
                        p.evaluate(LOAD, [mode, "render.mp4", LONG])
                        settle()

                    def boundary(context):
                        tray = measure("#tray344")
                        cat = measure("#categories347")
                        ck(tray["bottom"] <= cat["top"] - 8 + .5, context + " scroll boundary", [tray, cat])
                        ck(tray["scrollX"] <= 1, context + " horizontal overflow", tray)
                        ck(tray["left"] >= 0 and tray["right"] <= w + .5, context + " tray bounds", tray)
                        z = p.evaluate(RECTS, ["#fire344"])["#fire344"]
                        ck(z["width"] == 70 and z["height"] == 70, context + " shutter changed", z)

                    enter_recording()
                    ck(measure("#movieList352")["text"] == "", "unexpected initial recording list")
                    boundary("initial settings")
                    cap("initial-settings")
                    for font in ["normal", "large"]:
                        if font == "large":
                            p.evaluate("""()=>{for(const e of document.querySelectorAll('[data-test-font]')){
                              e.style.removeProperty('font-size');e.removeAttribute('data-test-font')}}""")
                            load("both")
                            p.evaluate(LARGE, "#deck344")
                            settle()
                        for mode in ["settings", "records", "both"]:
                            load(mode)
                            if font == "large":
                                p.evaluate(LARGE, "#deck344")
                                p.evaluate("""([mode])=>{const tray=document.querySelector('#tray344');tray.scrollTop=0;
                                  if(mode==='records')tray.scrollTop+=document.querySelector('#movieList352').getBoundingClientRect().top-
                                  tray.querySelector('.sheetHead348').getBoundingClientRect().bottom-4;}""", [mode])
                                settle()
                            context = f"{font} {mode}"
                            boundary(context)
                            opened = p.evaluate("""()=>[...document.querySelectorAll('#movieList352>details')].map(d=>d.open)""")
                            ck(opened == ([False, False] if mode == "settings" else [True, True]),
                               context + " disclosure state", opened)
                            if mode == "settings":
                                settings = measure('#tray344 .group348[aria-label="录像设置"]>h3')
                                ck(settings["visible"], "settings heading missing", settings)
                            else:
                                first = p.evaluate(BUTTONS)[:2]
                                if mode == "both" and font == "normal":
                                    ck(all(b["fully"] and b["hit"] and b["gap"] >= 8 for b in first),
                                       context + " first normal record actions not visible", first)
                                cap(f"{font}-{mode}")
                                count = p.evaluate("document.querySelectorAll('#movieList352 .row344>button').length")
                                for i in range(count):
                                    p.evaluate(REVEAL, i)
                                    p.wait_for_timeout(30)
                                    b = p.evaluate(BUTTONS)[i]
                                    ck(b["fully"] and b["hit"] and b["gap"] >= 8 and b["height"] >= 44,
                                       context + f" action {i} unreachable", b)
                                p.evaluate("document.querySelector('#tray344').scrollTop=100000")
                                settle()
                                end = measure("#tray344")
                                ck(end["mask"] == "none", context + " last content faded at end", end)
                                p.evaluate(REVEAL, 0)
                                settle()
                            if mode == "settings":
                                cap(f"{font}-{mode}")
                            elif mode == "both" and font == "large":
                                cap(f"{font}-{mode}-scrolled")

                        # Scroll to check actual original bridge actions.
                        load("both")
                        if font == "large":
                            p.evaluate(LARGE, "#deck344")
                            settle()
                        stage = measure("#stage344")
                        zoom = measure("#zoomRail348")
                        tray = measure("#tray344")
                        ck(zoom["bottom"] <= tray["top"] + 1, "recording panel covers zoom controls", [zoom, tray])
                        p.evaluate("l12actions.length=0")
                        for i in [0, 1]:
                            p.evaluate(REVEAL, i)
                            p.wait_for_timeout(40)
                            b = p.evaluate(BUTTONS)[i]
                            p.mouse.click((b["left"] + b["right"]) / 2, (b["top"] + b["bottom"]) / 2)
                            p.wait_for_timeout(100)
                        actions = p.evaluate("l12actions")
                        ck(actions == [["play", "abc102", "render.mp4"], ["export", "abc102", "render.mp4"]],
                           "original recording actions changed", actions)
                        print("L12.1", label, font, "stage", round(stage["width"], 1), round(stage["height"], 1),
                              "tray", round(tray["top"], 1), round(tray["bottom"], 1), flush=True)

                    p.evaluate("""()=>{for(const e of document.querySelectorAll('[data-test-font]')){
                      e.style.removeProperty('font-size');e.removeAttribute('data-test-font')}}""")
                    load("long")
                    names = p.evaluate("""()=>[...document.querySelectorAll('#movieList352 .row344>small:first-child')].map(e=>{
                      const c=getComputedStyle(e),r=e.getBoundingClientRect();
                      return {text:e.textContent,height:r.height,line:parseFloat(c.lineHeight),width:e.clientWidth,
                       scroll:e.scrollWidth,parts:[...e.querySelectorAll('.uiNextClipPart')].map(s=>{
                        const q=s.getBoundingClientRect();return {text:s.textContent,top:q.top,bottom:q.bottom,
                        left:q.left,right:q.right,height:q.height}}),clamp:c.webkitLineClamp}})""")
                    ck(names[0]["text"] == LONG + " · 2.24 MB", "full filename changed", names[0])
                    ck(len(names[0]["parts"]) > 3, "filename separators not used", names[0])
                    ck(names[0]["height"] <= names[0]["line"] * 2 + 1, "filename exceeds two lines", names[0])
                    ck(all(abs(s["height"] - names[0]["line"]) <= 2 for s in names[0]["parts"]),
                       "filename segment broken internally", names[0])
                    ck(all(n["scroll"] <= n["width"] + 1 for n in names), "filename horizontal overflow", names)

                    p.evaluate("""()=>{const t=document.querySelector('#tray344');t.scrollTop=0;
                      t.scrollTop=document.querySelector('#movieList352').getBoundingClientRect().top-
                      t.querySelector('.sheetHead348').getBoundingClientRect().bottom-4}""")
                    settle()
                    ck(p.evaluate(BUTTONS)[0]["hit"], "long filename action unreachable")
                    cap("long-filename")

                    gaps = p.evaluate("""()=>[...document.querySelectorAll('#movieList352 .uiNextClipPart')].filter(s=>{
                      const range=document.createRange();range.selectNodeContents(s);
                      const a=s.getBoundingClientRect(),b=range.getBoundingClientRect(),c=getComputedStyle(s);
                      return c.fontSize!==getComputedStyle(s.parentElement).fontSize ||
                        (s.getClientRects().length===1&&a.height<parseFloat(c.lineHeight)*1.5&&Math.abs(a.width-b.width)>2);
                    }).map(s=>s.textContent)""")
                    ck(not gaps, "filename segments have extra spacing or different font", gaps)

                    # Preserve accessibility information already supplied by the application.
                    restore = p.evaluate("""([longname,unbroken])=>{
                      const e=document.querySelector('#movieList352 .row344>small');
                      e.title='原始文件 '+longname;e.setAttribute('aria-label','录像文件 '+longname);
                      e.setAttribute('aria-description','保留的说明');
                      const attrs=()=>['title','aria-label','aria-description'].map(k=>e.getAttribute(k));
                      const before=attrs(),text=e.textContent;
                      document.documentElement.classList.remove('g345');uiNext.apply();
                      const disabled={before,after:attrs(),text:e.textContent,
                       marks:document.querySelectorAll('[data-ui-clipname],[data-ui-records],[data-ui-scroll],[data-ui-collection-empty],.uiNextClipPart').length,
                       plain:e.childNodes.length===1&&e.firstChild.nodeType===3};
                      document.documentElement.classList.add('g345');uiNext.apply();
                      const again={attrs:attrs(),text:e.textContent,parts:e.querySelectorAll('.uiNextClipPart').length};
                      const parent=document.querySelector('#movieList352').parentElement;
                      [...parent.querySelectorAll(':scope>button')].find(b=>b.textContent==='录像记录').click();
                      photo344.event('clips352',[{id:'long',at:1798850000000,
                        tracks:[{file:unbroken,bytes:1234},{file:'中文录像_第二段-原片.mp4',bytes:1234}],measurements:[]}]);
                      document.querySelector('#movieList352 details').open=true;uiNext.apply();
                      const un=document.querySelector('#movieList352 .row344>small');
                      return {disabled,again,text,unbroken:{text:un.textContent,width:un.clientWidth,scroll:un.scrollWidth,
                        height:un.getBoundingClientRect().height,line:parseFloat(getComputedStyle(un).lineHeight)}};
                    }""", [LONG, UNBROKEN])
                    ck(restore["disabled"]["marks"] == 0 and restore["disabled"]["plain"]
                       and restore["disabled"]["text"] == restore["text"], "original presentation not restored", restore)
                    ck(restore["disabled"]["before"] == restore["disabled"]["after"] == restore["again"]["attrs"]
                       and restore["again"]["text"] == restore["text"] and restore["again"]["parts"] > 0,
                       "accessibility information changed", restore)
                    u = restore["unbroken"]
                    ck(u["text"] == UNBROKEN + " · 0.00 MB" and u["scroll"] <= u["width"] + 1
                       and u["height"] <= u["line"] * 2 + 1, "unbroken filename fallback", u)

                    # The existing parent disclosure still collapses and restores its nested records.
                    p.locator('#tray344 .group348[aria-label="录像设置"]>h3').click()
                    settle()
                    ck(not measure("#movieList352")["visible"], "collapsed settings still show records")
                    p.locator('#tray344 .group348[aria-label="录像设置"]>h3').click()
                    settle()
                    ck(measure("#movieList352")["visible"], "reopened settings lost records")

                    load("both")
                    p.evaluate("document.querySelector('#tray344').scrollTop=0")
                    settle()
                    top = measure("#tray344")
                    ck(top["state"] == "end" and "linear-gradient" in top["mask"], "recording bottom fade missing", top)
                    p.evaluate("document.querySelector('#tray344').scrollTop=60")
                    settle()
                    middle = measure("#tray344")
                    ck(middle["state"] == "both", "recording middle scroll state", middle)
                    card = measure("#movieList352>details")
                    cards = p.evaluate("""()=>{const d=[...document.querySelectorAll('#movieList352>details')];
                      return d[1].getBoundingClientRect().top-d[0].getBoundingClientRect().bottom}""")
                    ck(abs(cards - 8) <= 1, "recording card spacing", cards)

                    load("empty")
                    empty_record = measure("#movieList352>small")
                    cap("records-empty")

                    p.evaluate("photo344.album();photo344.event('album',[])")
                    settle()
                    empty_album = measure("#list344>small")
                    for key in ["height", "padding", "radius", "background", "color", "display", "textAlign"]:
                        ck(empty_record[key] == empty_album[key], "empty states differ: " + key,
                           [empty_record, empty_album])
                    ck(empty_record["text"] == "尚无录像" and empty_album["text"] == "尚无拍摄记录",
                       "empty state text changed")
                    cap("album-empty")

                    p.evaluate("""()=>photo344.event('album',[0,1,2,3,4].map(i=>({id:'photo'+i,
                      time:1798850000000-i*1000,count:1,complete:true,
                      motions:i===1?['LiveA.mp4']:[]})))""")
                    settle()
                    album = measure("#list344")
                    album_card = measure("#list344>div:not(#hero345)")
                    ck(album_card["radius"] == card["radius"] and album_card["background"] == card["background"],
                       "album and recording cards differ", [album_card, card])
                    ck(album_card["marginBottom"] == "8px", "album card spacing", album_card)
                    ck(album["state"] == "end" and "linear-gradient" in album["mask"], "album bottom fade", album)
                    strip = measure("#list344 .strip345")
                    ck(strip["state"] == "end", "album thumbnail strip start", strip)
                    cap("album")
                    p.evaluate("""()=>{const l=document.querySelector('#list344');l.scrollTop=120;
                      const s=l.querySelector('.strip345');s.scrollLeft=s.scrollWidth;}""")
                    settle()
                    ck(measure("#list344")["state"] == "both", "album middle scroll state", measure("#list344"))
                    strip_end = measure("#list344 .strip345")
                    ck(strip_end["state"] == "start", "album thumbnail strip end", strip_end)
                    p.locator('#list344 .strip345 button').last.click()
                    ck(p.locator('#list344 .strip345 button').last.get_attribute("class").find("on344") >= 0,
                       "album thumbnail selection changed")
                    p.evaluate("document.querySelector('#list344').scrollTop=100000")
                    settle()
                    album_end = measure("#list344")
                    ck(album_end["state"] == "start", "album end fade", album_end)
                    last = p.locator('#list344>div').last.get_by_role("button", name="导出记录", exact=True)
                    box = last.bounding_box()
                    ck(box and box["y"] + box["height"] <= album_end["bottom"] - 8,
                       "last album action missing clearance", [box, album_end])
                    p.evaluate("l12actions.length=0")
                    last.click()
                    ck(p.evaluate("l12actions") == [["export", "photo4", "meta.json"]], "album export changed")

                    p.evaluate(LARGE, "#list344")
                    settle()
                    large_album = measure("#list344")
                    ck(large_album["scrollX"] <= 1, "large-font album horizontal overflow", large_album)
                    cap("album-large")

                    ck(not [x for x in p.evaluate("l12sounds") if x[0] == "click"], "camera played a click sound",
                       p.evaluate("l12sounds"))
                    ck(not [x for x in p.evaluate("l12sounds") if x == ["play", "click"]],
                       "camera played a click sound")
                    p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                    settle()
                    ck(p.evaluate("""()=>document.querySelectorAll(
                      '[data-ui-clipname],[data-ui-records],[data-ui-scroll],[data-ui-collection-empty],.uiNextClipPart').length""") == 0,
                       "album restoration left presentation markers")
                    ck(not errors, "page errors", errors)
                    p.context.close()
                    print("PASS L12.1", label, flush=True)
        finally:
            browser.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l12", size, "generated bytes")
