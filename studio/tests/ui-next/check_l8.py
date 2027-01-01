#!/usr/bin/env python3
"""L8.1: usable editor panel height, natural curve proportions, floating rail clearance."""
from pathlib import Path
import os

ROOT=Path(__file__).resolve().parents[3]
STUDIO=ROOT/"studio"

def check(ok,msg):
    if not ok:
        raise SystemExit("FAIL L8 "+str(msg))

files=["ui-next.css","ui-next.js","camera-ui-next.js"]
texts=[(STUDIO/f).read_text(encoding="utf-8") for f in files]
css=texts[0]
html=(STUDIO/"assets/index.html").read_text(encoding="utf-8")
size=sum((STUDIO/f).stat().st_size for f in files)
check(size<=92*1024 and size<100000,f"bundle budget {size}")
for f,t in zip(files,texts):
    check(t.strip() in html,f"assembled {f} is current")
for a,b in [("--ui-edit8:48vh","--ui-edit8:48dvh"),("--ui-curve41:41vh","--ui-curve41:41dvh")]:
    check(a in css and b in css and css.index(a)<css.index(b),"viewport fallback "+a)
check("@media(orientation:portrait){" in css and ":has(" not in css,"portrait scope and legacy selectors")
check("--ui-radius:" not in css and "--ui-inset:" not in css and "--ui-capsule:" not in css,"duplicate radius tokens remain")

def asset(r):
    f=r.request.url.split(".invalid/")[-1]
    p=STUDIO/"assets"/f
    if not p.is_file():return r.fulfill(status=404,body="")
    ct={"html":"text/html; charset=UTF-8","js":"text/javascript","mjs":"text/javascript"}.get(p.suffix[1:],"application/octet-stream")
    r.fulfill(body=p.read_bytes(),content_type=ct)

MEASURE=r"""()=>{
 const R=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height}};
 const right=document.querySelector('main .right');
 return {drawer:R('main .right'),stage:R('#stage'),dock:R('#dock32'),curve:R('#freeCanvas24'),grade:R('#gradeCanvas24'),
 rail:R('#rail75'),railOpen:!document.querySelector('#rail75').hidden,hsl:[...document.querySelectorAll('#hslParams .param')].map(e=>e.getBoundingClientRect().bottom),
 light:document.documentElement.classList.contains('uiNext-milk'),railBg:getComputedStyle(document.querySelector('#rail75')).backgroundColor,
 scrollHeight:right.scrollHeight,clientHeight:right.clientHeight,padding:parseFloat(getComputedStyle(right).paddingBottom),
 overflow:document.documentElement.scrollWidth-innerWidth,state:{...document.body.dataset},body:document.body.className};
}"""

def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L8 runtime: playwright unavailable");return
    chrome=os.getenv("CHROME") or next((p for p in ["/usr/bin/google-chrome","/tmp/chromium"] if Path(p).exists()),None)
    if not chrome:
        print("SKIP L8 runtime: chromium unavailable");return
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=chrome,args=["--no-sandbox","--disable-gpu"])
        try:
            for w,h in [(390,844),(360,800)]:
                for theme in ["dark","light"]:
                    label=f"{w}x{h} {theme}"
                    ctx=b.new_context(viewport={"width":w,"height":h},is_mobile=True,has_touch=True)
                    hour=12 if theme=="light" else 23
                    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                    class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}static now(){return t+O.now()-s}}
                    window.Date=D;})()"""%hour)
                    p=ctx.new_page();p.set_default_timeout(15000)
                    errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
                    p.route("https://local.lut.invalid/**",asset)
                    p.goto("https://local.lut.invalid/index.html")
                    p.wait_for_function("window.init31&&!busy")
                    with p.expect_file_chooser() as fc:p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO/"sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy");p.wait_for_timeout(500)

                    def click(sel,wait=220):
                        p.evaluate("s=>document.querySelector(s).click()",sel)
                        p.wait_for_timeout(wait)
                    def rail(opened):
                        isopen=p.evaluate("!document.querySelector('#rail75').hidden")
                        if isopen!=opened:click("#cat75_1",350)
                    def panel(name,opened=False):
                        if p.evaluate("document.body.dataset.tab23")!="edit":click("#goedit")
                        p.evaluate("document.querySelector('#dock32').scrollLeft=0")
                        if p.evaluate("document.body.dataset.tool32")!="edit":
                            click("#cat75_1")
                            click("#cmd75_1_2")
                        if p.evaluate("document.body.dataset.drawer61")=="closed":click("#fold61")
                        click(f"#editTabs [data-edit={name}]",350)
                        rail(opened)
                        p.evaluate("document.querySelector('main .right').scrollTop=0")
                        p.wait_for_timeout(250)
                        return p.evaluate(MEASURE)

                    for name in ["curve","hsl","wheel","node","gradeLayer27"]:
                        m=panel(name)
                        check(m["light"]==(theme=="light"),f"{label} theme mismatch")
                        check(abs(m["drawer"]["height"]-h*.48)<1.5,f"{label} {name} expanded height {m['drawer']}")
                        check(m["stage"]["height"]>=h*.36,f"{label} {name} preview too small {m['stage']}")
                        check(m["overflow"]<=0,f"{label} {name} horizontal overflow")
                        if name=="curve":
                            c=m["curve"]
                            check(abs(c["width"]/c["height"]-480/270)<.03,f"{label} curve ratio {c}")
                            check(c["bottom"]<=m["dock"]["top"]-7,f"{label} curve/dock gap {m}")
                        if name=="hsl":
                            check(len(m["hsl"])>=3 and max(m["hsl"][:3])<=m["dock"]["top"],f"{label} HSL rows hidden {m['hsl']}")
                        if name=="wheel":
                            check(m["grade"]["bottom"]<=m["dock"]["top"],f"{label} color wheel hidden {m['grade']}")

                    m=panel("curve",True)
                    check(m["railOpen"],f"{label} floating rail did not open")
                    check(abs(m["drawer"]["height"]-(h*.48+56))<1.5,f"{label} rail expansion {m}")
                    check(m["curve"]["bottom"]<=m["rail"]["top"]-8,f"{label} rail covers curve {m}")
                    expected="rgb(244, 247, 250)" if theme=="light" else "rgb(20, 32, 42)"
                    check(m["railBg"]==expected,f"{label} rail background {m['railBg']}")
                    p.evaluate("()=>{const r=document.querySelector('main .right');r.scrollTop=r.scrollHeight}")
                    p.wait_for_timeout(150)
                    bottom=p.evaluate("""()=>({last:document.querySelector('#edit>.card').getBoundingClientRect().bottom,rail:document.querySelector('#rail75').getBoundingClientRect().top})""")
                    check(bottom["last"]<=bottom["rail"]-7,f"{label} final content hidden by rail {bottom}")
                    m=panel("curve",False)
                    check(abs(m["drawer"]["height"]-h*.48)<1.5,f"{label} drawer did not restore after closing rail")

                    for name in ["basic","color"]:
                        m=panel(name)
                        check(abs(m["drawer"]["height"]-109)<1.5,f"{label} compact {name} changed {m}")

                    panel("hsl")
                    click("#togglePro23")
                    m=panel("basic")
                    check(abs(m["drawer"]["height"]-h*.48)<1.5,f"{label} all parameters height {m}")
                    click("#togglePro23")

                    for tool,sel,height in [("film","#gofilm",280),("layers","#golayers",224),("mask","#gomask",312)]:
                        click(sel,450)
                        m=p.evaluate(MEASURE)
                        check(m["state"].get("tool32")==tool,f"{label} {tool} not selected {m['state']}")
                        check(abs(m["drawer"]["height"]-height)<1.5,f"{label} {tool} height {m['drawer']}")
                        if tool in ("film","mask"):
                            check(m["scrollHeight"]<=m["clientHeight"]+1,f"{label} {tool} content clipped {m}")

                    panel("curve")
                    click("#fold61",400)
                    check(p.evaluate(MEASURE)["drawer"]["height"]==0,f"{label} folded drawer visible")
                    click("#fold61",400)
                    check(abs(p.evaluate(MEASURE)["drawer"]["height"]-h*.48)<1.5,f"{label} unfold failed")

                    legacy=p.evaluate("""()=>{const H=document.documentElement;H.style.setProperty('--ui-edit8','48vh');
                      const v=document.querySelector('main .right').getBoundingClientRect().height;
                      H.style.removeProperty('--ui-edit8');return v}""")
                    check(abs(legacy-h*.48)<1.5,f"{label} vh fallback")

                    p.set_viewport_size({"width":780,"height":360});p.wait_for_timeout(500)
                    land=p.evaluate(MEASURE)
                    check(abs(land["drawer"]["height"]-360*.41)<1.5,f"{label} landscape curve layout {land['drawer']}")
                    p.set_viewport_size({"width":w,"height":h});p.wait_for_timeout(500)

                    p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                    p.wait_for_timeout(400)
                    original=p.evaluate(MEASURE)
                    check(not p.evaluate("document.documentElement.classList.contains('uiNext')"),f"{label} original restore")
                    check(original["drawer"]["height"]<h*.44,f"{label} original drawer changed {original['drawer']}")
                    check(not errors,f"{label} page errors {errors}")
                    print("PASS L8.1",label)
                    ctx.close()
        finally:
            b.close()

if __name__=="__main__":
    runtime()
    print(f"PASS L8 ({size} bytes)")
