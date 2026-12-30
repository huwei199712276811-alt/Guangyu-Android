package studio.lut.printlab;
import android.media.MediaMetadataRetriever;
import android.graphics.Bitmap;
import android.os.*;
import android.util.*;
import java.io.*;
import java.util.*;
import org.json.*;

/** A movie transaction is scoped to a single camera epoch and frozen composition. */
final class MovieSession352 {
 final LightCamera owner;
 final LightPreview view;
 final LightCamera.Lane lane;
 final JSONObject spec;
 final String uuid=UUID.randomUUID().toString();
 final File dir;
 final int width,height,w,h,fps,bps,turn;
 final long epoch;
 final JSONArray source,output,marks=new JSONArray();
 final MovieFile352[] files;
 final int count;
 final JSONArray[] originals;
 final JSONArray composition;
 final int[] turns,widths,heights;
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
 }
 final long[] prev;
 final String[] optics=new String[4];
 long peakSkewNs,skewSkips,preMicSkips;
 final ArrayList<Range<Integer>> ranges=new ArrayList<>();
 void updateAll()throws Exception{for(LightCamera.Lane part:lane.r.lanes)if(!lane.r.shared||part.index==0)part.update();}
 final java.util.concurrent.atomic.AtomicBoolean reporting=new java.util.concurrent.atomic.AtomicBoolean();
 final SurfaceEncoder352[] codes;
 final Range<Integer> target;
 volatile boolean ready,stopping;
 private volatile long first,last;
 private long notice,priorInput,arrivalDelayNs;
 private int framesSent,skippedByRate;
 private volatile long longIntervals;
 private volatile String currentOptics;
 private final PreviewTiming351[] submitted={new PreviewTiming351(),new PreviewTiming351(),new PreviewTiming351(),new PreviewTiming351()};
 private JSONArray submittedRates(){
  JSONArray lanes=new JSONArray();
  for(int i=0;i<count;i++){
   lanes.put(LightCamera.obj("lane",i,"width",widths[i],"height",heights[i],"fps",submitted[i].rate()));
  }
  return lanes;
 }
 private final JSONArray lensLog=new JSONArray();
 private String clock="first-frame-arrival";
 void opticalSample(LightCamera.Lane part,JSONObject value){
  String key=value.optString("physical","未知")+" · "+value.optString("focal","—")+" mm";
  if(key.equals(optics[part.index]))return;
  optics[part.index]=key;
  StringBuilder text=new StringBuilder();for(int j=0;j<count;j++)text.append("ABCD".charAt(j)).append(" ").append(optics[j]==null?"—":optics[j]).append(" ");
  currentOptics=text.toString();
  synchronized(lensLog){
   if(lensLog.length()<512)lensLog.put(LightCamera.obj("sensorNs",value.optString("sensorNs"),"lane",part.index,"camera",part.cid,"physical",value.opt("physical"),"focal",value.opt("focal")));
  }
 }
 private volatile String issue;
 private int pending;
 private boolean finished,initialized;
 private volatile boolean pausedToDrain;
 MovieSession352(LightCamera host,LightCamera.Lane l,JSONObject request)throws Exception{
  owner=host;lane=l;view=host.view;spec=request;epoch=l.r.id;turn=l.turn;
  dir=new File(host.vault,uuid);
  count=l.r.lanes.size();files=new MovieFile352[count+1];codes=new SurfaceEncoder352[count+1];
  originals=new JSONArray[count];turns=new int[count];widths=new int[count];heights=new int[count];prev=new long[count];
  if(request.getLong("session")!=epoch||request.getLong("geometryRevision")!=view.appliedRevision||request.getJSONArray("lanes").length()!=count||!view.graded[0])throw new IOException("等待当前取景、构图与色表就绪");
  if(request.optBoolean("sound")&&!owner.audioReady352(false))throw new IOException("录音未授权，请先切换至静音");
  Size s=l.pv;width=turn%180==0?s.getWidth():s.getHeight();height=turn%180==0?s.getHeight():s.getWidth();
  w=spec.getInt("w");h=spec.getInt("h");fps=request.getInt("fps");bps=request.getInt("bps");
  source=spec.getJSONArray("sourceBox");output=spec.getJSONArray("outputBox");
  composition=count==1?new JSONArray().put(output):spec.getJSONArray("outputBoxes");
  if(w<2||h<2||(w&1)!=0||(h&1)!=0||composition.length()!=count||fps<=0||bps<=0||host.vault.getUsableSpace()<67108864L+(count+1L)*bps)throw new IOException("录像尺寸、码率或存储不满足要求");
  for(LightCamera.Lane part:l.r.lanes){
   int i=part.index;turns[i]=part.turn;
   widths[i]=part.turn%180==0?part.pv.getWidth():part.pv.getHeight();
   heights[i]=part.turn%180==0?part.pv.getHeight():part.pv.getWidth();
   if(!view.graded[i]||count>1&&!l.r.shared&&!Integer.valueOf(1).equals(part.c.get(android.hardware.camera2.CameraCharacteristics.SENSOR_INFO_TIMESTAMP_SOURCE)))throw new IOException("色表未就绪或多路时基不可比");
   originals[i]=new JSONArray(source.toString()).put(0,i).put(9,part.turn/90);
   Range<Integer> selected=null;
   Range<Integer>[] available=part.c.get(android.hardware.camera2.CameraCharacteristics.CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES);
   if(available!=null)for(Range<Integer> range:available)if(range.getUpper()==fps&&(selected==null||range.getLower()>selected.getLower()))selected=range;
   if(selected==null)throw new IOException("该镜头未公开所选帧率");
   ranges.add(selected);streamMinNs[i]=part.streamPeriod();
  }
  boolean[] seen=new boolean[count];
  for(int k=0;k<count;k++){
   JSONArray box=composition.getJSONArray(k);int i=box.getInt(0);
   if(i<0||i>=count||seen[i]||box.getInt(9)*90!=turns[i]||box.getDouble(3)*w>widths[i]*box.getDouble(7)+.01||box.getDouble(4)*h>heights[i]*box.getDouble(8)+.01)throw new IOException("输出超出有效取景像素或方向改变");
   seen[i]=true;
  }
  target=ranges.get(0);
 }
 void notifyState(String state,String text){
  owner.event(epoch,"record352",LightCamera.obj("session",epoch,"id",uuid,"state",state,"text",text,"periodNotice",timingNotice(),"timeMs",Math.max(0,(last-first)/1000000),"optics",currentOptics,"width",w,"height",h,"longIntervals",longIntervals,"targetFps",fps,"submittedRates",submittedRates(),"freeMb",dir.getUsableSpace()>>20));
 }
 void save(String name,JSONObject obj)throws Exception{
  android.util.AtomicFile file=new android.util.AtomicFile(new File(dir,name));FileOutputStream stream=file.startWrite();
  try{stream.write(obj.toString().getBytes("UTF-8"));file.finishWrite(stream);}catch(Exception x){file.failWrite(stream);throw x;}
 }
 void begin(){
  try{
   if(!dir.mkdir())throw new IOException("未能创建目录");
   VideoMatrix352.Encoder chosen=null;
   for(VideoMatrix352.Encoder e:VideoMatrix352.list())if(e.info.getName().equals(spec.getString("codec"))){chosen=e;break;}
   if(chosen==null||chosen.instances<count+1)throw new IOException("编码器实例数不足，保留原选择");
   for(int i=0;i<=count;i++){
    if(!owner.foreground||view.released||stopping)throw new IOException("取景结束");
    MovieFile352 f=new MovieFile352(new File(dir,i<count?"ABCD".charAt(i)+".mp4":"render.mp4"),i==count&&spec.optBoolean("sound"),this::closed);
    files[i]=f;synchronized(this){pending++;}
    try{codes[i]=new SurfaceEncoder352(chosen,i<count?widths[i]:w,i<count?heights[i]:h,fps,bps,f);}
    catch(Exception ex){f.end("初始化失败 · "+ex.getMessage());throw ex;}
   }
   save("request.json",spec);files[count].warmAudio();
   synchronized(this){
    if(stopping||view.released||!owner.foreground)throw new IOException("相机会话已结束");
    ready=initialized=true;
   }
   owner.bg.postDelayed(()->watch(0),8000);
  }catch(Exception ex){
   synchronized(this){initialized=true;stopping=true;issue="未能录制 · "+ex.getMessage();}
   drain();
  }
 }
 void watch(long prior){
  if(stopping)return;
  long stamp=last;
  if(stamp==prior){stop(stamp==0&&preMicSkips>0?"首帧与麦克风时间窗口未对齐，停止录制":"未收到新帧，停止录制");return;}
  owner.bg.postDelayed(()->watch(stamp),6000);
 }
 void feed(){
  if(!ready||stopping||view.released||!owner.foreground||!view.valid[0])return;
  String audioFailure=files[count].audioProblem();
  if(audioFailure!=null){stop(audioFailure);return;}
  long high=0,low=Long.MAX_VALUE;
  for(int i=0;i<count;i++){
   long stamp=view.lastStamp[i];if(!view.valid[i]||stamp<=0||stamp==prev[i])return;
   if(stamp<prev[i]||turns[i]!=lane.r.lanes.get(i).turn){stop("镜头方向或时钟变化");return;}
   high=Math.max(high,stamp);low=Math.min(low,stamp);
  }
  if(high-low>1000000000L/fps){skewSkips++;return;}
  long t=high;
  if(t<=0||priorInput==t)return;
  try{
   if(t<priorInput||lane.turn!=turn)throw new IOException("方向或时间戳改变");
   priorInput=t;
   if(first==0){
    long origin=System.nanoTime();
    Integer domain=lane.c.get(android.hardware.camera2.CameraCharacteristics.SENSOR_INFO_TIMESTAMP_SOURCE);
    if(domain!=null&&domain==android.hardware.camera2.CameraCharacteristics.SENSOR_INFO_TIMESTAMP_SOURCE_REALTIME){
     long lag=SystemClock.elapsedRealtimeNanos()-t;
     // Discard only pre-roll outside the retained microphone window.
     if(files[count].sound&&lag>2000000000L){preMicSkips++;return;}
     if(lag>=0&&lag<=2000000000L){arrivalDelayNs=lag;origin-=lag;clock="sensor-realtime";}
    }
    if(!files[count].coversStart(origin)){preMicSkips++;return;}
    first=t;files[count].beginAudio(origin);
   }
   if(t-first+500000L<framesSent*1000000000L/fps){skippedByRate++;return;}
   peakSkewNs=Math.max(peakSkewNs,high-low);
   for(int i=0;i<count;i++){
    final int idx=i;
    prev[i]=view.lastStamp[i];
    if(!codes[i].pairedFrame(prev[i],()->view.draw(originals[idx],2)))throw new IOException("分路时间戳未递增");
   }
   if(!codes[count].pairedFrame(t,()->{
    for(int i=0;i<count;i++)view.draw(composition.optJSONArray(i),4);
   }))throw new IOException("合成画面时间戳未递增");
   if(last>0&&t-last>1500000000L/fps)longIntervals++;
   // Count the lane only after every source and the composition were submitted.
   for(int i=0;i<count;i++)submitted[i].fresh(prev[i]);
   last=t;framesSent++;for(MovieFile352 f:files)f.videoTime((t-first)/1000L,fps);
   if(notice==0||t-notice>=400000000L){
    notice=t;
    if(reporting.compareAndSet(false,true))owner.bg.postAtFrontOfQueue(()->{
     reporting.set(false);if(stopping)return;
     if(Build.VERSION.SDK_INT>=29&&view.power.getCurrentThermalStatus()>=PowerManager.THERMAL_STATUS_SEVERE){stop("设备温度过高，已停止");return;}
     if(dir.getUsableSpace()<67108864L){stop("可用空间不足，已停止");return;}
     double[] observed=view.textureTimes[0].summary();
     notifyState("recording",w+"×"+h+" · "+(observed.length==5?String.format(Locale.US,"取景 %.1f fps",observed[4]):"等待帧统计"));
    });
   }
  }catch(Exception ex){stop("录制中断 · "+ex.getMessage());}
 }
 void mark(){
  if(stopping||!ready||last<=first)return;
  synchronized(marks){
   if(marks.length()>=100){owner.note(epoch,"warn","每段至多标记 100 帧");return;}
   marks.put((last-first)/1000L);
  }
  notifyState("recording","已标记帧，录制结束后提取");
 }
 void stop(String error){
  synchronized(this){
   if(stopping)return;
   stopping=true;if(error!=null)issue=error;
   if(!initialized){if(files[count]!=null)files[count].stopAudio();return;}
  }
  if(files[count]!=null)files[count].stopAudio();
  boolean backlog=files[count]!=null&&files[count].backlogged();
  notifyState("saving",backlog?"正在处理积压录音，暂缓取景":"正在封装视频");
  if(backlog)owner.bg.postAtFrontOfQueue(()->{
   if(view.movie352!=this||view.released||!lane.r.active()||!owner.foreground)return;
   for(LightCamera.Lane part:lane.r.lanes)if((!lane.r.shared||part.index==0)&&part.session!=null){
    try{
     // Leave submitted JPEG requests intact. updateAll() resumes the same rig after finish().
     part.session.stopRepeating();pausedToDrain=true;
    }catch(Exception e){owner.note(epoch,"warn","取景仍在运行，录音收尾可能较慢");}
   }
  });
  drain();
 }
 private void drain(){
  for(SurfaceEncoder352 e:codes)if(e!=null){
   if(!view.released)view.queueEvent(()->{e.releaseWindow();e.finish(null);});
   else e.finish(null);
   new Handler(Looper.getMainLooper()).postDelayed(()->e.finish(null),1800);
  }
  synchronized(this){if(pending==0)finish();}
 }
 private void closed(MovieFile352 file,String error){
  boolean abort;
  synchronized(this){
   if(error!=null&&issue==null)issue=error;
   pending--;abort=!stopping;
   if(stopping&&pending==0&&initialized)finish();
  }
  if(abort)stop(error==null?"编码器提前关闭":error);
 }
 void extract(File src,String prefix){
  MediaMetadataRetriever r=new MediaMetadataRetriever();
  try{
   r.setDataSource(src.getPath());
   for(int i=0;i<marks.length();i++){
    Bitmap b=r.getFrameAtTime(marks.getLong(i),MediaMetadataRetriever.OPTION_CLOSEST);
    if(b==null)throw new IOException("缺少可提取帧");
    File path=new File(dir,prefix+i+".jpg"),tmp=new File(path+".pending");
    try(FileOutputStream f=new FileOutputStream(tmp)){
     if(!b.compress(Bitmap.CompressFormat.JPEG,100,f))throw new IOException("截帧失败");
    }finally{b.recycle();}
    if(!tmp.renameTo(path))throw new IOException("截帧写入失败");
   }
  }catch(Exception x){issue="截帧未完成 · "+x;}
  finally{try{r.release();}catch(Exception ignored){}}
 }
 private void finish(){
  if(finished)return;finished=true;
  new Thread(()->{
   JSONArray tracks=new JSONArray();
   try{
    for(int i=0;i<files.length;i++){
     MovieFile352 f=files[i];
     if(f==null||!f.file.isFile())continue;
     tracks.put(f.report());
     if(marks.length()>0)extract(f.file,i==count?"still":i==0?"source":"source"+"ABCD".charAt(i));
    }
    JSONArray optics;
    synchronized(lensLog){optics=new JSONArray(lensLog.toString());}
    if(tracks.length()!=count+1&&issue==null)issue="录像文件不完整";
    for(int j=0;j<tracks.length();j++){
     JSONObject a=tracks.getJSONObject(j);
     if(issue==null&&(a.getInt("frames")!=framesSent||Math.abs(a.getLong("lastUs")-(last-first)/1000L)>1000000L/fps))issue="已保留视频 · 帧数或时长不匹配，请核对";
     if(issue==null&&a.optLong("intervalsOver1p5")>0)issue="已保存视频 · 存在长帧间隔，详情见录像记录";
    }
    if(tracks.length()>0)save("movie.json",LightCamera.obj("id",uuid,"clock",clock,"arrivalDelayNs",arrivalDelayNs,"peakSkewNs",peakSkewNs,"skewSkips",skewSkips,"preMicSkips",preMicSkips,"skippedByRate",skippedByRate,"submittedPairs",framesSent,"submittedRates",submittedRates(),"pausedToDrain",pausedToDrain,"inputLongIntervals",longIntervals,"frameTiming",timingReport(),"opticalChanges",optics,"firstNs",Long.toString(first),"lastNs",Long.toString(last),"request",spec,"marksUs",marks,"tracks",tracks,"issue",issue));
    else{new File(dir,"request.json").delete();dir.delete();}
   }catch(Exception e){issue="记录保存失败 · "+e;}
   if(view.movie352==this)view.movie352=null;
   notifyState("idle",issue!=null?issue:tracks.length()==count+1?"已保存分路与合成文件 · 录像记录中可导出":"未保存完整片段");
   owner.bg.postAtFrontOfQueue(()->{
    if(view.movie352==null&&!view.released&&lane.r.active()&&lane.session!=null)try{updateAll();}catch(Exception e){owner.note(epoch,"warn","请重连镜头");}
   });
  },"GY-save-movie").start();
 }
}
