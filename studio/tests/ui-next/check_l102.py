
"""L10.2: unified secondary headers, readable text, light darkroom and adaptive overlays."""
from pathlib import Path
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
        raise SystemExit("FAIL L10.2 " + str(message))


css = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
check("/* L10.2:" in css, "missing L10.2 styles")
section = css.split("/* L10.2:", 1)[1]
for token in [":has(", "container-type", "@container", "color-mix("]:
    check(token not in section, "unsupported legacy WebView selector or style " + token)
check("max-height:calc(100vh - 164px)!important" in section, "missing legacy viewport fallback")
size = bundle_size(STUDIO)
check(size < 100000, f"generated UI size {size}")

COMMON = r"""
window.t102={
 r:s=>{const e=typeof s==='string'?document.querySelector(s):s;if(!e)return null;
   const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}},
 lines:e=>{const out=[];const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let last=null;
   while(walk.nextNode()){const t=walk.currentNode;for(let i=0;i<t.length;i++){
     const range=document.createRange();range.setStart(t,i);range.setEnd(t,i+1);
     const rs=[...range.getClientRects()];if(!rs.length)continue;
     const y=rs[0].top+rs[0].height/2;
     if(last===null||Math.abs(y-last)>Math.max(8,rs[0].height*.6)){out.push('');last=y}
     out[out.length-1]+=t.data[i];}}
   return out;}
};
"""

HEADER = r"""()=>{
 const t=t102,h=document.querySelector('body>header');
 return {header:t.r(h),brand:t.r('#brand32 svg'),more:t.r('#more32 svg'),
 actions:[...h.querySelectorAll('.headerActions button')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none')
 .map(e=>{const r=t.r(e),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 return {id:e.id,...r,hit:!!hit&&(hit===e||e.contains(hit))}}),
 icons:[...h.querySelectorAll('#brand32 svg,.headerActions button svg')].filter(e=>e.getClientRects().length).map(t.r)};
}"""

LARGE = r"""root=>{
 const q=document.querySelector(root);if(!q)return;
 const nodes=[q,...q.querySelectorAll('*')].filter(e=>e.getClientRects().length&&!e.closest('svg')&&!e.hasAttribute('data-test-font'));
 const sizes=nodes.map(e=>parseFloat(getComputedStyle(e).fontSize));
 nodes.forEach((e,i)=>{e.setAttribute('data-test-font','');e.style.setProperty('font-size',sizes[i]*1.5+'px','important')});
}"""

RESET = r"""()=>{
 for(const e of document.querySelectorAll('[data-test-font]')){e.style.removeProperty('font-size');e.removeAttribute('data-test-font')}
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
}"""

PANEL = r"""sel=>{
 const q=document.querySelector(sel);if(!q)return null;
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&(!e.checkVisibility||e.checkVisibility());
 const a=t102.r(q);
 const items=[...q.querySelectorAll('button,select:not(.nativeChoice348),input:not([type=hidden]),textarea,output,.row40')]
 .filter(visible).map(e=>({name:e.id||e.className||e.tagName,text:e.textContent.trim().slice(0,30),...t102.r(e),
 scroll:e.scrollWidth,client:e.clientWidth}));
 return {open:q.tagName==='DIALOG'?q.open:!q.hidden,root:a,scroll:q.scrollWidth,client:q.clientWidth,
 items,outside:items.filter(e=>e.left<a.left-1||e.right>a.right+1),
 page:document.documentElement.scrollWidth-innerWidth,
 clipped:items.filter(e=>['up40','down40','dup40','del40','inv62','more40','pct40'].includes(e.name)&&e.scroll>e.client+1)};
}"""

CONTRAST = r"""()=>{
 const parse=s=>(s.match(/[\d.]+/g)||[]).map(Number);
 const bg=e=>{
   const c=parse(getComputedStyle(e).backgroundColor);
   if(c.length<4||c[3]===1)return c.slice(0,3);
   const p=e.parentElement?bg(e.parentElement):[255,255,255];
   return c.slice(0,3).map((v,i)=>v*c[3]+p[i]*(1-c[3]));
 };
 const lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)})
   .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const out={};
 for(const s of ['#note61','#text32','#note61>summary','#name32','#memo32','.memofoot32>small','#save32']){
   const e=document.querySelector(s),c=getComputedStyle(e),b=bg(e);
   out[s]={background:b,color:c.color,ratio:ratio(parse(c.color).slice(0,3),b)};
   if(e.matches('input,textarea'))out[s].placeholder=ratio(parse(getComputedStyle(e,'::placeholder').color).slice(0,3),b);
 }
 const d=document.querySelector('#dock32'),c=getComputedStyle(d);
 out.dock={background:c.backgroundColor,image:c.backgroundImage,shadow:c.boxShadow,
   mainShadow:getComputedStyle(document.querySelector('main')).boxShadow};
 return out;
}"""


def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L10.2 runtime: playwright unavailable")
        return
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP L10.2 runtime: chromium unavailable")
        return
    shots = os.getenv("L102_SHOTS")

    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    if os.getenv("L102_ONLY") and os.getenv("L102_ONLY") != f"{w}-{theme}":
                        continue
                    label = f"{w}x{h} {theme}"
                    errors = []

                    def new_page():
                        ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=True,
                                            has_touch=True, color_scheme=theme, device_scale_factor=1)
                        hour = 12 if theme == "light" else 23
                        ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
                         class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
                         static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
                        ctx.add_init_script("document.addEventListener('DOMContentLoaded',()=>{" + COMMON + "})")
                        p = ctx.new_page()
                        p.set_default_timeout(15000)
                        p.on("pageerror", lambda e: errors.append(str(e)))
                        p.route("https://local.lut.invalid/**", asset)
                        p.goto("https://local.lut.invalid/index.html")
                        p.wait_for_function("window.init31&&!busy")
                        return p

                    p = new_page()

                    def click(sel, wait=300):
                        p.evaluate("s=>{const e=document.querySelector(s);if(!e)throw Error('missing '+s);e.click()}", sel)
                        p.wait_for_timeout(wait)

                    def tab(name):
                        p.evaluate("""n=>{switchTab(n);document.querySelector('main .right').scrollTop=0}""", name)
                        p.wait_for_timeout(350)

                    def reset():
                        p.evaluate(RESET)
                        p.wait_for_timeout(150)

                    def cap(name):
                        if shots:
                            dest = Path(shots) / f"{w}-{theme}"
                            dest.mkdir(parents=True, exist_ok=True)
                            p.wait_for_timeout(250)
                            p.wait_for_function("""()=>document.getAnimations().every(a=>a.playState!=='running'||
                              a.effect?.getComputedTiming().iterations===Infinity)""")
                            p.screenshot(path=str(dest / f"{name}.png"))

                    check(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light"),
                          label + " unexpected theme")
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files([str(STUDIO / "sample.jpg")])
                    p.wait_for_function("sourceBitmap25&&!busy")
                    p.wait_for_timeout(400)

                    baseline = None
                    for name in ["home", "records", "filters", "assets", "export"]:
                        tab(name)
                        m = p.evaluate(HEADER)
                        hh = m["header"]
                        check(abs(hh["height"] - 58) <= 1, f"{label} {name} header height {m}")
                        check(abs(m["brand"]["left"] - 16) <= 1 and abs(w - m["more"]["right"] - 16) <= 1,
                              f"{label} {name} header icon alignment {m}")
                        center = hh["top"] + hh["height"] / 2
                        check(all(abs(i["width"] - 20) <= .5 and abs(i["height"] - 20) <= .5
                                  and abs(i["top"] + i["height"] / 2 - center) <= 1 for i in m["icons"]),
                              f"{label} {name} header vertical alignment {m}")
                        check(all(a["hit"] for a in m["actions"]), f"{label} {name} header action obstructed {m}")
                        position = [round(m["brand"]["left"], 1), round(m["brand"]["top"], 1),
                                    round(m["more"]["right"], 1), round(m["more"]["top"], 1)]
                        if baseline is None:
                            baseline = position
                        check(all(abs(a - c) <= 1 for a, c in zip(position, baseline)),
                              f"{label} {name} header differs between pages {position} {baseline}")
                        if name in ["records", "filters", "assets", "export"]:
                            cap(name)

                    tab("home")
                    p.evaluate("document.querySelector('#note61').open=true")
                    p.wait_for_timeout(250)
                    p.evaluate("document.querySelector('#note61').scrollIntoView({block:'center'})")
                    notes = p.evaluate(CONTRAST)
                    if theme == "light":
                        for s in ["#note61", "#text32", "#note61>summary", "#name32", "#memo32",
                                  ".memofoot32>small", "#save32"]:
                            check(min(notes[s]["background"]) >= 235 and notes[s]["ratio"] >= 4.5,
                                  f"{label} light note contrast {s}: {notes[s]}")
                            if "placeholder" in notes[s]:
                                check(notes[s]["placeholder"] >= 4.5, f"{label} note placeholder {notes[s]}")
                    else:
                        check(max(notes["#text32"]["background"]) < 80, f"{label} dark note changed {notes['#text32']}")
                    # L11.1 adds a light transition only below the Home content area.
                    expected_shadow = "none" if theme == "dark" else (
                        "rgb(224, 228, 230) 0px 12px 0px 0px, rgb(226, 230, 233) 0px 24px 0px 0px, "
                        "rgb(229, 233, 235) 0px 36px 0px 0px, rgb(231, 235, 238) 0px 48px 0px 0px, "
                        "rgb(234, 238, 240) 0px 60px 0px 0px, rgb(236, 240, 243) 0px 120px 0px 0px")
                    check(notes["dock"]["mainShadow"] == expected_shadow,
                          f"{label} home navigation background changed {notes['dock']}")
                    p.locator("#memo32").fill("光线测试：保留原文。")
                    check(p.locator("#memo32").input_value() == "光线测试：保留原文。", label + " note input")
                    p.evaluate("""()=>{const e=document.querySelector('#memo32');e.value='';
                      e.dispatchEvent(new Event('input',{bubbles:true}))}""")
                    cap("home-note")
                    p.evaluate("document.querySelector('#note61').open=false")

                    click("#dock71", 450)
                    material = p.evaluate("""()=>({open:document.querySelector('#tray71').open,
                      head:t102.r('#tray71 .head71'),title:t102.r('#tray71 .head71>strong'),
                      close:t102.r('#dismiss71'),count:t102.r('#count71')})""")
                    check(material["open"], label + " materials did not open")
                    centers = [material[k]["top"] + material[k]["height"] / 2 for k in ["title", "close", "count"]]
                    check(max(centers) - min(centers) <= 1, f"{label} materials header alignment {material}")
                    check(material["title"]["right"] <= material["count"]["left"] + 1
                          and material["count"]["right"] <= material["close"]["left"] + 1,
                          f"{label} materials header overlap {material}")
                    cap("materials")
                    click("#dismiss71")
                    check(not p.evaluate("document.querySelector('#tray71').open"), label + " materials did not close")

                    tab("filters")
                    empty = p.evaluate("""()=>{const e=document.querySelector('#filters .empty36');
                      return {text:e.textContent,lines:t102.lines(e),scroll:e.scrollWidth,client:e.clientWidth}}""")
                    check(empty["text"] == "尚无滤镜。点击右上角「＋ 导入」添加 .cube 文件。", f"{label} empty text changed {empty}")
                    check(empty["lines"] in [[empty["text"]], ["尚无滤镜。", "点击右上角「＋ 导入」添加 .cube 文件。"]]
                  and empty["scroll"] <= empty["client"] + 1,
                          f"{label} empty state wrapping {empty}")

                    descriptions = p.evaluate("""()=>{
                      const results=[];
                      for(const n of ['records','filters','assets','export']){
                       switchTab(n);
                       for(const e of document.querySelectorAll('#'+n+' p.note')){
                        if(!e.getClientRects().length||!e.textContent.trim())continue;
                        const c=getComputedStyle(e);
                        results.push({n,text:e.textContent,scroll:e.scrollWidth,client:e.clientWidth,line:parseFloat(c.lineHeight),font:parseFloat(c.fontSize)});
                       }
                      }
                      switchTab('export');
                      const e=document.querySelector('#export p.note');
                      const original=e.textContent;
                      const long='检查长文件名。'+ 'GuangyuLongFilename'.repeat(12)+'。保留原文。';
                      e.textContent=long;uiNext.apply();
                      const changed={text:e.textContent,scroll:e.scrollWidth,client:e.clientWidth};
                      e.textContent=original;uiNext.apply();
                      return {results,long,changed,restored:e.textContent===original};
                    }""")
                    check(descriptions["changed"]["text"] == descriptions["long"] and descriptions["restored"],
                          f"{label} dynamic description changed {descriptions['changed']}")
                    check(descriptions["changed"]["scroll"] <= descriptions["changed"]["client"] + 1,
                          f"{label} long description overflow {descriptions['changed']}")
                    check(all(d["scroll"] <= d["client"] + 1 for d in descriptions["results"]),
                          f"{label} description overflow {descriptions['results']}")
                    if w == 360:
                        check(all(d["line"] >= d["font"] * 1.5 for d in descriptions["results"]),
                              f"{label} narrow description line height {descriptions['results']}")

                    tab("edit")
                    click("#openLab37", 600)

                    def dropdown(name, large=False):
                        p.evaluate("""()=>{const s=document.querySelector('#paper37');
                          const o=[...s.options].find(o=>o.text==='Kodak Professional Endura Premier');
                          if(o)o.selected=true;}""")
                        if large:
                            p.evaluate(LARGE, "#lab37")
                            p.wait_for_timeout(150)
                        m = p.evaluate("""()=>{
                          const s=document.querySelector('#paper37'),c=getComputedStyle(s);
                          const canvas=document.createElement('canvas').getContext('2d');canvas.font=c.font;
                          const text=s.selectedOptions[0].text;
                          const lab=getComputedStyle(document.querySelector('#lab37'));
                          const bar=document.querySelector('#lab37>.bar37'),bs=getComputedStyle(bar);
                          const proof=getComputedStyle(document.querySelector('#proofArea37'));
                          const bottom=getComputedStyle(document.querySelector('#bottom37'));
                          const row=s.closest('.sel37');
                          return {lab:t102.r('#lab37'),bar:t102.r(bar),proof:t102.r('#proofArea37'),
                            bottom:t102.r('#bottom37'),labBg:lab.backgroundColor,barBg:bs.backgroundColor,
                            bottomBg:bottom.backgroundColor,proofBg:proof.backgroundColor,
                            hint:getComputedStyle(document.querySelector('#proofHint37')).color,
                            filter:getComputedStyle(document.querySelector('#proofLab37')).filter,
                            select:t102.r(s),row:t102.r(row),text,textWidth:canvas.measureText(text).width,
                            available:s.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),
                            buttons:[...bar.children].map(e=>({text:e.textContent,...t102.r(e),scroll:e.scrollWidth,client:e.clientWidth}))};
                        }""")
                        # L12.2 changes only the light-theme container behind the unchanged photo canvas.
                        expected_proof = "rgb(232, 235, 237)" if theme == "light" else "rgb(12, 16, 22)"
                        check(m["proofBg"] == expected_proof and m["filter"] == "none",
                              f"{label} {name} photo background changed {m}")
                        check(m["hint"] in ["rgb(250, 250, 250)", "rgb(255, 255, 255)"], f"{label} {name} overlay {m}")
                        if theme == "light":
                            check(m["labBg"] == "rgb(238, 242, 245)" and m["barBg"] == "rgb(250, 252, 254)"
                                  and m["bottomBg"] == m["barBg"], f"{label} {name} light darkroom {m}")
                            check(m["proof"]["left"] >= m["lab"]["left"] + 10, f"{label} {name} preview inset {m}")
                        check(m["select"]["left"] >= m["row"]["left"] - 1
                              and m["select"]["right"] <= m["row"]["right"] + 1, f"{label} {name} dropdown bounds {m}")
                        if not large:
                            check(m["textWidth"] <= m["available"], f"{label} {name} long dropdown text truncated {m}")
                            if w == 360:
                                check(m["textWidth"] + 16 <= m["available"], f"{label} {name} dropdown arrow clearance {m}")
                        for bt in m["buttons"]:
                            check(bt["left"] >= m["bar"]["left"] - 1 and bt["right"] <= m["bar"]["right"] + 1,
                                  f"{label} {name} darkroom title overflow {m}")
                        return m

                    dropdown("portrait darkroom")
                    cap("darkroom")
                    reset()
                    tab("edit")

                    def inspect(name, sel, large=False):
                        if large:
                            p.evaluate(LARGE, sel)
                        p.wait_for_timeout(200)
                        m = p.evaluate(PANEL, sel)
                        check(m and m["open"], f"{label} {name} panel not open {m}")
                        a = m["root"]
                        vw, vh = p.viewport_size["width"], p.viewport_size["height"]
                        check(a["left"] >= -1 and a["right"] <= vw + 1 and a["top"] >= -1 and a["bottom"] <= vh + 1,
                              f"{label} {name} panel outside viewport {a}")
                        check(not m["outside"] and not m["clipped"] and m["page"] <= 0,
                              f"{label} {name} overflow outside={m['outside']} clipped={m['clipped']} page={m['page']}")
                        return m

                    for mode in ["large", "landscape", "landscape-large"]:
                        large = mode != "landscape"
                        p.set_viewport_size({"width": w, "height": h} if mode == "large" else
                                            {"width": h, "height": w})
                        p.wait_for_timeout(400)
                        tab("edit")
                        if p.evaluate("document.querySelector('#panel40').hidden"):
                            click("#layers40", 400)
                        p.evaluate("""()=>{const s=document.querySelector('#list40 .row40>button:first-child>span');
                          window.testLayerName=s.firstChild;window.testLayerText=s.firstChild.textContent;
                          s.firstChild.textContent='当前调色GuangyuLongLayerNameGuangyuLongLayerName'}""")
                        m = inspect(mode + " layers", "#panel40", large)
                        layer = p.evaluate("""()=>({dock:t102.r('#dock32'),floater:t102.r('#floater32'),
                          title:t102.lines(document.querySelector('#panel40 .bar40>b')),
                          buttons:[...document.querySelectorAll('#panel40 .bar40>button')].map(t102.r)})""")
                        check(layer["title"] == ["图层"], f"{label} {mode} layer title {layer}")
                        centers = [x["top"] + x["height"] / 2 for x in layer["buttons"]]
                        check(max(centers) - min(centers) <= 2,
                              f"{label} {mode} layer header controls separated {layer}")
                        if mode != "large":
                            check(m["root"]["bottom"] <= min(layer["dock"]["top"], layer["floater"]["top"]) + 1,
                                  f"{label} {mode} layer panel behind navigation {m['root']} {layer}")
                        if mode == "landscape":
                            cap("landscape-layers")
                        p.evaluate("""()=>{const f=document.querySelector('#panel40 .foot40');f.scrollIntoView({block:'nearest'})}""")
                        p.wait_for_timeout(150)
                        hit = p.evaluate("""()=>{const e=document.querySelector('#more40'),r=e.getBoundingClientRect(),
                          h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!h&&(h===e||e.contains(h))}""")
                        check(hit, f"{label} {mode} layer footer unreachable")
                        p.evaluate("testLayerName.textContent=testLayerText")
                        reset()
                        if not p.evaluate("document.querySelector('#panel40').hidden"):
                            click("#layers40", 300)

                        p.evaluate("document.querySelector('#choose43').showModal()")
                        inspect(mode + " mask chooser", "#choose43", large)
                        reset()
                        p.evaluate("document.querySelector('#opts43').showModal()")
                        inspect(mode + " mask settings", "#opts43", large)
                        reset()

                        click("#albumBtn34", 450)
                        p.evaluate("""()=>{const e=document.querySelector('#adesc34');window.testAlbum=e.textContent;
                          e.textContent='1/1 · '+ 'GuangyuLongAlbumFilename'.repeat(6)+'\\nJPG · 2048 × 1536'}""")
                        inspect(mode + " album", "#album34", large)
                        album = p.evaluate("""()=>({title:t102.lines(document.querySelector('#atop34 strong')),
                          desc:t102.r('#adesc34'),scroll:document.querySelector('#adesc34').scrollWidth,
                          client:document.querySelector('#adesc34').clientWidth})""")
                        check(album["title"] == ["项目照片"] and album["scroll"] <= album["client"] + 1,
                              f"{label} {mode} album text {album}")
                        p.evaluate("document.querySelector('#closeA34').scrollIntoView({block:'nearest'})")
                        if mode == "large":
                            cap("large-album")
                        p.evaluate("document.querySelector('#adesc34').textContent=testAlbum")
                        reset()

                        click("#openLab37", 450)
                        dropdown(mode + " darkroom", large)
                        reset()

                        if mode == "landscape":
                            tab("export")
                            land = p.evaluate("""()=>({main:t102.r('main'),right:t102.r('main .right'),
                              dock:t102.r('#dock32')})""")
                            check(abs(land["right"]["top"] - land["main"]["top"]) <= 1,
                                  f"{label} landscape content offset {land}")
                            last = p.evaluate("""()=>{const r=document.querySelector('main .right');r.scrollTop=r.scrollHeight;
                              const cards=[...document.querySelectorAll('#export>.card')].filter(e=>e.getClientRects().length);
                              return {bottom:t102.r(cards[cards.length-1]).bottom,dock:t102.r('#dock32').top}}""")
                            check(last["bottom"] <= last["dock"] + 1, f"{label} landscape bottom content {last}")

                    p.set_viewport_size({"width": w, "height": h})
                    p.wait_for_timeout(300)
                    tab("filters")
                    before = p.evaluate("""()=>[...document.querySelectorAll('.uiNextSecondary')].map(e=>e.parentElement)
                      .filter((e,i,a)=>a.indexOf(e)===i).map(e=>e.textContent)""")
                    p.evaluate("document.documentElement.classList.remove('g345');uiNext.apply()")
                    p.wait_for_timeout(300)
                    restored = p.evaluate("""()=>({enabled:document.documentElement.classList.contains('uiNext'),
                      spans:document.querySelectorAll('.uiNextSecondary,[data-ui-wide]').length,
                      empty:document.querySelector('#filters .empty36').textContent,
                      emptyChildren:document.querySelector('#filters .empty36').children.length})""")
                    check(before and not restored["enabled"] and restored["spans"] == 0
                          and restored["empty"] == empty["text"] and restored["emptyChildren"] == 0,
                          f"{label} original appearance not restored {restored}")
                    p.context.close()

                    # Camera picker and recording records, including long filenames.
                    p = new_page()
                    ev = p.evaluate
                    src = (STUDIO / "check348gestures.py").read_text().splitlines()
                    start = next(i for i, l in enumerate(src) if "window.grades=" in l and l.startswith(" ev("))
                    stop = next(i for i, l in enumerate(src) if l.startswith(" def shotimg"))
                    lines = [l[1:] if l.startswith(" ") else l for l in src[start:stop]]
                    idx = next(i for i, l in enumerate(lines) if "#shot344" in l)
                    lines.insert(idx, """ev('''()=>{Object.assign(Camera344,{movie352(){},movieList352(){},
                      audioReady352(){return false},play352(){},export(){}})}''')""")
                    exec(compile("\n".join(lines) + "\nready()\n", str(STUDIO / "check348gestures.py"), "exec"),
                         {"p": p, "ev": ev})
                    p.wait_for_timeout(300)
                    dims = ev("""()=>['#stage344','#fire344'].map(s=>{
                      const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
                    check(dims[1] == [70, 70] and (w != 390 or dims[0] == [390, 633]),
                          f"{label} camera dimensions {dims}")

                    for mode in ["large", "landscape"]:
                        p.set_viewport_size({"width": w, "height": h} if mode == "large" else {"width": h, "height": w})
                        p.wait_for_timeout(300)
                        ev("""()=>{const b=[...document.querySelectorAll('#deck344 .choice348')].find(e=>e.getClientRects().length);
                          if(!b)throw Error('camera picker missing');b.click();
                          const g=document.querySelector('#picker348 .pickerList348');
                          for(let i=0;i<8;i++){const e=document.createElement('button');
                            e.textContent='超长选项 Kodak Professional Portra 400 彩色负片 '+i+' GuangyuLongOptionValue'+i;g.append(e)}}""")
                        if mode == "large":
                            ev(LARGE, "#picker348")
                        p.wait_for_timeout(350)
                        picker = ev("""()=>{const panel=document.querySelector('#picker348 .pickerPanel348');
                          const items=[...panel.querySelectorAll('.pickerList348 button')];panel.scrollTop=panel.scrollHeight;
                          return {panel:t102.r(panel),scroll:panel.scrollWidth,client:panel.clientWidth,
                            last:t102.r(items[items.length-1]),items:items.map(e=>({...t102.r(e),scroll:e.scrollWidth,client:e.clientWidth}))}}""")
                        a = picker["panel"]
                        check(a["top"] >= -1 and a["bottom"] <= p.viewport_size["height"] + 1
                              and a["left"] >= -1 and a["right"] <= p.viewport_size["width"] + 1,
                              f"{label} {mode} picker bounds {picker}")
                        check(all(x["left"] >= a["left"] - 1 and x["right"] <= a["right"] + 1
                                  and x["scroll"] <= x["client"] + 1 for x in picker["items"]),
                              f"{label} {mode} picker option overflow {picker}")
                        check(picker["last"]["bottom"] <= a["bottom"] + 1, f"{label} {mode} last picker option {picker}")
                        reset()
                        ev("document.querySelector('#picker348')?.remove()")

                    p.set_viewport_size({"width": w, "height": h})
                    p.wait_for_timeout(300)
                    ev("""()=>{document.querySelector('#deck344 [aria-label=收起当前面板]')?.click();
                      [...document.querySelectorAll('#categories347>button')].find(b=>b.textContent.trim()==='录像').click()}""")
                    p.wait_for_timeout(350)
                    p.locator("#deck344").get_by_role("button", name="录像记录", exact=True).first.click()
                    filename = "Guangyu_20270102_LongRecordingFilename_Camera_A_000001.mp4"
                    ev("""f=>{photo344.event('clips352',[{id:'abc102',at:13480000,tracks:[
                      {file:f,bytes:12345},{file:'render.mp4',bytes:2345678},{file:'metadata.json',bytes:1234}],
                      measurements:[]}]);for(const d of document.querySelectorAll('#movieList352 details'))d.open=true;}""", filename)
                    p.wait_for_timeout(300)

                    for mode in ["normal", "large", "landscape"]:
                        if mode == "large":
                            ev(LARGE, "#movieList352")
                        elif mode == "landscape":
                            ev("""()=>{for(const e of document.querySelectorAll('[data-test-font]')){
                              e.style.removeProperty('font-size');e.removeAttribute('data-test-font')}}""")
                            p.set_viewport_size({"width": h, "height": w})
                        p.wait_for_timeout(250)
                        clips = ev("""()=>{const root=document.querySelector('#movieList352'),a=t102.r(root);
                          const buttons=[...root.querySelectorAll('.row344>button')],last=buttons[buttons.length-1];
                          last.scrollIntoView({block:'center'});
                          const r=last.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
                          return {root:t102.r(root),text:root.textContent,
                           items:[...root.querySelectorAll('summary,.row344,.row344>*')].map(e=>({
                             name:e.tagName+'.'+e.className,...t102.r(e),scroll:e.scrollWidth,client:e.clientWidth})),
                           hit:!!hit&&(hit===last||last.contains(hit)),
                           colors:buttons.map(e=>getComputedStyle(e).color)}}""")
                        a = clips["root"]
                        check(filename in clips["text"] and len(clips["items"]) > 3, f"{label} {mode} recording text {clips}")
                        bad = [e for e in clips["items"] if e["left"] < a["left"] - 1 or e["right"] > a["right"] + 1
                               or (e["name"].startswith("SMALL") and e["scroll"] > e["client"] + 1)]
                        check(not bad, f"{label} {mode} recording overflow {bad}")
                        check(clips["hit"], f"{label} {mode} last recording action unreachable {clips}")
                        check(all(c == "rgb(245, 247, 248)" for c in clips["colors"]),
                              f"{label} {mode} recording colors {clips['colors']}")
                        if mode == "large":
                            cap("large-recordings")
                    check(not errors, f"{label} page errors {errors}")
                    print("PASS L10.2", label, flush=True)
                    p.context.close()
        finally:
            b.close()


if __name__ == "__main__":
    runtime()
    print("PASS check_l102", size, "generated bytes")
