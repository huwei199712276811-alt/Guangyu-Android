"""L14.3: compare browser exports of a fixed image with the L14.2 baseline."""
from pathlib import Path
import base64
import hashlib
import io
import json
import os
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[3]
STUDIO = ROOT / "studio"
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(STUDIO), str(HERE)]
from ui_pack import bundle_size
from check_l92 import asset

FIXTURE = HERE / "export-fixture.png"
BASELINE = HERE / "export-baseline.json"


def sha(data):
    return hashlib.sha256(data).hexdigest()


DECODE = r"""async encoded=>{
 const bytes=Uint8Array.from(atob(encoded),c=>btoa===undefined?0:c.charCodeAt(0));
 const bitmap=await createImageBitmap(new Blob([bytes]));
 const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bitmap,0,0);
 const pixels=x.getImageData(0,0,c.width,c.height).data;
 const digest=await crypto.subtle.digest('SHA-256',pixels);
 const hash=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
 const result={width:c.width,height:c.height,rgbaSha256:hash};
 bitmap.close();return result;
}""".replace("btoa===undefined?0:","")


def run_case(browser, theme, previous=None):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True,
                              has_touch=True, color_scheme=theme, device_scale_factor=1,
                              accept_downloads=True)
    hour = 12 if theme == "light" else 23
    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
      class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
      static now(){return t+O.now()-s}}window.Date=D;})()""" % hour)
    try:
        p = ctx.new_page()
        p.set_default_timeout(30000)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.route("https://local.lut.invalid/**", asset)
        if previous:
            p.route("https://local.lut.invalid/index.html",
                    lambda r: r.fulfill(body=Path(previous).read_bytes(),
                                        content_type="text/html; charset=UTF-8"))
        p.goto("https://local.lut.invalid/index.html")
        p.wait_for_function("window.init31&&!busy")
        with p.expect_file_chooser() as fc:
            p.locator("#batch34").click()
        fc.value.set_files({"name": "export-fixture.png", "mimeType": "image/png",
                            "buffer": FIXTURE.read_bytes()})
        p.wait_for_function("sourceBitmap25&&!busy")
        p.evaluate("switchTab('export')")
        p.wait_for_timeout(350)
        assert p.evaluate("document.documentElement.classList.contains('uiNext-milk')") == (theme == "light")
        settings = p.evaluate("""()=>[...document.querySelectorAll('#export input,#export select')]
          .filter(e=>e.id&&e.type!=='file').map(e=>({id:e.id,type:e.type,
          value:e.type==='checkbox'||e.type==='radio'?String(e.checked):e.value}))""")

        def download(button):
            with p.expect_download(timeout=60000) as d:
                p.locator(button).click()
            dl = d.value
            with tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp) / "download"
                dl.save_as(str(path))
                data = path.read_bytes()
            p.wait_for_function("!busy")
            return dl.suggested_filename, data

        name, data = download("#imageExport")
        decoded = p.evaluate(DECODE, base64.b64encode(data).decode("ascii"))
        image = {"filename": name, "bytes": len(data), "sha256": sha(data), **decoded}

        # Exercise the presentation layer before exporting again in the same page.
        p.evaluate("""async()=>{
          const sleep=ms=>new Promise(r=>setTimeout(r,ms));
          switchTab('edit');await sleep(120);
          toast('导出一致性检查');
          const c=document.createElement('canvas');c.width=c.height=8;
          const r=document.getElementById('picture').getBoundingClientRect();
          cameraUiNext.fly({left:20,top:650,width:40,height:40},r,c.toDataURL());
          const d=document.getElementById('node69');d.show();await sleep(150);d.close();
          await sleep(100);uiNext.clear();switchTab('export');await sleep(150);
        }""")
        name2, data2 = download("#imageExport")
        decoded2 = p.evaluate(DECODE, base64.b64encode(data2).decode("ascii"))
        repeated = {"filename": name2, "bytes": len(data2), "sha256": sha(data2), **decoded2}
        assert repeated == image, ("repeated export differs", theme, image, repeated)
        assert not errors, (theme, errors)
        return {"settings": settings, "image": image}
    finally:
        ctx.close()


def runtime():
    from playwright.sync_api import sync_playwright
    chrome = os.getenv("CHROME") or next(
        (p for p in ["/usr/bin/google-chrome", "/tmp/chromium"] if Path(p).exists()), None)
    if not chrome:
        print("SKIP export baseline runtime: chromium unavailable")
        return
    record = len(sys.argv) == 3 and sys.argv[1] == "--record-from-l142"
    if not record:
        assert BASELINE.is_file(), "Missing committed export baseline"
        expected = json.loads(BASELINE.read_text(encoding="utf-8"))
        assert sha(FIXTURE.read_bytes()) == expected["inputSha256"], "Export fixture changed"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
        try:
            actual = {theme: run_case(browser, theme, sys.argv[2] if record else None)
                      for theme in ["dark", "light"]}
            if record:
                assert not BASELINE.exists(), "Refusing to overwrite existing export baseline"
                result = {
                    "sourceCommit": "6eaad2f9cbf67fbd1eccb298c374814ff97b4309",
                    "recordedIn": "L14.3",
                    "browser": "Chrome " + browser.version,
                    "input": "studio/tests/ui-next/export-fixture.png",
                    "inputSha256": sha(FIXTURE.read_bytes()),
                    "parameters": "application defaults; no export settings changed",
                    "themes": actual,
                }
                BASELINE.write_text(json.dumps(result, ensure_ascii=False, indent=2) + chr(10), encoding="utf-8")
                print(json.dumps(result, ensure_ascii=False, indent=2))
            else:
                for theme in ["dark", "light"]:
                    assert actual[theme] == expected["themes"][theme], (
                        "Export differs from L14.3 baseline", theme,
                        {"expected": expected["themes"][theme], "actual": actual[theme]})
                    print("PASS export baseline", theme, actual[theme]["image"], flush=True)
        finally:
            browser.close()


if __name__ == "__main__":
    assert bundle_size(STUDIO) < 100000
    runtime()
    print("PASS check_export_baseline")
