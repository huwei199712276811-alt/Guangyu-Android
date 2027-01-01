#!/usr/bin/env python3
"""L2 static checks: shared-element motion, camera observer, zero added controls."""
from pathlib import Path
import re, subprocess, sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
ASSEMBLE = STUDIO / "assemble.py"
CSS = STUDIO / "ui-next.css"
JS = STUDIO / "ui-next.js"
CAM = STUDIO / "camera-ui-next.js"
HTML = STUDIO / "assets" / "index.html"

def fail(msg):
    raise SystemExit("FAIL " + msg)

def read(p):
    if not p.is_file():
        fail("missing " + str(p.relative_to(ROOT)))
    text = p.read_text(encoding="utf-8")
    from ui_css import expand, unpack, bundle_size
    return expand(unpack(text) if p.name == "index.html" else text) if p.name in ("ui-next.css", "index.html") else text

def main():
    assemble = read(ASSEMBLE)
    css = read(CSS)
    js = read(JS)
    cam = read(CAM)
    html = read(HTML)

    next_js = assemble.rfind("read('ui-next.js')")
    cam_js = assemble.rfind("read('camera-ui-next.js')")
    if next_js < 0 or cam_js < 0 or cam_js < next_js:
        fail("camera-ui-next.js must inject after ui-next.js")
    if "cameraUiNext" not in html:
        fail("assembled index.html missing camera-ui-next.js payload")

    banned = ["体验实验室", "labNext", "uiNext.prefs", "data-next=", "启用新版 UI"]
    blob = css + js + cam + html
    for token in banned:
        if token in blob:
            fail("added settings/control leaked: " + token)
    if "localStorage" in js or "localStorage" in cam:
        fail("UI-next scripts must not persist new preferences")

    needed = [
        "uiNextGhost", "review", "categories347", "uiNext-snap", "dial350",
        "uiNextDial", "more348", "pickerPanel348", "focus344", "split348",
        "group348", "movieList352", "holdTimeout350", "shutterButton350",
        "track351", "place()",
    ]
    src = css + js + cam + read(STUDIO / "camera344.js") + read(STUDIO / "camera350.js") + read(STUDIO / "camera351.js")
    for token in needed:
        if token not in src and token not in html:
            fail("L2 coverage missing: " + token)

    if "function place()" not in read(STUDIO / "camera344.js"):
        fail("place() missing from camera344.js")
    if "stage=el('div',deck,'stage344')" not in read(STUDIO / "camera344.js"):
        fail("stage344 construction changed or missing")
    if "holdMs350=()=>N()?.holdTimeout350?.()||500" not in read(STUDIO / "camera350.js"):
        fail("focal hold timeout contract changed")
    if "setTimeout(()=>{played354=true;N().play352(item.id,clip)},480)" not in read(STUDIO / "camera344.js"):
        fail("480ms Live Photo hold contract changed")

    blur_css = css
    if re.search(r"#list344[^\{]*\{[^}]*backdrop-filter:\s*blur", blur_css):
        fail("per-card blur on album list")
    if re.search(r"#movieList352[^\{]*\{[^}]*backdrop-filter:\s*blur", blur_css):
        fail("per-card blur on clips")
    if "backdrop-filter:none!important" not in css.replace(" ", ""):
        fail("must disable per-card/list blur")

    from ui_css import bundle_size
    size = bundle_size(STUDIO)
    print("ui-next+camera-ui-next bytes", size)
    if size > 100 * 1024:
        fail("ui-next + camera-ui-next exceed 100 KB")

    for banned_file in [
        "camera344.js", "camera350.js", "camera351.js", "camera352.js",
        "java/LightCamera.java", "java/MovieSession352.java", "java/MovieFile352.java", "java/Live354.java",
    ]:
        text = read(STUDIO / banned_file)
        if "uiNext" in text or "camera-ui-next" in text or "cameraUiNext" in text:
            fail(banned_file + " was modified by UI track")

    print("PASS check_l2")

if __name__ == "__main__":
    if "--assemble" in sys.argv:
        subprocess.check_call([sys.executable, str(ASSEMBLE)], cwd=str(STUDIO))
    main()
