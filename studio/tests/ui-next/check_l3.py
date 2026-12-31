#!/usr/bin/env python3
"""L3 static checks: FeedbackUI, Environment345 push, no new permissions."""
from pathlib import Path
import re, subprocess, sys

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
JAVA = STUDIO / "java"

def fail(msg):
    raise SystemExit("FAIL " + msg)

def read(p):
    if not p.is_file():
        fail("missing " + str(p.relative_to(ROOT)))
    return p.read_text(encoding="utf-8")

def main():
    feedback = read(JAVA / "FeedbackUI.java")
    env = read(JAVA / "Environment345.java")
    main_activity = read(JAVA / "MainActivity.java")
    manifest = read(STUDIO / "AndroidManifest.xml")
    light = read(JAVA / "LightCamera.java")
    js = read(STUDIO / "ui-next.js")
    cam = read(STUDIO / "camera-ui-next.js")
    css = read(STUDIO / "ui-next.css")
    html = read(STUDIO / "assets" / "index.html")

    if "package studio.lut.printlab;" not in feedback:
        fail("FeedbackUI package mismatch")
    for kind in ['"tap"', '"tick"', '"confirm"', '"warn"']:
        if kind not in feedback:
            fail("FeedbackUI whitelist missing " + kind)
    if "performHapticFeedback" not in feedback or "w.post(" not in feedback:
        fail("FeedbackUI must use UI-thread performHapticFeedback")
    if "CLOCK_TICK" not in feedback or "KEYBOARD_TAP" not in feedback:
        fail("FeedbackUI missing API 28 haptic constants")
    if "HapticFeedbackConstants.CONFIRM" not in feedback or "HapticFeedbackConstants.REJECT" not in feedback:
        fail("FeedbackUI missing API 30 confirm/reject constants")
    if "VIBRATE" in feedback or "Vibrator" in feedback:
        fail("FeedbackUI must not use Vibrator/VIBRATE")
    if "Camera2" in feedback or "GLSurface" in feedback:
        fail("FeedbackUI must stay off camera/GL threads")

    if "VIBRATE" in manifest:
        fail("AndroidManifest.xml must not add VIBRATE")
    if "FeedbackUI" in manifest:
        fail("FeedbackUI must not require manifest changes")

    if 'addJavascriptInterface(feedback,"FeedbackUI")' not in main_activity:
        fail("MainActivity missing FeedbackUI registration")
    if "environment.start()" not in main_activity or "environment.stop()" not in main_activity:
        fail("MainActivity missing Environment345 lifecycle start/stop")
    if "environment.noteMemory(level)" not in main_activity:
        fail("MainActivity onTrimMemory must forward memory pressure")
    if 'window.trim75?.()' not in main_activity:
        fail("existing trim75 push must remain")

    flags = re.search(r"public int flags\(\)\{.*?return f;\s*\}", env, re.S)
    if not flags:
        fail("Environment345.flags() missing")
    body = flags.group(0)
    for token in ["uiMode&48", "f|=2", "f|=4", "f|=8", "getCurrentThermalStatus()>=2"]:
        if token not in body:
            fail("flags() bit definition changed: " + token)
    if "snapshotUI()" not in env:
        fail("snapshotUI missing")
    for key in ["thermal", "powerSave", "lowMemory", "animatorsOff", "touchExploration", "flags"]:
        if '"'+key+'"' not in env:
            fail("snapshotUI missing " + key)
    if "OnThermalStatusChangedListener" not in env:
        fail("thermal listener missing")
    if "ACTION_POWER_SAVE_MODE_CHANGED" not in env:
        fail("power-save receiver missing")
    if "RECEIVER_NOT_EXPORTED" not in env:
        fail("API 33 receiver export flag missing")
    if "unregisterReceiver" not in env or "removeThermalStatusListener" not in env:
        fail("Environment345 lifecycle cleanup missing")
    if "window.uiNextEnv" not in env:
        fail("uiNextEnv push missing")

    if "tick350()" not in light or "CLOCK_TICK" not in light:
        fail("LightCamera.tick350 must remain untouched")
    if "holdTimeout350" not in light:
        fail("holdTimeout350 missing")

    if "FeedbackUI" not in js or "uiNextEnv" not in js:
        fail("ui-next.js must consume FeedbackUI and uiNextEnv")
    if "3000" not in js:
        fail("ui-next.js missing ~3s recovery hysteresis")
    if "snapshotUI" not in js:
        fail("ui-next.js must read snapshotUI")
    if "cam344" not in js:
        fail("ui-next.js must skip camera-mode duplicate haptics")
    if "FeedbackUI" not in cam:
        fail("camera-ui-next.js must call FeedbackUI for confirm/warn")
    if "tick350" in cam or "pulse350" in cam:
        fail("camera-ui-next.js must not wrap tick350/pulse350")

    size = (STUDIO / "ui-next.css").stat().st_size + (STUDIO / "ui-next.js").stat().st_size + (STUDIO / "camera-ui-next.js").stat().st_size
    print("ui-next bundle bytes", size)
    if size > 100 * 1024:
        fail("UI-next bundle exceeds 100 KB")

    for token in ["体验实验室", "labNext", "uiNext.prefs"]:
        if token in js or token in cam or token in html:
            fail("added settings leaked: " + token)

    print("PASS check_l3")

if __name__ == "__main__":
    if "--assemble" in sys.argv:
        subprocess.check_call([sys.executable, str(STUDIO / "assemble.py")], cwd=str(STUDIO))
    main()
