"""L13.2: secondary navigation, empty states, descriptions and accessible panel layouts."""
from pathlib import Path
import io
import json
import os
import sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
sys.path[:0] = [str(STUDIO), str(Path(__file__).resolve().parent)]
from ui_pack import bundle_size, extract, pack
from check_l92 import asset
from check_l112 import click, curve, camera, LARGE
from check_l102 import COMMON

CSS = (STUDIO / "ui-next.css").read_text(encoding="utf-8")
assert "/* L13.2:" in CSS, "FAIL L13.2 missing styles"
SECTION = CSS.split("/* L13.2:", 1)[1]
for unsupported in [":has(", "container-type", "@container", "color-mix(", "inset:"]:
    assert unsupported not in SECTION, "FAIL L13.2 unsupported CSS " + unsupported
assert bundle_size(STUDIO) < 100000, "FAIL L13.2 generated UI size"
SAMPLE = ("<tag>& · " + " ".join(["Example description. "] * 8), "window.q='~JKQ <& 中文';", "")
packed = pack(*SAMPLE)
unpacked = extract("".join(packed))
assert unpacked["css"] == SAMPLE[0]
assert unpacked["js"] == SAMPLE[1] + "\n" + SAMPLE[2] + "\n"
assert pack(*SAMPLE) == packed

HELPERS = r"""()=>{
window.t132={
 vis:e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]'),
 hit:e=>{if(!e)return false;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   if(x<0||y<0||x>=innerWidth||y>=innerHeight)return false;
   const h=document.elementFromPoint(x,y);return !!h&&(h===e||e.contains(h));},
 style:e=>{if(!e)return null;const c=getComputedStyle(e),r=e.getBoundingClientRect();
   return {text:e.textContent,width:r.width,height:r.height,padding:c.padding,radius:c.borderRadius,
    font:c.fontSize,line:c.lineHeight,align:c.textAlign,display:c.display,color:c.color,bg:c.backgroundColor};},
 bottom:root=>{
   const scopes=[root,...root.querySelectorAll('*')];
   for(let e=root.parentElement;e;e=e.parentElement)scopes.push(e);
   for(const e of scopes){
     if(!e||e===document.documentElement||e===document.body)continue;
     if(e.scrollHeight>e.clientHeight+1&&['auto','scroll'].includes(getComputedStyle(e).overflowY))
       e.scrollTo({top:e.scrollHeight,behavior:'instant'});
   }
 }
};
}"""

CHECK_PAGE = r"""sel=>{
 const t=t132,root=document.querySelector(sel);
 if(!root)return {missing:sel};
 t.bottom(root);
 const controls=[...root.querySelectorAll('button,input:not([type=hidden]),select:not(.nativeChoice348),textarea,summary')]
   .filter(e=>t.vis(e)&&!e.disabled&&e.getAttribute('aria-disabled')!=='true');
 const visible=controls.filter(e=>{const r=e.getBoundingClientRect();
   return r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth+1;});
 const last=visible[visible.length-1];
 const rr=root.getBoundingClientRect();
 return {visible:t.vis(root),page:document.documentElement.scrollWidth-innerWidth,
   own:sel==='body'?0:root.scrollWidth-root.clientWidth,
   control:last?(last.id||last.textContent.trim().slice(0,30)):null,
   hit:last?t.hit(last):false,
   controls:visible.map(e=>({id:e.id||e.tagName,hit:t.hit(e)})),
   rect:[rr.left,rr.top,rr.right,rr.bottom]};
}"""

DESC = r"""root=>{
 return [...document.querySelectorAll(root+' p')].filter(e=>e.querySelector(':scope>.uiNextSecondary'))
 .map(e=>({id:e.id,text:e.textContent,lines:t132.vis(e)?t102.lines(e):[],
   width:e.clientWidth,scroll:e.scrollWidth,
   tokens:[...e.querySelectorAll('.uiNextToken,.uiNextQuote,.uiNextClause')].map(x=>({text:x.textContent,lines:t132.vis(x)?t102.lines(x):[]}))}));
}"""

def runtime():
    from playwright.sync_api import sync_playwright
    from PIL import Image

    shots = os.getenv("L132_SHOTS")
    report = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or "/usr/bin/google-chrome",
                                     args=["--no-sandbox", "--disable-gpu"])
        try:
            for w, h in [(390, 844), (360, 800)]:
                for theme in ["dark", "light"]:
                    key = f"{w}-{theme}"
                    if os.getenv("L132_ONLY") and os.getenv("L132_ONLY") != key:
                        continue
                    errors = []
                    data = {}
                    report[key] = data

                    def ck(ok, msg, detail=None):
                        if not ok:
                            raise AssertionError(f"FAIL L13.2 {key}: {msg}" +
                                                 ("" if detail is None else " " + str(detail)))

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
                        p.evaluate(COMMON)
                        p.evaluate(HELPERS)
                        ck(p.evaluate("document.documentElement.classList.contains('uiNext-milk')") ==
                           (theme == "light"), "unexpected theme")
                        return p

                    p = open_page()

                    def settle(ms=250):
                        p.wait_for_timeout(ms)

                    def snap(name):
                        if shots:
                            dest = Path(shots) / key
                            dest.mkdir(parents=True, exist_ok=True)
                            p.screenshot(path=str(dest / (name + ".png")))

                    def page(name, sel, screenshot=True):
                        settle()
                        if screenshot:
                            snap(name)
                        result = p.evaluate(CHECK_PAGE, sel)
                        ck(result.get("visible"), name + " not visible", result)
                        ck(result["page"] <= 1, name + " page horizontal overflow", result)
                        if name != "curve":
                            ck(result["own"] <= 1, name + " panel horizontal overflow", result)
                        ck(result["hit"], name + " bottom control not clickable", result)
                        data[name] = {"overflow": result["page"], "control": result["control"],
                                      "clickable": result["hit"]}
                        return result

                    def tab(name):
                        p.evaluate("""n=>{switchTab(n);document.querySelector('main .right').scrollTop=0;uiNext.apply()}""", name)
                        settle()

                    nav = {}
                    for name, tid in [("home", "home"), ("records", "records"), ("filters", "filters"),
                                      ("materials", "assets"), ("export", "export")]:
                        tab(tid)
                        settle(350)
                        n = p.evaluate("""()=>{const d=document.querySelector('#dock32'),m=document.querySelector('main'),
                          c=getComputedStyle(d),f=getComputedStyle(d,'::before');
                          return {shadow:c.boxShadow,bg:c.backgroundColor,mainBottom:m.getBoundingClientRect().bottom,
                          fade:f.backgroundImage,pointer:f.pointerEvents,
                          nav:[...d.querySelectorAll('button')].filter(t132.vis).map(e=>({id:e.id,hit:t132.hit(e)}))}}""")
                        image = Image.open(io.BytesIO(p.screenshot())).convert("RGB")
                        n["pixels"] = [image.getpixel((2, y)) for y in
                                       [int(n["mainBottom"]) + 2, h - 25, h - 2]]
                        nav[name] = n
                        ck(all(b["hit"] for b in n["nav"]), name + " navigation obstructed", n)
                        ck(n["fade"].startswith("linear-gradient") and n["pointer"] == "none",
                           name + " missing noninteractive bottom transition", n)
                        if theme == "light":
                            ck(min(min(v) for v in n["pixels"]) >= 215, name + " dark background behind navigation", n)
                        else:
                            ck(max(max(v) for v in n["pixels"]) < 80, name + " dark theme background", n)
                        page(name, "#" + tid)
                        tab(tid)

                    # Capture all secondary pages from their initial top position.
                    for tid, name in [("home", "home"), ("records", "records"), ("filters", "filters"),
                                      ("assets", "materials"), ("export", "export")]:
                        tab(tid)
                        settle(300)
                        snap(name)
                    if theme == "light":
                        for name in ["filters", "export"]:
                            ck(nav[name]["shadow"] == nav["records"]["shadow"], "light navigation shadow differs", nav)
                    data["navigation"] = {k: {"shadow": v["shadow"], "pixels": v["pixels"]} for k, v in nav.items()}

                    empty = p.evaluate("""async()=>{
                      const out={};
                      for(const [n,tab,s] of [['records','records','#recordList'],['filters','filters','#filters .empty36']]){
                        switchTab(tab);uiNext.apply();out[n]=t132.style(document.querySelector(s));
                      }
                      out.recordsEmpty=document.querySelector('#recordList').hasAttribute('data-ui-record-empty');
                      return out;
                    }""")
                    ck(empty["records"]["text"] == "暂无保存记录" and empty["recordsEmpty"], "records empty text", empty)
                    ck(empty["filters"]["text"] == "尚无滤镜。点击右上角「＋ 导入」添加 .cube 文件。",
                       "filter empty text", empty)
                    ck(0 < empty["filters"]["height"] < 70 and empty["filters"]["padding"] == "8px 12px",
                       "filter empty state not compact", empty)
                    for n in ["records", "filters"]:
                        e = empty[n]
                        ck(e and e["width"] > 0 and e["font"] == "13px" and e["line"] == "20px" and e["align"] == "center",
                           "empty state typography " + n, empty)
                    data["empty"] = {k: ({x: v[x] for x in ["height", "padding", "font", "line"]}
                                         if isinstance(v, dict) else v) for k, v in empty.items()}

                    dynamic = p.evaluate("""async()=>{
                      switchTab('records');await records();uiNext.apply();await new Promise(r=>setTimeout(r,80));
                      const e=document.querySelector('#recordList'),original=e.textContent;
                      const row=document.createElement('div');row.className='record';row.textContent='测试记录';
                      e.replaceChildren(row);await new Promise(r=>setTimeout(r,80));
                      const populated={marker:e.hasAttribute('data-ui-record-empty'),text:e.textContent};
                      e.textContent=original;await new Promise(r=>setTimeout(r,80));
                      return {populated,empty:e.hasAttribute('data-ui-record-empty'),text:e.textContent};
                    }""")
                    ck(not dynamic["populated"]["marker"] and dynamic["populated"]["text"] == "测试记录"
                       and dynamic["empty"] and dynamic["text"] == "暂无保存记录", "dynamic records empty state", dynamic)

                    tab("home")
                    summaries = p.locator("#home details > summary")
                    markers = []
                    for i in range(summaries.count()):
                        summary = summaries.nth(i)
                        if not summary.is_visible():
                            continue
                        summary.scroll_into_view_if_needed()
                        state = """e=>{const c=getComputedStyle(e,'::after');return {
                          open:e.parentElement.open,text:e.textContent.trim(),content:c.content,
                          list:getComputedStyle(e).listStyleType,transform:c.transform,
                          height:e.getBoundingClientRect().height}}"""
                        before = summary.evaluate(state)
                        ck(not before["open"], "unexpected initially open home disclosure", before)
                        ck(before["content"] == '"›"' and before["list"] == "none" and before["height"] >= 44,
                           "home disclosure marker", before)
                        summary.focus()
                        p.keyboard.press("Enter")
                        settle(250)
                        opened = summary.evaluate(state)
                        ck(opened["open"] and opened["transform"] not in ["none", "matrix(1, 0, 0, 1, 0, 0)"],
                           "Enter did not open home disclosure", opened)
                        p.keyboard.press("Space")
                        settle(250)
                        closed = summary.evaluate(state)
                        ck(not closed["open"] and closed["text"] == before["text"],
                           "Space did not close home disclosure", closed)
                        markers.append(before["text"])
                    ck(len(markers) >= 2, "home disclosures missing", markers)
                    data["homeDisclosures"] = markers

                    expected = {
                        "export": [
                            "从原片渲染，可按需缩小。浏览器 Canvas 的尺寸/内存上限可能导致超大图导出失败（明确报错，不自动降低分辨率）。输出是 8-bit sRGB 渲染，不保留 RAW、原 ICC、EXIF 或 16-bit。JPG 以所选底色合成透明区域。PNG 和 WebP 保留透明度。",
                        ],
                        "assets": [
                            "同名（不含扩展名）自动配对；不同名可手动选择或按自然排序补配。请确保两图是同尺寸、同构图的同一照片。",
                        ],
                        "node": [
                            "拖动旋转网格（9³采样）；下方切片点选输入颜色。原 LUT 不会被覆盖。",
                        ],
                    }

                    def descriptions(name):
                        values = p.evaluate(DESC, "#" + name)
                        for text in expected[name]:
                            ck(any(v["text"] == text and v["lines"] for v in values),
                               name + " original description missing or ungrouped", [v["text"] for v in values])
                        for v in values:
                            lines = [line.strip() for line in v["lines"] if line.strip()]
                            ck(v["scroll"] <= v["width"] + 1, name + " description overflow", v)
                            if len(lines) > 1:
                                ck(len(lines[-1].strip("。！？，；、：.")) > 1 and lines[-1] not in ["16-bit。", "16 bit."],
                                   name + " orphan ending", v)
                                for line in lines[1:]:
                                    ck(line[0] not in "。！？，；、：）", name + " punctuation starts a line", v)
                        data[name + "-descriptions"] = [v["lines"] for v in values if v["lines"]]

                    for tid in ["export", "assets"]:
                        tab(tid)
                        descriptions(tid)

                    fixture = p.evaluate("""async()=>{
                      const e=document.createElement('p');e.className='note';
                      document.querySelector('#export').append(e);switchTab('export');
                      const original='导出保留原始尺寸。TIFF 支持 8 bit 或 16 bit。';
                      e.textContent=original;uiNext.apply();
                      const first={text:e.textContent,lines:t102.lines(e),
                        grouped:[...e.querySelectorAll('.uiNextClause,.uiNextToken')].map(x=>x.textContent)};
                      const long='检查长文件名。'+'GuangyuLongFilename'.repeat(12)+'。保留原文。';
                      e.textContent=long;await new Promise(r=>setTimeout(r,100));
                      const second={text:e.textContent,scroll:e.scrollWidth,client:e.clientWidth};
                      document.documentElement.classList.remove('g345');uiNext.apply();
                      const restored={text:e.textContent,children:e.children.length,
                        remaining:document.querySelectorAll('.uiNextSecondary,.uiNextClause,.uiNextToken,[data-ui-record-empty],[data-ui-free-edge]').length};
                      document.documentElement.classList.add('g345');uiNext.apply();
                      const regrouped=e.querySelectorAll('.uiNextSecondary').length;
                      e.remove();
                      return {original,first,long,second,restored,regrouped};
                    }""")
                    ck(fixture["first"]["text"] == fixture["original"] and
                       any("16 bit" in x for x in fixture["first"]["grouped"]), "spaced English unit grouping", fixture)
                    ck(fixture["second"]["text"] == fixture["long"] and
                       fixture["second"]["scroll"] <= fixture["second"]["client"] + 1, "long filename wrapping", fixture)
                    ck(fixture["restored"]["text"] == fixture["long"] and fixture["restored"]["children"] == 0
                       and fixture["restored"]["remaining"] == 0 and fixture["regrouped"] > 0,
                       "original appearance restoration", fixture)

                    tab("home")
                    with p.expect_file_chooser() as fc:
                        p.locator("#batch34").click()
                    fc.value.set_files(str(STUDIO / "sample.jpg"))
                    p.wait_for_function("sourceBitmap25&&!busy")
                    settle(500)
                    p.evaluate("switchTab('edit')")
                    settle()
                    click(p, "#goedit")
                    click(p, "#cat75_1")
                    click(p, "#cmd75_1_5", 400)
                    if not p.evaluate("document.querySelector('main .right').getBoundingClientRect().height>100"):
                        click(p, "#fold61", 400)
                    if p.evaluate("!document.querySelector('#rail75').hidden"):
                        click(p, "#cat75_1", 300)
                    settle(350)
                    ck(p.evaluate("document.body.dataset.editPane") == "node", "node panel did not open")
                    descriptions("node")
                    page("nodes", "main .right")

                    if p.evaluate("document.querySelector('#panel40').hidden"):
                        click(p, "#layers40", 350)
                    settle(350)
                    layer = p.evaluate("""()=>{
                      const parse=s=>(s.match(/[0-9.]+/g)||[]).map(Number);
                      const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)})
                        .reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
                      return [...document.querySelectorAll('#panel40 .foot40>button')].map(e=>{
                        const c=getComputedStyle(e),a=lum(parse(c.color)),b=lum(parse(c.backgroundColor));
                        return {id:e.id,disabled:e.disabled,opacity:+c.opacity,
                          ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
                      });
                    }""")
                    disabled = [x for x in layer if x["disabled"]]
                    ck(disabled and all(x["opacity"] == 1 and x["ratio"] >= 4.5 for x in disabled),
                       "disabled layer controls readability", layer)
                    ck({x["id"] for x in disabled} >= {"up40", "down40"}, "disabled layer state changed", layer)
                    data["layers-disabled"] = disabled
                    page("layers", "#panel40")
                    material = p.evaluate("""async()=>{
                      document.querySelector('#showTray71').click();
                      const tray=document.querySelector('#tray71');
                      for(let i=0;i<30&&!tray.querySelector('#strip71>p');i++)
                        await new Promise(r=>setTimeout(r,100));
                      uiNext.apply();
                      const strip=tray.querySelector('#strip71'),e=strip.querySelector(':scope>p');
                      const out={text:t132.style(e),box:t132.style(strip),open:tray.open};
                      tray.close();
                      await new Promise(r=>setTimeout(r,100));
                      return out;
                    }""")
                    ck(material["open"] and material["text"] and material["text"]["width"] > 0 and
                       material["text"]["font"] == "13px" and material["text"]["line"] == "20px" and
                       material["text"]["align"] == "center" and material["box"]["padding"] == "8px 12px",
                       "materials empty state typography", material)
                    data["materials-empty"] = material
                    click(p, "#layers40", 250)

                    p.evaluate("document.querySelector('#choose43').showModal()")
                    settle(350)
                    page("masks", "#choose43")
                    p.evaluate(LARGE, "#choose43")
                    settle(200)
                    # Simulate a 34px gesture-navigation inset using the generated stylesheet itself.
                    p.evaluate("""()=>{
                      window.safe132=[];
                      const walk=rules=>{for(const r of rules){
                        if(r.style&&r.style.cssText.includes('env(safe-area-inset-bottom)')){
                          const old=r.style.cssText;safe132.push([r,old]);
                          r.style.cssText=old.replace(/env\\(safe-area-inset-bottom\\)/g,'34px');
                        }
                        if(r.cssRules)walk(r.cssRules);
                      }};
                      for(const sheet of document.styleSheets){try{walk(sheet.cssRules)}catch(e){}}
                    }""")
                    settle(150)
                    mask = p.evaluate("""()=>{
                      const d=document.querySelector('#choose43');t132.bottom(d);
                      const r=d.getBoundingClientRect(),c=getComputedStyle(d);
                      const last=document.querySelector('#white43'),b=last.getBoundingClientRect();
                      return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,padding:parseFloat(c.paddingBottom),
                        lastBottom:b.bottom,lastTop:b.top,lastHit:t132.hit(last),
                        closeHit:t132.hit(document.querySelector('#no43')),
                        overflow:d.scrollWidth-d.clientWidth,changed:safe132.length};
                    }""")
                    ck(mask["changed"] > 0 and mask["padding"] >= 54 and mask["top"] >= 0 and
                       mask["bottom"] <= h + 1 and mask["lastBottom"] <= mask["bottom"] - 34 and
                       mask["lastBottom"] <= h - 34 and mask["lastHit"] and mask["overflow"] <= 1,
                       "large-font mask dialog safe area", mask)
                    snap("masks-large")
                    data["masks-large"] = mask
                    p.evaluate("""()=>{for(const [r,old] of safe132)r.style.cssText=old;
                      for(const e of document.querySelectorAll('[data-test-font]')){
                        e.style.removeProperty('font-size');e.removeAttribute('data-test-font')}
                      document.querySelector('#choose43').close();}""")

                    click(p, "#openLab37", 800)
                    p.wait_for_function("document.querySelector('#lab37').dataset.ready==='1'", timeout=30000)
                    settle(350)
                    page("darkroom", "#lab37")
                    p.evaluate("document.querySelector('#lab37').close();uiNext.apply()")

                    p.set_viewport_size({"width": h, "height": w})
                    settle(400)
                    curve(p)
                    settle(400)
                    snap("curve")

                    def edges(selector, position):
                        p.evaluate("""([s,pos])=>{const e=document.querySelector(s),max=Math.max(0,e.scrollWidth-e.clientWidth);
                          e.scrollTo({left:pos==='start'?0:pos==='end'?max:Math.round(max/2),behavior:'instant'});
                          e.dispatchEvent(new Event('scroll'));uiNext.apply();}""", [selector, position])
                        settle(150)
                        return p.evaluate("""s=>{const e=document.querySelector(s);return {
                          x:e.scrollLeft,max:e.scrollWidth-e.clientWidth,width:e.clientWidth,
                          state:e.getAttribute('data-ui-free-edge'),mask:getComputedStyle(e).webkitMaskImage,
                          buttons:[...e.querySelectorAll(':scope>button')].filter(t132.vis).map(b=>({
                            id:b.id,x:b.offsetLeft-e.scrollLeft,w:b.clientWidth,
                            fade:b.hasAttribute('data-ui-edge'),mask:getComputedStyle(b).webkitMaskImage,
                            values:[0,1,2,3].map(i=>parseFloat(b.style.getPropertyValue('--ui-edge'+i)))}))}}""", selector)

                    curve_data = {}
                    for position in ["start", "middle", "end"]:
                        e = edges("#freeTabs24", position)
                        expected_state = ("both" if e["x"] > 1 and e["max"] - e["x"] > 1 else
                                          "start" if e["x"] > 1 else
                                          "end" if e["max"] - e["x"] > 1 else "none")
                        ck(e["state"] == expected_state, "curve channel fade state", e)
                        if expected_state == "none":
                            ck(e["mask"] == "none", "non-scrollable curve channel faded", e)
                        else:
                            ck("linear-gradient" in e["mask"], "curve channel fade missing", e)
                        curve_data[position] = {"x": e["x"], "max": e["max"], "state": e["state"]}

                    dock = edges("#dock32", "start")
                    if dock["max"] <= 1:
                        ck(not any(b["fade"] for b in dock["buttons"]), "non-scrollable landscape toolbar faded", dock)
                    page("curve", "main .right", screenshot=False)

                    # A narrower landscape viewport forces the editor toolbar to scroll.
                    p.set_viewport_size({"width": 640, "height": 360})
                    settle(450)
                    p.evaluate("uiNext.apply()")
                    dock_data = {}
                    for position in ["start", "middle", "end"]:
                        e = edges("#dock32", position)
                        left = e["x"] > 1
                        right = e["max"] - e["x"] > 1
                        for b in e["buttons"]:
                            if not b["fade"]:
                                continue
                            v = b["values"]
                            if not left:
                                ck(v[0] < 0 and v[1] < 0, "toolbar faded at left boundary", e)
                            if not right:
                                ck(v[2] > b["w"] and v[3] > b["w"], "toolbar faded at right boundary", e)
                        if e["max"] > 1:
                            ck(any(b["fade"] for b in e["buttons"]), "scrollable toolbar has no edge fade", e)
                        else:
                            ck(not any(b["fade"] for b in e["buttons"]), "non-scrollable toolbar faded", e)
                        dock_data[position] = {"x": e["x"], "max": e["max"],
                                               "faded": [b["id"] for b in e["buttons"] if b["fade"]]}
                    data["curve-edges"] = curve_data
                    data["dock-edges"] = dock_data
                    ck(not errors, "page errors", errors)
                    p.context.close()

                    p = open_page()
                    camera(p)
                    cam = p.evaluate("""()=>{const size=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]};
                      return {stage:size('#stage344'),shutter:size('#fire344'),
                        bg:getComputedStyle(document.querySelector('#deck344')).backgroundColor}}""")
                    ck(cam["shutter"] == [70, 70] and (w != 390 or cam["stage"] == [390, 633]),
                       "camera dimensions", cam)
                    p.evaluate("""()=>{window.l132clicks=0;window.FeedbackUI={play(){},click(){l132clicks++}};
                      photo344.album();photo344.event('album',[])}""")
                    settle(350)
                    ce = p.evaluate("""()=>{const e=document.querySelector('#list344>[data-ui-collection-empty]');
                      return t132.style(e)}""")
                    ck(ce and ce["text"] == "尚无拍摄记录" and ce["font"] == "13px" and
                       ce["line"] == "20px" and ce["align"] == "center" and ce["padding"] == "8px 12px",
                       "camera album empty state", ce)
                    ck(p.evaluate("l132clicks") == 0, "camera played click sound")
                    data["camera"] = cam
                    ck(not errors, "camera page errors", errors)
                    p.context.close()
                    print("PASS L13.2", key, flush=True)
        finally:
            browser.close()
    if os.getenv("L132_REPORT"):
        Path(os.environ["L132_REPORT"]).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    runtime()
    print("PASS check_l132", bundle_size(STUDIO), "generated bytes")
