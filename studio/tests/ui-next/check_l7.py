#!/usr/bin/env python3
"""L7.1: actual light theme, album contrast, HSL labels, legacy visibility fallback and original appearance."""
from pathlib import Path
import os, re

ROOT=Path(__file__).resolve().parents[3]
STUDIO=ROOT/"studio"

def check(ok,msg):
    if not ok:
        raise SystemExit("FAIL L7 "+msg)

def asset(r):
    f=r.request.url.split(".invalid/")[-1]
    p=STUDIO/"assets"/f
    if not p.is_file():
        return r.fulfill(status=404,body="")
    ct={"html":"text/html; charset=UTF-8","js":"text/javascript","mjs":"text/javascript"}.get(p.suffix[1:],"application/octet-stream")
    r.fulfill(body=p.read_bytes(),content_type=ct)

CONTRAST=r"""(sels)=>sels.map(sel=>{
 const e=document.querySelector(sel);
 if(!e)return {sel,missing:true};
 const parse=c=>{const m=c.match(/[\d.]+/g)||[];return m.map(Number)};
 let layers=[],bg=[255,255,255];
 for(let n=e;n&&n.nodeType===1;n=n.parentElement){
   const c=parse(getComputedStyle(n).backgroundColor);
   const a=c.length>3?c[3]:1;
   if(c.length&&a>0){layers.push([c[0],c[1],c[2],a]);if(a>=.99)break;}
 }
 for(const c of layers.reverse())bg=bg.map((v,i)=>c[i]*c[3]+v*(1-c[3]));
 const fg=parse(getComputedStyle(e).color);
 const a=fg.length>3?fg[3]:1;
 const f=bg.map((v,i)=>fg[i]*a+v*(1-a));
 const lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const x=lum(f),y=lum(bg);
 return {sel,ratio:+((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};
})"""

def main():
    css=(STUDIO/"ui-next.css").read_text()
    js=(STUDIO/"ui-next.js").read_text()
    html=(STUDIO/"assets/index.html").read_text()
    size=sum((STUDIO/f).stat().st_size for f in ["ui-next.css","ui-next.js","camera-ui-next.js"])
    check(size<=88*1024,f"bundle {size} exceeds 88 KiB")
    check(css.strip() in html,"assembled CSS is stale")
    check(js.strip() in html,"assembled JS is stale")
    check(not re.search(r":is\([^)]*#dock32::before",css),"dock pseudo-element cannot match inside :is()")
    check("function revealBox" in js,"shared reveal helper missing")

    try:
        from playwright.sync_api import sync_playwright
    except Exception:
        print("SKIP L7 runtime: playwright unavailable");return
    chrome=os.getenv("CHROME","/tmp/chromium")
    if not Path(chrome).exists():
        print("SKIP L7 runtime: chromium unavailable");return

    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=chrome,args=["--no-sandbox","--disable-gpu"])
        for w,h in [(390,844),(360,800)]:
          for theme in ["dark","light"]:
            ctx=b.new_context(viewport={"width":w,"height":h},is_mobile=True,has_touch=True,color_scheme=theme)
            ctx.add_init_script("Date.prototype.getHours=()=>12;Date.prototype.getMinutes=()=>0;")
            p=ctx.new_page()
            p.set_default_timeout(15000)
            errors=[]
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.route("https://local.lut.invalid/**",asset)
            p.goto("https://local.lut.invalid/index.html")
            p.wait_for_function("window.init31 && !busy")
            p.wait_for_timeout(250)

            def click(sel):
                p.evaluate("s=>document.querySelector(s).click()",sel)
                p.wait_for_timeout(300)

            def colors(sels):
                vals=p.evaluate(CONTRAST,sels)
                bad=[v for v in vals if v.get("missing") or v.get("ratio",0)<4.5]
                check(not bad,f"{w} {theme} contrast {bad}")

            actual=p.evaluate("document.documentElement.classList.contains('uiNext-milk')")
            check(actual==(theme=="light"),f"{w} {theme}: unexpected theme")
            if theme=="light":
                colors(["#title61 span","#note61 summary","#motion37"])
                click("#more32")
                colors(["#sheet32 strong",".menuGrid32 button span"])
                p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
                click("#gofilters")
                colors(["#filters h2","#libraryImport","#libraryStatus","#libraryGrid .empty36"])
                click("#gorecords")
                colors(["#records h2","#noteLink32 span","#backup","#storageInfo","#projectName","#records .filebox"])
                click("#gohome")

            with p.expect_file_chooser() as fc:
                p.locator("#batch34").click()
            fc.value.set_files([str(STUDIO/"sample.jpg")])
            p.wait_for_function("sourceBitmap25 && !busy")
            p.wait_for_timeout(500)

            click("#albumBtn34")
            colors(["#choose35 span","#append35 span"])
            if theme=="light":
                colors(["#atop34 strong","#atop34 small","#adesc34"])
            p.evaluate("document.getElementById('album34').close()")
            p.wait_for_timeout(250)

            if p.evaluate("""()=>{const e=document.querySelector('main .right');return !e||e.getBoundingClientRect().height<100}"""):
                click("#fold61")
            click("#fold61") if p.evaluate("document.body.classList.contains('fold61')") else None
            if not p.evaluate("!!document.querySelector('#editTabs') && document.querySelector('#editTabs').getBoundingClientRect().height>0"):
                click("#fold61")
            click("#editTabs [data-edit=hsl]")
            hsl=p.evaluate("""()=>[...document.querySelectorAll('#hslParams .param')].map(r=>{
              const l=r.querySelector('label'),e=r.querySelector('.param-eye26');
              const lr=l.getBoundingClientRect(),er=e.getBoundingClientRect();
              return {text:l.textContent,sw:l.scrollWidth,cw:l.clientWidth,right:lr.right,eye:er.left,h:r.getBoundingClientRect().height};
            })""")
            check(hsl and all(x["sw"]<=x["cw"]+1 and x["right"]<=x["eye"]+1 and x["h"]<=48 for x in hsl),f"{w} {theme} HSL labels {hsl}")

            if theme=="light":
                for ident,sels in [
                    ("choose43",["#choose43 .bar43 strong","#black43 span"]),
                    ("opts43",["#penName43","#opts43 .caption43"]),
                    ("review44",["#title44","#help44"]),
                    ("node69",["#node69 .title69 strong","#local69"]),
                ]:
                    p.evaluate("id=>document.getElementById(id).showModal()",ident)
                    p.wait_for_timeout(300)
                    colors(sels)
                    p.evaluate("id=>document.getElementById(id).close()",ident)
                    p.wait_for_timeout(250)

            if theme=="light":
                colors(["#jpg33 strong","#jpg33 small","#png33 strong","#png33 small","#webp33 strong","#ai36"])
                lut=p.evaluate("""()=>[...document.querySelectorAll('#strip32 button span')].map(e=>getComputedStyle(e).color)""")
                check(all(c=="rgb(255, 255, 255)" for c in lut),f"{w} {theme} LUT labels {lut}")

            click("#editTabs [data-edit=curve]")
            fallback=p.evaluate("""()=>{
              const H=document.documentElement,c=document.getElementById('freeCanvas24');
              const expected=H.style.getPropertyValue('--ui-curve-h');
              const desc=Object.getOwnPropertyDescriptor(Element.prototype,'checkVisibility');
              try{
                Object.defineProperty(Element.prototype,'checkVisibility',{configurable:true,writable:true,value:undefined});
                H.style.removeProperty('--ui-curve-h');
                window.uiNext.apply();
                return {expected,actual:H.style.getPropertyValue('--ui-curve-h')};
              }finally{
                if(desc)Object.defineProperty(Element.prototype,'checkVisibility',desc);
                else delete Element.prototype.checkVisibility;
                window.uiNext.apply();
              }
            }""")
            check(fallback["actual"] and abs(float(fallback["actual"].replace("px",""))-float((fallback["expected"] or "0px").replace("px","")))<=1,
                  f"{w} {theme} curve visibility fallback {fallback}")

            # Original appearance must leave the presentation layer completely.
            p.evaluate("""()=>{const s=document.querySelector('#settings345 [name=base]');s.value='off';s.dispatchEvent(new Event('change',{bubbles:true}));}""")
            p.wait_for_timeout(250)
            check(not p.evaluate("document.documentElement.classList.contains('uiNext')"),f"{w} {theme} original appearance not restored")
            check(not errors,f"{w} {theme} page errors {errors}")
            print(f"PASS L7.1 {w}x{h} {theme}: contrast, album, HSL, curve fallback, original appearance")
            ctx.close()
        b.close()
    print("ui-next bundle bytes",size)
    print("PASS check_l7")

if __name__=="__main__":
    main()
