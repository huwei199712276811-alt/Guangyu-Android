set -eu
export APK=build/Guangyu-3.4.8-beta.6.apk
D="${GUANGYU_KEY_DIR:-../.guangyu-signing}"
t=$(mktemp build/recheck-XXXXXX.apk)
trap 'rm -f "$t"' EXIT
"$BUILD_TOOLS/apksigner" sign --ks "$D/guangyu.p12" --ks-key-alias guangyu-beta --ks-pass "file:$D/guangyu.pass" --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false --out "$t" build/aligned.apk
"$BUILD_TOOLS/apksigner" verify --verbose --print-certs "$t" >tests/348/reuse.log
cmp "$APK" "$t" && echo 'repeat signing produced identical APK bytes' >>tests/348/reuse.log
python verify348beta.py ../inputs/*apk "$APK" >tests/348/isolation.log
python - <<'PY'
import zipfile,subprocess,os,re
paths=['build/Guangyu-3.4.8-beta.4.apk',os.environ['APK']]
def query(p):
 def cmd(c,*a):return subprocess.check_output([os.environ['BUILD_TOOLS']+'/'+c,*a,p],text=True)
 badge=cmd('aapt','dump','badging').splitlines()[0]
 cert=next(x for x in cmd('apksigner','verify','--print-certs').splitlines() if 'certificate SHA-256 digest:' in x)
 print(badge,cert)
 return badge.split(' versionCode')[0],cert,int(re.search("versionCode='(.*?)'",badge)[1])
a,b=map(query,paths)
assert a[:2]==b[:2] and b[2]>a[2]
with zipfile.ZipFile(paths[0]) as z,zipfile.ZipFile(paths[1]) as n:
 assert set(n.namelist())==set(z.namelist())
 import zipfile
 with zipfile.ZipFile('native/onnxruntime-android-1.22.0.aar') as aar:
  for k in ['lib/x86_64/libonnxruntime.so','lib/x86_64/libonnxruntime4j_jni.so']:
   assert n.read(k)==aar.read('jni/'+k[4:])
 assert n.read('assets/lab/photo.wasm')==open('assets/lab/photo.wasm','rb').read()
 print('changed files',[k for k in z.namelist() if n.read(k)!=z.read(k)])
 assert all(z.read(k)==n.read(k) for k in z.namelist() if k.startswith(('lib/','assets/')) and k not in ('assets/index.html','assets/lab/photo.wasm'))
PY
