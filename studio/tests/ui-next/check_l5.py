#!/usr/bin/env python3
"""L5.1 + L5.2a static checks: capsule stacking/contrast/scoping, directional trail, touch sound, single rAF scheduler & Codex boundary."""
from pathlib import Path
import re, subprocess, sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"

def fail(msg):
    raise SystemExit("FAIL " + msg)

def read(p):
    if not p.is_file():
        fail("missing " + str(p.relative_to(ROOT)))
    return p.read_text(encoding="utf-8")

def split_top(s):
    out, buf, depth = [], [], 0
    for ch in s:
        if ch == "(": depth += 1
        elif ch == ")": depth = max(0, depth - 1)
        if ch == "," and depth == 0:
            out.append("".join(buf).strip()); buf = []
        else:
            buf.append(ch)
    if buf: out.append("".join(buf).strip())
    return [x for x in out if x]

def main():
    css = read(STUDIO / "ui-next.css")
    js = read(STUDIO / "ui-next.js")
    cam = read(STUDIO / "camera-ui-next.js")
    html = read(STUDIO / "assets" / "index.html")

    size = sum((STUDIO / f).stat().st_size for f in ["ui-next.css", "ui-next.js", "camera-ui-next.js"])
    print("L5 ui-next bundle bytes", size)
    if size > 56 * 1024:
        fail(f"L5.2 bundle {size} exceeds 56 KiB")

    for m in re.finditer(r"([^{}]+)\{([^{}]*backdrop-filter[^{}]*)\}", css):
        for sel in split_top(m.group(1)):
            if not sel.startswith("html.uiNext"):
                fail("unscoped backdrop-filter selector: " + sel[:80])

    for dead in ["uiNext-in", "uiNext-dial"]:
        if dead in css or dead in js or dead in cam:
            fail("dead marker class still present: " + dead)

    for tok in [
        "isolation:isolate",
        "html.uiNext body #edit #editTabs{position:relative!important;isolation:isolate}",
        "position:fixed;left:10px;right:10px",
        "--ui-cap-bg:",
        "--ui-cap-bd:",
        "--ui-cap-ink:",
        ".uiNextTrail",
        ".uiNext-cap-on",
    ]:
        if tok not in css:
            fail("missing L5.1 CSS contract: " + tok)

    for tok in [
        "pickActive",
        "readLiveCap",
        "spawnTrail",
        "clearAllAnims",
        "isOwnClassMutation",
        "lastConfirmAt",
        "lastClickSfx",
        "an.oncancel=done",
    ]:
        if tok not in js:
            fail("missing L5.1 JS contract: " + tok)
    if "anim.oncancel=clearGhost" not in cam:
        fail("camera-ui-next.js missing oncancel ghost cleanup")

    try:
        out = subprocess.check_output(["git", "diff", "--name-only", "main...HEAD"], cwd=str(ROOT), text=True)
        changed = [l.strip() for l in out.splitlines() if l.strip()]
    except Exception:
        changed = []
    forbidden = {
        "PROGRESS.md", "TASK.md", "AGENTS.md",
        "studio/AndroidManifest.xml", "studio/java/LightCamera.java",
        "studio/camera344.js", "studio/camera350.js", "studio/camera351.js", "studio/camera352.js",
    }
    for f in changed:
        if f in forbidden or f.startswith("evidence/"):
            fail("Codex-owned file touched: " + f)

    # L5.2a: #rail75 clearance for drawer content + #dock32 active reveal
    for tok in ["html.uiNext.uiNext-has-rail body.editing[data-tab23=edit] main .right{padding-bottom:var(--ui-rail-clearance,0px)!important", "#rail75:not([hidden]){box-shadow:inset 0 1px"]:
        if tok not in css:
            fail("missing L5.2a CSS contract: " + tok)
    for tok in ["function railClear()", "function revealDock()", "slides();revealDock();railClear();", "dr.bottom-rr.top+8", "dockSeen", "scrollBy("]:
        if tok not in js:
            fail("missing L5.2a JS contract: " + tok)
    if "railClear" not in html or "uiNext-has-rail" not in html:
        fail("assembled index.html missing L5.2a payload")
    if re.search(r"new (MutationObserver|ResizeObserver)\([^)]*railClear", js):
        fail("rail clearance must ride the single scheduleSync loop")

    if 'id="uiNext"' not in html or "uiNextTrail" not in html:
        fail("assembled index.html missing L5.1 payload")

    print("PASS check_l5")

if __name__ == "__main__":
    if "--assemble" in sys.argv:
        subprocess.check_call([sys.executable, str(STUDIO / "assemble.py")], cwd=str(STUDIO))
    main()
