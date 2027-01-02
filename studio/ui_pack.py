"""Lossless assembly-time packing for the UI-next presentation layer.

Source files remain readable and unchanged. Only generated studio/assets/index.html
contains the packed representation. The decoder uses no eval and no network.
"""
from pathlib import Path
from collections import Counter
import json
import re
import sys
import zlib

START = 0x100
CSS_OPEN = '<style id="uiNext"></style><script id="uiNextCssPack">'
CSS_CLOSE = '</script><!-- /uiNextCssPack -->'
JS_OPEN = ';(()=>{/* uiNextJsPack */'
JS_CLOSE = '})();/* /uiNextJsPack */'
BT = chr(96)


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


def hierarchical(encoded, words, start=START):
    """Encode repeated sequences using earlier dictionary entries."""
    limit = 0x7ff - start + 1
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
            symbol = chr(start + len(words))
            words.append(part)
            encoded = encoded.replace(part, symbol)
            accepted += 1
        if not accepted or len(words) >= limit:
            break
    return encoded


def pattern_for(start, ascii_chars=""):
    return "[" + chr(start) + "-\u07ff" + ascii_chars + "]"


def expand_dictionary(words, start=START, ascii_chars="", unicode_chars=""):
    pattern = re.compile(pattern_for(start, ascii_chars))
    swapped = dict(zip(ascii_chars, unicode_chars))
    literals = dict(zip(unicode_chars, ascii_chars))
    expanded = []
    for i, word in enumerate(words):
        def replace(m):
            ch = m.group()
            if ch in literals:
                return literals[ch]
            ch = swapped.get(ch, ch)
            index = ord(ch) - start
            if index < 0 or index >= i:
                raise ValueError("UI dictionary contains a forward reference")
            return expanded[index]
        expanded.append(pattern.sub(replace, word))
    mapping = {chr(start + i): word for i, word in enumerate(expanded)}
    for a, u in zip(ascii_chars, unicode_chars):
        mapping[a] = mapping[u]
        mapping[u] = a

    def decode(text):
        return pattern.sub(lambda m: mapping[m.group()], text)

    return expanded, decode


def pack_dictionary(css, js, camera):
    scripts = js + "\n" + camera + "\n"
    combined = css + "\n\x00\n" + scripts
    reserved = any(START <= ord(ch) <= 0x7ff for ch in combined) or any(chr(0) in x for x in (css, scripts))
    if reserved:
        raise ValueError("UI source contains characters reserved by ui_pack")
    used = set(combined)
    start = START
    # Unused Latin-1 characters also occupy only two UTF-8 bytes.
    while start > 0xa0 and chr(start - 1) not in used:
        start -= 1

    words = []
    encoded = combined
    for word in candidates(combined):
        count = encoded.count(word)
        gain = (len(word.encode()) - 2) * count - len(literal(word).encode()) - 1
        if gain <= 5:
            continue
        symbol = chr(start + len(words))
        words.append(word)
        encoded = encoded.replace(word, symbol)

    encoded = hierarchical(encoded, words, start)
    packed_css, packed_js = encoded.split("\n\x00\n")

    # Swap infrequent ASCII characters with frequent two-byte dictionary symbols.
    frequency = Counter("".join(words) + packed_css + packed_js)
    safe = [c for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789~!@#%*_+=:;,?|"] + [BT]
    safe.sort(key=lambda c: (frequency[c], c))
    ranked = sorted(range(len(words)), key=lambda i: (-frequency[chr(start + i)], i))
    ascii_chars = unicode_chars = ""
    total_gain = 0
    for a, i in zip(safe, ranked):
        u = chr(start + i)
        gain = frequency[u] - frequency[a]
        if gain < 8:
            break
        ascii_chars += a
        unicode_chars += u
        total_gain += gain - 3
    if total_gain < 250:
        ascii_chars = unicode_chars = ""

    translation = {}
    for a, u in zip(ascii_chars, unicode_chars):
        translation[ord(a)] = u
        translation[ord(u)] = a
    words = [word.translate(translation) for word in words]
    packed_css = packed_css.translate(translation)
    packed_js = packed_js.translate(translation)

    _, decode = expand_dictionary(words, start, ascii_chars, unicode_chars)
    assert decode(packed_css) == css, "CSS packing round trip failed"
    assert decode(packed_js) == scripts, "JS packing round trip failed"

    dictionary_chars = set("".join(words))
    delimiter = None
    if words:
        for candidate in [BT] + list("~^!@#$;%?+*=|_,."):
            if candidate not in dictionary_chars:
                delimiter = candidate
                break
    if delimiter is not None:
        dictionary = literal(delimiter.join(words)) + ".split(" + literal(delimiter) + ")"
    else:
        dictionary = literal(words)

    regex = "/[" + r"\u%04x-\u07ff" % start + ascii_chars + "]/g"
    if ascii_chars:
        decoder = (
            "const a=" + literal(ascii_chars) + ",z=" + literal(unicode_chars) + ",m={};"
            + "for(let i=0;i<a.length;i++)m[z[i]]=a[i];"
            + "const g={" + "};for(let i=0;i<a.length;i++)g[a[i]]=z.charCodeAt(i)-" + str(start) + ";"
            + "const f=t=>t.replace(" + regex + ",c=>c in m?m[c]:w[c in g?g[c]:c.charCodeAt(0)-" + str(start) + "]);"
        )
    else:
        decoder = (
            "const f=t=>t.replace(" + regex + ",c=>w[c.charCodeAt(0)-" + str(start) + "]);"
        )

    header = (
        CSS_OPEN
        + "(()=>{const s=document.getElementById('uiNext'),w=" + dictionary + ";"
        + decoder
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


def extract_dictionary(html):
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

    marker = "getElementById('uiNext'),w="
    i = header.index(marker) + len(marker)
    words, end = parser.raw_decode(header, i)
    if isinstance(words, str):
        split_marker = ".split("
        if header[end:end + len(split_marker)] != split_marker:
            raise ValueError("Invalid UI dictionary")
        delimiter, end = parser.raw_decode(header, end + len(split_marker))
        end += 1
        words = words.split(delimiter)
    ascii_chars = unicode_chars = ""
    if header[end:end + len(";const a=")] == ";const a=":
        ascii_chars, end = parser.raw_decode(header, end + len(";const a="))
        unicode_chars, end = parser.raw_decode(header, end + len(",z="))
    match = re.search(r"const f=t=>t\.replace\(/\[\\u([0-9a-f]{4})-\\u07ff", header[end:])
    if not match:
        raise ValueError("Invalid UI decoder")
    start = int(match.group(1), 16)
    _, decode = expand_dictionary(words, start, ascii_chars, unicode_chars)
    css = decode(get(header, "s.textContent=f("))
    js = decode(get(script, "code=s._uiNextDecode("))
    return {"css": css, "js": js, "header": header, "script": script,
            "size": len(header.encode()) + len(script.encode())}


# Synchronous raw-DEFLATE packing. Each four bytes are stored as five safe ASCII
# characters. Decoding needs no eval, network access, or asynchronous browser API.
ALPHABET = "".join(chr(i) for i in range(33, 127)
                   if chr(i) not in '<>' + chr(38) + chr(92) + '"' + "'")
DEFLATE_MARK = CSS_OPEN + "(()=>{const s=document.getElementById('uiNext'),w="
DEFLATE_JS = "(()=>{const s=document.getElementById('uiNext'),w=ALPHABET,L=w.length,M={};for(let i=0;i<L;i++)M[w[i]]=i;\nconst LB=[],LE=[],DB=[],DE=[];\nfor(let i=0,l=3,d=1;i<30;i++){const e=i<8||i>=28?0:(i>>2)-1;LE[i]=e;LB[i]=i==28?258:l;l+=1<<e;const x=i<4?0:(i>>1)-1;DE[i]=x;DB[i]=d;d+=1<<x;}\nconst tree=a=>{const c=new Uint16Array(16),o=new Uint16Array(16),v=new Uint16Array(a.length);for(let i=0;i<a.length;i++)c[a[i]]++;c[0]=0;for(let i=1;i<15;i++)o[i+1]=o[i]+c[i];for(let i=0;i<a.length;i++)if(a[i])v[o[a[i]]++]=i;return[c,v];};\nconst fixedL=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),fixedD=tree(new Array(30).fill(5));\nconst f=(t,size)=>{const b=new Uint8Array(Math.ceil(t.length/5)*4);for(let i=0,j=0;i<t.length;i+=5,j+=4){let v=0;for(let k=0;k<5;k++)v=v*L+M[t[i+k]];b[j]=v>>>24;b[j+1]=v>>>16;b[j+2]=v>>>8;b[j+3]=v;}\nconst o=new Uint8Array(size);let p=0,buf=0,n=0,q=0,last=0;\nconst bits=k=>{while(n<k){if(p>=b.length)throw Error('Invalid UI data');buf|=b[p++]<<n;n+=8;}const v=buf&((1<<k)-1);buf>>>=k;n-=k;return v;};\nconst sym=h=>{const c=h[0];let code=0,first=0,index=0;for(let l=1;l<16;l++){code|=bits(1);const count=c[l];if(code-count<first)return h[1][index+code-first];index+=count;first=(first+count)*2;code*=2;}throw Error('Invalid UI code');};\ndo{last=bits(1);const type=bits(2);if(type==0){buf=n=0;const len=b[p]|b[p+1]<<8;p+=4;o.set(b.subarray(p,p+len),q);p+=len;q+=len;continue;}\nlet lt=fixedL,dt=fixedD;\nif(type==2){const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,cl=new Array(19).fill(0),order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(let i=0;i<nc;i++)cl[order[i]]=bits(3);const ct=tree(cl),a=[];while(a.length<nl+nd){const v=sym(ct);if(v<16)a.push(v);else{let prev=0,r=0;if(v==16){prev=a[a.length-1];r=3+bits(2);}else if(v==17)r=3+bits(3);else r=11+bits(7);while(r--)a.push(prev);}}lt=tree(a.slice(0,nl));dt=tree(a.slice(nl));}\nelse if(type!=1)throw Error('Invalid UI block');\nfor(;;){const v=sym(lt);if(v<256)o[q++]=v;else if(v==256)break;else{const z=v-257,len=LB[z]+bits(LE[z]),dc=sym(dt),dist=DB[dc]+bits(DE[dc]);for(let k=0;k<len;k++,q++)o[q]=o[q-dist];}}\n}while(!last);if(q!=size)throw Error('Incomplete UI data');return new TextDecoder().decode(o);};\ns._uiNextDecode=f;".replace("ALPHABET", literal(ALPHABET), 1)


def encode_deflate(text):
    raw = text.encode("utf-8")
    c = zlib.compressobj(9, zlib.DEFLATED, -15, 9)
    data = c.compress(raw) + c.flush()
    out = []
    base = len(ALPHABET)
    for i in range(0, len(data), 4):
        value = int.from_bytes(data[i:i + 4].ljust(4, b"\0"), "big")
        chars = []
        for _ in range(5):
            value, rem = divmod(value, base)
            chars.append(ALPHABET[rem])
        out.extend(reversed(chars))
    return literal("".join(out)) + "," + str(len(raw))


def decode_deflate(encoded, size):
    base = len(ALPHABET)
    lookup = {c: i for i, c in enumerate(ALPHABET)}
    if len(encoded) % 5:
        raise ValueError("Invalid UI packed length")
    data = bytearray()
    for i in range(0, len(encoded), 5):
        value = 0
        for ch in encoded[i:i + 5]:
            value = value * base + lookup[ch]
        data.extend(value.to_bytes(4, "big"))
    raw = zlib.decompress(bytes(data), -15)
    if len(raw) != size:
        raise ValueError("Invalid UI decoded length")
    return raw.decode("utf-8")


def pack(css, js, camera):
    scripts = js + "\n" + camera + "\n"
    header = (CSS_OPEN + DEFLATE_JS + "s.textContent=f(" + encode_deflate(css)
              + ");})();" + CSS_CLOSE)
    script = (
        JS_OPEN
        + "const D=document,s=D.getElementById('uiNext'),code=s._uiNextDecode("
        + encode_deflate(scripts) + ");delete s._uiNextDecode;"
        + "const e=D.createElement('script');e.id='uiNextRuntime';e.textContent=code;"
        + "D.currentScript.parentNode.insertBefore(e,D.currentScript);"
        + JS_CLOSE + "\n"
    )
    old_header, old_script = pack_dictionary(css, js, camera)
    if len((old_header + old_script).encode()) < len((header + script).encode()):
        return old_header, old_script
    data = extract(header + script)
    assert data["css"] == css, "CSS packing round trip failed"
    assert data["js"] == scripts, "JS packing round trip failed"
    return header, script


def extract(html):
    if not html[html.find(CSS_OPEN):].startswith(DEFLATE_MARK + literal(ALPHABET) + ",L=w.length,") if CSS_OPEN in html else True:
        return extract_dictionary(html)
    a = html.index(CSS_OPEN)
    b = html.index(CSS_CLOSE, a) + len(CSS_CLOSE)
    header = html[a:b]
    c = html.index(JS_OPEN)
    d = html.index(JS_CLOSE, c) + len(JS_CLOSE)
    script = html[c:d]
    if html[d:d + 1] == "\n":
        script += "\n"

    def get(text, marker):
        i = text.rindex(marker) + len(marker)
        encoded, end = json.JSONDecoder().raw_decode(text, i)
        size, _ = json.JSONDecoder().raw_decode(text, end + 1)
        return decode_deflate(encoded, size)

    return {"css": get(header, "s.textContent=f("),
            "js": get(script, "code=s._uiNextDecode("),
            "header": header, "script": script,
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
