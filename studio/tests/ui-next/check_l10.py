"""L10.1: secondary navigation surfaces, horizontal fades and bottom scroll clearance."""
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
        raise SystemExit("FAIL L10.1 " + str(message))


css = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
section = css.split("/* L10.1:", 1)
check(len(section) == 2, "missing L10.1 styles")
for token in ["-webkit-mask-image", "mask-image:var(--ui-edge-fade)", "scroll-padding-left:22px"]:
    check(token in section[1], "missing style or legacy fallback " + token)
size = bundle_size(STUDIO)
check(size < 100000, f"generated UI size {size}")

HORIZONTAL = r"""([sel,pos])=>{
 const e=document.querySelector(sel);
 const max=Math.max(0,e.scrollWidth-e.clientWidth);
 e.scrollLeft=pos==='start'?0:pos==='end'?max:Math.round(max/2);
 return max;
}"""

MEASURE = r"""sel=>{
 const e=document.querySelector(sel),a=e.getBoundingClientRect(),c=getComputedStyle(e);
 const buttons=[...e.children].filter(b=>b.matches('button')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');
 const item=b=>{
   const r=b.getBoundingClientRect(),s=getComputedStyle(b);
   const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
   return {id:b.id,text:b.textContent.trim(),left:r.left,right:r.right,mask:s.webkitMaskImage,
     hit:!!hit&&(hit===b||b.contains(hit)),index:buttons.indexOf(b)};
 };
 const visible=buttons.filter(b=>{const r=b.getBoundingClientRect();return r.right>a.left+30&&r.left<a.right-30});
 const d=document.querySelector('#dock32'),before=getComputedStyle(d,'::before');
 return {left:a.left,right:a.right,height:a.height,scroll:e.scrollLeft,max:e.scrollWidth-e.clientWidth,
   mask:c.webkitMaskImage,first:item(buttons[0]),last:item(buttons[buttons.length-1]),
   edgeMasks:buttons.filter(b=>getComputedStyle(b).webkitMaskImage.includes('linear-gradient')).map(item),
   visible:visible.map(item),dockMask:getComputedStyle(d).webkitMaskImage,
   capsule:{position:before.position,left:before.left,right:before.right,bottom:before.bottom},
   overflow:document.documentElement.scrollWidth-innerWidth};
}"""

BOTTOM = r"""name=>{
 const r=document.querySelector('main .right'),root=document.querySelector(name==='home'?'#home':'#edit');
 r.scrollTop=r.scrollHeight;
 const rr=r.getBoundingClientRect(),dock=document.querySelector('#dock32').getBoundingClientRect();
 const rail=document.querySelector('#rail75');
 const railOpen=!rail.hidden&&rail.getClientRects().length>0;
 const limit=Math.min(rr.bottom,dock.top,railOpen?rail.getBoundingClientRect().top:innerHeight);
 const visible=e=>{
   if(!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')return false;
   if(e.checkVisibility&&!e.checkVisibility({contentVisibilityAuto:true}))return false;
   for(let d=e.parentElement?.closest('details');d;d=d.parentElement?.closest('details'))
     if(!d.open&&e!==d.querySelector(':scope>summary')&&!d.querySelector(':scope>summary')?.contains(e))return false;
   return true;
 };
 const nodes=[...root.querySelectorAll('button,input:not([type=hidden]),select,textarea,summary,p,.note,small')]
   .filter(e=>visible(e)&&e.getBoundingClientRect().height>0&&!['fixed','absolute'].includes(getComputedStyle(e).position));
 const leaves=nodes.filter(e=>!nodes.some(n=>n!==e&&e.contains(n)));
 const entries=leaves.map(e=>({id:e.id,text:e.textContent.trim().slice(0,40),bottom:e.getBoundingClientRect().bottom}));
 entries.sort((a,b)=>b.bottom-a.bottom);
 const c=getComputedStyle(root);
 return {limit,scroll:r.scrollTop,max:r.scrollHeight-r.clientHeight,rootBottom:root.getBoundingClientRect().bottom,
   padding:parseFloat(c.paddingBottom),last:entries.slice(0,3),railOpen};
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
        from PIL import Image
    except ImportError:
        print("SKIP L10.1 runtime: playwright or Pillow unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L10.1 runtime: chromium unavailable")
        return
    shots = os.getenv("L10_SHOTS")

    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    label = f"{w}x{h} {theme}"
                    errors = []

                    def new_page():
                        ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=True,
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
                        return p

                    p = new_page()

                    def click(sel, wait=300):
                        p.evaluate("s=>document.querySelector(s).click()", sel)
                        p.wait_for_timeout(wait)

                    def tab(name):
                        p.evaluate("n=>switchTab(n)", name)
                        p.wait_for_timeout(350)

                    def cap(name):
                        if shots:
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            p.wait_for_timeout(150)
                            p.screenshot(path=str(dest / f"{name}.png"))

                    def surface(name):
                        tab(name)
                        p.wait_for_timeout(150)
                        im = Image.open(io.BytesIO(p.screenshot())).convert("RGB")
                        # Below the content area and beside the floating navigation.
                        pixels = [im.getpixel((x, y)) for x in [2, w - 3] for y in [h - 65, h - 2]]
                        return {
                            "pixels": pixels,
                            "shadow": p.evaluate("getComputedStyle(document.querySelector('main')).boxShadow"),
                            "dock": p.evaluate("""()=>{const d=document.querySelector('#dock32'),c=getComputedStyle(d);
                              return {mask:c.webkitMaskImage,padding:c.padding,edges:d.querySelectorAll('[data-ui-edge]').length}}"""),
                        }

                    def bottom(name):
                        # The outer editor and expanded notes are included in the final scroll extent.
                        p.evaluate(BOTTOM, name)
                        p.wait_for_timeout(200)
                        m = p.evaluate(BOTTOM, name)
                        check(m["last"], f"{label} {name} no bottom content")
                        check(m["scroll"] >= m["max"] - 1, f"{label} {name} did not reach bottom {m}")
                        check(all(e["bottom"] <= m["limit"] - 8 for e in m["last"]),
                              f"{label} {name} bottom content obscured {m}")
                        check(m["padding"] >= (40 if name == "home" else 24), f"{label} {name} bottom spacing {m}")
                        return m

                    def horizontal(sel):
                        for pos in ["start", "middle", "end"]:
                            p.evaluate(HORIZONTAL, [sel, pos])
                            p.wait_for_timeout(180)
                            # A preceding automatic reveal may still be moving; set the requested endpoint again.
                            p.evaluate(HORIZONTAL, [sel, pos])
                            p.wait_for_timeout(180)
                            m = p.evaluate(MEASURE, sel)
                            check(m["max"] > 1, f"{label} {sel} should scroll {m}")
                            if sel == "#dock32":
                                check(m["dockMask"] == "none", f"{label} dock capsule masked {m}")
                                check(m["capsule"]["position"] == "fixed" and m["capsule"]["left"] == "10px",
                                      f"{label} dock capsule changed {m}")
                                check(m["edgeMasks"], f"{label} missing dock control fade {m}")
                                check(all(e["mask"].startswith("linear-gradient") for e in m["edgeMasks"]),
                                      f"{label} dock control fade {m}")
                            else:
                                check(m["mask"].startswith("linear-gradient"), f"{label} {sel} missing fade {m}")
                            inset = 22 if sel == "#dock32" else 2 if sel == "#tabs37" else 12
                            if pos == "start":
                                first = m["first"]
                                check(abs(m["scroll"]) <= 1 and first["left"] >= m["left"] + inset - 1,
                                      f"{label} {sel} first control faded {m}")
                                check(first["hit"], f"{label} {sel} first control obstructed {m}")
                            elif pos == "end":
                                last = m["last"]
                                check(abs(m["scroll"] - m["max"]) <= 1 and last["right"] <= m["right"] - inset + 1,
                                      f"{label} {sel} last control faded {m}")
                                check(last["hit"], f"{label} {sel} last control obstructed {m}")
                            else:
                                check(m["visible"] and all(v["hit"] for v in m["visible"]
                                      if v["left"] >= m["left"] and v["right"] <= m["right"]),
                                      f"{label} {sel} controls obstructed {m}")
                            check(m["overflow"] <= 0, f"{label} {sel} page overflow {m}")

                    light = p.evaluate("document.documentElement.classList.contains('uiNext-milk')")
                    check(light == (theme == "light"), f"{label} unexpected theme")
                    home = surface("home")
                    # L11.1 extends the light Home surface below the content area.
                    home_surface = (home["shadow"] != "none") if theme == "light" else (home["shadow"] == "none")
                    check(home_surface and home["dock"]["mask"] == "none"
                          and home["dock"]["edges"] == 0, f"{label} home styling changed {home}")
                    p.evaluate("document.querySelector('#note61').open=true")
                    p.wait_for_timeout(250)
                    bottom("home")
                    hit = p.locator("#save32")
                    check(hit.evaluate("""e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
                       return !!h&&(h===e||e.contains(h))}"""), f"{label} home note control obstructed")
                    cap("home")
                    p.evaluate("""()=>{document.querySelector('#note61').open=false;
                       document.querySelector('main .right').scrollTop=0;}""")

                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)

                    dark = surface("home")
                    for name in ["records", "filters", "export"]:
                        s = surface(name)
                        averages = [sum(px) / 3 for px in s["pixels"]]
                        if theme == "light":
                            check(all(v >= 195 for v in averages), f"{label} {name} dark bottom strip {s}")
                        else:
                            check(s["shadow"] == "none" and all(v < 100 for v in averages),
                                  f"{label} {name} dark theme changed {s}")
                        check(s["dock"]["mask"] == "none" and s["dock"]["edges"] == 0,
                              f"{label} {name} navigation inherited editor fade {s}")
                        # Physical navigation remains clickable.
                        check(p.evaluate("""()=>{const d=document.querySelector('#dock32');
                          return [...d.querySelectorAll('button')].filter(e=>e.getClientRects().length).every(e=>{
                           const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
                           return !!h&&(h===e||e.contains(h));});}"""), f"{label} {name} navigation obstructed")
                        cap(name)

                    back = surface("home")
                    check(back["shadow"] == dark["shadow"] == home["shadow"], f"{label} home surface changed after navigation")
                    if theme == "light":
                        check(all(sum(px) / 3 >= 195 for px in back["pixels"]), f"{label} light home background {back}")
                    else:
                        check(back["shadow"] == "none" and all(sum(px) / 3 < 150 for px in back["pixels"]),
                              f"{label} dark home background changed {back}")

                    tab("edit")
                    click("#goedit")
                    click("#cat75_1")
                    click("#cmd75_1_2", 400)
                    if not p.evaluate("document.querySelector('main .right').getBoundingClientRect().height>100"):
                        click("#fold61", 400)
                    if p.evaluate("!document.querySelector('#rail75').hidden"):
                        click("#cat75_1", 350)
                    p.wait_for_timeout(300)

                    horizontal("#freeTabs24")
                    p.locator("#freeTabs24 button").last.click()
                    p.wait_for_timeout(300)
                    check(p.locator("#freeTabs24 button").last.evaluate("e=>e.classList.contains('selected')"),
                          f"{label} last curve channel not selected")
                    p.evaluate(HORIZONTAL, ["#freeTabs24", "start"])
                    p.wait_for_timeout(200)
                    p.locator("#freeTabs24 button").first.click()
                    p.wait_for_timeout(300)
                    check(p.locator("#freeTabs24 button").first.evaluate("e=>e.classList.contains('selected')"),
                          f"{label} first curve channel not selected")

                    horizontal("#dock32")
                    cap("editor-end")
                    # Click an edge control through the faded area; cancel the action only in the test
                    # after confirming that the browser delivers the event to that control.
                    p.evaluate(HORIZONTAL, ["#dock32", "middle"])
                    p.wait_for_timeout(200)
                    delivered = p.evaluate("""()=>{
                      const d=document.querySelector('#dock32'),a=d.getBoundingClientRect();
                      const x=a.right-17,y=a.top+25,h=document.elementFromPoint(x,y);
                      const button=h&&h.closest('#dock32 button');
                      return !!button;
                    }""")
                    check(delivered, f"{label} faded dock edge does not receive pointer input")

                    p.evaluate(HORIZONTAL, ["#dock32", "start"])
                    p.evaluate(HORIZONTAL, ["#freeTabs24", "start"])
                    p.wait_for_timeout(250)
                    cap("editor")
                    bottom("curve")
                    cap("curve-bottom")

                    if p.evaluate("document.querySelector('#rail75').hidden"):
                        # Opening a category displays the existing submenu rail.
                        click("#cat75_1", 350)
                    if p.evaluate("!document.querySelector('#rail75').hidden"):
                        bottom("curve")
                        click("#cat75_1", 350)

                    click("#openLab37", 500)
                    # L12.2 fits all darkroom tabs at normal text size; enlarged text still scrolls.
                    fitted = p.evaluate(MEASURE, "#tabs37")
                    check(fitted["max"] <= 1 and fitted["mask"] == "none"
                          and fitted["first"]["hit"] and fitted["last"]["hit"],
                          f"{label} darkroom tabs do not fit {fitted}")
                    p.evaluate("""()=>{for(const e of document.querySelectorAll('#tabs37 button'))
                      e.setAttribute('data-test-tab','');}""")
                    tab_style = p.add_style_tag(content="#tabs37 button{font-size:20px!important}")
                    p.evaluate("uiNext.apply()")
                    p.wait_for_timeout(200)
                    horizontal("#tabs37")
                    cap("darkroom-end")
                    p.locator("#tabs37 button").last.click()
                    p.wait_for_timeout(300)
                    check(p.locator("#tabs37 button").last.evaluate(
                        "e=>e.classList.contains('on37')||e.classList.contains('selected')||e.getAttribute('aria-selected')==='true'"),
                          f"{label} last darkroom tab not selected")
                    p.evaluate(HORIZONTAL, ["#tabs37", "start"])
                    p.wait_for_timeout(250)
                    p.locator("#tabs37 button").first.click()
                    p.wait_for_timeout(300)
                    check(p.locator("#tabs37 button").first.evaluate(
                        "e=>e.classList.contains('on37')||e.classList.contains('selected')||e.getAttribute('aria-selected')==='true'"),
                          f"{label} first darkroom tab not selected")
                    tab_style.evaluate("e=>e.remove()")
                    p.evaluate("""()=>{document.querySelectorAll('[data-test-tab]').forEach(e=>e.removeAttribute('data-test-tab'));
                      document.querySelector('#tabs37').scrollLeft=0;uiNext.apply()}""")
                    p.wait_for_timeout(200)
                    cap("darkroom")
                    p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")

                    tab("records")
                    p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                    p.wait_for_timeout(300)
                    restored = p.evaluate("""()=>({enabled:document.documentElement.classList.contains('uiNext'),
                      shadow:getComputedStyle(document.querySelector('main')).boxShadow,
                      masks:['#freeTabs24','#tabs37','#dock32'].map(s=>getComputedStyle(document.querySelector(s)).webkitMaskImage),
                      edges:document.querySelectorAll('[data-ui-edge]').length})""")
                    check(not restored["enabled"] and restored["shadow"] == "none"
                          and all(m == "none" for m in restored["masks"]) and not restored["edges"],
                          f"{label} original appearance not restored {restored}")
                    p.context.close()

                    p = new_page()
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
                    check(not errors, f"{label} page errors {errors}")
                    print("PASS L10.1", label, flush=True)
                    p.context.close()
        finally:
            b.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l10", size, "generated bytes")
