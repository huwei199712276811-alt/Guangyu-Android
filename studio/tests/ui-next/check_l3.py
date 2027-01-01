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
    text = p.read_text(encoding="utf-8")
    from ui_css import expand
    return expand(text) if p.name in ("ui-next.css", "index.html") else text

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
    exports = js.split("window.uiNext={", 1)[-1].split("}", 1)[0].split(",")
    imports = cam.split("}=window.uiNext", 1)[0].rsplit("const {", 1)[-1].split(",")
    shared_haptic = "haptic" in exports and ("haptic" in imports or "haptic:uiHaptic" in imports)
    if "FeedbackUI" not in cam and not (shared_haptic and "window.FeedbackUI?.play?.(k)" in js):
        fail("camera-ui-next.js must call FeedbackUI for confirm/warn")
    if "haptic('confirm')" not in cam or "haptic('warn')" not in cam:
        fail("camera-ui-next.js must send confirm/warn haptics")
    if "tick350" in cam or "pulse350" in cam:
        fail("camera-ui-next.js must not wrap tick350/pulse350")

    size = (STUDIO / "ui-next.css").stat().st_size + (STUDIO / "ui-next.js").stat().st_size + (STUDIO / "camera-ui-next.js").stat().st_size
    print("ui-next bundle bytes", size)
    if size > 100 * 1024:
        fail("UI-next bundle exceeds 100 KB")

    for token in ["体验实验室", "labNext", "uiNext.prefs"]:
        if token in js or token in cam or token in html:
            fail("added settings leaked: " + token)


    # L3 polish: non-ducking editor click sound.
    if "public void click()" not in feedback:
        fail("FeedbackUI.click missing")
    if "playSoundEffect(SoundEffectConstants.CLICK)" not in feedback:
        fail("click sound must use View.playSoundEffect(SoundEffectConstants.CLICK)")
    for bad in ["AudioManager", "requestAudioFocus", "AUDIOFOCUS", "SoundPool", "MediaPlayer", "AudioTrack"]:
        if bad in feedback:
            fail("click sound must not touch audio focus or playback: " + bad)
    if "classList.contains('cam344')" not in feedback or "recordTime352" not in feedback:
        fail("native click guard must refuse camera mode and recording")
    if "FeedbackUI?.click" not in js:
        fail("ui-next.js must call FeedbackUI.click")
    click_fn = js[js.find("function clickSound"):js.find("let rim")]
    if "feedbackOK()" in click_fn:
        click_fn += js[js.find("function feedbackOK"):js.find("function haptic")]
    for token in ["cam344", "degraded", "heavy()", "recordTime352", "#deck344"]:
        if token not in click_fn:
            fail("clickSound guard missing " + token)
    if "click" in cam:
        fail("camera presentation layer must not play click sounds")

    # L3 polish: idle editor gyro specular rim.
    if "TYPE_ROTATION_VECTOR" not in env or "setTiltWanted" not in env:
        fail("idle gyro listener missing")
    if "1.5f" not in env:
        fail("gyro deadzone 1.5 degrees missing")
    if "<55" not in env or "55000" not in env:
        fail("gyro throttle must stay within 15-20 Hz")
    if "unregisterListener(tiltListener)" not in env:
        fail("gyro listener must unregister")
    stop = env[env.find("void stop(){"):env.find("private void push(){")]
    if "stopTilt()" not in stop:
        fail("onPause stop() must unregister the gyro listener")
    if "watching&&!closed&&tiltWanted" not in env:
        fail("gyro must only run in foreground when the page asks")
    if "THERMAL_STATUS_MODERATE" not in env or "isPowerSaveMode" not in env:
        fail("gyro must stop on thermal/power-save degradation")
    if "window.uiNextTilt" not in env:
        fail("gyro must push window.uiNextTilt")
    if "TYPE_GRAVITY" in env or "TYPE_ACCELEROMETER" in env:
        fail("gyro rim must not reuse the camera level sensors")
    if "LightCamera" in env:
        fail("Environment345 must not touch LightCamera")
    if "uiNextTilt" not in js or "setTiltWanted" not in js:
        fail("ui-next.js must consume tilt updates")
    idle = js[js.find("function editorIdle"):js.find("function placeRim")]
    for token in ["cam344", "uiNext-motion", "degraded", "heavy()", "recordTime352", "'edit'"]:
        if token not in idle:
            fail("editorIdle guard missing " + token)
    if "uiNextRim" not in css or "translate3d" not in js:
        fail("specular rim layer missing")
    if "backdrop-filter" in css[css.find(".uiNextRim"):css.find(".uiNextRim")+900]:
        fail("rim must not animate backdrop-filter")
    if "uiNextRim" in cam or "setTiltWanted" in cam:
        fail("camera presentation layer must not drive the gyro rim")
    if "setTiltWanted" in light or "uiNextTilt" in light:
        fail("LightCamera sensor path must stay untouched")

    print("PASS check_l3")

if __name__ == "__main__":
    if "--assemble" in sys.argv:
        subprocess.check_call([sys.executable, str(STUDIO / "assemble.py")], cwd=str(STUDIO))
    main()
