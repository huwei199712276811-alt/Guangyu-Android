"""Lossless assembly-time packing for the UI-next presentation layer.

Source files remain readable and unchanged. Only generated studio/assets/index.html
contains the packed representation. The decoder uses no eval and no network.
"""
from pathlib import Path
from collections import Counter
import json
import re
import sys

START = 0x100
CSS_OPEN = '<style id="uiNext"></style><script id="uiNextCssPack">'
CSS_CLOSE = '</script><!-- /uiNextCssPack -->'
JS_OPEN = ';(()=>{/* uiNextJsPack */'
JS_CLOSE = '})();/* /uiNextJsPack */'


def literal(value):
    text = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    return (text.replace("<", r"\u003c").replace(">", r"\u003e")
            .replace("&", r"\u0026").replace("\u2028", r"\u2028")
            .replace("\u2029", r"\u2029"))


def candidates(text):
    counts = Counter()
    patterns = [
        r'[A-Za-z_$][\w$-]{3,}',
        r'[#.]?[A-Za-z][\w-]{3,}[,;:}]',
        r'[a-z-]+:[^{};,]{1,25};?',
        r'html\[u\][^ {,]{0,20}',
        r'[A-Za-z_$][\w$-]{2,}[ .,(:>]+[A-Za-z_$][\w$-]{2,}',
    ]
    for pattern in patterns:
        counts.update(m.group() for m in re.finditer(pattern, text))
    out = []
    for word, count in counts.items():
        if count < 3:
            continue
        gain = (len(word.encode()) - 2) * count - len(literal(word).encode()) - 1
        if gain > 5:
            out.append((-gain, word))
    return [word for _, word in sorted(out)[:1200]]


def cost(text):
    return len(literal(text).encode()) - 2


def hierarchical(encoded, words):
    """Encode repeated sequences using earlier dictionary entries."""
    limit = 0x7ff - START + 1
    for _ in range(8):
        counts = Counter()
        for n in (2, 3, 4):
            for i in range(len(encoded) - n + 1):
                part = encoded[i:i + n]
                if "\x00" not in part:
                    counts[part] += 1
        options = []
        for part, count in counts.items():
            if count < 3:
                continue
            gain = (cost(part) - 2) * count - cost(part) - 3
            if gain > 8:
                options.append((-gain, part))
        accepted = 0
        for _, part in sorted(options):
            if len(words) >= limit:
                break
            count = encoded.count(part)
            gain = (cost(part) - 2) * count - cost(part) - 3
            if gain <= 8:
                continue
            symbol = chr(START + len(words))
            words.append(part)
            encoded = encoded.replace(part, symbol)
            accepted += 1
        if not accepted or len(words) >= limit:
            break
    return encoded


def decode(text, words):
    return re.sub("[\u0100-\u07ff]", lambda m: words[ord(m.group()) - START], text)


def expand_dictionary(words):
    expanded = []
    for i, word in enumerate(words):
        if any(START <= ord(ch) <= 0x7ff and ord(ch) - START >= i for ch in word):
            raise ValueError("UI dictionary contains a forward reference")
        expanded.append(decode(word, expanded))
    return expanded


def pack(css, js, camera):
    scripts = js + "\n" + camera + "\n"
    combined = css + "\n\x00\n" + scripts
    # Preserve exact source if a future source file uses the decoder's reserved range.
    reserved = any(0x100 <= ord(ch) <= 0x7ff for ch in combined) or any(chr(0) in x for x in (css, scripts))
    if reserved:
        raise ValueError("UI source contains characters reserved by ui_pack")

    words = []
    encoded = combined
    for word in candidates(combined):
        count = encoded.count(word)
        gain = (len(word.encode()) - 2) * count - len(literal(word).encode()) - 1
        if gain <= 5:
            continue
        symbol = chr(START + len(words))
        words.append(word)
        encoded = encoded.replace(word, symbol)

    encoded = hierarchical(encoded, words)
    packed_css, packed_js = encoded.split("\n\x00\n")
    expanded = expand_dictionary(words)
    assert decode(packed_css, expanded) == css, "CSS packing round trip failed"
    assert decode(packed_js, expanded) == scripts, "JS packing round trip failed"

    header = (
        CSS_OPEN
        + "(()=>{const s=document.getElementById('uiNext'),w=" + literal(words) + ";"
        + r"const f=t=>t.replace(/[\u0100-\u07ff]/g,c=>w[c.charCodeAt(0)-256]);"
        + "for(let i=0;i<w.length;i++)w[i]=f(w[i]);s._uiNextDecode=f;s.textContent=f(" + literal(packed_css) + ");})();"
        + CSS_CLOSE
    )
    script = (
        JS_OPEN
        + "const D=document,s=D.getElementById('uiNext'),code=s._uiNextDecode("
        + literal(packed_js) + ");delete s._uiNextDecode;"
        + "const e=D.createElement('script');e.id='uiNextRuntime';e.textContent=code;"
        + "D.currentScript.parentNode.insertBefore(e,D.currentScript);"
        + JS_CLOSE
        + "\n"
    )
    return header, script


def extract(html):
    if CSS_OPEN not in html:
        return None
    a = html.index(CSS_OPEN)
    b = html.index(CSS_CLOSE, a) + len(CSS_CLOSE)
    header = html[a:b]
    c = html.index(JS_OPEN)
    d = html.index(JS_CLOSE, c) + len(JS_CLOSE)
    script = html[c:d]
    if html[d:d + 1] == "\n":
        script += "\n"

    parser = json.JSONDecoder()

    def get(text, marker):
        i = text.index(marker) + len(marker)
        return parser.raw_decode(text, i)[0]

    words = expand_dictionary(get(header, "getElementById('uiNext'),w="))
    css = decode(get(header, "s.textContent=f("), words)
    js = decode(get(script, "code=s._uiNextDecode("), words)
    return {"css": css, "js": js, "header": header, "script": script,
            "size": len(header.encode()) + len(script.encode())}


def unpack_html(html):
    data = extract(html)
    if data is None:
        return html
    return (html.replace(data["header"], '<style id="uiNext">' + data["css"] + "</style>", 1)
                .replace(data["script"], data["js"], 1))


def bundle_size(studio):
    studio = Path(studio)
    html = (studio / "assets/index.html").read_text(encoding="utf-8")
    data = extract(html)
    sources = [(studio / f).read_text(encoding="utf-8")
               for f in ("ui-next.css", "ui-next.js", "camera-ui-next.js")]
    if data is None:
        return sum((studio / f).stat().st_size
                   for f in ("ui-next.css", "ui-next.js", "camera-ui-next.js"))
    if data["css"] != sources[0] or data["js"] != sources[1] + "\n" + sources[2] + "\n":
        raise SystemExit("FAIL assembled UI-next content is stale; run python3 studio/assemble.py")
    return data["size"]


if __name__ == "__main__":
    base = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent
    print("generated UI-next bytes", bundle_size(base))
