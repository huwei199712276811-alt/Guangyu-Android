from pathlib import Path
def update(name,changes):
 f=Path('java',name+'.java')
 s=Path('tests/357/before',f.name).read_text()
 for old,new in changes:
  assert s.count(old)==1,old
  s=s.replace(old,new)
 f.write_text(s)
update('LightCamera',[
('  final CameraCaptureSession.CaptureCallback status=', '''  // All accesses run on bg. Do not decode a backlog of full Camera2 metadata
  // ahead of JPEG callbacks. Keep the newest result for this repeating request.
  TotalCaptureResult pendingStatus;
  final Runnable publishStatus=()->{
   TotalCaptureResult current=pendingStatus;pendingStatus=null;
   if(current!=null)reportStatus(current);
  };
  final CameraCaptureSession.CaptureCallback status='''),
('    if(!r.active()||!Long.valueOf(request351).equals(rq.getTag()))return;', '''    if(!r.active()||session!=s||!Long.valueOf(request351).equals(rq.getTag()))return;
    boolean first=pendingStatus==null;
    pendingStatus=t;
    if(first&&!bg.post(publishStatus))pendingStatus=null;
   }
  };
  void reportStatus(TotalCaptureResult t){
    if(!r.active()||!Long.valueOf(request351).equals(t.getRequest().getTag()))return;'''),
('   }\n  };\n  CaptureRequest.Builder request','  }\n  CaptureRequest.Builder request'),
('   clear();if(session!=null)session.close();','   bg.removeCallbacks(publishStatus);pendingStatus=null;\n   clear();if(session!=null)session.close();')])
update('MovieFile352',[('Math.max(min*4,65536)','AudioClock354.bufferBytes(min)')])
update('LiveSound354',[('Math.max(65536,min*4)','AudioClock354.bufferBytes(min)'),('   int min=AudioRecord','   android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO);\n   int min=AudioRecord')])
update('AudioClock354',[(' static long nanos',''' // Record ring capacity only. Keep blocking reads at 2048/1024 frames.
 // Two seconds at 48 kHz mono PCM16 survives >0.8 s scheduling stalls.
 static int bufferBytes(int minimum){
  if(minimum<=0)throw new IllegalArgumentException("PCM buffer");
  return Math.max(Math.multiplyExact(minimum,4),2*48000*2);
 }
 static long nanos''')])
