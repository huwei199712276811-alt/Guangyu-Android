import base64,subprocess,tempfile,pathlib,hashlib
def attach(p):
 def run(id,w,h,s):
  if id==2:
   for file in ('scene','depth'):
    assert hashlib.sha256(pathlib.Path('assets/ai/'+file+'.onnx').read_bytes()).hexdigest() in pathlib.Path('java/LocalVision.java').read_text()
   return [0,'']
  with tempfile.TemporaryDirectory() as d:
   a=pathlib.Path(d)/'in';b=a.with_name('out')
   a.write_bytes(base64.b64decode(s))
   ms=int(subprocess.check_output(['java','-cp','build/testort.jar:build/host','studio.lut.printlab.Probe',str(id),str(w),str(h),str(a),str(b)]))
   return [ms,base64.b64encode(b.read_bytes()).decode()]
 p.expose_function('nativeRun',run)
 p.add_init_script("""window.LutVision={start(seq,id,w,h,b){window.nativeRun(id,w,h,b).then(([ms,s])=>window.lutResult57(seq,0,ms,s)).catch(()=>window.lutResult57(seq,1,0,''));return true},cancel(){}}""")
