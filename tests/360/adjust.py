from pathlib import Path
def patch(name,edits):
 p=Path('java',name+'.java')
 s=Path('tests/360/before',p.name).read_text()
 for a,b in edits:
  assert s.count(a)==1,(p,a)
  s=s.replace(a,b)
 p.write_text(s)
patch('PreviewTiming351',[(' private final long[] intervals=', ''' // Camera2 frame periods are in ns. Preserve exposure rather than silently
 // increasing ISO or shortening the user's shutter to satisfy a codec target.
 static long period(int fps,long streams,long exposure,long max){
  if(fps<1||exposure<0||streams<0)throw new IllegalArgumentException("无效录像时序");
  long ns=Math.max((1000000000L+fps-1)/fps,Math.max(streams,exposure));
  if(max>0&&ns>max){
   if(streams>max||exposure>max)throw new IllegalArgumentException("相机帧时长上限与曝光或输出冲突");
   return max;
  }
  return ns;
 }
 private final long[] intervals=''')])
patch('MovieSession352',[
 (' final int[] turns,widths,heights;', ''' final int[] turns,widths,heights;
 final long[] streamMinNs=new long[4],manualNs=new long[4],requestedNs=new long[4];
 final java.util.concurrent.atomic.AtomicLongArray reportedNs=new java.util.concurrent.atomic.AtomicLongArray(4);
 String timingNotice(){
  long slow=0;int which=0;
  for(int i=0;i<count;i++){
   long bound=Math.max(streamMinNs[i],manualNs[i]);
   if(bound>slow){slow=bound;which=i;}
  }
  if(slow<=(1000000000L+fps-1)/fps)return "";
  return String.format(Locale.US," · %c 路%s限制 ≤%.2f fps","ABCD".charAt(which),manualNs[which]>=streamMinNs[which]?"快门":"输出",1e9/slow);
 }
 JSONArray timingReport(){
  JSONArray out=new JSONArray();
  for(int i=0;i<count;i++)out.put(LightCamera.obj("lane",i,"minKnownStreamNs",streamMinNs[i],
   "manualExposureNs",manualNs[i],"requestedFrameNs",requestedNs[i],"lastReportedFrameNs",reportedNs.get(i)));
  return out;
 }'''),
 ('   ranges.add(selected);','   ranges.add(selected);streamMinNs[i]=part.streamPeriod();'),
 ('"state",state,"text",text,','"state",state,"text","recording".equals(state)?text+timingNotice():text,'),
 ('"inputLongIntervals",longIntervals,','"inputLongIntervals",longIntervals,"frameTiming",timingReport(),')])
patch('LightCamera',[
 ('  void options(CaptureRequest.Builder b)throws Exception{','''  long streamPeriod(){
   StreamConfigurationMap m=c.get(SCALER_STREAM_CONFIGURATION_MAP);
   if(m==null)return 0;
   long ns=0;
   try{ns=Math.max(0,m.getOutputMinFrameDuration(SurfaceTexture.class,pv));}
   catch(IllegalArgumentException ignored){}
   for(ImageReader src:new ImageReader[]{jpg,raw,depth})if(src!=null){
    try{ns=Math.max(ns,m.getOutputMinFrameDuration(src.getImageFormat(),new Size(src.getWidth(),src.getHeight())));}
    catch(IllegalArgumentException ignored){}
   }
   return ns;
  }
  void options(CaptureRequest.Builder b)throws Exception{'''),
 ('    set(b,CaptureRequest.SENSOR_EXPOSURE_TIME,c.get(SENSOR_INFO_EXPOSURE_TIME_RANGE).clamp(p.optLong("ns",10000000)));','''    long exposure=c.get(SENSOR_INFO_EXPOSURE_TIME_RANGE).clamp(p.optLong("ns",10000000));
    set(b,CaptureRequest.SENSOR_EXPOSURE_TIME,exposure);
    MovieSession352 activeMovie=view==null?null:view.movie352;
    if(activeMovie!=null&&activeMovie.lane.r==r&&!activeMovie.stopping){
     Long max=c.get(SENSOR_INFO_MAX_FRAME_DURATION);
     long period=PreviewTiming351.period(activeMovie.fps,activeMovie.streamMinNs[index],exposure,max==null?0:max);
     activeMovie.manualNs[index]=exposure;
     if(parent.getAvailableCaptureRequestKeys().contains(CaptureRequest.SENSOR_FRAME_DURATION)){
      set(b,CaptureRequest.SENSOR_FRAME_DURATION,period);
      activeMovie.requestedNs[index]=period;
     }
    }'''),
 ('      job.opticalSample(l,obj(','''      Long readout=value.get(CaptureResult.SENSOR_FRAME_DURATION);
      if(readout!=null&&readout>0)job.reportedNs.set(l.index,readout);
      job.opticalSample(l,obj(''')])
p=Path('java/MovieSession352.java')
s=p.read_text().replace('"state",state,"text","recording".equals(state)?text+timingNotice():text,','"state",state,"text",text,"periodNotice",timingNotice(),')
p.write_text(s)
p=Path('camera352.js')
s=Path('tests/360/before/camera352.js').read_text()
needle="d.targetFps+' fps'+(d.longIntervals?"
assert s.count(needle)==1
p.write_text(s.replace(needle,"d.targetFps+' fps'+(d.periodNotice||'')+(d.longIntervals?"))
