from pathlib import Path
# Build an isolated A/B probe before promoting the changes.
def edit(name,changes):
 d=Path('tests/361')
 p=d/(name+'.java')
 s=(d/'before'/p.name).read_text()
 for a,b in changes:
  assert s.count(a)==1,a
  s=s.replace(a,b)
 p.write_text(s)
edit('LightPreview',[
 (' volatile boolean released;',''' volatile boolean released;
 private final android.os.HandlerThread signalThread=new android.os.HandlerThread("GY-texture");
 private final android.os.Handler frameSignals;
 private final java.util.concurrent.atomic.AtomicLong signals=new java.util.concurrent.atomic.AtomicLong();
 long signalCount(){return signals.get();}'''),
 ('  super(c);events=cb;', '''  super(c);events=cb;signalThread.start();frameSignals=new android.os.Handler(signalThread.getLooper());'''),
 ('b.setOnFrameAvailableListener(st->{synchronized(fresh){fresh[lane]=true;}if(!released)requestRender();});','''b.setOnFrameAvailableListener(st->{
     if(released||st!=buffers[lane])return;
     signals.incrementAndGet();
     synchronized(fresh){if(fresh[lane])return;fresh[lane]=true;}
     requestRender();
    },frameSignals);'''),
 (' void free(){analyzer.shutdown();for(SurfaceTexture t:buffers)if(t!=null)t.release();}', ''' synchronized void free(){
  released=true;
  analyzer.shutdown();
  for(SurfaceTexture t:buffers)if(t!=null){t.setOnFrameAvailableListener(null);t.release();}
  signalThread.quitSafely();
 }''')])
edit('MovieSession352',[
 (' private volatile long first,last;', ''' private volatile long first,last;
 private volatile long readyAt,signalsAtStart,firstInputAt,firstPairAt;
 private volatile int firstStep;
 private long elapsed(){return SystemClock.elapsedRealtime()-readyAt;}
 private String startup(){
  return "纹理通知 "+(view.signalCount()-signalsAtStart)+" 次，首帧输入 "+firstInputAt+" ms，提交 "+firstPairAt+" ms，步骤 "+firstStep;
 }'''),
 ('    ready=initialized=true;', '''    readyAt=SystemClock.elapsedRealtime();signalsAtStart=view.signalCount();
    ready=initialized=true;'''),
 ('  if(stamp==prior){stop("未收到新帧，停止录制");return;}', '''  if(stamp==prior){
   if(stamp==0&&firstStep>0&&elapsed()<20000){
    owner.bg.postDelayed(()->watch(0),Math.max(1,20000-elapsed()));return;
   }
   stop("未收到新帧，停止录制 · "+startup());return;
  }'''),
 ('  long high=0,low=Long.MAX_VALUE;','''  if(firstStep==0){firstInputAt=elapsed();firstStep=1;}
  long high=0,low=Long.MAX_VALUE;'''),
 ('    first=t;files[count].beginAudio(origin);','''    firstStep=2;first=t;files[count].beginAudio(origin);'''),
 ('    if(!codes[i].pairedFrame','''    if(framesSent==0)firstStep=3+i;
    if(!codes[i].pairedFrame'''),
 ('   if(!codes[count].pairedFrame','''   if(framesSent==0)firstStep=7;
   if(!codes[count].pairedFrame'''),
 ('   last=t;framesSent++;','''   if(framesSent==0){firstPairAt=elapsed();firstStep=8;}
   last=t;framesSent++;'''),
 ('"frameTiming",timingReport(),','''"frameTiming",timingReport(),"firstInputMs",firstInputAt,"firstPairMs",firstPairAt,"textureSignals",view.signalCount()-signalsAtStart,''')])
