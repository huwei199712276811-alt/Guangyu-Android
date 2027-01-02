"""L9.2: secondary forms, curve input clearance, camera style tabs and startup packing."""
from pathlib import Path
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path.insert(0, str(STUDIO))
from ui_pack import extract


def check(ok, message):
    if not ok:
        raise SystemExit("FAIL L9.2 " + str(message))


css = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
section = css.split("/* L9.2:", 1)
check(len(section) == 2, "missing L9.2 styles")
for token in [
    'input[type=file]::-webkit-file-upload-button',
    'input[type=file]::file-selector-button',
    "height:clamp(280px,42vh,380px)",
    "height:clamp(280px,42dvh,380px)",
    "-webkit-mask-image:linear-gradient",
]:
    check(token in section[1], "missing style or fallback " + token)

html = (STUDIO / "assets/index.html").read_text(encoding="utf-8")
packed = extract(html)
check(packed is not None, "UI is not packed")
check(html.index(packed["header"]) < html.index("</head>"), "CSS must decode before the body")
for token in ["eval(", "new Function", "DecompressionStream"]:
    check(token not in packed["header"].split("w=", 1)[0], "unexpected decoder evaluation")
decoder = packed["script"][packed["script"].rfind(");delete s._uiNextDecode;"):]
check("eval(" not in decoder and "Function(" not in decoder, "decoder evaluates code")
check('createElement(\'script\')' in decoder, "runtime is not a regular script")


def asset(r):
    f = r.request.url.split(".invalid/")[-1]
    p = STUDIO / "assets" / f
    if not p.is_file():
        return r.fulfill(status=404, body="")
    ct = {"html": "text/html; charset=UTF-8", "js": "text/javascript", "mjs": "text/javascript"}.get(
        p.suffix[1:], "application/octet-stream")
    r.fulfill(body=p.read_bytes(), content_type=ct)


START = r"""(()=>{
 window.probe92={violations:[],body:null};
 document.addEventListener('securitypolicyviolation',e=>probe92.violations.push(e.violatedDirective));
 new MutationObserver((m,o)=>{if(document.body){
   const s=document.getElementById('uiNext');
   probe92.body={css:!!(s&&s.sheet&&s.sheet.cssRules.length),length:s?s.textContent.length:0};
   o.disconnect();
 }}).observe(document,{childList:true,subtree:true});
})();"""

FIELDS = r"""root=>{
 const q=document.querySelector(root);
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 return [...q.querySelectorAll('select:not(.nativeChoice348),textarea,input[type=text],input[type=number],input:not([type])')]
 .filter(visible).map(e=>{
   const c=getComputedStyle(e),r=e.getBoundingClientRect();
   return {id:e.id,height:r.height,radius:c.borderRadius,color:c.color,bg:c.backgroundColor,
     font:c.fontSize,left:r.left,right:r.right};
 });
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L9.2 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L9.2 runtime: chromium unavailable")
        return
    src = (STUDIO / "check348ui.py").read_text().splitlines()
    start = next(i for i, l in enumerate(src) if l.startswith(" cam=dict"))
    end = next(i for i, l in enumerate(src) if l.startswith(" def shotimg"))
    mock = next(l for l in src if l.startswith(' ev("""()=>{window.grades'))
    setup = "\n".join(l[1:] if l.startswith(" ") else l for l in [mock] + src[start:end])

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
                        ctx.add_init_script(START)
                        p = ctx.new_page()
                        p.set_default_timeout(15000)
                        p.on("pageerror", lambda e: errors.append(str(e)))
                        p.route("https://local.lut.invalid/**", asset)
                        p.goto("https://local.lut.invalid/index.html")
                        p.wait_for_function("window.init31&&!busy")
                        return p

                    p = new_page()
                    startup = p.evaluate("""()=>({...probe92,runtime:!!document.getElementById('uiNextRuntime'),
                       decoder:!!document.getElementById('uiNext')._uiNextDecode,
                       csp:[...document.querySelectorAll('meta[http-equiv]')].filter(e=>e.httpEquiv.toLowerCase()==='content-security-policy').map(e=>e.content)})""")
                    check(startup["body"] and startup["body"]["css"], f"{label} CSS missing when body starts {startup}")
                    check(startup["body"]["length"] == len(css.encode("utf-16-le")) // 2, f"{label} incomplete startup CSS")
                    check(startup["runtime"] and not startup["decoder"] and not startup["violations"],
                          f"{label} startup packing {startup}")

                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)

                    def click(sel, wait=300):
                        p.evaluate("s=>document.querySelector(s).click()", sel)
                        p.wait_for_timeout(wait)

                    def tab(name):
                        p.evaluate("n=>switchTab(n)", name)
                        p.wait_for_timeout(350)

                    expected_color = "rgb(20, 35, 46)" if theme == "light" else "rgb(245, 247, 248)"

                    def fields(root):
                        fs = p.evaluate(FIELDS, root)
                        check(fs, f"{label} no fields in {root}")
                        for f in fs:
                            check(f["height"] >= 40 and f["radius"] == "12px" and f["font"] == "13px",
                                  f"{label} {root} field {f}")
                            check(f["color"] == expected_color, f"{label} {root} field color {f}")
                            check(f["left"] >= 0 and f["right"] <= w, f"{label} {root} field outside viewport {f}")

                    for name in ["records", "filters", "export"]:
                        tab(name)
                        cards = p.evaluate("""n=>[...document.querySelectorAll('#'+n+'> .card')].filter(e=>e.getClientRects().length).map(e=>{
                          const c=getComputedStyle(e),next=e.nextElementSibling;
                          return {padding:c.padding,radius:c.borderRadius,gap:next&&next.classList.contains('card')?
                            next.getBoundingClientRect().top-e.getBoundingClientRect().bottom:null};})""", name)
                        check(cards, f"{label} {name} cards missing")
                        for c in cards:
                            check(c["padding"] == ("12px" if w <= 380 else "16px") and c["radius"] == "20px",
                                  f"{label} {name} card {c}")
                            check(c["gap"] is None or abs(c["gap"] - 12) < 1, f"{label} {name} card gap {c}")
                        heads = p.evaluate("""n=>[...document.querySelectorAll('#'+n+' h2,#'+n+' #image33>.line32>span')]
                          .filter(e=>e.getClientRects().length).map(e=>[e.textContent,getComputedStyle(e).fontSize])""", name)
                        check(heads and all(x[1] == "17px" for x in heads), f"{label} {name} headings {heads}")
                        check(p.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{label} {name} overflow")

                    tab("records")
                    fields("#records")
                    check(p.evaluate("getComputedStyle(document.querySelector('#save')).borderRadius") == "12px",
                          f"{label} primary button radius")
                    file = p.evaluate("""()=>{const e=document.querySelector('#projectImport');
                      const c=getComputedStyle(e,'::file-selector-button');
                      return {radius:c.borderRadius,color:c.color,bg:c.backgroundColor,height:e.getBoundingClientRect().height,
                        type:e.type,visible:!!e.getClientRects().length};}""")
                    check(file["type"] == "file" and file["visible"] and file["radius"] == "12px"
                          and file["height"] >= 36 and file["color"] == expected_color,
                          f"{label} project file input {file}")
                    with p.expect_file_chooser() as restore:
                        p.locator("#projectImport").click()
                    check(not restore.value.is_multiple(), f"{label} project restore chooser changed")

                    tab("export")
                    fields("#export")
                    before = p.locator("#size33").input_value()
                    options = p.locator("#size33 option").evaluate_all("os=>os.map(o=>o.value)")
                    if len(options) > 1:
                        alt = next(o for o in options if o != before)
                        p.select_option("#size33", alt)
                        check(p.locator("#size33").input_value() == alt, f"{label} export size selection")
                        p.select_option("#size33", before)
                    click("#png33")
                    check(p.locator("#png33").get_attribute("aria-pressed") == "true", f"{label} export format")
                    click("#jpg33")

                    tab("edit")
                    click("#openLab37", 500)
                    fields("#lab37")
                    lab = p.evaluate("""()=>{
                      const rows=[...document.querySelectorAll('#options37 .sel37')].map(e=>{
                        const a=e.getBoundingClientRect(),s=e.querySelector('select').getBoundingClientRect();
                        return {gap:a.right-s.right,width:s.width};});
                      return {rows,hint:getComputedStyle(document.querySelector('#proofHint37')).color,proof:getComputedStyle(document.querySelector('#proofLab37')).filter};
                    }""")
                    check(lab["rows"] and all(abs(r["gap"]) <= 1 and r["width"] > 180 for r in lab["rows"]),
                          f"{label} darkroom selects {lab}")
                    check(lab["hint"] in ["rgb(250, 250, 250)", "rgb(255, 255, 255)"], f"{label} photo overlay {lab}")

                    click("#tab37_1")
                    ranges = p.evaluate("""()=>[...document.querySelectorAll('#options37 .range37 label')].map(e=>({
                      text:e.textContent,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))""")
                    check(ranges and all(r["width"] >= 80 for r in ranges), f"{label} darkroom labels {ranges}")
                    click("#tab37_2")
                    summary = p.locator("#options37 details > summary").first
                    summary.scroll_into_view_if_needed()
                    summary.click()
                    p.wait_for_timeout(250)
                    disc = p.evaluate("""()=>{const d=document.querySelector('#options37 details'),s=d.querySelector('summary');
                      const a=d.getBoundingClientRect(),c=s.nextElementSibling.getBoundingClientRect();
                      return {open:d.open,height:s.getBoundingClientRect().height,left:c.left-a.left,right:a.right-c.right,
                        radius:getComputedStyle(d).borderRadius};}""")
                    check(disc["open"] and disc["height"] >= 44 and disc["radius"] == "14px"
                          and disc["left"] >= 12 and disc["right"] >= 12, f"{label} disclosure {disc}")
                    summary.click()
                    check(not p.evaluate("document.querySelector('#options37 details').open"), f"{label} disclosure did not close")
                    click("#tab37_5")
                    fields("#lab37")
                    p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")

                    tab("edit")
                    click("#goedit")
                    click("#cat75_1")
                    click("#cmd75_1_2", 400)
                    if not p.evaluate("document.querySelector('main .right').getBoundingClientRect().height>100"):
                        click("#fold61", 400)
                    if p.evaluate("!document.querySelector('#rail75').hidden"):
                        click("#cat75_1", 350)
                    for state in ["initial", "middle", "bottom", "rail"]:
                        if state == "rail" and p.evaluate("document.querySelector('#rail75').hidden"):
                            click("#cat75_1", 350)
                        m = p.evaluate("""state=>{
                          const r=document.querySelector('main .right'),x=document.querySelector('#fx24'),row=x.closest('div.row');
                          if(state==='initial')r.scrollTop=0;
                          if(state==='middle')r.scrollTop=40;
                          if(state==='bottom')r.scrollTop=r.scrollHeight;
                          if(state==='rail'){
                            const a=row.getBoundingClientRect(),b=r.getBoundingClientRect();
                            r.scrollTop+=a.top-(b.top+100);
                          }
                          const d=document.querySelector('#dock32').getBoundingClientRect(),rail=document.querySelector('#rail75');
                          const limit=state==='rail'&&!rail.hidden?rail.getBoundingClientRect().top:d.top;
                          const values=[...row.querySelectorAll('input,button')].map(e=>{
                            const a=e.getBoundingClientRect(),hit=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2);
                            return {id:e.id,top:a.top,bottom:a.bottom,hit:!!hit&&(hit===e||e.closest('label')?.contains(hit))};
                          });
                          const c=document.querySelector('#freeCanvas24').getBoundingClientRect();
                          return {values,limit,rowTop:row.getBoundingClientRect().top,rowBottom:row.getBoundingClientRect().bottom,
                            drawer:r.getBoundingClientRect().top,ratio:c.width/c.height,rail:!rail.hidden};
                        }""", state)
                        p.wait_for_timeout(100)
                        if state == "initial" or state == "middle":
                            check(m["rowBottom"] <= m["limit"] + .5, f"{label} {state} curve input behind dock {m}")
                            check(all(v["hit"] for v in m["values"] if not p.evaluate(
                                "id=>{const e=document.getElementById(id);return !!e&&e.disabled}", v["id"])),
                                  f"{label} {state} curve input obstructed {m}")
                        if state == "initial":
                            check(abs(m["ratio"] - 480 / 270) < .03, f"{label} curve ratio {m}")
                        if state == "bottom":
                            last = p.evaluate("""()=>{const r=document.querySelector('main .right');
                              return {last:document.querySelector('#edit>.card').getBoundingClientRect().bottom,
                                dock:document.querySelector('#dock32').getBoundingClientRect().top,scroll:r.scrollLeft};}""")
                            check(last["last"] <= last["dock"] + 1 and last["scroll"] == 0,
                                  f"{label} curve bottom {last}")
                        if state == "rail":
                            check(m["rail"] and m["rowBottom"] <= m["limit"], f"{label} curve rail clearance {m}")
                            click("#cat75_1", 350)

                    tab("records")
                    p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                    p.wait_for_timeout(300)
                    restored = p.evaluate("""()=>({ui:document.documentElement.classList.contains('uiNext'),
                      radius:getComputedStyle(document.querySelector('#projectImport'),'::-webkit-file-upload-button').borderRadius})""")
                    check(not restored["ui"], f"{label} original appearance not restored {restored}")
                    p.context.close()

                    p = new_page()
                    ev = p.evaluate
                    exec(compile(setup, str(STUDIO / "check348ui.py"), "exec"), {"p": p, "ev": ev})
                    dims = p.evaluate("""()=>['#stage344','#fire344'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    check(dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]), f"{label} camera dimensions {dims}")
                    p.locator("#deck344").get_by_role("button", name="风格", exact=True).first.click()
                    p.wait_for_timeout(450)
                    for position in ["start", "middle", "end"]:
                        m = p.evaluate("""pos=>{const e=document.querySelector('#tray344 .sectionIndex348');
                          e.scrollLeft=pos==='start'?0:pos==='middle'?100:e.scrollWidth;
                          const a=e.getBoundingClientRect(),first=e.firstElementChild.getBoundingClientRect(),
                            last=e.lastElementChild.getBoundingClientRect(),c=getComputedStyle(e),tray=e.parentElement.getBoundingClientRect();
                          return {scroll:e.scrollLeft,left:a.left,right:a.right,first:first.left,last:last.right,
                            trayLeft:tray.left,trayRight:tray.right,mask:c.webkitMaskImage,
                            colors:[...e.children].map(b=>getComputedStyle(b).color),
                            ys:[...e.children].map(b=>Math.round(b.getBoundingClientRect().top)),
                            trayBg:getComputedStyle(e.parentElement).backgroundColor};}""", position)
                        check("linear-gradient" in m["mask"], f"{label} camera edge fade missing {m}")
                        check(m["left"] >= m["trayLeft"] - 1 and m["right"] <= m["trayRight"] + 1,
                              f"{label} camera tabs outside tray {m}")
                        check(len(set(m["ys"])) == 1, f"{label} camera tabs wrap {m}")
                        check(all(c == "rgb(245, 247, 248)" for c in m["colors"]), f"{label} camera colors {m}")
                        if position == "start":
                            check(m["first"] >= m["left"] + 11, f"{label} first camera tab faded {m}")
                        if position == "end":
                            check(m["scroll"] > 0 and m["last"] <= m["right"] - 11, f"{label} last camera tab faded {m}")
                    p.locator("#tray344 .sectionIndex348 button").last.click()
                    p.wait_for_timeout(300)
                    check(p.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{label} camera overflow")
                    check(not errors, f"{label} page errors {errors}")
                    print("PASS L9.2", label, flush=True)
                    p.context.close()
        finally:
            b.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l92")
