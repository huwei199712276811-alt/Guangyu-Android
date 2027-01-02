#!/usr/bin/env python3
"""L8.1: editor panels and rail clearance. L8.2: camera recording, categories, styles and clips. L8.3: unified screens, overlays, feedback and recording details."""
from pathlib import Path
from ui_css import bundle_size, unpack
import os

ROOT=Path(__file__).resolve().parents[3]
STUDIO=ROOT/"studio"

def check(ok,msg):
    if not ok:
        raise SystemExit("FAIL L8 "+str(msg))

files=["ui-next.css","ui-next.js","camera-ui-next.js"]
texts=[(STUDIO/f).read_text(encoding="utf-8") for f in files]
css=texts[0]
html=unpack((STUDIO/"assets/index.html").read_text(encoding="utf-8"))
size = bundle_size(STUDIO)
check(size<=99999 and size<100000,f"bundle budget {size}")
for f,t in zip(files,texts):
    check(t.strip() in html,f"assembled {f} is current")
for a,b in [("--ui-edit8:48vh","--ui-edit8:48dvh"),("--ui-curve41:41vh","--ui-curve41:41dvh")]:
    check(a in css and b in css and css.index(a)<css.index(b),"viewport fallback "+a)
check("@media(orientation:portrait){" in css and ":has(" not in css,"portrait scope and legacy selectors")
check("#categories347.uiNext-rec" in css and "'uiNext-rec'" in texts[2],"L8.2 recording marker")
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
                        # L9.1 reserves the header area above the preview without reducing the total area.
                        check(m["stage"]["height"]+m["stage"]["top"]>=h*.36,f"{label} {name} preview too small {m['stage']}")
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
                    # L11.2 places the landscape curve beside the photo.
                    check(land["drawer"]["left"]>=land["stage"]["right"]-1 and land["drawer"]["height"]>360*.41
                          and land["drawer"]["bottom"]<=land["dock"]["top"]+1,
                          f"{label} landscape curve layout {land['drawer']}")
                    p.set_viewport_size({"width":w,"height":h});p.wait_for_timeout(500)

                    # L8.3: expanded editor controls move into the existing toolbar.
                    panel("hsl")
                    p.wait_for_timeout(300)
                    overlay=r"""()=>{
                     const q=s=>document.querySelector(s),R=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height}};
                     const hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1;
                     const top=R(q('#top62')),layers=R(q('#layers40')),bar=R(q('#floater32')),stage=R(q('#stage'));
                     const middle=[...q('#floater32').children].map(e=>({id:e.id,...R(e)})).filter(e=>e.w>0&&e.h>0);
                     const H=document.documentElement;
                     return{top,layers,bar,stage,collisions:middle.filter(e=>hit(e,top)||hit(e,layers)),inside:[top,layers].every(e=>e.y>=bar.y-1&&e.bottom<=bar.bottom+1&&e.x>=0&&e.right<=innerWidth),
                     aliases:Object.entries({u:'uiNext',m:'uiNext-motion',l:'uiNext-milk',t:'uiNext-tools',w:'uiNext-west'}).every(([a,c])=>H.hasAttribute(a)===H.classList.contains(c)),
                     tools:H.classList.contains('uiNext-tools')};
                    }"""
                    for west in [False,True]:
                        was=p.evaluate("document.querySelector('#tray40').classList.contains('west40')")
                        p.evaluate("v=>{document.querySelector('#tray40').classList.toggle('west40',v);uiNext.apply()}",west)
                        p.wait_for_timeout(250)
                        o=p.evaluate(overlay)
                        check(o["tools"] and o["inside"] and not o["collisions"] and o["aliases"],f"{label} L8.3 overlay west={west}: {o}")
                        check(o["top"]["x"]<o["layers"]["x"] if not west else o["top"]["x"]>o["layers"]["x"],f"{label} L8.3 overlay side {o}")
                        p.evaluate("v=>{document.querySelector('#tray40').classList.toggle('west40',v);uiNext.apply()}",was)

                    p.wait_for_timeout(250)
                    click("#layers40",400)
                    lp=p.evaluate("""()=>{const a=document.querySelector('#panel40').getBoundingClientRect(),b=document.querySelector('#floater32').getBoundingClientRect();return{hidden:document.querySelector('#panel40').hidden,top:a.top,bottom:a.bottom,bar:b.top}}""")
                    check(not lp["hidden"] and lp["top"]>=0 and lp["bottom"]<=h,f"{label} L8.3 layer popup outside viewport {lp}")
                    click("#layers40",300)

                    click("#fold61",350)
                    o=p.evaluate(overlay)
                    check(not o["tools"] and o["top"]["y"]<100,f"{label} L8.3 folded controls not restored {o}")
                    click("#fold61",350)
                    p.set_viewport_size({"width":780,"height":360});p.wait_for_timeout(400)
                    o=p.evaluate(overlay)
                    check(o["top"]["y"]<100 and o["aliases"],f"{label} L8.3 landscape controls moved {o}")
                    p.set_viewport_size({"width":w,"height":h});p.wait_for_timeout(400)

                    click("#cat75_0");click("#cmd75_0_1",350)
                    tip=p.evaluate("""()=>{const d=document.querySelector('#warpDialog71'),e=document.querySelector('#tip71');return{open:d.open,w:e.getBoundingClientRect().width,dw:d.getBoundingClientRect().width,size:getComputedStyle(e).fontSize}}""")
                    check(tip["open"] and tip["w"]>=tip["dw"]-60 and tip["size"]=="13px",f"{label} L8.3 transform description {tip}")
                    p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")

                    click("#albumBtn34",450)
                    al=p.evaluate("""()=>{const g=document.querySelector('#agrid34'),b=g.querySelector('button'),c=getComputedStyle(g);return{open:document.querySelector('#album34').open,cols:c.gridTemplateColumns.split(' ').length,radius:b&&getComputedStyle(b).borderRadius,overflow:document.documentElement.scrollWidth-innerWidth}}""")
                    check(al["open"] and al["cols"]==2 and al["radius"]=="14px" and al["overflow"]<=0,f"{label} L8.3 album {al}")

                    cleanup=p.evaluate("""async()=>{
                     const b=document.querySelector('#closeA34'),d=document.querySelector('#album34');
                     const tr=getComputedStyle(b).transitionProperty;
                     b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerType:'touch'}));
                     const pressed=b.classList.contains('uiNext-press');
                     window.uiNextEnv({powerSave:true});
                     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                     const H=document.documentElement;
                     return{tr,pressed,remaining:document.querySelectorAll('.uiNext-press,.uiNextTrail,.uiNextGhost,.uiNextToastExit,.uiNextDialogExit').length,
                     motion:H.classList.contains('uiNext-motion'),alias:H.hasAttribute('m'),after:getComputedStyle(b).transitionProperty};
                    }""")
                    check(not any(x in cleanup["tr"].split(", ") for x in ["all","border","border-color"]),f"{label} L8.3 border transition {cleanup}")
                    check(cleanup["pressed"] and cleanup["remaining"]==0 and not cleanup["motion"] and not cleanup["alias"],f"{label} L8.3 degradation cleanup {cleanup}")
                    check(cleanup["after"] in ("none",),f"{label} L8.3 degraded transitions {cleanup}")
                    p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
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


def camera_runtime():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP L8.2 runtime: playwright unavailable");return
    chrome=os.getenv("CHROME") or next((p for p in ["/usr/bin/google-chrome","/tmp/chromium"] if Path(p).exists()),None)
    if not chrome:
        print("SKIP L8.2 runtime: chromium unavailable");return
    src=(STUDIO/"check348gestures.py").read_text().splitlines()
    start=next(i for i,l in enumerate(src) if 'window.grades=' in l and l.startswith(' ev('))
    stop=next(i for i,l in enumerate(src) if l.startswith(" def shotimg"))
    setup="\n".join(l[1:] if l.startswith(" ") else l for l in src[start:stop])
    assert setup and "#shot344" in setup

    measure=r"""()=>{
      const q=s=>document.querySelector(s),R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
      const n=q('#categories347'),a=getComputedStyle(n,'::after'),m=a.transform.match(/matrix\(([^)]+)\)/),v=m?m[1].split(',').map(Number):null;
      const nr=R(n),selected=[...n.querySelectorAll('button.uiNext-cap-on')];
      const text=e=>{const c=getComputedStyle(e);return{...R(e),size:c.fontSize,line:c.lineHeight,white:c.whiteSpace,color:c.color,numeric:c.fontVariantNumeric,padding:c.padding,text:e.textContent,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight}};
      return {stage:R(q('#stage344')),fire:R(q('#fire344')),nav:nr,navBg:getComputedStyle(n).backgroundColor,
       recording:n.classList.contains('uiNext-rec'),status:q('#recordTime352')?text(q('#recordTime352')):null,
       route:q('#movieRoute352')?text(q('#movieRoute352')):null,
       note:text(q('#note344')),
       cap:v?{x:nr.x+v[4]-n.scrollLeft,y:nr.y+v[5],w:v[0]*100,h:v[3]*100,opacity:+a.opacity}:null,
       selected:selected.map(R),trails:n.querySelectorAll('.uiNextTrail').length,
       buttons:[...n.querySelectorAll(':scope>button')].map(e=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),lines=[];
         while(w.nextNode()){if(w.currentNode.textContent.trim()&&!w.currentNode.parentElement.closest('svg')){const r=document.createRange();r.selectNodeContents(w.currentNode);for(const b of r.getClientRects())lines.push({x:b.x,y:b.y,right:b.right,w:b.width,h:b.height})}}
         return{...R(e),name:e.textContent.trim(),lines}},)};
      }"""

    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=chrome,args=["--no-sandbox","--disable-gpu"])
        try:
            for w,h in [(390,844),(360,800)]:
                for theme in ["dark","light"]:
                    label=f"L8.2 {w}x{h} {theme}"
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
                    ev=p.evaluate
                    # Install movie bridge before opening the camera.
                    lines=setup.splitlines()
                    idx=next(i for i,l in enumerate(lines) if "#shot344" in l)
                    lines.insert(idx,"""ev('''()=>{window.calls82=[];Object.assign(Camera344,{
                      movie352(a,s){window.epoch82=window.epoch;calls82.push(['movie',a])},
                      movieList352(){calls82.push(['list'])},audioReady352(){return false},
                      play352(id,f){calls82.push(['play',id,f])},export(id,f){calls82.push(['export',id,f])},
                      testStream352(...a){window.tried=a},videoMatrix352(...a){window.asked=a}
                    })}''')""")
                    exec(compile("\n".join(lines)+"\nready()\n",str(STUDIO/"check348gestures.py"),"exec"),{"p":p,"ev":ev})
                    p.wait_for_timeout(300)
                    check(ev("document.documentElement.classList.contains('uiNext-milk')")==(theme=="light"),label+" theme")

                    def cat(name):
                        ev("""n=>{const b=[...document.querySelectorAll('#categories347>button')].find(b=>b.textContent.trim()===n);if(!b)throw Error(n);b.click()}""",name)
                    def close():
                        ev("document.querySelector('#deck344 [aria-label=收起当前面板]')?.click()")
                        p.wait_for_timeout(100)
                    def hit(name):
                        p.locator("#deck344").get_by_role("button",name=name,exact=True).first.click()
                    def get():return ev(measure)
                    def categories(state,mm):
                        moving=state.startswith("transition ")
                        tolerance=12.6 if moving else .6
                        buttons=mm["buttons"]
                        for i,bt in enumerate(buttons):
                            check(len(bt["lines"])==1,f"{label} {state} category wraps: {bt}")
                            line=bt["lines"][0]
                            check(line["x"]>=bt["x"]-1 and line["right"]<=bt["right"]+1,f"{label} {state} category text overflow: {bt}")
                            if i:check(buttons[i-1]["right"]<=bt["x"]+.5,f"{label} {state} adjacent categories overlap")
                            if i:check(buttons[i-1]["lines"][0]["right"]<=line["x"],f"{label} {state} adjacent labels overlap")
                        cap=mm["cap"]
                        if mm["selected"]:
                            check(len(mm["selected"])==1,label+" multiple selected categories")
                            sel=mm["selected"][0]
                            check(cap and cap["opacity"]>0,f"{label} {state} missing selected capsule")
                            check(cap["x"]>=sel["x"]-tolerance and cap["x"]+cap["w"]<=sel["right"]+tolerance
                                  and cap["y"]>=sel["y"]-.6 and cap["y"]+cap["h"]<=sel["bottom"]+.6,
                                  f"{label} {state} capsule outside selected category: {cap} {sel}")
                        elif cap:
                            check(cap["opacity"]==0,f"{label} {state} stale capsule {cap}")
                        check(mm["trails"]<=1 if moving else mm["trails"]==0,
                                f"{label} {state} camera trail crosses categories")
                        if moving and mm["trails"]:
                            trails=ev("""()=>[...document.querySelectorAll('#categories347 .uiNextTrail')].map(e=>({
                              width:parseFloat(e.style.width),events:getComputedStyle(e).pointerEvents}))""")
                            check(all(t["width"]<=36.1 and t["events"]=="none" for t in trails),
                                  f"{label} {state} camera trail too long or interactive {trails}")

                    close()
                    hit("镜头 · 多摄");p.wait_for_timeout(300)
                    preparation=(STUDIO/"checkMovie352.py").read_text().split('exec(s+"""',1)[1].split(" hit('录像');hit('切换到录像')")[0]
                    preparation="\n".join(l[1:] if l.startswith(" ") else l for l in preparation.splitlines())
                    # The lens panel is already open.
                    preparation=preparation.replace("hit('镜头 · 多摄');","",1)
                    ev("window.confirm=()=>true")
                    exec(compile(preparation,str(STUDIO/"checkMovie352.py"),"exec"),{"p":p,"ev":ev,"hit":hit})
                    close()
                    hit("录像");hit("切换到录像");close()
                    p.wait_for_timeout(400)
                    idle=get()
                    check(abs(idle["nav"]["h"]-56)<1,f"{label} idle category height {idle['nav']}")
                    if w==390:
                        check(abs(idle["stage"]["w"]-390)<.5 and abs(idle["stage"]["h"]-633)<.5,f"{label} initial stage {idle['stage']}")

                    def stable(state,mm):
                        check(abs(mm["stage"]["h"]-idle["stage"]["h"])<1 and abs(mm["nav"]["h"]-56)<1,
                              f"{label} {state} height changed: {idle['stage']} -> {mm['stage']}, nav {mm['nav']}")
                        check(abs(mm["fire"]["w"]-70)<.5 and abs(mm["fire"]["h"]-70)<.5,f"{label} {state} shutter {mm['fire']}")
                        check(mm["note"]["size"]=="11px" and mm["note"]["numeric"]=="tabular-nums",f"{label} {state} note typography {mm['note']}")
                        rgb=[int(x) for x in __import__("re").findall(r"\d+",mm["navBg"])[:3]]
                        check(len(rgb)==3 and max(rgb)<60,f"{label} {state} camera not dark {mm['navBg']}")
                        if state!="idle":
                            check(mm["recording"],f"{label} {state} recording marker missing")
                            st=mm["status"]
                            check(st["size"]=="13px" and st["color"]=="rgb(255, 121, 125)" and st["numeric"]=="tabular-nums",
                                  f"{label} {state} status typography {st}")
                            check(st["x"]>=mm["nav"]["x"] and st["right"]<=mm["nav"]["right"],f"{label} {state} status overflow")
                            rt=mm["route"]
                            if rt["text"]:
                                check(rt["white"]=="normal" and rt["size"]=="11px" and rt["line"]=="16px"
                                      and rt["h"]>=16 and rt["scrollHeight"]<=rt["clientHeight"]+1,
                                      f"{label} {state} route typography {rt}")
                                check(rt["x"]>=0 and rt["right"]<=w and rt["bottom"]<=st["y"]+1,
                                      f"{label} {state} route overlaps recording time {rt} {st}")
                                head=ev("""()=>{const e=document.querySelector('#movieRoute352'),r=document.createRange();r.selectNodeContents(e);
                                  const b=e.getBoundingClientRect();return{pointer:getComputedStyle(e).pointerEvents,
                                  clipped:[...r.getClientRects()].some(x=>x.left<b.left-1||x.right>b.right+1||x.top<b.top-1||x.bottom>b.bottom+1)}}""")
                                check(not head["clipped"] and head["pointer"]=="none",f"{label} {state} clipped recording details {head}")

                    ev("calls82.length=0")
                    hit("开始录像");p.wait_for_timeout(350)
                    check(ev("calls82.some(c=>c[0]==='movie'&&c[1]==='start')"),label+" recording did not start")
                    stable("start",get())
                    for state,lanes,message in [
                        ("recording",1,""),
                        ("recording",4,""),
                        ("saving",1,"正在保存录像…")]:
                        ev("""d=>photo344.event('record352',{session:window.epoch82,...d})""",
                           {"state":state,"timeMs":12522,"freeMb":20480,"width":720,"height":1280,"targetFps":30,
                            "optics":"4 · 6 mm","text":message,
                            "submittedRates":[{"lane":i,"width":1280,"height":720,"fps":29.97} for i in range(lanes)]})
                        p.wait_for_timeout(300)
                        mm=get();stable(state,mm)
                        check("30 fps" in mm["route"]["text"] and "已提交" in mm["route"]["text"],f"{label} {state} route content lost")

                    ev("photo344.event('record352',{session:window.epoch82,state:'idle'})")
                    p.wait_for_timeout(350)
                    mm=get();stable("idle",mm)
                    check(not mm["recording"] and not ev("document.querySelector('#stage344').inert"),label+" recording state remained")
                    categories("stopped",mm)

                    for name in ["录像","镜头 · 多摄","录像","风格","录像","片边","录像"]:
                        cat(name)
                        p.wait_for_timeout(50)
                        # Finish any capsule animation at an intermediate point to verify it stays on the target.
                        ev("""()=>{for(const a of document.querySelector('#categories347').getAnimations({subtree:true})){
                          if(a.effect&&a.effect.pseudoElement==='::after'){a.pause();a.currentTime=90}}}""")
                        categories("transition "+name,get())
                        ev("""()=>{for(const a of document.querySelector('#categories347').getAnimations({subtree:true})){
                          if(a.effect&&a.effect.pseudoElement==='::after')a.finish()}}""")
                        p.wait_for_timeout(350)
                        categories(name,get())

                    close()
                    cat("风格");p.wait_for_timeout(400)
                    style=ev("""()=>{const e=document.querySelector('#tray344 .sectionIndex348'),c=getComputedStyle(e);
                      return{display:c.display,wrap:c.flexWrap,overflow:c.overflowX,width:e.clientWidth,scroll:e.scrollWidth,
                      buttons:[...e.children].map(b=>{const r=b.getBoundingClientRect();return{y:r.y,h:r.height,w:r.width,scroll:b.scrollWidth,client:b.clientWidth,white:getComputedStyle(b).whiteSpace}})}}""")
                    check(style["buttons"] and style["wrap"]=="nowrap" and style["overflow"]=="auto",f"{label} style index {style}")
                    check(max(x["y"] for x in style["buttons"])-min(x["y"] for x in style["buttons"])<1,f"{label} style tabs not one line {style}")
                    check(all(x["white"]=="nowrap" and x["scroll"]<=x["client"]+1 for x in style["buttons"]),f"{label} style label clipped {style}")
                    ev("document.querySelector('#tray344 .sectionIndex348').scrollLeft=10000")
                    check(ev("""()=>{const e=document.querySelector('#tray344 .sectionIndex348');return e.lastElementChild.getBoundingClientRect().right<=e.getBoundingClientRect().right+1}"""),label+" last style tab unreachable")

                    # L8.3: sticky recording header covers the full scrolling panel width.
                    close()
                    cat("录像");p.wait_for_timeout(350)
                    for y in [60,150,300,450]:
                        sh=ev("""y=>{const t=document.querySelector('#tray344'),e=t.querySelector('.sheetHead348');t.scrollTop=y;
                          const a=t.getBoundingClientRect(),b=e.getBoundingClientRect(),c=getComputedStyle(e);
                          return{left:b.left-a.left,right:(a.right-b.right),position:c.position,bg:c.backgroundColor,border:c.borderBottomWidth,z:c.zIndex,display:getComputedStyle(t).display}}""",y)
                        check(sh["position"]=="sticky" and abs(sh["left"])<=2 and abs(sh["right"])<=2
                              and sh["bg"]=="rgb(25, 43, 54)" and sh["border"]=="0px",f"{label} L8.3 sticky header {y}: {sh}")
                    close();cat("录像");p.wait_for_timeout(250)
                    hit("录像记录")
                    ev("""()=>{photo344.event('clips352',[{id:'abc82',at:13480000,tracks:[
                      {file:'A.mp4',bytes:12345},{file:'render.mp4',bytes:2345678},{file:'metadata.json',bytes:1234}],
                      measurements:[{file:'A.mp4',frames:11,fps:1.22,maxFrameIntervalUs:1690289,audioPackets:0}]}]);
                      for(const d of document.querySelectorAll('#movieList352 details'))d.open=true;}""")
                    p.wait_for_timeout(400)
                    clips=ev("""()=>[...document.querySelectorAll('#movieList352 details>.row344')].map(e=>{
                      const R=x=>{const r=x.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}};
                      return{row:R(e),display:getComputedStyle(e).display,buttons:[...e.querySelectorAll(':scope>button')].map(b=>({...R(b),name:b.textContent,color:getComputedStyle(b).color})),
                      meta:[...e.querySelectorAll(':scope>small')].map(R)}})""")
                    check(len(clips)==3,f"{label} clips missing {clips}")
                    left,right=clips[0]["buttons"]
                    for i,row in enumerate(clips):
                        # L11.2 distributes recording actions across the row, including single-action rows.
                        check(row["display"]=="flex",f"{label} clip row {row}")
                        check(all(abs(m["x"]-row["row"]["x"])<1 and abs(m["w"]-row["row"]["w"])<1 for m in row["meta"]),f"{label} clip metadata {row}")
                        bs=row["buttons"]
                        check(bs and abs(bs[0]["x"]-row["row"]["x"])<1 and
                              abs(bs[-1]["right"]-row["row"]["right"])<1,f"{label} clip actions alignment {clips}")
                        for bt in bs:
                            check(bt["h"]>=44 and abs(bt["y"]-bs[0]["y"])<1 and
                                  abs(bt["w"]-bs[0]["w"])<1 and
                                  all(m["y"]+m["h"]<=bt["y"]+1 for m in row["meta"]),
                                  f"{label} clip columns inconsistent {clips}")
                            check(bt["x"]>=row["row"]["x"]-.5 and bt["right"]<=row["row"]["right"]+.5,f"{label} clip button overflow {row}")
                            check(bt["color"]=="rgb(245, 247, 248)",f"{label} clip button camera color {bt}")
                        if i<2:
                            a,z=row["buttons"]
                            check(abs(a["w"]-z["w"])<1 and abs(a["y"]-z["y"])<1 and z["x"]-a["right"]>=7,f"{label} clip actions not two columns {row}")
                    ev("""()=>{calls82.length=0;for(const b of document.querySelector('#movieList352 details>.row344').querySelectorAll('button'))b.click()}""")
                    p.wait_for_timeout(100)
                    calls=ev("calls82")
                    check(any(c[0]=="play" and c[1]=="abc82" for c in calls) and any(c[0]=="export" and c[1]=="abc82" for c in calls),
                          f"{label} clip actions failed {calls}")

                    ev("document.documentElement.classList.remove('g345');uiNext.apply()")
                    p.wait_for_timeout(300)
                    check(not ev("document.documentElement.classList.contains('uiNext')"),label+" original restore")
                    check(ev("getComputedStyle(document.querySelector('#movieList352 details>.row344')).display")=="flex",label+" original clip layout changed")
                    check(not errors,f"{label} page errors {errors}")
                    print("PASS",label)
                    ctx.close()
        finally:
            b.close()
if __name__=="__main__":
    if "--camera-only" not in __import__("sys").argv:
        runtime()
    camera_runtime()
    print(f"PASS L8 ({size} bytes)")
