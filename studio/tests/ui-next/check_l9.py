"""L9.1 and L9.2: lossless generated UI, editor header clearance, layer popup and description wrapping."""
from pathlib import Path
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path.insert(0, str(STUDIO))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ui_pack import bundle_size, extract, pack, unpack_html


def check(ok, message):
    if not ok:
        raise SystemExit("FAIL L9 " + str(message))


files = ["ui-next.css", "ui-next.js", "camera-ui-next.js"]
texts = [(STUDIO / f).read_text(encoding="utf-8") for f in files]
html = (STUDIO / "assets/index.html").read_text(encoding="utf-8")
data = extract(html)
check(data is not None, "generated UI is not packed")
size = bundle_size(STUDIO)
check(size < 100000, f"generated bundle budget {size}")
check(data["css"] == texts[0], "generated CSS differs from source")
check(data["js"] == texts[1] + "\n" + texts[2] + "\n", "generated scripts differ from source")
check(all(f not in html[html.index('<style id="uiNext"'):html.index("<!-- /uiNextCssPack -->")]
          for f in ["eval(", "new Function"]), "unexpected code evaluation")
check(":has(" not in texts[0], "legacy selector compatibility")
for value in ["--ui-edit8:48vh", "--ui-edit8:48dvh", "max-height:calc(48vh - 16px)", "max-height:calc(48dvh - 16px)"]:
    check(value in texts[0], "missing viewport fallback " + value)

special_css = "/* quote ' double \" </style> <tag> & */" + "".join([".example-long-class{color:red;}" ] * 5)
special_js = """(()=>{window.uiPackProbe="</script><!-- & \\u2028 中文";})();"""
special_cam = """;(()=>{window.uiPackCamera=true;})();\n"""
h1, j1 = pack(special_css, special_js, special_cam)
roundtrip = extract(h1 + j1)
check(roundtrip["css"] == special_css and roundtrip["js"] == special_js + "\n" + special_cam + "\n", "special character round trip")
check(h1.count("</style>") == 1 and h1.count("</script>") == 1 and "</script>" not in j1, "HTML escaping")
check(pack(special_css, special_js, special_cam) == (h1, j1), "packing is not deterministic")


def asset(r):
    f = r.request.url.split(".invalid/")[-1]
    p = STUDIO / "assets" / f
    if not p.is_file():
        return r.fulfill(status=404, body="")
    ct = {"html": "text/html; charset=UTF-8", "js": "text/javascript", "mjs": "text/javascript"}.get(
        p.suffix[1:], "application/octet-stream")
    r.fulfill(body=p.read_bytes(), content_type=ct)


MEASURE = r"""()=>{
 const q=s=>document.querySelector(s);
 const R=s=>{const e=q(s);if(!e)return null;const r=e.getBoundingClientRect();
   return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height}};
 const stage=R('#stage'),layer=q('#layers40'),lr=layer.getBoundingClientRect();
 const hit=document.elementFromPoint(lr.left+lr.width/2,lr.top+lr.height/2);
 const photoHeight=sourceHeight25*view25.scale;
 return {
  header:R('header'),stage,floater:R('#floater32'),panel:R('#panel40'),dock:R('#dock32'),drawer:R('main .right'),
  headerBg:getComputedStyle(q('header')).backgroundColor,
  photoTop:stage.top+(stage.height-photoHeight)/2+view25.panY,
  photoBottom:stage.top+(stage.height+photoHeight)/2+view25.panY,
  panelHidden:q('#panel40').hidden,
  layerHit:!!hit&&(hit===layer||layer.contains(hit)),
  overflow:document.documentElement.scrollWidth-innerWidth,
  tools:document.documentElement.classList.contains('uiNext-tools'),
  light:document.documentElement.classList.contains('uiNext-milk')
 };
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L9 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L9 runtime: chromium unavailable")
        return
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    label = f"{w}x{h} {theme}"
                    ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True)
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
                    check(p.evaluate("document.getElementById('uiNext').textContent") == texts[0], label + " runtime CSS")
                    check(p.evaluate("!!(window.uiNext&&window.cameraUiNext)"), label + " runtime scripts")
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(500)

                    def click(sel, wait=300):
                        p.evaluate("s=>document.querySelector(s).click()", sel)
                        p.wait_for_timeout(wait)

                    click("#cat75_1")
                    click("#cmd75_1_3")
                    for name in ["hsl", "curve", "wheel"]:
                        click(f"#editTabs [data-edit={name}]", 500)
                        m = p.evaluate(MEASURE)
                        check(m["light"] == (theme == "light"), f"{label} theme {m}")
                        check(abs(m["stage"]["top"] - m["header"]["bottom"]) <= 1, f"{label} {name} header separation {m}")
                        check(m["photoTop"] >= m["header"]["bottom"] - 1, f"{label} {name} photo under header {m}")
                        check(m["photoBottom"] <= m["stage"]["bottom"] + 1, f"{label} {name} photo clipped {m}")
                        expected = "rgb(244, 247, 250)" if theme == "light" else "rgb(16, 20, 25)"
                        check(m["headerBg"] == expected, f"{label} header background {m}")
                        check(abs(m["drawer"]["height"] - h * .48) < 1.5, f"{label} drawer changed {m}")
                        check(m["overflow"] <= 0, f"{label} overflow")

                    click("#editTabs [data-edit=hsl]", 500)
                    p.locator("#layers40").tap()
                    p.wait_for_timeout(450)
                    for side in ["right", "left"]:
                        m = p.evaluate(MEASURE)
                        check(not m["panelHidden"], f"{label} {side} layer panel not open")
                        check(m["panel"]["top"] >= m["floater"]["bottom"] + 7, f"{label} {side} layer/toolbar gap {m}")
                        check(m["panel"]["bottom"] <= m["dock"]["top"] - 7, f"{label} {side} layer/dock gap {m}")
                        check(m["panel"]["left"] >= 0 and m["panel"]["right"] <= w, f"{label} layer outside viewport {m}")
                        check(m["layerHit"], f"{label} {side} layer button obstructed {m}")
                        check(p.evaluate("()=>{const e=document.querySelector('#panel40');return e.scrollHeight<=e.clientHeight+1}"),
                              f"{label} {side} default layer panel requires scrolling")
                        if side == "right":
                            check(abs(w - m["panel"]["right"] - 9) <= 2 or m["panel"]["right"] > w / 2,
                                  f"{label} right layer position {m}")
                            click("#side40", 450)
                        else:
                            check(m["panel"]["left"] <= 12, f"{label} left layer position {m}")
                    click("#side40", 400)
                    p.locator("#layers40").tap()
                    p.wait_for_timeout(400)
                    check(p.evaluate("document.querySelector('#panel40').hidden"), label + " layer button did not close panel")

                    click("#cat75_0")
                    click("#cmd75_0_1", 500)
                    descriptions = p.evaluate(r"""()=>{
                      document.querySelector('#blurBox65').showModal();
                      return ['#tip71','#blurBox65>p'].map(s=>{
                        const e=document.querySelector(s),d=e.closest('dialog');
                        const lines=[...e.querySelectorAll('.uiNextSentence')].map(x=>{
                          const r=document.createRange();r.selectNodeContents(x);
                          return {text:x.textContent,rects:[...r.getClientRects()].map(v=>Math.round(v.top))};
                        });
                        return {s,open:d.open,text:e.textContent,width:e.getBoundingClientRect().width,
                          height:e.getBoundingClientRect().height,font:getComputedStyle(e).fontSize,lines};
                      });
                    }""")
                    for d in descriptions:
                        check(d["open"] and len(d["lines"]) >= 2, f"{label} description grouping {d}")
                        check("".join(x["text"] for x in d["lines"]) == d["text"], f"{label} description text changed {d}")
                        check(d["font"] == "13px", f"{label} description font {d}")
                        for line in d["lines"]:
                            check(line["text"].endswith("。") and len(set(line["rects"])) <= 2,
                                  f"{label} broken sentence {d}")
                    if w == 360:
                        check(abs(descriptions[1]["height"] - 20) <= 1, f"{label} feather description wraps {descriptions[1]}")

                    p.evaluate("""()=>{document.querySelector('#tip71').textContent='中性色样本不足，已保留之前的颜色。';
                      document.querySelector('#tip71').classList.add('probe9');}""")
                    p.wait_for_timeout(200)
                    check(p.evaluate("document.querySelector('#tip71').textContent") == "中性色样本不足，已保留之前的颜色。",
                          label + " dynamic description changed")
                    p.evaluate("""()=>document.querySelector('#tip71').textContent='拖角缩放，双指旋转缩放。点「等比」可解锁宽高。仅预览原片与当前素材。'""")
                    p.wait_for_timeout(200)
                    check(p.evaluate("document.querySelectorAll('#tip71>.uiNextSentence').length") == 3,
                          label + " updated description not regrouped")
                    p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")

                    click("#fold61", 500)
                    m = p.evaluate(MEASURE)
                    check(not m["tools"] and m["stage"]["top"] == 0, f"{label} folded layout not restored {m}")
                    click("#fold61", 500)

                    p.set_viewport_size({"width": 780, "height": 360})
                    p.wait_for_timeout(500)
                    m = p.evaluate(MEASURE)
                    check(m["stage"]["top"] == 0, f"{label} landscape layout changed {m}")
                    p.set_viewport_size({"width": w, "height": h})
                    p.wait_for_timeout(500)

                    p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                    p.wait_for_timeout(500)
                    m = p.evaluate(MEASURE)
                    check(m["stage"]["top"] == 0 and not m["tools"], f"{label} original layout not restored {m}")
                    check(p.evaluate("document.querySelectorAll('.uiNextSentence').length") == 0,
                          label + " original description markup not restored")
                    check(not errors, f"{label} page errors {errors}")
                    print("PASS L9.1", label, flush=True)
                    ctx.close()
        finally:
            b.close()


if __name__ == "__main__":
    runtime()
    import runpy
    l92 = runpy.run_path(str(Path(__file__).resolve().parent / "check_l92.py"))
    l92["runtime"]()
    print("PASS check_l92")
    l93 = runpy.run_path(str(Path(__file__).resolve().parent / "check_l93.py"))
    l93["runtime"]()
    print("PASS check_l93")
    print("PASS check_l9", size, "generated bytes")
