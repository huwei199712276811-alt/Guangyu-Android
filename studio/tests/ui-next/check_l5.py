#!/usr/bin/env python3
"""L5.1 + L5.2a + L5.2b static checks: capsule stacking/contrast/scoping, directional trail, touch sound, single rAF scheduler & Codex boundary."""
from pathlib import Path
import re, subprocess, sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"

def fail(msg):
    raise SystemExit("FAIL " + msg)

def read(p):
    if not p.is_file():
        fail("missing " + str(p.relative_to(ROOT)))
    text = p.read_text(encoding="utf-8")
    from ui_css import expand, unpack, bundle_size
    return expand(unpack(text) if p.name == "index.html" else text) if p.name in ("ui-next.css", "index.html") else text

def split_top(s):
    out, buf, depth = [], [], 0
    for ch in s:
        if ch == "(": depth += 1
        elif ch == ")": depth = max(0, depth - 1)
        if ch == "," and depth == 0:
            out.append("".join(buf).strip()); buf = []
        else:
            buf.append(ch)
    if buf: out.append("".join(buf).strip())
    return [x for x in out if x]

def runtime():
    """L5.2b browser checks (skipped with a notice when Playwright/Chromium are unavailable)."""
    import os
    try:
        from playwright.sync_api import sync_playwright
    except Exception:
        print("SKIP L5.2b runtime checks: playwright unavailable"); return
    chrome = os.getenv("CHROME", "/tmp/chromium")
    if not Path(chrome).exists():
        print("SKIP L5.2b runtime checks: chromium unavailable"); return
    def asset(r):
        f = r.request.url.split(".invalid/")[-1]
        data = (STUDIO / "assets" / f).read_bytes()
        r.fulfill(body=data, content_type={"html": "text/html; charset=UTF-8", "mjs": "text/javascript", "js": "text/javascript", "wasm": "application/wasm", "tflite": "application/octet-stream", "task": "application/octet-stream", "bin": "application/octet-stream"}[f.split(".")[-1]])
    results = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        for W, Hh in [(390, 844), (360, 800)]:
            p = b.new_page(viewport={"width": W, "height": Hh}, is_mobile=True, has_touch=True, device_scale_factor=2)
            p.set_default_timeout(45000)
            p.route("https://local.lut.invalid/**", asset)
            p.goto("https://local.lut.invalid/index.html"); p.wait_for_function("window.init31&&!busy")
            # L5.3b: Home screen zero overflow & unified 1.7px SVG icons
            hm = p.evaluate("""()=>{
              const ov = document.documentElement.scrollWidth - window.innerWidth;
              const sws = [...document.querySelectorAll('#home svg.v32')].map(s=>getComputedStyle(s).strokeWidth);
              const ids = ['homePhoto','batch34','shot344','resume62','forget62','homeCube','pickFiles33','labHome37'];
              const missing = ids.filter(id=>{const el=$(id); if(!el) return true; const r=el.getBoundingClientRect(); return r.width<=0||r.height<=0;});
              return {ov, sws: [...new Set(sws)], missing};
            }""")
            if hm["ov"] > 0 or hm["missing"] or hm["sws"] != ["1.7px"]:
                fail(f"{W}: L5.3b home check failed {hm}")
            with p.expect_file_chooser() as fc:
                p.locator("#batch34").click()
            fc.value.set_files([str(STUDIO / "sample.jpg")]); p.wait_for_function("sourceBitmap25&&!busy"); p.wait_for_timeout(1500)
            ev = p.evaluate
            ev("document.getElementById('fold61').click()"); p.wait_for_timeout(500)
            ev("document.querySelector('#editTabs [data-edit=curve]').click()"); p.wait_for_timeout(900)
            m = ev("""()=>{const t=$('freeTabs24');const tb=t.getBoundingClientRect();const chips=[...t.children];
              const wrapped=chips.filter(c=>{const r=c.getBoundingClientRect();return r.height>36||c.scrollWidth>c.clientWidth+1}).length;
              const rows=new Set(chips.map(c=>Math.round(c.getBoundingClientRect().top))).size;
              const c=$('freeCanvas24').getBoundingClientRect(),d=$('dock32').getBoundingClientRect();
              return {wrapped,rows,wrap:getComputedStyle(t).flexWrap,canvasBottom:c.bottom,dockTop:d.top,scrollTop:document.querySelector('main .right').scrollTop,labels:chips.map(c=>c.textContent)}}""")
            if m["labels"] != ["RGB", "R", "G", "B", "色相→色相", "色相→饱和", "色相→明度"]:
                fail(f"{W}: curve chip labels changed {m['labels']}")
            if m["wrapped"] or m["rows"] != 1 or m["wrap"] != "nowrap":
                fail(f"{W}: #freeTabs24 chips wrap {m}")
            if m["scrollTop"] != 0 or m["canvasBottom"] > m["dockTop"] + 0.5:
                fail(f"{W}: curve canvas cut off by dock on initial open {m}")
            # drag the middle of the curve upward: same relative gesture must give the same input/output
            box = ev("(()=>{const r=$('freeCanvas24').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
            x0 = box[0] + box[2] * 0.5; y0 = box[1] + box[3] * 0.5
            p.mouse.move(x0, y0); p.mouse.down(); p.wait_for_timeout(80)
            halo_down = ev("(()=>{const h=document.querySelector('.uiNextCurveHalo');return h?[h.classList.contains('on'),getComputedStyle(h).pointerEvents,h.getAttribute('aria-hidden')]:null})()")
            for i in range(1, 6):
                p.mouse.move(x0 + box[2] * 0.1, y0 - box[3] * 0.2 * i / 5); p.wait_for_timeout(30)
            p.mouse.up(); p.wait_for_timeout(450)
            vals = ev("[+$('fx24').value,+$('fy24').value]")
            halo_left = ev("document.querySelectorAll('.uiNextCurveHalo').length")
            if vals != [60, 70]:
                fail(f"{W}: curve drag produced {vals}, expected [60, 70]")
            if not halo_down or not halo_down[0] or halo_down[1] != "none" or halo_down[2] != "true":
                fail(f"{W}: touch halo missing or interactive {halo_down}")
            if halo_left:
                fail(f"{W}: touch halo left {halo_left} element(s) after pointerup")
            ev("[...$('freeTabs24').children].find(b=>b.textContent==='色相→明度').click()"); p.wait_for_timeout(800)
            chip = ev("(()=>{const t=$('freeTabs24');const b=t.querySelector('.selected');const cr=t.getBoundingClientRect(),br=b.getBoundingClientRect();return {text:b.textContent,inside:br.left>=cr.left-0.5&&br.right<=cr.right+0.5,wrapped:[...t.children].filter(x=>x.getBoundingClientRect().height>36).length}})()")
            if chip["text"] != "色相→明度" or not chip["inside"] or chip["wrapped"]:
                fail(f"{W}: active curve chip not revealed {chip}")
            ev("[...$('freeTabs24').children].find(b=>b.textContent==='RGB').click()"); p.wait_for_timeout(700)
            ev("document.getElementById('cat75_1').click()"); p.wait_for_timeout(700)
            ev("document.querySelector('main .right').scrollTop=99999"); p.wait_for_timeout(500)
            rail = ev("""()=>{const rail=$('rail75');if(rail.hidden)return {hidden:true,hits:['rail hidden']};const rr=rail.getBoundingClientRect();const dt=$('dock32').getBoundingClientRect().top;
              const els=[$('fx24'),$('fy24'),$('deletePoint24'),...document.querySelectorAll('#curve details summary,#data32 summary')];
              return {hidden:false,n:els.length,hits:els.filter(e=>{const b=e.getBoundingClientRect();return b.bottom>rr.top+0.5||b.bottom>dt+0.5}).map(e=>e.id||e.textContent.trim())}}""")
            if rail["hits"] or rail["n"] != 5:
                fail(f"{W}: curve bottom rows overlap #rail75/dock {rail}")
            # L5.3a: tabular-nums on slider readouts, 8 HSL circles on one non-wrapping row, #gradeTabs24 uniform height, no horizontal overflow
            ev("document.querySelector('#editTabs [data-edit=basic]').click()"); p.wait_for_timeout(300)
            basic = ev("""()=>{const nums=[...document.querySelectorAll('#basic .param input[type=number]')];
              const badTab=nums.filter(n=>getComputedStyle(n).fontVariantNumeric.indexOf('tabular-nums')<0).length;
              const rows=[...document.querySelectorAll('#basic .param')].filter(r=>r.getBoundingClientRect().height>0);
              const multiLine=rows.filter(r=>{const l=r.querySelector('label').getBoundingClientRect(),n=r.querySelector('input[type=number]').getBoundingClientRect();return Math.abs((l.top+l.bottom)/2-(n.top+n.bottom)/2)>8}).length;
              const right=document.querySelector('main .right');
              return {count:nums.length,badTab,multiLine,overflow:right.scrollWidth-right.clientWidth}}""")
            if basic["count"] < 6 or basic["badTab"] or basic["multiLine"] or basic["overflow"] > 2:
                fail(f"{W}: L5.3a basic panel failed {basic}")

            ev("document.querySelector('#editTabs [data-edit=color]').click()"); p.wait_for_timeout(300)
            color = ev("""()=>{const grad=[...document.querySelectorAll('#colorParams input[type=range][style*="--track"]')].length;
              const right=document.querySelector('main .right');
              return {grad,overflow:right.scrollWidth-right.clientWidth}}""")
            if color["grad"] < 4 or color["overflow"] > 2:
                fail(f"{W}: L5.3a color panel failed {color}")

            ev("document.querySelector('#editTabs [data-edit=hsl]').click()"); p.wait_for_timeout(300)
            hsl = ev("""()=>{const c=$('colorChips');const btns=[...c.children];
              const tops=new Set(btns.map(b=>{const r=b.getBoundingClientRect();return Math.round((r.top+r.bottom)/2)})).size;
              const wrapped=btns.filter(b=>{const r=b.getBoundingClientRect();return Math.abs(r.width-r.height)>1.5}).length;
              const right=document.querySelector('main .right');
              return {n:btns.length,tops,wrapped,wrap:getComputedStyle(c).flexWrap,overflow:right.scrollWidth-right.clientWidth}}""")
            if hsl["n"] != 8 or hsl["tops"] != 1 or hsl["wrapped"] or hsl["wrap"] != "nowrap" or hsl["overflow"] > 2:
                fail(f"{W}: L5.3a HSL chips failed {hsl}")

            ev("document.querySelector('#editTabs [data-edit=wheel]').click()"); p.wait_for_timeout(300)
            grade = ev("""()=>{const btns=[...$('gradeTabs24').children];
              const hs=btns.map(b=>Math.round(b.getBoundingClientRect().height));
              const tops=new Set(btns.map(b=>Math.round(b.getBoundingClientRect().top))).size;
              const right=document.querySelector('main .right');
              return {n:btns.length,hs,tops,overflow:right.scrollWidth-right.clientWidth}}""")
            if grade["n"] != 4 or grade["tops"] != 1 or len(set(grade["hs"])) != 1 or grade["overflow"] > 2:
                fail(f"{W}: L5.3a #gradeTabs24 failed {grade}")

            ev("document.querySelector('#editTabs [data-edit=node]').click()"); p.wait_for_timeout(300)
            node = ev("(()=>{const r=document.querySelector('main .right');return {overflow:r.scrollWidth-r.clientWidth,cubeR:getComputedStyle($('regionCube24')).borderRadius,sliceR:getComputedStyle($('regionSlice24')).borderRadius}})()")
            if node["overflow"] > 2 or node["cubeR"] != "14px" or node["sliceR"] != "14px":
                fail(f"{W}: L5.3a node panel failed {node}")

            ev("document.querySelector('#editTabs [data-edit=gradeLayer27]').click()"); p.wait_for_timeout(300)
            gl = ev("""()=>{const ds=[...document.querySelectorAll('#gradeLayer27 .cubeInspector27>details>summary')];
              const hs=ds.map(s=>Math.round(s.getBoundingClientRect().height));
              const b1=$('gradeReset27').getBoundingClientRect().height,b2=$('gradeLayerEyeAll27').getBoundingClientRect().height;
              const right=document.querySelector('main .right');
              return {n:ds.length,hs,bdiff:Math.abs(b1-b2),overflow:right.scrollWidth-right.clientWidth}}""")
            if gl["n"] != 6 or len(set(gl["hs"])) != 1 or gl["bdiff"] > 1 or gl["overflow"] > 2:
                fail(f"{W}: L5.3a gradeLayer27 failed {gl}")

            # L5.3b: Editor unified 1.7px SVG icons, header filter:none, role sizes & active opacity
            ic = ev("""()=>{
              const g = (sel)=>{const el=document.querySelector(sel); if(!el) return null; const c=getComputedStyle(el); return {sw:c.strokeWidth,filt:c.filter,w:c.width,op:c.opacity};};
              return {hdr:g('header button svg'),dock:g('#dock32 button:not(.uiNext-cap-on) svg'),dockOn:g('#dock32 button.uiNext-cap-on svg'),eye:g('.visibility-eye26 svg, #freeEye26 svg')};
            }""")
            if not ic["hdr"] or ic["hdr"]["sw"] != "1.7px" or ic["hdr"]["filt"] != "none" or ic["hdr"]["w"] != "20px":
                fail(f"{W}: L5.3b header icon check failed {ic}")
            if not ic["dock"] or ic["dock"]["sw"] != "1.7px" or ic["dock"]["w"] != "22px" or not ic["dockOn"] or ic["dockOn"]["op"] != "1":
                fail(f"{W}: L5.3b dock icon check failed {ic}")
            if not ic["eye"] or ic["eye"]["sw"] != "1.7px" or ic["eye"]["w"] != "17px":
                fail(f"{W}: L5.3b eye icon check failed {ic}")

            results.append(f"{W}x{Hh}: chips wrapped=0, canvas bottom {m['canvasBottom']:.1f} <= dock {m['dockTop']:.1f}, drag {vals}, halo cleaned, rail clear, L5.3a 6 panels + L5.3b icons/home PASS")
            p.close()
        b.close()
    for line in results:
        print("L5.2b runtime", line)

def main():
    css = read(STUDIO / "ui-next.css")
    js = read(STUDIO / "ui-next.js")
    cam = read(STUDIO / "camera-ui-next.js")
    html = read(STUDIO / "assets" / "index.html")

    from ui_css import bundle_size
    size = bundle_size(STUDIO)
    print("L5 ui-next bundle bytes", size)
    if size > 99999:
        fail(f"UI-next bundle {size} exceeds L9 generated-output limit 99,999 bytes")

    for m in re.finditer(r"([^{}]+)\{([^{}]*backdrop-filter[^{}]*)\}", css):
        for sel in split_top(m.group(1)):
            if not sel.startswith("html.uiNext"):
                fail("unscoped backdrop-filter selector: " + sel[:80])

    for dead in ["uiNext-in", "uiNext-dial"]:
        if dead in css or dead in js or dead in cam:
            fail("dead marker class still present: " + dead)

    def css_decl(selector, prop):
        # Return declarations applicable to an exact selector in the consolidated stylesheet.
        found = []
        for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", re.sub(r"/\*.*?\*/", "", css, flags=re.S)):
            selectors = split_top(m.group(1).strip())
            for sel in selectors:
                expanded = [sel]
                group = re.fullmatch(r"(html\.uiNext(?:\.[\w-]+)*) :is\(([^()]+)\)(.*)", sel)
                if group:
                    expanded += [group.group(1) + " " + part.strip() + group.group(3) for part in group.group(2).split(",")]
                if selector in expanded:
                    for d in m.group(2).split(";"):
                        if ":" in d:
                            k, v = d.split(":", 1)
                            if k.strip() == prop:
                                found.append(v.strip())
        return found[-1] if found else None

    edit_tabs = "html.uiNext body #edit #editTabs"
    if css_decl(edit_tabs, "position") != "relative!important" or css_decl(edit_tabs, "isolation") != "isolate":
        fail("missing L5.1 CSS contract: edit tabs positioning and isolation")
    halo = "html.uiNext .uiNextCurveHalo"
    halo_expected = {"position": "fixed", "pointer-events": "none", "z-index": "2600"}
    for prop, value in halo_expected.items():
        if css_decl(halo, prop) != value:
            fail(f"missing L5.2b curve halo CSS contract: {prop}={value}")
    chips = "html.uiNext #hsl #colorChips"
    if css_decl(chips, "display") != "flex!important" or css_decl(chips, "flex-wrap") != "nowrap!important":
        fail("missing L5.3a CSS contract: HSL color chips layout")

    for tok in [
        "isolation:isolate",
        "position:fixed;left:10px;right:10px",
        "--ui-cap-bg:",
        "--ui-cap-bd:",
        "--ui-cap-ink:",
        ".uiNextTrail",
        ".uiNext-cap-on",
    ]:
        if tok not in css:
            fail("missing L5.1 CSS contract: " + tok)

    for tok in [
        "pickActive",
        "readLiveCap",
        "spawnTrail",
        "clearAllAnims",
        "isOwnClassMutation",
        "lastConfirmAt",
        "lastClickSfx",
        "finishDecor(el,an,220,done)",
    ]:
        if tok not in js:
            fail("missing L5.1 JS contract: " + tok)
    if "window.uiNext.finishDecor(current,anim,dur,done)" not in cam:
        fail("camera-ui-next.js missing oncancel ghost cleanup")

    try:
        out = subprocess.check_output(["git", "diff", "--name-only", "main...HEAD"], cwd=str(ROOT), text=True)
        changed = [l.strip() for l in out.splitlines() if l.strip()]
    except Exception:
        changed = []
    forbidden = {
        "PROGRESS.md", "TASK.md", "AGENTS.md",
        "studio/AndroidManifest.xml", "studio/java/LightCamera.java",
        "studio/camera344.js", "studio/camera350.js", "studio/camera351.js", "studio/camera352.js",
    }
    for f in changed:
        if f in forbidden or f.startswith("evidence/"):
            fail("Codex-owned file touched: " + f)

    # L5.2a: #rail75 clearance for drawer content + #dock32 active reveal
    for tok in ["html.uiNext.uiNext-has-rail body.editing[data-tab23=edit] main .right{padding-bottom:var(--ui-rail-clearance,0px)!important", "#rail75:not([hidden]){box-shadow:inset 0 1px"]:
        if tok not in css:
            fail("missing L5.2a CSS contract: " + tok)
    for tok in ["function railClear()", "function revealTabs(id,sels)", "slides();revealTabs('dock32',dockSels);railClear();", "dr.bottom-rr.top+8", "tabSeen={dock32:'',tabs37:''}", "scrollBy("]:
        if tok not in js:
            fail("missing L5.2a JS contract: " + tok)
    if "railClear" not in html or "uiNext-has-rail" not in html:
        fail("assembled index.html missing L5.2a payload")
    if re.search(r"new (MutationObserver|ResizeObserver)\([^)]*railClear", js):
        fail("rail clearance must ride the single scheduleSync loop")


    # L5.2b: curve panel refinements
    for tok in [
        "html.uiNext #free24 #freeTabs24{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto",
        "scrollbar-width:none",
        "#freeTabs24 button{flex:0 0 auto!important;min-width:44px;white-space:nowrap!important;height:34px",
        "html.uiNext #freeCanvas24{display:block;width:100%!important;height:var(--ui-curve-h",
        "border-radius:14px!important",

        "font-variant-numeric:tabular-nums;text-align:center",
        "#curveHint24{font-size:11px",
    ]:
        if tok not in css:
            fail("missing L5.2b CSS contract: " + tok)
    for tok in ["function revealFreeChip()", "function fitCurve()", "function clearCurveHalo()", "revealTabs('dock32',dockSels);railClear();revealFreeChip();fitCurve();", "clearCurveHalo();try{window.cameraUiNext", "uiNextCurveHalo", "'aria-hidden','true'"]:
        if tok not in js:
            fail("missing L5.2b JS contract: " + tok)
    if "uiNextCurveHalo" not in html or "fitCurve" not in html:
        fail("assembled index.html missing L5.2b payload")
    if re.search(r"freeCanvas24[^;]{0,40}getContext", js):
        fail("ui-next.js must not draw into the curve canvas")

    # L5.3a: unified tokens + 6 color-grading panels static contract
    for tok in [
        "--ui-sp-1:4px;--ui-sp-2:8px;--ui-sp-3:12px;--ui-sp-4:16px",
        "--ui-r-cap:28px;--ui-r-panel:20px;--ui-r-ctrl:14px;--ui-r-chip:12px",
        "--ui-fs-title:17px;--ui-fs-body:15px;--ui-fs-label:13px;--ui-fs-cap:11px",
        "font-variant-numeric:tabular-nums",
        '#colorParams input[type=range][style*="--track"].track345::-webkit-slider-runnable-track',
        "repeating-linear-gradient(90deg,var(--ui-tick)",
        "#gradeTabs24{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important",
        ":is(#regionCube24,#regionSlice24){border-radius:var(--ui-r-ctrl)!important",
        "#gradeLayer27 .cubeInspector27{background:var(--ui-l1)!important",
    ]:
        if tok not in css:
            fail("missing L5.3a CSS contract: " + tok)
    if "--ui-sp-1:4px" not in html or "repeating-linear-gradient(90deg,var(--ui-tick)" not in html:
        fail("assembled index.html missing L5.3a payload")

    # L5.3b: unified 1.7px SVG icon system + home hierarchy static contract
    for tok in [
        "stroke-width:1.7!important;stroke-linecap:round;stroke-linejoin:round",
        "filter:none!important",
        "width:20px!important;height:20px!important",
        "width:22px!important;height:22px!important",
        "width:17px!important;height:17px!important",
        "@keyframes uiNextIconSettle",
        "transform:scale(.94)",
        "html.uiNext body[data-tab23=home] #home{padding:0 16px 24px!important",
    ]:
        if tok not in css:
            fail("missing L5.3b CSS contract: " + tok)
    if "stroke-width:1.7!important" not in html or "uiNextIconSettle" not in html:
        fail("assembled index.html missing L5.3b payload")

    if 'id="uiNext"' not in html or "uiNextTrail" not in html:
        fail("assembled index.html missing L5.1 payload")

    if "--no-runtime" not in sys.argv:
        runtime()
    print("PASS check_l5")

if __name__ == "__main__":
    if "--assemble" in sys.argv:
        subprocess.check_call([sys.executable, str(STUDIO / "assemble.py")], cwd=str(STUDIO))
    main()
