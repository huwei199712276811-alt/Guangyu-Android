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
 final MovieFile352[] files=new MovieFile352[2];
 final SurfaceEncoder352[] codes=new SurfaceEncoder352[2];
 final Range<Integer> target;
 volatile boolean ready,stopping;
 private volatile long first,last;
 private long notice,priorInput,arrivalDelayNs;
 private int framesSent,skippedByRate;
 private volatile long longIntervals;
 private volatile String currentOptics;
 private final JSONArray lensLog=new JSONArray();
 private String clock="first-frame-arrival";
 void opticalSample(JSONObject value){
  String key=value.optString("physical","未知")+" · "+value.optString("focal","—")+" mm";
  if(key.equals(currentOptics))return;
  currentOptics=key;
  synchronized(lensLog){
   if(lensLog.length()<512)lensLog.put(LightCamera.obj("sensorNs",value.optString("sensorNs"),"camera",lane.cid,"physical",value.opt("physical"),"focal",value.opt("focal")));
  }
 }
 private volatile String issue;
 private int pending;
 private boolean finished,initialized;
 MovieSession352(LightCamera host,LightCamera.Lane l,JSONObject request)throws Exception{
  owner=host;lane=l;view=host.view;spec=request;epoch=l.r.id;turn=l.turn;
  dir=new File(host.vault,uuid);
  if(request.getLong("session")!=epoch||request.getLong("geometryRevision")!=view.appliedRevision||request.getJSONArray("lanes").length()!=1||!view.graded[0])throw new IOException("等待当前取景、构图与色表就绪");
  if(request.optBoolean("sound")&&!owner.audioReady352(false))throw new IOException("录音未授权，请先切换至静音");
  Size s=l.pv;width=turn%180==0?s.getWidth():s.getHeight();height=turn%180==0?s.getHeight():s.getWidth();
  w=spec.getInt("w");h=spec.getInt("h");fps=request.getInt("fps");bps=request.getInt("bps");
  source=spec.getJSONArray("sourceBox");output=spec.getJSONArray("outputBox");
  if(w<2||h<2||w>width||h>height||output.getInt(9)*90!=turn||output.getDouble(3)*w>width*output.getDouble(7)+.01||output.getDouble(4)*h>height*output.getDouble(8)+.01)throw new IOException("输出超出有效取景像素");
  if(fps<=0||bps<=0||host.vault.getUsableSpace()<67108864L+2L*bps)throw new IOException("码率无效或可用空间不足");
  Range<Integer> selected=null;
  Range<Integer>[] available=l.c.get(android.hardware.camera2.CameraCharacteristics.CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES);
  if(available!=null)for(Range<Integer> range:available)if(range.getUpper()==fps&&(selected==null||range.getLower()>selected.getLower()))selected=range;
  if(selected==null)throw new IOException("未公开该帧率");
  target=selected;
 }
 void notifyState(String state,String text){
  owner.event(epoch,"record352",LightCamera.obj("session",epoch,"id",uuid,"state",state,"text",text,"timeMs",Math.max(0,(last-first)/1000000),"optics",currentOptics,"width",w,"height",h,"longIntervals",longIntervals,"targetFps",fps,"freeMb",dir.getUsableSpace()>>20));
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
   if(chosen==null||chosen.instances<2)throw new IOException("设备未声明源流和成片双编码能力");
   for(int i=0;i<2;i++){
    if(!owner.foreground||view.released||stopping)throw new IOException("取景结束");
    MovieFile352 f=new MovieFile352(new File(dir,i==0?"A.mp4":"render.mp4"),i==1&&spec.optBoolean("sound"),this::closed);
    files[i]=f;synchronized(this){pending++;}
    try{codes[i]=new SurfaceEncoder352(chosen,i==0?width:w,i==0?height:h,fps,bps,f);}
    catch(Exception ex){f.end("初始化失败 · "+ex.getMessage());throw ex;}
   }
   save("request.json",spec);files[1].warmAudio();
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
  if(stamp==prior){stop("未收到新帧，停止录制");return;}
  owner.bg.postDelayed(()->watch(stamp),6000);
 }
 void feed(){
  if(!ready||stopping||view.released||!owner.foreground||!view.valid[0])return;
  long t=view.lastStamp[0];
  if(t<=0||priorInput==t)return;
  try{
   if(t<priorInput||lane.turn!=turn)throw new IOException("方向或时间戳改变");
   priorInput=t;
   if(first==0){
    long origin=System.nanoTime();
    Integer domain=lane.c.get(android.hardware.camera2.CameraCharacteristics.SENSOR_INFO_TIMESTAMP_SOURCE);
    if(domain!=null&&domain==android.hardware.camera2.CameraCharacteristics.SENSOR_INFO_TIMESTAMP_SOURCE_REALTIME){
     long lag=SystemClock.elapsedRealtimeNanos()-t;
     if(lag>=0&&lag<=2000000000L){arrivalDelayNs=lag;origin-=lag;clock="sensor-realtime";}
    }
    first=t;files[1].beginAudio(origin);
   }
   boolean sent=codes[0].frame(t,()->view.draw(source,2));
   if(sent!=codes[1].frame(t,()->view.draw(output,4)))throw new IOException("取景与调色帧提交不同步");
   if(!sent){skippedByRate++;return;}
   if(last>0&&t-last>1500000000L/fps)longIntervals++;
   last=t;framesSent++;for(MovieFile352 f:files)f.videoTime((t-first)/1000L,fps);
   if(notice==0||t-notice>=400000000L){
    notice=t;
    owner.bg.post(()->{
     if(stopping)return;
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
   if(!initialized){if(files[1]!=null)files[1].stopAudio();return;}
  }
  if(files[1]!=null)files[1].stopAudio();
  notifyState("saving","正在封装视频");drain();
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
     if(marks.length()>0)extract(f.file,i==0?"source":"still");
    }
    JSONArray optics;
    synchronized(lensLog){optics=new JSONArray(lensLog.toString());}
    if(tracks.length()==2){
     JSONObject a=tracks.getJSONObject(0),b=tracks.getJSONObject(1);
     if(issue==null&&(a.getInt("frames")!=framesSent||b.getInt("frames")!=framesSent||Math.abs(a.getLong("lastUs")-b.getLong("lastUs"))>1000000L/fps))issue="已保留视频 · 两路帧数或时长不匹配，请核对";
     if(issue==null&&(a.optLong("intervalsOver1p5")>0||b.optLong("intervalsOver1p5")>0))issue="已保存视频 · 存在长帧间隔，详情见录像记录";
    }
    if(tracks.length()>0)save("movie.json",LightCamera.obj("id",uuid,"clock",clock,"arrivalDelayNs",arrivalDelayNs,"skippedByRate",skippedByRate,"submittedPairs",framesSent,"inputLongIntervals",longIntervals,"opticalChanges",optics,"firstNs",Long.toString(first),"lastNs",Long.toString(last),"request",spec,"marksUs",marks,"tracks",tracks,"issue",issue));
    else{new File(dir,"request.json").delete();dir.delete();}
   }catch(Exception e){issue="记录保存失败 · "+e;}
   if(view.movie352==this)view.movie352=null;
   owner.bg.post(()->{
    if(!view.released&&lane.r.active()&&lane.session!=null)try{lane.update();}catch(Exception e){owner.note(epoch,"warn","请重连镜头");}
    notifyState("idle",issue!=null?issue:tracks.length()==2?"已保存两路文件 · 录像记录中可导出":"未保存完整片段");
   });
  },"GY-save-movie").start();
 }
}
