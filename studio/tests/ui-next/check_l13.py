"""L13.1: photo-safe dialog exits, camera selection markers and capture cards."""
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
from check_l112 import camera, LARGE
from check_l122 import ALBUM

assert bundle_size(STUDIO) < 100000, "FAIL L13.1 generated UI size"
CSS = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
assert "/* L13.1:" in CSS
assert not any(t in CSS.split("/* L13.1:", 1)[1] for t in [":has(", "inset:", ":focus-visible"])

START = r"""async([id,mode])=>{
 const $=id=>document.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const assert=(v,m,d)=>{if(!v)throw Error(m+(d===undefined?'':' '+JSON.stringify(d)))};
 const rect=r=>[r.left,r.top,r.width,r.height].map(v=>Math.round(v*100)/100);
 const hash=()=>{
   const c=$('after'),copy=document.createElement('canvas');
   copy.width=c.width;copy.height=c.height;
   const ctx=copy.getContext('2d');ctx.drawImage(c,0,0,c.width,c.height);
   const a=ctx.getImageData(0,0,c.width,c.height).data;
   let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619);
   return [c.width,c.height,h>>>0].join(':');
 };
 const exits=()=>[...document.querySelectorAll('.uiNextDialogExit')];
 const stage=$('stage').getBoundingClientRect();
 const photo=()=>{
   const s=$('stage').getBoundingClientRect(),w=sourceWidth25*view25.scale,h=sourceHeight25*view25.scale;
   const l=Math.max(s.left,s.left+(s.width-w)/2+view25.panX,0);
   const t=Math.max(s.top,s.top+(s.height-h)/2+view25.panY,0);
   const r=Math.min(s.right,s.left+(s.width+w)/2+view25.panX,innerWidth);
   const b=Math.min(s.bottom,s.top+(s.height+h)/2+view25.panY,innerHeight);
   return [l,t,Math.max(0,r-l),Math.max(0,b-t)];
 };
 const area=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*
                   Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
 uiNext.clear();
 const d=$(id);
 if(d.open)d.close();
 await sleep(50);uiNext.clear();
 d.showModal();await sleep(320);
 const before=hash();
 d.close();
 assert(!d.open&&getComputedStyle(d).display==='none','native closing delayed '+id);
 for(let i=0;i<30&&!exits().length&&mode!=='reduced';i++)await sleep(5);
 const roots=exits();
 if(mode==='reduced'){
   await sleep(40);
   assert(!exits().length&&!d.open,'reduced motion retained exit '+id);
   assert(hash()===before,'reduced motion changed photo '+id);
   return {id,closed:true};
 }
 assert(roots.length===1,'expected one exit '+id,roots.length);
 const e=roots[0],animations=e.getAnimations({subtree:true});
 const parts=[e,...e.querySelectorAll('.uiNextExitPart')];
 const p=photo();
 const frames=[];
 for(const a of animations){
   for(const k of a.effect.getKeyframes()){
     for(const key of Object.keys(k))assert(['offset','computedOffset','easing','composite','opacity','transform'].includes(key),
       'non-compositor animation '+id,key);
     frames.push(k);
   }
   a.pause();a.currentTime=0;
 }
 const measure=()=>parts.map(x=>{
   const c=getComputedStyle(x),r=rect(x.getBoundingClientRect());
   return {rect:r,overlap:Math.round(area(r,p)*100)/100,opacity:+c.opacity,bg:c.backgroundColor,
     border:c.borderTopWidth,shadow:c.boxShadow,pointer:c.pointerEvents};
 });
 const initial=measure();
 const later=[];
 for(const t of [40,80,110]){
   for(const a of animations)a.currentTime=t;
   later.push(measure());
 }
 for(const a of animations)a.currentTime=0;
 const cx=p[0]+p[2]/2,cy=p[1]+p[3]/2,hit=document.elementFromPoint(cx,cy);
 return {id,photo:p,initial,later,duration:animations[0]?.effect.getTiming().duration,
   nodes:parts.length,copies:e.querySelectorAll('canvas,img,video,picture').length,
   hidden:e.getAttribute('aria-hidden'),hit:!!hit&&!hit.closest('dialog,.uiNextDialogExit'),
   pixelsSame:hash()===before};
}"""

CARDS = r"""()=>{
 const l=document.querySelector('#list344');
 const rect=e=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height}};
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 const cards=[...l.querySelectorAll(':scope>div:not(#hero345)')].map(card=>{
   const c=getComputedStyle(card),r=rect(card);
   const l=r.l+parseFloat(c.borderLeftWidth)+parseFloat(c.paddingLeft);
   const right=r.r-parseFloat(c.borderRightWidth)-parseFloat(c.paddingRight);
   return {content:[l,right],title:rect(card.querySelector(':scope>b')),
     buttons:[...card.querySelectorAll(':scope>button')].filter(visible).map(b=>({...rect(b),text:b.textContent})),
     rows:[...card.querySelectorAll('.row344')].filter(visible).map(row=>({
       ...rect(row),scroll:row.scrollWidth-row.clientWidth,
       items:[...row.children].filter(visible).map(e=>({...rect(e),tag:e.tagName,text:e.textContent,
         fit:getComputedStyle(e).objectFit}))
     }))};
 });
 const thumbs=[...l.querySelectorAll('#hero345 .strip345>button')].map(b=>{
   const c=getComputedStyle(b,'::after');
   return {...rect(b),on:b.classList.contains('on344'),marker:{w:parseFloat(c.width),h:parseFloat(c.height),
     top:parseFloat(c.top),right:parseFloat(c.right),bg:c.backgroundColor,color:c.color,
     content:c.content,pointer:c.pointerEvents}};
 });
 return {cards,thumbs,overflow:l.scrollWidth-l.clientWidth,page:document.documentElement.scrollWidth-innerWidth,
   background:getComputedStyle(l.querySelector('#hero345')).backgroundColor};
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image, ImageChops
    except ImportError:
        print("SKIP L13.1 runtime: playwright or Pillow unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L13.1 runtime: chromium unavailable")
        return
    shots = os.getenv("L13_SHOTS")
    report = {}

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    key = f"{w}-{theme}"
                    if os.getenv("L13_ONLY") and os.getenv("L13_ONLY") != key:
                        continue
                    errors = []

                    def ck(ok, msg, data=None):
                        if not ok:
                            raise AssertionError(f"FAIL L13.1 {key}: {msg}" +
                                                 ("" if data is None else f" {data}"))

                    def open_page():
                        ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                                  has_touch=True, color_scheme=theme, device_scale_factor=1)
                        hour = 12 if theme == "light" else 23
                        ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                         class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                         static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                        p = ctx.new_page()
                        p.set_default_timeout(15000)
                        p.on("pageerror", lambda e: errors.append(str(e)))
                        p.route("https://local.lut.invalid/**", asset)
                        p.route("https://local.lut.invalid/capture/**",
                                lambda r: r.fulfill(body=(STUDIO / "sample.jpg").read_bytes(),
                                                    content_type="image/jpeg"))
                        p.goto("https://local.lut.invalid/index.html")
                        p.wait_for_function("window.init31&&!busy")
                        ck(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") ==
                           (theme == "light"), "unexpected theme")
                        return p

                    def cap(p, name):
                        if shots:
                            dest = Path(shots) / key
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / f"{name}.png"))

                    def gone(p):
                        return p.evaluate("document.querySelectorAll('.uiNextDialogExit,.uiNextExitPart').length") == 0

                    def clear(p):
                        p.evaluate("uiNext.clear()")

                    p = open_page()
                    files = [{"name": f"photo_{i+1}.jpg", "mimeType": "image/jpeg",
                              "buffer": (STUDIO / "sample.jpg").read_bytes()} for i in range(3)]
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files(files)
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(500)

                    p.evaluate("document.querySelector('#albumBtn34').click()")
                    p.wait_for_function("[...document.querySelectorAll('#agrid34 img')].length===3&&"
                                        "[...document.querySelectorAll('#agrid34 img')].every(i=>i.complete&&i.naturalWidth>0)")
                    p.wait_for_timeout(350)

                    def project_markers():
                        items = p.evaluate(ALBUM)
                        ck(len(items) == 3, "project album count", items)
                        for m in items:
                            ck(abs(m["marker"][2] - 6) <= .5 and abs(m["marker"][1] - 6) <= .5 and
                               m["marker"][3] >= 28 and m["marker"][4] == 28,
                               "project album marker changed", m)
                        return len(items)

                    project_markers()
                    p.evaluate("document.querySelector('#choose35').click()")
                    p.wait_for_timeout(200)
                    project_markers()
                    p.evaluate("document.querySelector('#cancel35').click()")
                    p.wait_for_timeout(100)
                    p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());uiNext.clear()")
                    p.wait_for_timeout(300)
                    clear(p)

                    measurements = {}
                    ids = p.evaluate("[...document.querySelectorAll('dialog')].map(d=>d.id)")
                    for id in ids:
                        m = p.evaluate(START, [id, "normal"])
                        ck(m["copies"] == 0 and m["hidden"] == "true", "exit copied media or exposed decoration", m)
                        ck(m["pixelsSame"], "photo canvas changed " + id, m)
                        ck(m["hit"], "closed dialog or exit intercepts photo " + id, m)
                        initial_overlap = sum(x["overlap"] for x in m["initial"])
                        for frame in [m["initial"]] + m["later"]:
                            for x in frame:
                                ck(x["pointer"] == "none", "exit intercepts pointer", [id, x])
                                if x["overlap"] > 1:
                                    ck(x["opacity"] <= .08, "exit obscures photo", [id, x])
                        if m["duration"] == 120:
                            for x in m["initial"]:
                                ck(float(x["border"].replace("px", "")) == 0 and x["shadow"] == "none",
                                   "exit border or shadow may cover photo", [id, x])
                        else:
                            ck(m["duration"] == 180 and initial_overlap <= 1, "unexpected exit duration", m)
                        if id in ["album34", "lab37"]:
                            ck(m["duration"] == 120 and initial_overlap <= 1, "fullscreen exit covers photo", m)
                        if id in ["album34", "lab37", "opts43"]:
                            # Compare the displayed photo crop with the same final frame without decoration.
                            px, py, pw_, ph = m["photo"]
                            box = (int(px) + 2, int(py) + 2, int(px + pw_) - 2, int(py + ph) - 2)
                            during = Image.open(io.BytesIO(p.screenshot())).convert("RGB").crop(box)
                            cap(p, id + "-exit")
                            p.evaluate("document.querySelectorAll('.uiNextDialogExit').forEach(e=>e.style.visibility='hidden')")
                            final = Image.open(io.BytesIO(p.screenshot())).convert("RGB").crop(box)
                            p.evaluate("document.querySelectorAll('.uiNextDialogExit').forEach(e=>e.style.removeProperty('visibility'))")
                            diff = ImageChops.difference(during, final).getbbox()
                            ck(diff is None, "displayed photo changed during exit " + id, diff)
                        clear(p)
                        p.wait_for_timeout(30)
                        measurements[id] = {"photo": m["photo"], "duration": m["duration"],
                                            "parts": m["initial"]}

                    # Natural completion, reopening, rapid close, cancellation and backgrounding.
                    for id in ["album34", "lab37", "opts43"]:
                        p.evaluate(START, [id, "normal"])
                        p.evaluate("document.querySelectorAll('.uiNextDialogExit').forEach(e=>e.getAnimations().forEach(a=>a.finish()))")
                        p.wait_for_timeout(30)
                        ck(gone(p), "finished exit remains " + id)
                        p.evaluate(START, [id, "normal"])
                        p.evaluate("id=>document.getElementById(id).showModal()", id)
                        p.wait_for_function("!document.querySelector('.uiNextDialogExit')")
                        p.evaluate("id=>document.getElementById(id).close()", id)
                        p.wait_for_timeout(450)
                        clear(p)

                        p.evaluate("""async id=>{const d=document.getElementById(id);uiNext.clear();
                          d.showModal();await Promise.resolve();d.close();await new Promise(r=>setTimeout(r,40));}""", id)
                        ck(gone(p), "rapid close remains " + id)
                        ck(p.evaluate("id=>!document.getElementById(id).open", id), "rapid close delayed")

                        p.evaluate("""async id=>{const d=document.getElementById(id);d.showModal();
                          await new Promise(r=>setTimeout(r,320));
                          d.dispatchEvent(new Event('cancel',{cancelable:true}));d.close();
                          await new Promise(r=>setTimeout(r,40));}""", id)
                        ck(gone(p), "cancel remains " + id)

                        p.evaluate(START, [id, "normal"])
                        p.evaluate("uiNextLifecycle(false)")
                        ck(gone(p), "background exit remains " + id)
                        p.evaluate("uiNextLifecycle(true)")
                        p.wait_for_timeout(300)

                    # A zoomed photograph fills the viewport: use only a very faint short fade.
                    p.evaluate("""()=>{window.l13view={...view25};
                      const s=document.querySelector('#stage').getBoundingClientRect();
                      view25.scale=Math.max(s.width/sourceWidth25,s.height/sourceHeight25)*1.5;
                      view25.panX=view25.panY=0;}""")
                    zoom = p.evaluate(START, ["lab37", "normal"])
                    ck(zoom["duration"] == 120 and all(x["overlap"] <= 1 or x["opacity"] <= .08
                       for x in zoom["initial"]), "zoomed photo obscured", zoom)
                    clear(p)
                    zoom = p.evaluate(START, ["sheet72", "normal"])
                    ck(zoom["duration"] == 120 and all(x["opacity"] <= .08 for x in zoom["initial"]),
                       "zoomed photo fallback too strong", zoom)
                    clear(p)
                    p.evaluate("Object.assign(view25,l13view)")

                    # Darkroom/album opened while home is displayed must also close immediately.
                    p.evaluate("switchTab('home')")
                    p.wait_for_timeout(400)
                    p.evaluate("""async()=>{const d=document.querySelector('#album34');d.showModal();
                      await new Promise(r=>setTimeout(r,320));d.close();}""")
                    ck(not p.evaluate("document.querySelector('#album34').open"), "home album close delayed")
                    p.wait_for_timeout(400)
                    ck(gone(p), "home album exit remains")
                    p.evaluate("switchTab('edit')")
                    p.wait_for_timeout(400)

                    p.emulate_media(reduced_motion="reduce")
                    p.wait_for_function("!document.documentElement.classList.contains('uiNext-motion')")
                    for id in ["album34", "lab37", "choose43", "opts43"]:
                        p.evaluate(START, [id, "reduced"])
                        ck(gone(p), "reduced exit remains " + id)
                    p.emulate_media(reduced_motion="no-preference")
                    p.wait_for_function("document.documentElement.classList.contains('uiNext-motion')")
                    ck(not errors, "editor page errors", errors)
                    p.context.close()

                    p = open_page()
                    camera(p)
                    base = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();
                      return [r.width,r.height]})""")
                    ck(base[1] == [70, 70] and (w != 390 or base[0] == [390, 633]), "camera dimensions", base)
                    p.evaluate("""()=>{window.l13actions=[];window.l13sounds=[];
                      Camera344.play352=(...a)=>l13actions.push(['play',...a]);
                      Camera344.export=(...a)=>l13actions.push(['export',...a]);
                      Camera344.album=()=>{};
                      window.FeedbackUI={play:k=>l13sounds.push(['play',k]),click:()=>l13sounds.push(['click'])};
                      photo344.album();photo344.event('album',[
                       {id:'photo0',time:1798850000000,count:1,complete:true,motions:[]},
                       {id:'photo1',time:1798849999000,count:2,complete:true,motions:['LiveA.mp4']},
                       {id:'photo2',time:1798849998000,count:3,complete:true,motions:[]},
                       {id:'photo3',time:1798849997000,count:2,complete:true,merged:true,pixels:4000,layout:'lr',motions:[]}
                      ]);
                      document.querySelectorAll('#list344 details').forEach(d=>d.open=true);
                    }""")
                    p.wait_for_timeout(600)

                    def check_cards(font):
                        data = p.evaluate(CARDS)
                        ck(len(data["cards"]) == 4, "camera card count", data)
                        ck(data["overflow"] <= 1 and data["page"] <= 1, "camera horizontal overflow " + font, data)
                        near = lambda a, b: abs(a - b) <= 1.2
                        for n, c in enumerate(data["cards"]):
                            l, r = c["content"]
                            ck(near(c["title"]["l"], l) and near(c["title"]["r"], r),
                               "record title alignment", [font, n, c])
                            bs = c["buttons"]
                            ck(len(bs) == 2, "record actions", c)
                            ck(near(bs[0]["l"], l) and near(bs[1]["r"], r) and
                               near(bs[0]["w"], bs[1]["w"]) and near(bs[0]["t"], bs[1]["t"]) and
                               near(bs[1]["l"] - bs[0]["r"], 8), "record action alignment", [font, n, c])
                            for b in bs:
                                ck(b["h"] >= 44, "record touch target", b)
                            for row in c["rows"]:
                                ck(row["l"] >= l - 1.2 and row["r"] <= r + 1.2 and row["scroll"] <= 1,
                                   "record row overflow", [font, n, row])
                                ck(near(row["l"], l) and near(row["r"], r), "record row alignment", [font, n, row])
                                lines = []
                                for item in row["items"]:
                                    ck(item["l"] >= l - 1.2 and item["r"] <= r + 1.2,
                                       "record item overflow", [font, n, item])
                                    if item["tag"] == "IMG":
                                        ck(item["fit"] == "contain", "record image cropping changed", item)
                                    if item["tag"] == "BUTTON":
                                        ck(item["h"] >= 44, "live action touch target", item)
                                images = [x for x in row["items"] if x["tag"] == "IMG"]
                                for im in images:
                                    line = next((v for v in lines if near(v[0]["t"], im["t"])), None)
                                    if line is None:
                                        lines.append([im])
                                    else:
                                        line.append(im)
                                for line in lines:
                                    ck(near(line[0]["l"], l) and near(line[-1]["r"], r),
                                       "record images not aligned", [font, n, line])
                                    for a, b in zip(line, line[1:]):
                                        ck(near(a["w"], b["w"]) and near(b["l"] - a["r"], 8),
                                           "record images uneven", [font, n, line])
                        selected = [t for t in data["thumbs"] if t["on"]]
                        ck(len(selected) == 1, "camera selected thumbnail count", data["thumbs"])
                        t = selected[0]
                        m = t["marker"]
                        ck(t["on"] and 18 <= m["w"] <= 20 and 18 <= m["h"] <= 20 and
                           3 <= m["top"] <= 4 and 3 <= m["right"] <= 4, "camera marker geometry", t)
                        ck(m["bg"] == "rgb(191, 255, 98)" and m["color"] == "rgb(19, 36, 14)" and
                           m["pointer"] == "none" and "✓" in m["content"], "camera marker appearance", t)
                        ck(data["background"] == "rgb(21, 31, 40)", "camera no longer dark", data["background"])
                        return data

                    data = check_cards("1x")
                    # Load lazy images before taking screenshots.
                    for n in range(4):
                        p.evaluate("""n=>{const l=document.querySelector('#list344'),
                          c=l.querySelectorAll(':scope>div:not(#hero345)')[n];
                          l.scrollTop+=c.getBoundingClientRect().top-l.getBoundingClientRect().top-4;}""", n)
                        p.wait_for_timeout(150)
                    p.evaluate("document.querySelector('#list344').scrollTop=0")
                    p.wait_for_timeout(400)
                    cap(p, "camera-album")
                    p.evaluate("""()=>{const l=document.querySelector('#list344'),
                      c=l.querySelector(':scope>div:not(#hero345)');
                      l.scrollTop+=c.getBoundingClientRect().top-l.getBoundingClientRect().top-4;}""")
                    p.wait_for_timeout(200)
                    cap(p, "camera-cards")

                    cards = p.locator("#list344>div:not(#hero345)")

                    def tap(locator):
                        locator.scroll_into_view_if_needed()
                        p.wait_for_timeout(100)
                        locator.click()
                        p.wait_for_timeout(100)

                    tap(cards.nth(0).get_by_role("button", name="导出记录", exact=True))
                    tap(cards.nth(0).locator(".row344 img").first)
                    p.locator("#hero345 .strip345>button").nth(1).click()
                    p.wait_for_timeout(200)
                    live = p.evaluate("""async()=>{
                      const im=document.querySelector('#hero345>img');
                      // The click following a completed long press must not open the review.
                      im.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));
                      await new Promise(r=>setTimeout(r,600));
                      im.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}));
                      im.click();
                      im.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));
                      await new Promise(r=>setTimeout(r,100));
                      im.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:1}));
                      await new Promise(r=>setTimeout(r,550));
                      return {selected:!!document.querySelector('#hero345 .strip345>button:nth-child(2).on344')};
                    }""")
                    ck(live["selected"], "camera thumbnail selection changed")
                    tap(cards.nth(1).get_by_role("button", name="播放 A", exact=True))
                    tap(cards.nth(1).get_by_role("button", name="导出 MP4 A", exact=True))
                    tap(cards.nth(3).get_by_role("button", name="导出合成件", exact=True))
                    actions = p.evaluate("l13actions")
                    expected = [
                        ["export", "photo0", "meta.json"],
                        ["export", "photo0", "A.jpg"],
                        ["play", "photo1", "LiveA.mp4"],
                        ["play", "photo1", "LiveA.mp4"],
                        ["export", "photo1", "LiveA.mp4"],
                        ["export", "photo3", "merged.jpg"],
                    ]
                    ck(actions == expected, "original camera actions or long press changed", actions)

                    p.evaluate(LARGE, "#list344")
                    p.wait_for_timeout(200)
                    check_cards("1.5x")
                    ck(not p.evaluate("l13sounds.some(x=>x[0]==='click'||x[1]==='click')"),
                       "camera played a click sound", p.evaluate("l13sounds"))
                    ck(not errors, "camera page errors", errors)
                    p.context.close()
                    report[key] = {"dialogs": measurements, "camera": data, "actions": actions}
                    print("PASS L13.1", key, json.dumps({
                        id: {"duration": m["duration"],
                             "overlap": round(sum(x["overlap"] for x in m["parts"]), 1),
                             "opacity": m["parts"][0]["opacity"]}
                        for id, m in measurements.items()
                    }), flush=True)
        finally:
            browser.close()
    if os.getenv("L13_REPORT"):
        Path(os.environ["L13_REPORT"]).write_text(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    runtime()
    print("PASS check_l13", bundle_size(STUDIO), "generated bytes")
