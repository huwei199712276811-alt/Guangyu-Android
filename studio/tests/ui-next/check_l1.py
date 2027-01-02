#!/usr/bin/env python3
"""L1 static checks for the full-app UI-NEXT motion layer. No device, no APK."""
from pathlib import Path
import re, subprocess, sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
ASSEMBLE = STUDIO / "assemble.py"
CSS = STUDIO / "ui-next.css"
JS = STUDIO / "ui-next.js"
HTML = STUDIO / "assets" / "index.html"
LAB37 = STUDIO / "lab37.js"

def fail(msg):
    raise SystemExit("FAIL " + msg)

def read(p):
    if not p.is_file():
        fail("missing " + str(p.relative_to(ROOT)))
    text = p.read_text(encoding="utf-8")
    from ui_css import expand, unpack, bundle_size
    return expand(unpack(text) if p.name == "index.html" else text) if p.name in ("ui-next.css", "index.html") else text

def lin(c):
    c = c / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lum(hex_color):
    h = hex_color.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

def contrast(a, b):
    L1, L2 = lum(a), lum(b)
    lighter, darker = max(L1, L2), min(L1, L2)
    return (lighter + 0.05) / (darker + 0.05)

def mix(fg, bg, alpha):
    def rgb(h):
        h = h.lstrip("#")
        return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    f, g = rgb(fg), rgb(bg)
    m = [round(f[i] * alpha + g[i] * (1 - alpha)) for i in range(3)]
    return "#%02X%02X%02X" % tuple(m)

def main():
    assemble = read(ASSEMBLE)
    css = read(CSS)
    js = read(JS)
    html = read(HTML)
    lab37 = read(LAB37)

    glass_css = assemble.rfind('read("glass345.css")')
    next_css = assemble.rfind("read('ui-next.css')")
    glass_js = assemble.rfind('read("glass345.js")')
    next_js = assemble.rfind("read('ui-next.js')")
    if min(glass_css, next_css, glass_js, next_js) < 0:
        fail("assemble.py missing glass345 or ui-next injection")
    if not (glass_css < next_css and glass_js < next_js):
        fail("ui-next must inject after glass345")
    if "UI-NEXT presentation layer" not in assemble:
        fail("assemble.py missing UI-NEXT ownership comment")

    if 'id="uiNext"' not in html:
        fail("assembled index.html missing style#uiNext")
    glass_pos = html.rfind('id="glass345"')
    next_pos = html.rfind('id="uiNext"')
    if glass_pos < 0 or next_pos < 0 or next_pos < glass_pos:
        fail("assembled CSS order is not glass345 then uiNext")

    banned_ui = ["体验实验室", "启用新版 UI 动效与玻璃面板", "labNext", "uiNext.prefs", "data-next="]
    for token in banned_ui:
        if token in js or token in css or token in html:
            fail("added settings/control leaked: " + token)
    if "localStorage" in js:
        fail("ui-next.js must not persist new preferences")
    if re.search(r"localStorage\.(ui345|layout75|motion37|safe75)", js):
        fail("ui-next.js must not reuse existing preference keys")

    needed = [
        "#dock32", "#editTabs", "#tabs37", "#categories347", "#hint345",
        "#divider", "#split348", "#job32", "#toast", "#dial350", "#more348",
        "#focus344", "#list344", "#swatches35", "#hero32", "uiNext-motion",
        "uiNext-blur", "prefers-reduced-motion",
    ]
    blob = css + "\n" + js
    for token in needed:
        if token not in blob:
            fail("full-app motion coverage missing: " + token)

    pairs = [
        ("#F5F7F8", "#14202A", "dark primary"),
        ("#C0CBD4", "#14202A", "dark secondary"),
        ("#13240E", "#BFFF62", "dark selected pill"),
        ("#14232E", "#F4F7FA", "light primary"),
        ("#3B5062", "#F4F7FA", "light secondary"),
        ("#FFFFFF", "#285B13", "light selected pill"),
    ]
    for fg, bg, name in pairs:
        ratio = contrast(fg, bg)
        print(f"contrast {name}: {ratio:.2f}")
        if ratio < 7:
            fail(f"{name} contrast {ratio:.2f} < 7 (AA+)")
        def present(color):
            if color in css:
                return True
            rgb = " ".join(str(int(color[i:i + 2], 16)) for i in (1, 3, 5))
            return ("rgb(" + rgb + "/") in css
        if not present(fg) or not present(bg):
            fail("token missing from ui-next.css: " + name)

    for fg, panel, back, name in [
        ("#F5F7F8", "#14202A", "#FFFFFF", "dark primary @90% on white"),
        ("#C0CBD4", "#14202A", "#FFFFFF", "dark secondary @90% on white"),
        ("#14232E", "#F4F7FA", "#000000", "light primary @90% on black"),
        ("#3B5062", "#F4F7FA", "#000000", "light secondary @90% on black"),
    ]:
        ratio = contrast(fg, mix(panel, back, 0.9))
        print(f"contrast {name}: {ratio:.2f}")
        if ratio < 4.5:
            fail(f"{name} contrast {ratio:.2f} < 4.5")

    blur_rules = re.findall(r"[^{}]+\{[^{}]*backdrop-filter:\s*blur\(([^)]+)\)", css)
    if len(blur_rules) > 2:
        fail("too many ui-next blur rules: " + str(len(blur_rules)))
    for raw in blur_rules:
        raw = raw.strip()
        if raw.startswith("var("):
            continue
        px = float(re.sub(r"[^0-9.]", "", raw) or "0")
        if px > 12:
            fail("blur exceeds 12px: " + raw)

    forbidden = [
        "#swatches35 button",
        "#looks35 button",
        "#list40 .row40",
        "#rows75 .row75",
        "#materials71 .card",
        "#list344 img",
    ]
    for sel in forbidden:
        if re.search(re.escape(sel) + r"[^{]*\{[^}]*backdrop-filter:\s*blur", css):
            fail("per-card blur on scrollable list: " + sel)
    if "backdrop-filter:none!important" not in css.replace(" ", ""):
        fail("ui-next.css must disable per-card/list blur")

    ids = [
        "dock32", "job32", "settings345", "hint345", "divider", "split",
        "stage344", "panel40", "lab37", "rail75", "looks35", "swatches35",
        "panel43", "env345", "done345", "toast",
    ]
    for i in ids:
        if i not in html:
            fail("missing DOM id " + i)
    if "materials71" not in html:
        fail("missing materials71 contract")

    for name in ["Environment345", "window.layerState28", "window.forecast345", "Camera344", "photo344"]:
        if name not in html:
            fail("missing bridge/contract " + name)

    if "GPL-3.0-or-later" not in lab37 or "GPL-3.0-or-later" not in html:
        fail("lab37 GPL notice missing")
    if "恢复原版外观" not in html:
        fail("legacy look option missing")
    if "function groupName348" not in html:
        fail("groupName348 missing")
    if "holdTimeout350" not in html and "480" not in html:
        fail("existing long-press contracts missing")

    cam = STUDIO / "camera-ui-next.js"
    from ui_css import bundle_size
    size = bundle_size(STUDIO)
    print("ui-next bytes", size)
    if size > 100 * 1024:
        fail("ui-next.css+js+camera-ui-next exceed 100 KB")

    for banned in ["LightCamera.java", "MovieSession352.java", "MovieFile352.java", "Live354.java"]:
        text = read(STUDIO / "java" / banned)
        if "uiNext" in text or "ui-next" in text:
            fail(banned + " was modified by UI track")

    print("PASS check_l1")

if __name__ == "__main__":
    if "--assemble" in sys.argv:
        subprocess.check_call([sys.executable, str(ASSEMBLE)], cwd=str(STUDIO))
    main()
