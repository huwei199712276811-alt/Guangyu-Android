#!/usr/bin/env python3
"""L6.1 static & runtime checks: HSL param-eye26 single-row, uiNext-milk light theme, light76 dark preservation, dialog exit overlay, slider zero-detent, focus/shutter/album & native Environment345/FeedbackUI."""
from pathlib import Path
import os, re, subprocess, sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
JAVA = STUDIO / "java"

def fail(msg):
    raise SystemExit("FAIL " + msg)

def read(p):
    if not p.is_file():
        fail("missing " + str(p.relative_to(ROOT)))
    text = p.read_text(encoding="utf-8")
    from ui_css import expand, unpack, bundle_size
    return expand(unpack(text) if p.name == "index.html" else text) if p.name in ("ui-next.css", "index.html") else text

def runtime():
    try:
        from playwright.sync_api import sync_playwright
    except Exception:
        print("SKIP L6.1 runtime checks: playwright unavailable"); return
    chrome = os.getenv("CHROME", "/tmp/chromium")
    if not Path(chrome).exists():
        print("SKIP L6.1 runtime checks: chromium unavailable"); return

    def asset(r):
        f = r.request.url.split(".invalid/")[-1]
        data = (STUDIO / "assets" / f).read_bytes()
        ext = f.split(".")[-1]
        ct = {"html": "text/html; charset=UTF-8", "mjs": "text/javascript", "js": "text/javascript", "wasm": "application/wasm", "tflite": "application/octet-stream", "task": "application/octet-stream", "bin": "application/octet-stream"}.get(ext, "application/octet-stream")
        r.fulfill(body=data, content_type=ct)

    results = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        for W, Hh in [(390, 844), (360, 800)]:
            p = b.new_page(viewport={"width": W, "height": Hh}, is_mobile=True, has_touch=True, device_scale_factor=2)
            p.set_default_timeout(45000)
            p.route("https://local.lut.invalid/**", asset)
            # Start in the dark time-of-day theme regardless of the host clock.
            p.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,23,0,0).getTime(),s=O.now();
              class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}static now(){return t+O.now()-s}}
              window.Date=D;})()""")
            p.goto("https://local.lut.invalid/index.html")
            p.wait_for_function("window.init31 && !busy")

            # Instrument FeedbackUI spy
            p.evaluate("window._fbLog=[]; window.FeedbackUI={play:(k)=>window._fbLog.push(k), click:()=>window._fbLog.push('click')};")

            with p.expect_file_chooser() as fc:
                p.locator("#batch34").click()
            fc.value.set_files([str(STUDIO / "sample.jpg")])
            p.wait_for_function("sourceBitmap25 && !busy")
            p.wait_for_timeout(600)
            p.evaluate("document.getElementById('fold61')?.click()")
            p.wait_for_timeout(350)

            # 1. HSL single-row .param-eye26 check (no wrapping!)
            p.evaluate("document.querySelector('#editTabs [data-edit=hsl]')?.click()")
            p.wait_for_timeout(300)
            hsl = p.evaluate("""() => {
                return [...document.querySelectorAll('#hslParams .param')].map(r => {
                    const l = r.querySelector('label').getBoundingClientRect();
                    const e = r.querySelector('.param-eye26').getBoundingClientRect();
                    const n = r.querySelector('input[type=number]').getBoundingClientRect();
                    return {h: Math.round(r.getBoundingClientRect().height), dyEye: Math.round(Math.abs((l.top+l.bottom)/2 - (e.top+e.bottom)/2)), dyNum: Math.round(Math.abs((l.top+l.bottom)/2 - (n.top+n.bottom)/2))};
                });
            }""")
            if not hsl or any(x["h"] > 48 or x["dyEye"] > 8 or x["dyNum"] > 8 for x in hsl):
                fail(f"{W}: L6.1 HSL param-eye26 still wrapped/misaligned {hsl}")

            # 2. Low-power body.light76 stays dark (not misclassified as light theme!)
            lp = p.evaluate("""() => {
                document.body.classList.add('light76');
                window.uiNext?.apply?.();
                const bg = getComputedStyle(document.querySelector('main .right')).backgroundColor;
                const m = bg.match(/[0-9]+/g).map(Number);
                document.body.classList.remove('light76');
                window.uiNext?.apply?.();
                return {bg, r: m[0], g: m[1], b: m[2]};
            }""")
            if lp["r"] > 80 or lp["g"] > 80 or lp["b"] > 80:
                fail(f"{W}: L6.1 body.light76 turned light instead of staying dark {lp}")

            # 3. Real light theme (#dock32.milk345 -> html.uiNext-milk) unifies drawer + Darkroom
            lm = p.evaluate("""() => {
                document.getElementById('dock32').classList.add('milk345');
                window.uiNext?.apply?.();
                const hasMilk = document.documentElement.classList.contains('uiNext-milk');
                const rightBg = getComputedStyle(document.querySelector('main .right')).backgroundColor;
                const rightInk = getComputedStyle(document.querySelector('main .right')).color;
                const lab = document.getElementById('lab37');
                lab.showModal();
                const dismiss = document.getElementById('dismiss37');
                const dismissInk = getComputedStyle(dismiss).color;
                const tabsBg = getComputedStyle(document.getElementById('tabs37')).backgroundColor;
                lab.close();
                document.getElementById('dock32').classList.remove('milk345');
                window.uiNext?.apply?.();
                return {hasMilk, rightBg, rightInk, dismissInk, tabsBg};
            }""")
            if not lm["hasMilk"] or "244, 247, 250" not in lm["rightBg"] or "20, 35, 46" not in lm["dismissInk"]:
                fail(f"{W}: L6.1 light theme (uiNext-milk) failed {lm}")

            # 4. Slider zero-detent feedback on #basic
            p.evaluate("document.querySelector('#editTabs [data-edit=basic]')?.click()")
            p.wait_for_timeout(250)
            det = p.evaluate("""async () => {
                window._fbLog = [];
                const rng = [...document.querySelectorAll('#basic .param input[type=range]')].find(r => +r.min < 0 && +r.max > 0);
                rng.value = String((+rng.max) * 0.5); rng.dispatchEvent(new Event('input', {bubbles:true}));
                rng.value = '0'; rng.dispatchEvent(new Event('input', {bubbles:true}));
                await Promise.resolve(); return {hasDetentClass: rng.closest('.param').classList.contains('uiNext-detent'), fb: window._fbLog.slice()};
            }""")
            if not det["hasDetentClass"] or "detent" not in det["fb"]:
                fail(f"{W}: L6.1 slider zero-detent failed {det}")

            # 5. Dialog exit overlay non-transparent & cleaned up
            dlg = p.evaluate("""async () => {
                const s = document.getElementById('settings345');
                s.showModal();
                await new Promise(r => setTimeout(r, 300));
                s.close();
                await new Promise(r => setTimeout(r, 20));
                const el = document.querySelector('.uiNextDialogExit');
                const bg = el ? getComputedStyle(el).backgroundColor : null;
                await new Promise(r => setTimeout(r, 260));
                return {bg, left: document.querySelectorAll('.uiNextDialogExit').length};
            }""")
            if not dlg["bg"] or dlg["bg"] == "rgba(0, 0, 0, 0)" or dlg["left"] != 0:
                fail(f"{W}: L6.1 dialog exit overlay failed {dlg}")

            results.append(f"{W}x{Hh}: HSL single-row h={hsl[0]['h']}px, light76 dark OK, uiNext-milk light OK, detent OK, dialog exit OK")

            # 6. L6.2 runtime checks: #strip32 2px border, #tools43 chips, .values75 12px + tabular-nums, #tray71/#strip71, #layerList28 surfaces
            l62 = p.evaluate("""() => {
                // a) #strip32 selected 2px border & radius (open #gofilm first to populate #strip32)
                document.getElementById('gofilm')?.click();
                const sbs = [...document.querySelectorAll('#strip32 button')];
                let stripOk = false;
                if (sbs.length) {
                    const sb = sbs[sbs.length - 1];
                    sb.click();
                    window.uiNext?.apply?.();
                    const cs = getComputedStyle(sb);
                    stripOk = parseFloat(cs.borderTopWidth) >= 1.9 && parseFloat(cs.borderRadius) >= 12;
                }
                // b) #tools43 chip styling & 1.7px stroke
                const tb = document.querySelector('#tools43 button');
                const ts = document.querySelector('#tools43 svg');
                const toolsOk = !!tb && parseFloat(getComputedStyle(tb).borderRadius) >= 11 && (!ts || Math.abs(parseFloat(getComputedStyle(ts).strokeWidth) - 1.7) < 0.15);
                // c) Crop dialog .values75 inputs: 12px radius + tabular-nums
                const dlg = document.createElement('dialog');
                dlg.className = 'values75';
                dlg.innerHTML = '<label>宽度<input type="number" value="800"></label>';
                document.body.append(dlg);
                dlg.showModal();
                const inp = dlg.querySelector('input');
                const ics = getComputedStyle(inp);
                const cropOk = Math.abs(parseFloat(ics.borderRadius) - 12) < 1 && ics.fontVariantNumeric.includes('tabular-nums');
                dlg.close(); dlg.remove();
                // d) #layerList28 row unified surface radius
                const lr = document.querySelector('#layerList28 .layerRow28');
                const layerOk = !lr || parseFloat(getComputedStyle(lr).borderRadius) >= 12;
                // e) #tray71 / #strip71 unified surface
                const st71 = document.getElementById('strip71');
                const matOk = !!st71 && parseFloat(getComputedStyle(st71).borderRadius) >= 12;
                return {stripOk, toolsOk, cropOk, layerOk, matOk};
            }""")
            if not all(l62.values()):
                fail(f"{W}: L6.2 runtime checks failed {l62}")


            p.wait_for_function('!busy')
            # 7. L6.3 runtime checks: Darkroom #tabs37 capsule & #options37-only animation (no replay on rebuild), Toast 160ms non-interactive fade-out copy, Camera dial/zoom Pin 3 CSS
            l63 = p.evaluate("""async () => {
                // a) Darkroom #tabs37: open lab37, switch tab -> #options37 animates & #lab37 does NOT; rebuild on same tab -> no capsule trail replay
                document.getElementById('openLab37')?.click();
                await new Promise(r => setTimeout(r, 320));
                const lab = document.getElementById('lab37');
                const tabs = document.getElementById('tabs37');
                const opts = document.getElementById('options37');
                const tabBtns = [...tabs.querySelectorAll('button')];
                let tabSwitchOk = false, rebuildNoReplayOk = false, labNoAnimOk = false;
                if (lab.open && tabBtns.length >= 4) {
                    tabBtns[3].click();
                    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
                    const capO = tabs.style.getPropertyValue('--ui-cap-o');
                    const capX = parseFloat(tabs.style.getPropertyValue('--ui-cap-x') || '0');
                    const hasTrail = tabs.querySelectorAll('.uiNextTrail').length > 0;
                    const optsAnims = opts.getAnimations().length;
                    const labAnims = lab.getAnimations().filter(a => a.playState === 'running').length;
                    tabSwitchOk = capO === '1' && capX > 20 && hasTrail && optsAnims > 0;
                    labNoAnimOk = labAnims === 0;
                    await new Promise(r => setTimeout(r, 280));
                    // Rebuild DOM on same tab via drawLab37()
                    document.getElementById('category37')?.dispatchEvent(new Event('change')); const curTab = tabs.querySelector('button.on37'); curTab?.click();
                    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
                    rebuildNoReplayOk = tabs.querySelectorAll('.uiNextTrail').length === 0 && lab.getAnimations().filter(a => a.playState === 'running').length === 0;
                }
                if (lab.open) lab.close();
                await new Promise(r => setTimeout(r, 240));

                // b) Toast 160ms non-interactive fade-out copy without extending original #toast timing
                const toastEl = document.getElementById('toast');
                toast('L6.3 渐隐测试');
                await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
                toastEl.style.display = 'none';
                await new Promise(r => setTimeout(r, 30));
                const exitEl = document.querySelector('.uiNextToastExit');
                const toastCopyOk = toastEl.style.display === 'none' && !!exitEl && getComputedStyle(exitEl).pointerEvents === 'none' && exitEl.textContent === 'L6.3 渐隐测试';
                await new Promise(r => setTimeout(r, 220));
                const toastCleanedOk = document.querySelectorAll('.uiNextToastExit').length === 0;
                return {tabSwitchOk, labNoAnimOk, rebuildNoReplayOk, toastCopyOk, toastCleanedOk};
            }""")
            if not all(l63.values()):
                fail(f"{W}: L6.3 runtime checks failed {l63}")

            p.close()
        b.close()
    for line in results:
        print("L6.1 runtime", line)

def main():
    css = read(STUDIO / "ui-next.css")
    js = read(STUDIO / "ui-next.js")
    cam = read(STUDIO / "camera-ui-next.js")
    html = read(STUDIO / "assets" / "index.html")
    env = read(JAVA / "Environment345.java")
    fb = read(JAVA / "FeedbackUI.java")

    from ui_css import bundle_size
    size = bundle_size(STUDIO)
    print("L6 ui-next bundle bytes", size)
    if size > 99999:
        fail(f"L6 bundle {size} exceeds L9 generated-output limit 99,999 bytes")

    if "body.light76" in css:
        fail("body.light76 must not be mapped to light theme tokens in ui-next.css")
    for tok in [
        "html.uiNext.uiNext-milk",
        "html.uiNext #edit .param[data-uih~=e]",
        "html.uiNext #edit .param.uiNext-detent",
        "html.uiNext #focus344[data-state=ok]",
        "html.uiNext #focus344[data-state=fail]",
    ]:
        if tok not in css:
            fail("missing L6.1 CSS token: " + tok)

    for tok in ["uiNext-milk", "detentState", "uiNext-detent", "setTimeout(()=>cacheDialog(a.target),260)"]:
        if tok not in js:
            fail("missing L6.1 JS token: " + tok)

    for tok in ["findAlbumTarget", "syncFocus", "fireDownAt", "'data-state']", "focusWatch.observe(f,{attributes:true,attributeFilter:['style']})"]:
        if tok not in cam:
            fail("missing L6.1 camera-ui-next token: " + tok)

    for tok in ["refreshMemory()", "getMemoryInfo", "lastSentX", "lastSentY"]:
        if tok not in env:
            fail("missing L6.1 Environment345 fix: " + tok)

    for tok in ['"detent"', "SEGMENT_TICK", "hasWindowFocus()"]:
        if tok not in fb:
            fail("missing L6.1 FeedbackUI upgrade: " + tok)
    if "Vibrator" in fb or "VIBRATE" in fb:
        fail("FeedbackUI must not use Vibrator/VIBRATE")

    if "uiNext-milk" not in html or "findAlbumTarget" not in html:
        fail("assembled index.html missing L6.1 payload")


    # L6.2 static checks
    if "#materials71" in css:
        fail("non-existent #materials71 selector should not remain in ui-next.css")
    for tok in [
        "html.uiNext #strip32 button.selected",
        "html.uiNext #maskPanel29 #tools43 button[aria-pressed=true]",
        "html.uiNext dialog.values75 label input",
        "html.uiNext #strip71",
        "html.uiNext .mount349",
        "html.uiNext #rows75 .row75",
    ]:
        if tok not in css:
            fail("missing L6.2 CSS token: " + tok)
    for tok in ["revealStrips", "snapFlip", "runFlip", "duration:180", "rows75"]:
        if tok not in js:
            fail("missing L6.2 JS token: " + tok)


    # L6.3 static checks
    for tok in [
        "html.uiNext #lab37 #tabs37",
        "html.uiNext .uiNextToastExit",
        "html.uiNext #deck344 #zoomRail348",
        "html.uiNext #deck344 #dial350::before",
        "html.uiNext #deck344 #dial350::after",
    ]:
        if tok not in css:
            fail("missing L6.3 CSS token: " + tok)
    for tok in ["slideOptions37", "revealTabs", "syncToastExit", "uiNextToastExit", "duration:160"]:
        if tok not in js:
            fail("missing L6.3 JS token: " + tok)
    for tok in ["syncCameraScales", "zoomRail348", "dial350"]:
        if tok not in cam:
            fail("missing L6.3 camera-ui-next token: " + tok)

    if "--no-runtime" not in sys.argv:
        runtime()
    print("PASS check_l6")

if __name__ == "__main__":
    main()
