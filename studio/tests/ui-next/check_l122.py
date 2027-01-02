"""L12.2: darkroom rows and tabs, album markers, preview surrounds and app panels."""
from pathlib import Path
import io
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size
from check_l92 import asset
from check_l112 import click, camera, curve, LARGE

css = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
section = css.split("/* L12.2:", 1)
assert len(section) == 2, "FAIL L12.2 missing styles"
for unsupported in [":has(", "container-type", "@container", "color-mix("]:
    assert unsupported not in section[1], f"FAIL L12.2 unsupported CSS {unsupported}"
size = bundle_size(STUDIO)
assert size < 100000, f"FAIL L12.2 generated UI size {size}"

ROWS = r"""()=>{
 const ctx=document.createElement('canvas').getContext('2d');
 return [...document.querySelectorAll('#options37 .sel37')].map(row=>{
  const s=row.querySelector('select'),r=row.getBoundingClientRect(),a=s.getBoundingClientRect(),c=getComputedStyle(s);
  const range=document.createRange();range.selectNodeContents(row.firstChild);
  const t=range.getBoundingClientRect();
  const span=document.createElement('span');
  span.style.cssText='position:absolute;visibility:hidden;white-space:nowrap';
  span.style.fontSize=c.fontSize;span.style.fontFamily=c.fontFamily;span.style.fontWeight=c.fontWeight;
  span.textContent=s.selectedOptions[0]?.text||'';document.body.append(span);
  const text=span.getBoundingClientRect().width;span.remove();
  return {id:s.id,row:[r.left,r.top,r.right,r.bottom],select:[a.left,a.top,a.right,a.bottom],
    label:[t.left,t.top,t.right,t.bottom],text,available:s.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-16};
 });
}"""

TABS = r"""pos=>{
 const e=document.querySelector('#tabs37'),max=Math.max(0,e.scrollWidth-e.clientWidth);
 if(pos!==null){
   e.scrollTo({left:pos==='start'?0:pos==='end'?max:Math.round(max/2),behavior:'instant'});
   uiNext.apply();
 }
 const a=e.getBoundingClientRect(),c=getComputedStyle(e);
 return {state:e.getAttribute('data-ui-lab-edge'),mask:c.webkitMaskImage,scroll:e.scrollLeft,max,
   left:a.left,right:a.right,
   buttons:[...e.querySelectorAll(':scope>button')].map(b=>{
    const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return {id:b.id,text:b.textContent.trim(),left:r.left,right:r.right,width:r.width,height:r.height,
      overflow:b.scrollWidth-b.clientWidth,hit:!!hit&&(hit===b||b.contains(hit))};
   })};
}"""

ALBUM = r"""()=>[...document.querySelectorAll('#agrid34 .thumb34')].map((b,i)=>{
 const r=b.getBoundingClientRect(),m=b.querySelector(':scope>span'),a=m.getBoundingClientRect(),c=getComputedStyle(m);
 const points=[[r.left+5,r.top+5],[r.right-5,r.bottom-5],[r.left+5,r.bottom-5],
   [r.left+r.width/2,r.top+r.height/2],[a.left+a.width/2,a.top+a.height/2]];
 const owner=b.closest('button');
 return {i,rect:[r.left,r.top,r.width,r.height],marker:[a.left-r.left,r.right-a.right,a.top-r.top,a.width,a.height],
   text:m.textContent,bg:c.backgroundColor,color:c.color,radius:c.borderRadius,font:c.fontSize,
   pressed:b.getAttribute('aria-pressed'),checked:b.classList.contains('checked35'),
   label:b.getAttribute('aria-label'),title:b.title,
   hits:points.map(([x,y])=>{const e=document.elementFromPoint(x,y);return !!e&&e.closest('button')===b}),
   outline:getComputedStyle(b).outlineColor};
})"""

PREVIEW = r"""()=>{
 const lab=document.querySelector('#lab37').open;
 const ids=lab?['#proofArea37','#proofLab37']:['main .left .stagecard','#stage','#picture','#after'];
 const rect=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(v=>Math.round(v*100)/100)};
 const c=document.querySelector(lab?'#proofLab37':'#after');
 let data=null;
 if(lab)data=c.toDataURL();
 else{
  const g=c.getContext('webgl2')||c.getContext('webgl');
  if(g){
   const a=new Uint8Array(c.width*c.height*4);
   g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,a);
   let h=2166136261;for(let i=0;i<a.length;i++){h^=a[i];h=Math.imul(h,16777619)}
   data=String(h>>>0);
  }
 }
 const sky=document.querySelector('#sky345');
 return {rects:ids.map(rect),canvas:[c.width,c.height],data,
   bg:getComputedStyle(document.querySelector(lab?'#proofArea37':'#stage')).backgroundColor,
   mat:getComputedStyle(sky).backgroundColor,clip:sky.style.clipPath,
   hint:getComputedStyle(document.querySelector('#proofHint37')).color,
   filter:getComputedStyle(c).filter,
   view:lab?document.querySelector('#proofHint37').textContent:JSON.stringify(view25)};
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image
    except ImportError:
        print("SKIP L12.2 runtime: playwright or Pillow unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L12.2 runtime: chromium unavailable")
        return
    shots = os.getenv("L122_SHOTS")

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    if os.getenv("L122_ONLY") and os.getenv("L122_ONLY") != f"{w}-{theme}":
                        continue
                    label = f"{w}x{h} {theme}"
                    errors = []

                    def ck(ok, msg, data=None):
                        if not ok:
                            raise AssertionError(f"FAIL L12.2 {label}: {msg}" +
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
                        return p

                    def settle(p, ms=200):
                        p.wait_for_timeout(ms)
                        p.wait_for_function("""()=>document.getAnimations().every(a=>a.playState!=='running'||
                          a.effect?.getComputedTiming().iterations===Infinity)""")

                    def cap(p, name):
                        if shots:
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            settle(p, 100)
                            p.screenshot(path=str(dest / f"{name}.png"))

                    def pixels(p, points):
                        im = Image.open(io.BytesIO(p.screenshot())).convert("RGB")
                        return [im.getpixel((int(x), int(y))) for x, y in points]

                    def compare_preview(p, selector, name):
                        settle(p)
                        before = p.evaluate(PREVIEW)
                        style = p.add_style_tag(content=selector)
                        p.wait_for_timeout(100)
                        altered = p.evaluate(PREVIEW)
                        style.evaluate("e=>e.remove()")
                        p.wait_for_timeout(100)
                        for key in ["rects", "canvas", "data", "clip", "view"]:
                            ck(before[key] == altered[key], f"{name} {key} depends on surround color")
                        ck(before["data"] is not None, f"{name} canvas pixels unavailable")
                        ck(before["filter"] == "none", f"{name} photo filter changed", before["filter"])
                        return before

                    p = open_page()
                    ck(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") ==
                       (theme == "light"), "unexpected theme")
                    files = [{"name": f"photo_{i+1}.jpg", "mimeType": "image/jpeg",
                              "buffer": (STUDIO / "sample.jpg").read_bytes()} for i in range(3)]
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files(files)
                    p.wait_for_function("sourceBitmap25&&!busy")
                    settle(p, 400)

                    # Album: single selection and multi-selection use the same markers.
                    p.evaluate("switchTab('edit')")
                    click(p, "#albumBtn34", 600)
                    p.wait_for_function("[...document.querySelectorAll('#agrid34 img')].every(i=>i.complete&&i.naturalWidth>0)")
                    settle(p)
                    initial = p.evaluate(ALBUM)

                    def check_album(items, mode):
                        ck(len(items) == 3, f"{mode} album item count", items)
                        for i, m in enumerate(items):
                            ck(abs(m["rect"][2] - m["rect"][3]) <= 1, f"{mode} thumbnail is not square", m)
                            ck(abs(m["rect"][2] - initial[i]["rect"][2]) <= .5 and
                               abs(m["rect"][3] - initial[i]["rect"][3]) <= .5,
                               f"{mode} thumbnail click area changed", [initial[i], m])
                            ck(abs(m["marker"][1] - 6) <= .5 and abs(m["marker"][2] - 6) <= .5 and
                               m["marker"][3] >= 27.5 and m["marker"][4] >= 27.5,
                               f"{mode} marker geometry", m)
                            ck(m["radius"] == "999px" and m["font"] == "12px", f"{mode} marker style", m)
                            selected = m["pressed"] == "true"
                            ck((m["bg"], m["color"]) == (
                                ("rgb(191, 255, 98)", "rgb(19, 36, 14)") if selected else
                                ("rgba(16, 21, 27, 0.9)", "rgb(255, 255, 255)")),
                               f"{mode} marker contrast colors", m)
                            ck(all(m["hits"]), f"{mode} original thumbnail click area obstructed", m)
                            ck(m["title"] == f"photo_{i+1}.jpg" and
                               m["label"] == f"第 {i+1} 张 photo_{i+1}.jpg", f"{mode} accessibility", m)

                    check_album(initial, "single")
                    ck([m["pressed"] for m in initial] == ["true", "false", "false"], "initial album selection", initial)
                    cap(p, "album")
                    click(p, "#choose35", 250)
                    multi = p.evaluate(ALBUM)
                    check_album(multi, "multi")
                    ck(multi[0]["text"] == "✓" and multi[1]["text"] == "2", "multi-selection marker text", multi)
                    p.locator("#agrid34 .thumb34").nth(1).locator("span").click()
                    p.wait_for_timeout(200)
                    multi = p.evaluate(ALBUM)
                    check_album(multi, "multi toggled")
                    ck([m["pressed"] for m in multi] == ["true", "true", "false"], "marker click did not select photo", multi)
                    cap(p, "album-multi")
                    p.locator("#agrid34 .thumb34").nth(1).click(position={"x": 8, "y": 8})
                    ck(p.locator("#agrid34 .thumb34").nth(1).get_attribute("aria-pressed") == "false",
                       "thumbnail corner click did not deselect photo")
                    click(p, "#all35", 150)
                    ck(all(m["pressed"] == "true" for m in p.evaluate(ALBUM)), "select all changed")
                    click(p, "#cancel35", 150)
                    p.locator("#agrid34 .thumb34").nth(1).click(position={"x": 8, "y": 8})
                    p.wait_for_function("!document.querySelector('#album34').open&&!busy")
                    ck(p.evaluate("active") == 1, "single album selection changed")
                    p.evaluate("navigate(-1)")
                    p.wait_for_function("active===0&&!busy")
                    settle(p, 400)

                    # Darkroom dropdown rows.
                    click(p, "#openLab37", 800)
                    p.wait_for_function("document.querySelector('#lab37').dataset.ready==='1'",timeout=30000)
                    lab = compare_preview(
                        p, "html #lab37 #proofArea37{background:#0c1016!important}", "darkroom")
                    ck(lab["bg"] == ("rgb(232, 235, 237)" if theme == "light" else "rgb(12, 16, 22)"),
                       "darkroom preview surround", lab["bg"])
                    ck(lab["hint"] in ["rgb(255, 255, 255)", "rgb(250, 250, 250)"], "darkroom overlay text", lab["hint"])

                    def check_rows(name, normal=True):
                        rows = p.evaluate(ROWS)
                        ck(rows, f"{name} no dropdown rows")
                        first = rows[0]
                        for r in rows:
                            ck(abs(r["select"][0] - r["row"][0]) <= 1 and
                               abs(r["select"][2] - r["row"][2]) <= 1,
                               f"{name} dropdown is not full width", r)
                            ck(abs(r["label"][0] - r["row"][0]) <= 1 and
                               r["label"][3] <= r["select"][1] + 1,
                               f"{name} label placement", r)
                            ck(abs(r["select"][0] - first["select"][0]) <= 1, f"{name} alignment", rows)
                            if normal:
                                ck(r["text"] <= r["available"] + 1, f"{name} dropdown text truncated", r)
                        return rows

                    rows = check_rows("color film")
                    ck([r["id"] for r in rows] == ["category37", "film37", "paper37", "filter37"],
                       "darkroom dropdown order", rows)
                    bounds = p.evaluate("""()=>{const a=document.querySelector('#options37').getBoundingClientRect(),
                      b=document.querySelector('#filter37').getBoundingClientRect();return [b.bottom,a.bottom]}""")
                    ck(bounds[0] <= bounds[1] + 1, "initial darkroom dropdowns require scrolling", bounds)
                    tabs = p.evaluate(TABS, "start")
                    ck(tabs["max"] <= 1 and tabs["state"] == "none" and tabs["mask"] == "none",
                       "normal darkroom tabs do not fit", tabs)
                    ck(len(tabs["buttons"]) == 8 and all(
                        b["left"] >= tabs["left"] and b["right"] <= tabs["right"] and b["hit"] and
                        b["overflow"] <= 1 and b["height"] >= 44 for b in tabs["buttons"]),
                       "darkroom tab clipped", tabs)
                    cap(p, "darkroom")

                    p.select_option("#paper37", label="Kodak Professional Endura Premier")
                    p.wait_for_function("""()=>document.querySelector('#info37').textContent.includes('Endura Premier')""",
                          timeout=15000)
                    check_rows("long paper")
                    for category in ["黑白片", "反转片", "彩色负片"]:
                        p.select_option("#category37", label=category)
                        settle(p, 150)
                        check_rows(category)

                    p.locator("#tab37_6").click()
                    settle(p)
                    ck(p.locator("#tab37_6").evaluate("e=>e.classList.contains('on37')"), "proof tab did not open")

                    # Enlarged labels retain horizontal scrolling with directional fades.
                    p.evaluate(LARGE, "#tabs37")
                    settle(p)
                    for pos, state in [("start", "end"), ("middle", "both"), ("end", "start")]:
                        t = p.evaluate(TABS, pos)
                        settle(p, 150)
                        t = p.evaluate(TABS, pos)
                        ck(t["max"] > 1 and t["state"] == state and "linear-gradient" in t["mask"],
                           f"large-font tab fade {pos}", t)
                        if pos == "start":
                            b = t["buttons"][0]
                            ck(b["left"] >= t["left"] and b["hit"], "first tab clipped", t)
                        elif pos == "end":
                            b = t["buttons"][-1]
                            ck(b["right"] <= t["right"] + .5 and b["hit"], "last tab clipped", t)
                            proof = next(x for x in t["buttons"] if x["text"] == "试样")
                            ck(proof["left"] >= t["left"] and proof["right"] <= t["right"] and proof["hit"],
                               "proof tab clipped at end", t)
                            cap(p, "darkroom-tabs-large")
                    p.evaluate("""()=>{for(const e of document.querySelectorAll('[data-test-font]')){
                      e.style.removeProperty('font-size');e.removeAttribute('data-test-font')}uiNext.apply()}""")
                    click(p, "#tab37_0", 250)
                    settle(p)
                    ck(p.evaluate(TABS, "start")["state"] == "none", "tab fade did not reset")
                    p.evaluate(LARGE, "#options37")
                    check_rows("large-font dropdowns", normal=False)
                    p.evaluate("document.querySelector('#lab37').close();uiNext.apply()")
                    ck(p.evaluate("!document.querySelector('#tabs37').hasAttribute('data-ui-lab-edge')"),
                       "closed darkroom retained fade marker")

                    # Eight app panels, each captured separately.
                    def panel(name, selector, action):
                        p.evaluate(action)
                        settle(p, 350)
                        m = p.evaluate("""s=>{const e=document.querySelector(s);if(!e)return null;
                          const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,
                          width:r.width,height:r.height,visibility:getComputedStyle(e).visibility,
                          overflow:document.documentElement.scrollWidth-innerWidth,
                          light:document.documentElement.classList.contains('uiNext-milk'),
                          dock:getComputedStyle(document.querySelector('#dock32')).boxShadow,
                          main:getComputedStyle(document.querySelector('main')).boxShadow}}""", selector)
                        ck(m and m["width"] > 0 and m["height"] > 0 and m["visibility"] == "visible",
                           f"{name} panel not visible", m)
                        ck(m["overflow"] <= 1, f"{name} horizontal overflow", m)
                        ck(m["light"] == (theme == "light"), f"{name} theme changed", m)
                        cap(p, "panel-" + name)
                        return m

                    panels = {}
                    for name, tab in [("home", "home"), ("records", "records"), ("filters", "filters"),
                                      ("materials", "assets"), ("export", "export")]:
                        panels[name] = panel(name, "#" + tab,
                                             f"()=>{{switchTab('{tab}');document.querySelector('main .right').scrollTop=0}}")
                        if name == "records" and theme == "light":
                            m = panels[name]
                            ck(m["main"] == "rgb(225, 229, 232) 0px 120px 0px 0px", "records bottom surface", m)
                            bottom = p.evaluate("document.querySelector('main').getBoundingClientRect().bottom")
                            values = pixels(p, [(2, bottom - 30), (2, h - 20), (2, h - 2)])
                            ck(max(v[0] for v in values) - min(v[0] for v in values) <= 4,
                               "records bottom gradient remains", values)
                        if name == "records" and theme == "dark":
                            ck(panels[name]["main"] == "none", "dark records background changed", panels[name])

                    export_scope = p.evaluate("""()=>['#one35','#many35'].map(s=>{
                      const e=document.querySelector(s),c=getComputedStyle(e),r=e.getBoundingClientRect();
                      return {id:s,bg:c.backgroundColor,color:c.color,height:r.height,pressed:e.getAttribute('aria-pressed')}})""")
                    ck(export_scope[0]["pressed"] == "true" and export_scope[1]["pressed"] == "false",
                       "export scope selection changed", export_scope)
                    if theme == "light":
                        ck(export_scope[0]["bg"] == "rgb(220, 239, 201)" and
                           export_scope[0]["color"] == "rgb(23, 61, 11)", "light export scope contrast", export_scope)
                    else:
                        ck(export_scope[0]["bg"] == "rgb(41, 69, 29)" and
                           export_scope[0]["color"] == "rgb(229, 255, 199)", "dark export scope contrast", export_scope)
                    p.evaluate("switchTab('edit')")
                    settle(p, 300)
                    if p.evaluate("document.querySelector('#panel40').hidden"):
                        click(p, "#layers40", 350)
                    panel("layers", "#panel40", "()=>{}")
                    click(p, "#layers40", 250)
                    panel("masks", "#choose43", "()=>document.querySelector('#choose43').showModal()")
                    p.evaluate("document.querySelector('#choose43').close()")
                    click(p, "#goedit", 250)
                    click(p, "#cat75_1", 250)
                    click(p, "#cmd75_1_5", 400)
                    if not p.evaluate("document.querySelector('main .right').getBoundingClientRect().height>100"):
                        click(p, "#fold61", 400)
                    if p.evaluate("!document.querySelector('#rail75').hidden"):
                        click(p, "#cat75_1", 300)
                    panel("nodes", "main .right", "()=>{}")
                    ck(p.evaluate("document.body.dataset.editPane") == "node", "node panel did not open")

                    # Landscape curve preview.
                    p.set_viewport_size({"width": h, "height": w})
                    settle(p, 400)
                    curve(p)
                    settle(p, 400)
                    pc = compare_preview(
                        p, """html main .left .stagecard,html main .left #stage{background:#080809!important}
                        html #stage #sky345.mat345{background-color:rgb(83,95,103)!important}""", "landscape curve")
                    if theme == "light":
                        ck(pc["bg"] == "rgb(232, 235, 237)" and pc["mat"] == "rgb(232, 235, 237)",
                           "landscape curve light surround", [pc["bg"], pc["mat"]])
                    else:
                        ck(pc["bg"] == "rgb(16, 20, 25)" and pc["mat"] != "rgb(232, 235, 237)",
                           "dark landscape curve surround changed", [pc["bg"], pc["mat"]])
                    cap(p, "landscape-curve")
                    points = p.evaluate("""()=>{const s=document.querySelector('#stage'),r=s.getBoundingClientRect(),
                      h=sourceHeight25*view25.scale,y=(r.height-h)/2+view25.panY;
                      return {top:y,points:[[r.left+r.width/2,r.top+y/2],[r.left+r.width/2,r.bottom-y/2]]}}""")
                    if points["top"] >= 4:
                        vals = pixels(p, points["points"])
                        ck(all((min(v) >= 220) if theme == "light" else (max(v) < 150) for v in vals),
                           "landscape curve rendered margins", vals)

                    # The original appearance restores its own presentation.
                    p.evaluate("""()=>{document.querySelector('#editTabs [data-edit="basic"]').click();switchTab('records');
                      document.documentElement.classList.remove('g345');uiNext.apply()}""")
                    p.wait_for_timeout(250)
                    restored = p.evaluate("""()=>({enabled:document.documentElement.classList.contains('uiNext'),
                      fade:document.querySelectorAll('[data-ui-lab-edge]').length,
                      mask:getComputedStyle(document.querySelector('#tabs37')).webkitMaskImage})""")
                    ck(not restored["enabled"] and restored["fade"] == 0 and restored["mask"] == "none",
                       "original appearance not restored", restored)
                    p.context.close()

                    # Camera remains dark and silent.
                    p = open_page()
                    camera(p)
                    base = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();
                      return [r.width,r.height]})""")
                    ck(base[1] == [70, 70] and (w != 390 or base[0] == [390, 633]), "camera dimensions", base)
                    p.evaluate("""()=>{window.l122clicks=0;window.FeedbackUI={play(){},click(){l122clicks++}};
                      photo344.album();photo344.event('album',[0,1,2].map(i=>({id:'photo'+i,
                      time:1798850000000-i*1000,count:1,complete:true,motions:[]})))}""")
                    settle(p, 400)
                    cm = p.evaluate("""()=>{const b=[...document.querySelectorAll('#hero345 .strip345>button')];
                      return b.map(e=>{const c=getComputedStyle(e,'::after'),r=e.getBoundingClientRect();
                      return {on:e.classList.contains('on344'),content:c.content,bg:c.backgroundColor,color:c.color,
                        width:c.width,rect:[r.width,r.height],hit:(()=>{const x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
                        return !!x&&x.closest('button')===e})()}})}""")
                    ck(len(cm) == 3 and cm[0]["on"] and cm[0]["bg"] == "rgb(191, 255, 98)" and
                       cm[0]["color"] == "rgb(19, 36, 14)" and "✓" in cm[0]["content"],
                       "camera album selected marker", cm)
                    cap(p, "camera-album")
                    p.locator("#hero345 .strip345>button").nth(1).click()
                    ck(p.locator("#hero345 .strip345>button").nth(1).evaluate("e=>e.classList.contains('on344')"),
                       "camera album selection changed")
                    ck(p.evaluate("l122clicks") == 0, "camera played a click sound")
                    p.evaluate("document.querySelector('#deck344 [aria-label=收起当前面板]')?.click()")
                    settle(p)
                    ck(not errors, "page errors", errors)
                    p.context.close()
                    print("PASS L12.2", label, flush=True)
        finally:
            browser.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l122", size, "generated bytes")
