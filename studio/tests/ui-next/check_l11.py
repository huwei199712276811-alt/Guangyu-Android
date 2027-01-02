"""L11.1: light bottom transitions, material forms, disabled controls and tray spacing."""
from pathlib import Path
import io
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path.insert(0, str(STUDIO))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ui_pack import bundle_size
from check_l92 import asset


def check(ok, message):
    if not ok:
        raise SystemExit("FAIL L11.1 " + str(message))


css = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
section = css.split("/* L11.1:", 1)
check(len(section) == 2, "missing L11.1 styles")
for token in ["-webkit-appearance:none", "-webkit-appearance:auto"]:
    check(token in section[1], "missing legacy fallback " + token)
check(":has(" not in section[1], "L11.1 uses a selector unsupported by Chrome 88")
size = bundle_size(STUDIO)
check(size < 100000, f"generated UI size {size}")

HIT = r"""sel=>{
 const e=typeof sel==='string'?document.querySelector(sel):sel;
 if(!e)return false;
 const r=e.getBoundingClientRect();
 if(!r.width||!r.height)return false;
 return [[.5,.5],[.2,.5],[.8,.5]].every(([x,y])=>{
   const h=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);
   return !!h&&(h===e||e.contains(h));
 });
}"""

NAV = r"""()=>[...document.querySelectorAll('#dock32 button')].filter(e=>e.getClientRects().length).map(e=>{
 const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 return {id:e.id,hit:!!h&&(h===e||e.contains(h))};
})"""

FORM = r"""()=>{
 const select=document.querySelector('#assets .pair select'),button=document.querySelector('#assets .pair button');
 const item=e=>{
   const c=getComputedStyle(e),r=e.getBoundingClientRect();
   return {height:r.height,width:r.width,top:r.top,left:r.left,right:r.right,radius:c.borderRadius,
     bg:c.backgroundColor,image:c.backgroundImage,color:c.color,font:c.fontSize,appearance:c.appearance};
 };
 return {select:item(select),button:item(button),
   text:button.textContent.trim(),overflow:document.documentElement.scrollWidth-innerWidth,
   pair:(()=>{const r=document.querySelector('#assets .pair').getBoundingClientRect();return [r.left,r.right]})()};
}"""

DISABLED = r"""()=>{
 const parse=s=>(s.match(/[\d.]+/g)||[]).map(Number);
 const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)})
   .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 return ['favorite71','remove71','insert71'].map(id=>{
   const e=document.getElementById(id),c=getComputedStyle(e);
   const a=lum(parse(c.color)),b=lum(parse(c.backgroundColor));
   return {id,disabled:e.disabled,opacity:c.opacity,color:c.color,bg:c.backgroundColor,
     contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
 });
}"""

STRIP = r"""()=>{
 const e=document.querySelector('#strip71'),r=e.getBoundingClientRect(),c=getComputedStyle(e);
 const p=e.querySelector(':scope>p'),q=p&&p.getBoundingClientRect();
 return {height:r.height,min:c.minHeight,marked:e.hasAttribute('data-ui-empty'),
   children:[...e.children].map(x=>x.tagName),
   centered:!p||(Math.abs((q.top+q.bottom-r.top-r.bottom)/2)<=2&&q.top>=r.top&&q.bottom<=r.bottom)};
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image, ImageChops, ImageStat
    except ImportError:
        print("SKIP L11.1 runtime: playwright or Pillow unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L11.1 runtime: chromium unavailable")
        return
    shots = os.getenv("L11_SHOTS")

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    label = f"{w}x{h} {theme}"
                    errors = []
                    ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                              has_touch=True, color_scheme=theme)
                    hour = 12 if theme == "light" else 23
                    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                     class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                     static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                    p = ctx.new_page()
                    p.set_default_timeout(15000)
                    p.on("pageerror", lambda e: errors.append(str(e)))
                    p.route("https://local.lut.invalid/**", asset)
                    p.goto("https://local.lut.invalid/index.html")
                    p.wait_for_function("window.init31&&!busy")

                    def tab(name):
                        p.evaluate("""n=>{switchTab(n);document.querySelector('main .right').scrollTop=0}""", name)
                        p.wait_for_timeout(350)

                    def center(sel):
                        p.evaluate("""s=>document.querySelector(s).scrollIntoView({block:'center',inline:'nearest'})""", sel)
                        p.wait_for_timeout(180)

                    def image():
                        return Image.open(io.BytesIO(p.screenshot())).convert("RGB")

                    def cap(name):
                        if shots:
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / f"{name}.png"))

                    def surface(name):
                        tab(name)
                        im = image()
                        bottom = round(p.evaluate("document.querySelector('main').getBoundingClientRect().bottom"))
                        pixels = [im.getpixel((x, y)) for x in [2, w - 3]
                                  for y in [bottom + 2, bottom + 20, h - 20, h - 2]]
                        shadow = p.evaluate("getComputedStyle(document.querySelector('main')).boxShadow")
                        nav = p.evaluate(NAV)
                        check(nav and all(n["hit"] for n in nav), f"{label} {name} navigation obstructed {nav}")
                        check(p.evaluate("document.documentElement.scrollWidth<=innerWidth"),
                              f"{label} {name} horizontal overflow")
                        return {"pixels": pixels, "shadow": shadow}

                    check(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light"),
                          f"{label} unexpected theme")
                    initial = surface("home")
                    if theme == "light":
                        check(all(sum(px) / 3 >= 195 for px in initial["pixels"]), f"{label} initial home {initial}")
                    else:
                        check(initial["shadow"] == "none" and all(sum(px) / 3 < 100 for px in initial["pixels"]),
                              f"{label} initial dark home {initial}")

                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)

                    surfaces = {}
                    for name in ["export", "assets", "fit", "home"]:
                        surfaces[name] = s = surface(name)
                        if theme == "light":
                            check(all(sum(px) / 3 >= 195 for px in s["pixels"]),
                                  f"{label} {name} dark bottom strip {s}")
                            check(s["shadow"] != "none", f"{label} {name} missing bottom surface")
                        else:
                            check(s["shadow"] == "none" and all(sum(px) / 3 < 100 for px in s["pixels"]),
                                  f"{label} {name} dark theme changed {s}")
                    check(surfaces["assets"]["shadow"] == surfaces["export"]["shadow"],
                          f"{label} materials differ from other secondary pages")

                    # The Home transition must not paint over the photo, even when it is scrolled to the lower edge.
                    for edge in [False, True]:
                        tab("home")
                        if edge:
                            p.evaluate("""()=>{const c=document.querySelector('#cover32'),r=document.querySelector('main .right');
                              const m=document.querySelector('main').getBoundingClientRect();
                              r.scrollTop+=c.getBoundingClientRect().bottom-m.bottom+40;}""")
                            p.wait_for_timeout(400)
                        current = image()
                        override = p.add_style_tag(content="html body>main{box-shadow:none!important}")
                        p.wait_for_timeout(100)
                        without = image()
                        override.evaluate("e=>e.remove()")
                        p.wait_for_timeout(100)
                        box = p.evaluate("""()=>{const r=document.querySelector('#cover32').getBoundingClientRect();
                          const m=document.querySelector('main').getBoundingClientRect();
                          return [Math.ceil(Math.max(r.left,m.left,0)),Math.ceil(Math.max(r.top,m.top,0)),
                                  Math.floor(Math.min(r.right,m.right,innerWidth)),Math.floor(Math.min(r.bottom,m.bottom,innerHeight))]}""")
                        check(box[2] > box[0] and box[3] > box[1], f"{label} home photo not visible {box}")
                        diff = ImageChops.difference(current.crop(box), without.crop(box))
                        check(max(ImageStat.Stat(diff).mean) < 1.5, f"{label} home transition obscures photo {diff.getbbox()}")
                        upper = (0, 60, w, int(p.evaluate("document.querySelector('main').getBoundingClientRect().bottom")) - 1)
                        diff = ImageChops.difference(current.crop(upper), without.crop(upper))
                        check(max(ImageStat.Stat(diff).mean) < 1.5, f"{label} home transition covers content")
                        check(p.evaluate("""b=>{const h=document.elementFromPoint((b[0]+b[2])/2,(b[1]+b[3])/2);
                          return !!h&&!!h.closest('#home')}""", box), f"{label} home photo hit test")
                        cap("home-photo-edge" if edge else "home")

                    # Actual taps on the existing navigation controls.
                    p.locator("#gofilters").tap()
                    p.wait_for_timeout(350)
                    check(p.evaluate("document.body.dataset.tab23") == "filters", f"{label} filters navigation tap")
                    p.locator("#gohome").tap()
                    p.wait_for_timeout(350)
                    check(p.evaluate("document.body.dataset.tab23") == "home", f"{label} home navigation tap")

                    tab("assets")
                    p.locator("#dstFiles").set_input_files(str(STUDIO / "sample.jpg"))
                    p.wait_for_function("document.querySelectorAll('#assets .pair select option').length>1")
                    p.wait_for_timeout(300)
                    center("#assets .pair")
                    f = p.evaluate(FORM)
                    for kind in ["select", "button"]:
                        item = f[kind]
                        check(item["height"] >= 44 and item["radius"] == "12px" and item["font"] == "13px",
                              f"{label} pair {kind} {f}")
                        check(item["left"] >= f["pair"][0] - 1 and item["right"] <= f["pair"][1] + 1,
                              f"{label} pair {kind} outside row {f}")
                    check(f["select"]["bg"] == f["button"]["bg"] and f["select"]["color"] == f["button"]["color"]
                          and abs(f["select"]["top"] - f["button"]["top"]) <= 1
                          and f["select"]["right"] <= f["button"]["left"], f"{label} mismatched pair controls {f}")
                    expected = "rgb(20, 35, 46)" if theme == "light" else "rgb(245, 247, 248)"
                    check(f["select"]["color"] == expected and f["text"] == "查看" and f["overflow"] <= 0,
                          f"{label} pair text or overflow {f}")
                    for sel in ["#assets .pair select", "#assets .pair button"]:
                        check(p.evaluate(HIT, sel), f"{label} {sel} obstructed")
                    p.locator("#assets .pair select").select_option("0")
                    check(p.locator("#assets .pair select").input_value() == "0", f"{label} pair selection")
                    p.locator("#assets .pair select").select_option("-1")
                    check(p.locator("#assets .pair select").input_value() == "-1", f"{label} pair selection reset")

                    for page, sel in [("assets", "#autoExtract"), ("fit", "#prior")]:
                        tab(page)
                        center(sel)
                        box = p.locator(sel)
                        state = box.evaluate("""e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();
                          return {width:r.width,height:r.height,appearance:c.appearance,type:e.type,checked:e.checked,
                            radius:c.borderRadius,image:c.backgroundImage}}""")
                        check(state["type"] == "checkbox" and state["width"] == 18 and state["height"] == 18
                              and state["radius"] == "5px" and state["appearance"] == "none",
                              f"{label} {sel} checkbox {state}")
                        check(p.evaluate(HIT, sel), f"{label} {sel} obstructed")
                        box.tap()
                        p.wait_for_timeout(250)
                        check(box.is_checked() != state["checked"], f"{label} {sel} tap did not toggle")
                        box.tap()
                        p.wait_for_timeout(250)
                        check(box.is_checked() == state["checked"], f"{label} {sel} tap did not restore")

                    tab("assets")
                    center("#assets .pair")
                    cap("assets")

                    # Temporary disabled controls verify styling on each secondary page.
                    for page in ["records", "filters", "assets", "fit", "export"]:
                        tab(page)
                        result = p.evaluate("""page=>{
                          const e=document.createElement('button');e.textContent='test';e.disabled=true;
                          document.getElementById(page).append(e);
                          const c=getComputedStyle(e);
                          const out={disabled:e.disabled,opacity:c.opacity,color:c.color,bg:c.backgroundColor};
                          e.disabled=false;out.enabledColor=getComputedStyle(e).color;
                          out.enabledBg=getComputedStyle(e).backgroundColor;e.remove();return out;}""", page)
                        expected_disabled = ("rgb(63, 83, 99)", "rgb(227, 233, 238)") if theme == "light" else (
                            "rgb(197, 208, 216)", "rgb(48, 61, 72)")
                        check(result["disabled"] and result["opacity"] == "1"
                              and (result["color"], result["bg"]) == expected_disabled,
                              f"{label} {page} disabled button {result}")

                    tab("assets")
                    p.evaluate("document.querySelector('#showTray71').click()")
                    p.wait_for_function("document.querySelector('#tray71').open&&document.querySelector('#strip71>p')")
                    p.wait_for_timeout(500)
                    empty = p.evaluate(STRIP)
                    check(empty["marked"] and 56 <= empty["height"] <= 100 and empty["centered"],
                          f"{label} empty tray {empty}")
                    disabled = p.evaluate(DISABLED)
                    for d in disabled:
                        check(d["disabled"] and d["opacity"] == "1" and d["contrast"] >= 4.5,
                              f"{label} disabled tray button {d}")
                    # Disabled controls remain inactive when tapped.
                    r = p.locator("#favorite71").bounding_box()
                    p.mouse.click(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
                    check(all(d["disabled"] for d in p.evaluate(DISABLED)), f"{label} disabled state changed")
                    for sel in ["#recent71", "#stars71", "#add71", "#dismiss71", "#place71", "#warm71", "#online71"]:
                        check(p.evaluate(HIT, sel), f"{label} tray {sel} obstructed")
                    tray = p.evaluate("""()=>({inside:(()=>{const r=document.querySelector('#tray71').getBoundingClientRect();
                       return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})(),
                       overflow:(()=>{const e=document.querySelector('#tray71');return e.scrollWidth-e.clientWidth})()})""")
                    check(tray["inside"] and tray["overflow"] <= 0, f"{label} tray layout {tray}")
                    cap("tray-empty")

                    p.locator("#warm71").tap()
                    check(p.locator("#warm71").is_checked(), f"{label} tray checkbox")
                    p.locator("#warm71").tap()
                    p.locator("#place71").select_option("grid")
                    check(p.locator("#place71").input_value() == "grid", f"{label} tray arrangement")
                    p.locator("#place71").select_option("stack")

                    p.locator("#stars71").tap()
                    p.wait_for_timeout(250)
                    check(p.evaluate(STRIP)["marked"] and p.evaluate(STRIP)["height"] <= 100,
                          f"{label} empty favorites {p.evaluate(STRIP)}")
                    p.locator("#recent71").tap()

                    p.locator("#files71").set_input_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("document.querySelector('#strip71>button')&&!document.querySelector('#favorite71').disabled")
                    p.wait_for_timeout(350)
                    filled = p.evaluate(STRIP)
                    check(not filled["marked"] and filled["height"] >= 152 and filled["children"] == ["BUTTON"],
                          f"{label} populated tray {filled}")
                    check(p.evaluate(HIT, "#strip71>button"), f"{label} material tile obstructed")
                    enabled_primary = p.evaluate("getComputedStyle(document.querySelector('#insert71')).backgroundColor")
                    check(enabled_primary != disabled[2]["bg"], f"{label} enabled primary button lost style")
                    p.locator("#strip71>button").tap()
                    p.wait_for_timeout(200)
                    check(all(d["disabled"] for d in p.evaluate(DISABLED)), f"{label} deselection")
                    p.locator("#strip71>button").tap()
                    p.wait_for_timeout(200)
                    check(not any(d["disabled"] for d in p.evaluate(DISABLED)), f"{label} reselection")
                    cap("tray-filled")
                    p.locator("#strip71>button").tap()

                    def restored(mode):
                        state = p.evaluate("""()=>{
                          const q=s=>document.querySelector(s),c=s=>getComputedStyle(q(s));
                          return {
                           shadow:c('main').boxShadow,
                           checkbox:c('#autoExtract').appearance,
                           select:c('#assets .pair select').appearance,
                           traySelect:c('#place71').appearance,
                           trayCheckbox:c('#warm71').appearance,
                           disabledOpacity:c('#insert71').opacity,
                           marked:q('#strip71').hasAttribute('data-ui-empty'),
                           selected:[q('#autoExtract').checked,q('#warm71').checked,q('#place71').value]};
                        }""")
                        check(state["shadow"] == "none" and state["checkbox"] == "auto"
                              and state["select"] != "none" and state["traySelect"] != "none"
                              and state["trayCheckbox"] == "auto" and not state["marked"],
                              f"{label} {mode} original appearance not restored {state}")
                        return state

                    def disable(mode):
                        if mode == "g345":
                            p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                        else:
                            p.evaluate("document.body.classList.add('old75');uiNext.apply()")
                        p.wait_for_timeout(300)

                    def enable():
                        p.evaluate("""()=>{document.body.classList.remove('old75');
                          document.documentElement.classList.add('g345');uiNext.apply()}""")
                        p.wait_for_timeout(300)

                    for mode in ["g345", "old75"]:
                        # Remove the populated test material from view temporarily? Use favorites, which is empty.
                        p.evaluate("document.querySelector('#stars71').click()")
                        p.wait_for_timeout(200)
                        disable(mode)
                        restored(mode)
                        original = p.evaluate(STRIP)
                        check(original["height"] == 152 and not original["marked"],
                              f"{label} {mode} original tray spacing {original}")
                        opacity = p.evaluate("getComputedStyle(document.querySelector('#favorite71')).opacity")
                        check(float(opacity) < 1, f"{label} {mode} original disabled opacity {opacity}")
                        enable()
                        check(p.evaluate(STRIP)["marked"] and p.evaluate(STRIP)["height"] <= 100,
                              f"{label} {mode} tray did not reenable")
                        check(p.evaluate(FORM)["select"]["radius"] == "12px", f"{label} {mode} form did not reenable")

                        p.evaluate("document.querySelector('#dismiss71').click()")
                        p.wait_for_timeout(250)
                        for name in ["home", "assets"]:
                            tab(name)
                            disable(mode)
                            restored(mode)
                            im = image()
                            px = [im.getpixel((x, y)) for x in [2, w - 3] for y in [h - 20, h - 2]]
                            check(all(sum(v) / 3 < 150 for v in px), f"{label} {mode} {name} original pixels {px}")
                            nav = p.evaluate(NAV)
                            check(all(n["hit"] for n in nav), f"{label} {mode} {name} navigation {nav}")
                            enable()
                            shadow = p.evaluate("getComputedStyle(document.querySelector('main')).boxShadow")
                            check((shadow != "none") == (theme == "light"), f"{label} {mode} {name} reenabled shadow {shadow}")
                        tab("assets")
                        p.evaluate("document.querySelector('#showTray71').click()")
                        p.wait_for_function("document.querySelector('#tray71').open&&document.querySelector('#strip71>button')")
                        p.wait_for_timeout(300)

                    p.evaluate("document.querySelector('#dismiss71').click()")
                    tab("home")
                    src = (STUDIO / "check348ui.py").read_text().splitlines()
                    start = next(i for i, l in enumerate(src) if l.startswith(" cam=dict"))
                    end = next(i for i, l in enumerate(src) if l.startswith(" def shotimg"))
                    mock = next(l for l in src if l.startswith(' ev("""()=>{window.grades'))
                    setup = "\n".join(l[1:] if l.startswith(" ") else l for l in [mock] + src[start:end])
                    exec(compile(setup, str(STUDIO / "check348ui.py"), "exec"), {"p": p, "ev": p.evaluate})
                    dims = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    check(dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]),
                          f"{label} camera dimensions {dims}")
                    camera = p.evaluate("""()=>({camera:document.documentElement.classList.contains('cam344'),
                      shadow:getComputedStyle(document.querySelector('main')).boxShadow})""")
                    check(camera["camera"] and camera["shadow"] == "none", f"{label} camera surface {camera}")
                    cap("camera")
                    check(not errors, f"{label} page errors {errors}")
                    print("PASS L11.1", label, flush=True)
                    ctx.close()
        finally:
            browser.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l11", size, "generated bytes")
