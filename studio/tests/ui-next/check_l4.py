#!/usr/bin/env python3
"""L4.1 + L4.2 + L4.3 static checks: bug fixes, zero-reflow core, flagship micro-interactions, bidirectional shared transitions, shutter morph, home stagger & dialog close."""
from pathlib import Path
import re, subprocess, sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"

def fail(msg):
    raise SystemExit("FAIL " + msg)

def read(p):
    if not p.is_file():
        fail("missing " + str(p.relative_to(ROOT)))
    text = p.read_text(encoding="utf-8")
    from ui_css import expand, unpack, bundle_size
    return expand(unpack(text) if p.name == "index.html" else text) if p.name in ("ui-next.css", "index.html") else text

def block(css, selector_fragment):
    out = []
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        if selector_fragment in m.group(1):
            out.append((m.group(1).strip(), m.group(2)))
    return out

def main():
    css = read(STUDIO / "ui-next.css")
    js = read(STUDIO / "ui-next.js")
    cam = read(STUDIO / "camera-ui-next.js")
    html = read(STUDIO / "assets" / "index.html")

    if re.search(r"body\s*\*\s*[,{]", css):
        fail("universal body * selector still present in ui-next.css")

    if "offsetWidth" in js or "offsetWidth" in cam:
        fail("offsetWidth forced reflow still present")

    for sel, body in block(css, "#picture::after"):
        if "dashed" in body:
            fail("permanent dashed midpoint line still present")
    if "body.editing #picture::after" in css:
        fail("#picture::after is permanently visible on body.editing")
    if "#picture.uiNext-beam::after" not in css:
        fail("transient 50% beam rule missing")
    if "splitHeld" not in js:
        fail("midpoint beam must be tied to active dragging")

    focus = [b for s, b in block(css, "#focus344::after") if "border" in b]
    if not focus:
        fail("#focus344::after rule missing")
    alphas = re.findall(r"rgb\(255 224 121 / \.(\d+)\)", " ".join(focus))
    if not alphas or max(int(a) for a in alphas) <= 0:
        fail("#focus344::after border alpha is not visible")
    kf = re.search(r"@keyframes uiNextFocus\{([^@]*?)\}\}", css)
    if not kf or "opacity:0" not in kf.group(1).replace(" ", ""):
        fail("uiNextFocus must converge and fade out")

    if re.search(r"button[^{}]*:active[^{}]*\{[^}]*background", css):
        fail("button:active overwrites background")

    tilt = js[js.find("window.uiNextTilt"):js.find("function syncTilt")]
    place = js[js.find("function placeRim"):js.find("function ensureRim")]
    if not tilt or "getBoundingClientRect" in tilt or "getBoundingClientRect" in place:
        fail("uiNextTilt must not call getBoundingClientRect")
    if "cacheRim" not in js or "ResizeObserver" not in js:
        fail("rim rect cache missing")

    if re.search(r"\bwarned\b", js):
        fail("warn still uses permanent latch")
    if "lastWarnText" not in js or "lastWarnAt" not in js or "3000" not in js:
        fail("warn cooldown missing")

    for name, src, fn in [("ui-next.js", js, "scheduleSync"), ("camera-ui-next.js", cam, "scheduleDecorate")]:
        if "function " + fn not in src or "requestAnimationFrame" not in src:
            fail(name + " missing rAF coalescing " + fn)
        if re.search(r"new MutationObserver\((sync|decorate)\)", src):
            fail(name + " observer still runs synchronously")
    if "queueMicrotask(()=>{pulsing=false})" not in js:
        fail("pulse re-entry guard must keep delayed reset")

    cap = [b for s, b in block(css, "::after") if "--ui-cap-" in b]
    if not cap or any(re.search(r"transition:[^;]*(width|height)", b) for b in cap):
        fail("capsule still transitions width/height")
    if not any("scale(" in b and "translate3d" in b for b in cap):
        fail("capsule must be transform-driven")
    for token in ["jelly", "uiNext-press", "--ui-tilt", "uiNext-zero"]:
        if token not in js + css:
            fail("L4.2 feature missing: " + token)
    if "uiNext-snap" not in cam:
        fail("categories347 no-replay guard missing")

    for token in ["体验实验室", "labNext", "uiNext.prefs", "data-next="]:
        if token in css + js + cam + html:
            fail("added settings leaked: " + token)
    if "localStorage" in js or "localStorage" in cam:
        fail("UI-next must not persist preferences")
    if 'id="uiNext"' not in html or "cameraUiNext" not in html:
        fail("assembled index.html missing UI-next payload")

    from ui_css import bundle_size
    size = bundle_size(STUDIO)
    print("ui-next bundle bytes", size)
    # L4.3 checks: aspect-safe bidirectional fly, LUT canvas snapshot, shutter inner morph, home stagger, dialog close
    if "clipPath" not in cam or "reverse:true" not in cam or "reviewOrigin" not in cam:
        fail("L4.3 bidirectional aspect-safe fly missing in camera-ui-next.js")
    if "snapThumb" not in cam or "toDataURL" not in cam or "flyLutSwatch" not in js:
        fail("L4.3 LUT canvas snapshot transition missing")
    for token in ["uiNextShutterPulse", "uiNextRecStart", "uiNextRecEnd", "uiNext-fire-pulse", "uiNext-rec-end"]:
        if token not in css + cam:
            fail("L4.3 shutter inner morph missing: " + token)
    if re.search(r"#fire344\s*\{[^}]*(width|height|min-width|min-height)\s*:", css):
        fail("L4.3 must not alter #fire344 outer dimensions or hitbox")
    for token in ["uiNextHomeIn", "#home #hero32", "#home #import32", "#home #shortcuts32", "35ms", "70ms"]:
        if token not in css:
            fail("L4.3 home staggered entrance missing: " + token)
    if "uiNextDialogExit" not in css or "exitDialog" not in js or "duration:180" not in js:
        fail("L4.3 smooth 180ms dialog close overlay missing")

    # L4 cap was 45 KiB; superseded by the staged L5 budgets in check_l5.py (L5.3 <= 64 KiB).
    if size > 99999:
        fail("UI-next bundle exceeds L9 generated-output limit 99,999 bytes")

    for banned in ["java/LightCamera.java", "AndroidManifest.xml"]:
        if "uiNext" in read(STUDIO / banned):
            fail(banned + " was modified by UI track")

    print("PASS check_l4")

if __name__ == "__main__":
    if "--assemble" in sys.argv:
        subprocess.check_call([sys.executable, str(STUDIO / "assemble.py")], cwd=str(STUDIO))
    main()
