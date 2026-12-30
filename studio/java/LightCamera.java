package studio.lut.printlab;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.hardware.*;
import android.hardware.camera2.*;
import android.hardware.camera2.params.*;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.util.Base64;
import android.util.Range;
import android.util.Size;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import org.json.*;
import java.io.*;
import java.nio.ByteBuffer;
import java.util.*;
import java.util.concurrent.*;
import static android.hardware.camera2.CameraCharacteristics.*;

@SuppressWarnings("deprecation")
final class LightCamera implements SensorEventListener {
 static final String PREFIX="https://local.lut.invalid/capture/";
 final Activity host;final WebView page;final FrameLayout root;final CameraManager manager;final SensorManager sensors;
 final HandlerThread thread=new HandlerThread("light-camera");final Handler bg;
 final ExecutorService storage=Executors.newSingleThreadExecutor();
 final File vault;final Map<String,CameraCharacteristics> cameras=new LinkedHashMap<>();
 final List<Set<String>> combinations=new ArrayList<>();
 final Set<String> pairs=new HashSet<>();
 volatile LightPreview view;volatile boolean dead;volatile long epoch;volatile boolean visible;
 volatile int pose=-1;int lastDisplay=-1;
 File exporting;Rig rig;long lastLevel;
 LightCamera(Activity h,WebView p,FrameLayout r){
  host=h;page=p;root=r;vault=new File(h.getFilesDir(),"capture344");vault.mkdirs();
  manager=h.getSystemService(CameraManager.class);sensors=h.getSystemService(SensorManager.class);
  thread.start();bg=new Handler(thread.getLooper());
 }
 static JSONObject obj(Object... pairs){
  JSONObject j=new JSONObject();try{for(int i=0;i<pairs.length;i+=2)j.put((String)pairs[i],pairs[i+1]);}catch(Exception ignored){}return j;
 }
 void event(long ticket,String what,Object data){
  String js="window.photo344?.event("+JSONObject.quote(what)+","+data+")";
  host.runOnUiThread(()->{if(!dead&&(ticket<0||ticket==epoch))page.evaluateJavascript(js,null);});
 }
 void note(long id,String what,String text){event(id,what,obj("text",text));}
 int rotation(){return host.getWindowManager().getDefaultDisplay().getRotation()*90;}
 @JavascriptInterface public void start(){host.runOnUiThread(()->{
  if(dead||!foreground)return;
  if(host.checkSelfPermission(android.Manifest.permission.CAMERA)!=PackageManager.PERMISSION_GRANTED)host.requestPermissions(new String[]{android.Manifest.permission.CAMERA},344);
  else grant(true);
 });}
 void grant(boolean ok){
  if(!ok){note(-1,"denied","需要相机权限，照片与原工程未改变");return;}
  if(dead||host.isFinishing())return;if(!foreground){pendingGrant=true;return;}visible=true;pose=-1;lastDisplay=rotation();
  Sensor sensor=sensors.getDefaultSensor(Sensor.TYPE_GRAVITY);if(sensor==null)sensor=sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
  if(sensor!=null)sensors.registerListener(this,sensor,SensorManager.SENSOR_DELAY_UI);
  long id=++epoch;bg.post(()->scan(id));AacTiming355.prepareAsync();
 }
 public void onAccuracyChanged(Sensor s,int a){}
 public void onSensorChanged(SensorEvent e){
  if(!visible||e.timestamp-lastLevel<120000000)return;lastLevel=e.timestamp;
  int display=rotation();if(lastDisplay!=display){lastDisplay=display;long e0=epoch;bg.post(()->{if(e0!=epoch||rig==null||!rig.active())return;
    LightPreview gl=view;if(gl!=null&&gl.movie352!=null)gl.movie352.stop("方向变化，停止录制");
    for(Lane l:rig.lanes){l.display=display;l.turn=FrameGeometry.relative(l.sensor,display,l.front);if(l.clearRegion352()&&!rig.shared&&l.session!=null)try{l.update();}catch(Exception err){rig.fail("方向变化，无法清除原对焦区域，请重连");return;}}
    event(e0,"display",obj("rotation",display,"session",e0));});}
  double a=Math.toDegrees(Math.atan2(e.values[0],e.values[1]));
  if(Math.hypot(e.values[0],e.values[1])>4){
   if(Math.abs(Math.IEEEremainder(a,90))<38)pose=((int)Math.round(a/90)*90+360)%360;
   event(epoch,"level",obj("deg",Math.IEEEremainder(a-display,360)));
  }
 }
 static long area(Size s){return (long)s.getWidth()*s.getHeight();}
 static JSONArray sizes(Size[] a){JSONArray j=new JSONArray();if(a!=null){Arrays.sort(a,Comparator.comparingLong(LightCamera::area).reversed());for(Size s:a)j.put(s.toString());}return j;}
 static JSONArray arr(Object x){try{return new JSONArray(x);}catch(Exception e){return new JSONArray();}}
 static JSONArray range(Range<?> x){return x==null?new JSONArray():new JSONArray().put(x.getLower()).put(x.getUpper());}
 static boolean has(int[] a,int n){if(a!=null)for(int x:a)if(x==n)return true;return false;}
 static JSONObject optics(CameraCharacteristics c,Float focal){
  android.util.SizeF s=c.get(SENSOR_INFO_PHYSICAL_SIZE);Size px=c.get(SENSOR_INFO_PIXEL_ARRAY_SIZE);Rect a=c.get(SENSOR_INFO_ACTIVE_ARRAY_SIZE);
  if(s==null||px==null||a==null||focal==null||focal<=0)return null;
  double w=(double)s.getWidth()*a.width()/px.getWidth(),h=(double)s.getHeight()*a.height()/px.getHeight();
  if(w<=0||h<=0)return null;
  return obj("eqEstimate",Math.hypot(36,24)*focal/Math.hypot(w,h),"horizontalDeg",Math.toDegrees(2*Math.atan(w/(2*focal))),"verticalDeg",Math.toDegrees(2*Math.atan(h/(2*focal))));
 }
 JSONObject describe(String id,CameraCharacteristics c,String parent)throws JSONException{
  StreamConfigurationMap sm=c.get(SCALER_STREAM_CONFIGURATION_MAP);
  if(sm==null)return null;
  Size[] jpg=sm.getOutputSizes(ImageFormat.JPEG),preview=sm.getOutputSizes(SurfaceTexture.class);
  if(jpg==null||jpg.length==0||preview==null||preview.length==0)return null;
  int[] caps=c.get(REQUEST_AVAILABLE_CAPABILITIES);
  Range<Float> zoom=Build.VERSION.SDK_INT>=30?c.get(CONTROL_ZOOM_RATIO_RANGE):null;
  Float max=c.get(SCALER_AVAILABLE_MAX_DIGITAL_ZOOM);
  float[] fs=c.get(LENS_INFO_AVAILABLE_FOCAL_LENGTHS);JSONArray opt=new JSONArray();
  if(fs!=null)for(float f:fs)opt.put(optics(c,f));
  return obj("id",id,"parent",parent,"optics",opt,"noiseModes",arr(c.get(NOISE_REDUCTION_AVAILABLE_NOISE_REDUCTION_MODES)),"edgeModes",arr(c.get(EDGE_AVAILABLE_EDGE_MODES)),"videoStabilization",arr(c.get(CONTROL_AVAILABLE_VIDEO_STABILIZATION_MODES)),"syncType",c.get(LOGICAL_MULTI_CAMERA_SENSOR_SYNC_TYPE),"maxStreams",c.get(REQUEST_MAX_NUM_OUTPUT_PROC),"maxStillStreams",c.get(REQUEST_MAX_NUM_OUTPUT_PROC_STALLING),"pixelArray",String.valueOf(c.get(SENSOR_INFO_PIXEL_ARRAY_SIZE)),"faceModes351",arr(c.get(STATISTICS_INFO_AVAILABLE_FACE_DETECT_MODES)),
   "faceCount351",c.get(STATISTICS_INFO_MAX_FACE_COUNT),"faceRead351",c.getAvailableCaptureResultKeys().contains(CaptureResult.STATISTICS_FACES)&&c.getAvailableCaptureRequestKeys().contains(CaptureRequest.STATISTICS_FACE_DETECT_MODE),
   "maxAf",c.get(CONTROL_MAX_REGIONS_AF),"maxAe",c.get(CONTROL_MAX_REGIONS_AE),"facing",c.get(LENS_FACING),"orientation",c.get(SENSOR_ORIENTATION),
   "physical",new JSONArray(c.getPhysicalCameraIds()),"focal",arr(c.get(LENS_INFO_AVAILABLE_FOCAL_LENGTHS)),
   "sensor",String.valueOf(c.get(SENSOR_INFO_PHYSICAL_SIZE)),"active",String.valueOf(c.get(SENSOR_INFO_ACTIVE_ARRAY_SIZE)),
   "apertures",arr(c.get(LENS_INFO_AVAILABLE_APERTURES)),"manual",has(caps,REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR),"iso",range(c.get(SENSOR_INFO_SENSITIVITY_RANGE)),
   "time",range(c.get(SENSOR_INFO_EXPOSURE_TIME_RANGE)),"ev",range(c.get(CONTROL_AE_COMPENSATION_RANGE)),
   "banding",arr(c.get(CONTROL_AE_AVAILABLE_ANTIBANDING_MODES)),"ae",arr(c.get(CONTROL_AE_AVAILABLE_MODES)),"step",c.get(CONTROL_AE_COMPENSATION_STEP)==null?0:c.get(CONTROL_AE_COMPENSATION_STEP).doubleValue(),"focus",c.get(LENS_INFO_MINIMUM_FOCUS_DISTANCE),
   "af",arr(c.get(CONTROL_AF_AVAILABLE_MODES)),"flash",c.get(FLASH_INFO_AVAILABLE),
   "wb",arr(c.get(CONTROL_AWB_AVAILABLE_MODES)),"wbManual",has(caps,REQUEST_AVAILABLE_CAPABILITIES_MANUAL_POST_PROCESSING),
   "ois",arr(c.get(LENS_INFO_AVAILABLE_OPTICAL_STABILIZATION)),"aeLock",c.get(CONTROL_AE_LOCK_AVAILABLE),
   "zoom",zoom!=null?range(zoom):new JSONArray().put(1).put(max==null?1:max),"raw",has(caps,REQUEST_AVAILABLE_CAPABILITIES_RAW)?sizes(sm.getOutputSizes(ImageFormat.RAW_SENSOR)):new JSONArray(),
   "jpeg",sizes(jpg),"high",sizes(sm.getHighResolutionOutputSizes(ImageFormat.JPEG)),"preview",sizes(preview),
   "depth",has(caps,REQUEST_AVAILABLE_CAPABILITIES_DEPTH_OUTPUT)?sizes(sm.getOutputSizes(ImageFormat.DEPTH16)):new JSONArray(),
   "exclusiveDepth",c.get(DEPTH_DEPTH_IS_EXCLUSIVE),"intrinsics",arr(c.get(LENS_INTRINSIC_CALIBRATION)),
   "timestampSource",c.get(SENSOR_INFO_TIMESTAMP_SOURCE),"syncType",c.get(LOGICAL_MULTI_CAMERA_SENSOR_SYNC_TYPE),"hardware",c.get(INFO_SUPPORTED_HARDWARE_LEVEL));
 }
 void scan(long id){
  try{
   JSONArray list=new JSONArray(),comb=new JSONArray(),physical=new JSONArray();cameras.clear();pairs.clear();
   for(String k:manager.getCameraIdList()){
    CameraCharacteristics c=manager.getCameraCharacteristics(k);JSONObject d=describe(k,c,k);if(d==null)continue;
    cameras.put(k,c);list.put(d);
    if(Build.VERSION.SDK_INT>=29)for(String pid:c.getPhysicalCameraIds())try{
     JSONObject p=describe(pid,manager.getCameraCharacteristics(pid),k);if(p!=null)physical.put(p);
    }catch(Exception ignored){}
   }
   combinations.clear();JSONArray sets=new JSONArray();
   if(Build.VERSION.SDK_INT>=30)for(Set<String> k:manager.getConcurrentCameraIds()){combinations.add(new HashSet<>(k));sets.put(new JSONArray(k));}
   for(Set<String> group:combinations)for(String a:group)for(String b:group)
    if(a.compareTo(b)<0&&cameras.containsKey(a)&&cameras.containsKey(b)&&pairs.add(a+"|"+b)){pairs.add(b+"|"+a);comb.put(new JSONArray().put(a).put(b));}
   event(id,"matrix",obj("api",Build.VERSION.SDK_INT,"model",Build.MODEL,"camera",list,"physical",physical,"concurrentSets",sets,"pairs",comb,"rotation",rotation()));
  }catch(Exception e){note(id,"error","镜头探测失败 "+e);}
 }
 void detach(){
  LightPreview gl=view;view=null;
  if(gl!=null){Live354 live=gl.live354;if(live!=null)live.stop(null);MovieSession352 movie=gl.movie352;if(movie!=null)movie.stop("取景已关闭，保存有效片段");gl.released=true;EncoderTrial352 t=gl.trial352;if(t!=null)t.stop("取景结束");root.removeView(gl);}
  bg.post(()->{if(rig!=null){rig.release();rig=null;}if(gl!=null)gl.free();});
 }
 boolean suspended,pendingGrant;volatile boolean foreground=true;
 void foreground(){
  foreground=true;
  if(pendingGrant){pendingGrant=false;suspended=false;grant(host.checkSelfPermission(android.Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED);}
  else if(suspended){suspended=false;note(-1,"resume","恢复取景");}
 }
 void stop(boolean pause){
  if(pause){foreground=false;suspended|=visible;}else{suspended=false;pendingGrant=false;}
  if(!visible)return;epoch++;visible=false;sensors.unregisterListener(this);detach();if(!dead)page.setBackgroundColor(0xff101112);
  if(pause)note(-1,"pause","已释放相机，请恢复取景");
 }
 @JavascriptInterface public void close(){host.runOnUiThread(()->stop(false));}
 void destroy(){dead=true;matrixWorker352.shutdownNow();storage.execute(()->{synchronized(LightCamera.this){discard347();}});stop(false);bg.post(()->{thread.quitSafely();storage.shutdown();});}
 @JavascriptInterface public void configure(String json){host.runOnUiThread(()->{
  if(!visible||dead||!foreground)return;if(view!=null&&view.movie352!=null){note(epoch,"warn","请先停止录像");return;}long id=++epoch;detach();
  LightPreview gl=new LightPreview(host,new LightPreview.Events(){
   public void ready(SurfaceTexture[] streams){bg.post(()->{
    if(id!=epoch)return;
    try{rig=new Rig(id);rig.open(new JSONArray(json),streams);}catch(Exception e){rig.fail(e.toString());}
   });}
   public void meter(int i,byte[] bytes,long now,long frameNs,int dataSpace,long revision){if(epoch==id)event(id,"meter",obj("rev",revision,"lane",i,"data",Base64.encodeToString(bytes,Base64.NO_WRAP),"session",id,"ms",now,"frameNs",Long.toString(frameNs),"dataSpace",dataSpace));}
   public void applied(long revision){if(epoch==id)event(id,"applied",obj("session",id,"rev",revision));}
   public void bins(int i,PhotoMeter data,long stamp,long rev,int mode,int w,int h,long delay){
    if(id!=epoch)return;
    JSONArray bins=new JSONArray();for(long[] x:data.bins)bins.put(arr(x));
    event(id,"bins",obj("lane",i,"session",id,"bins",bins,"stamp",Long.toString(stamp),"rev",rev,"mode",mode,"w",w,"h",h,"n",data.count,"delayMs",delay));
   }
   public void error(String s){note(id,"error",s);}
  });
  view=gl;root.addView(gl,0,new FrameLayout.LayoutParams(-1,-1));page.setBackgroundColor(Color.TRANSPARENT);
 });}
 @JavascriptInterface public void layout(String info){
  LightPreview v=view;if(v!=null)try{v.layout=new JSONArray(info);v.requestRender();}catch(Exception ignored){}
 }
 @JavascriptInterface public void grade(int i,String data){
  LightPreview v=view;if(v!=null&&data.length()<200000)try{v.lut(i,Base64.decode(data,Base64.NO_WRAP));}catch(Exception ignored){}
 }
 @JavascriptInterface public void control(int i,String data){
  long ticket=epoch;bg.post(()->{if(ticket!=epoch||rig==null||rig.stopped||rig.group!=null||i<0||i>=rig.lanes.size())return;
   Lane l=rig.lanes.get(i);JSONObject previous=l.settings;
   try{l.settings=new JSONObject(data);if(l.settings.optBoolean("eye351")&&!l.tracking351())throw new IllegalArgumentException("当前镜头无法启用眼部追踪");if(l.session!=null)l.update();}
   catch(Exception e){long seq=l.settings.optLong("seq351");l.settings=previous;event(ticket,"rejected351",obj("seq351",seq,"session",ticket,"lane",i,"settings",previous,"text","参数未生效 · "+e.getClass().getSimpleName()));}});
 }
 @JavascriptInterface public String previewTiming351(){
  LightPreview a=view;
  return obj("glIntervalCount_p50ms_p95ms_maxMs_fps",a==null?new JSONArray():arr(a.previewTiming.summary()),
    "thermal",Build.VERSION.SDK_INT>=29?host.getSystemService(PowerManager.class).getCurrentThermalStatus():null,
    "batteryPercent",host.getSystemService(BatteryManager.class).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY),
    "javaHeapUsed",Runtime.getRuntime().totalMemory()-Runtime.getRuntime().freeMemory()).toString();
 }
 @JavascriptInterface public void tick350(){page.post(()->{if(visible&&!dead)page.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK);});}
 @JavascriptInterface public int holdTimeout350(){return ViewConfiguration.getLongPressTimeout();}
 @JavascriptInterface public boolean audioReady352(boolean ask){
  if(host.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==0)return true;
  if(ask&&visible&&foreground)host.runOnUiThread(()->{
   if(visible&&foreground&&!dead)host.requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},352);
  });
  return false;
 }
 private final ArrayDeque<Runnable> movieCommands=new ArrayDeque<>();
 void movieCommand(Runnable action){
  synchronized(movieCommands){
   movieCommands.addLast(action);if(movieCommands.size()!=1)return;
   bg.postAtFrontOfQueue(()->{
    for(;;){
     Runnable r; synchronized(movieCommands){r=movieCommands.peekFirst();}
     try{r.run();}catch(RuntimeException e){note(epoch,"warn","拍摄指令失败 · "+e);}
     synchronized(movieCommands){movieCommands.removeFirst();if(movieCommands.isEmpty())return;}
    }
   });
  }
 }
 @JavascriptInterface public void live354(String json){
  long ticket=epoch;
  movieCommand(()->{
   LightPreview gl=view;if(gl==null||ticket!=epoch||dead)return;
   long serial=-1;
   try{
    JSONObject spec=json==null||json.isEmpty()?null:new JSONObject(json);
    if(spec!=null&&spec.optLong("session")!=ticket)return;
    Live354 old=gl.live354;if(old!=null)old.stop(null);
    if(spec==null||!visible||!foreground)return;
    serial=spec.getLong("serial");
    if(rig==null||!rig.active())throw new IOException("请等待相机就绪");
    Live354 job=new Live354(this,spec);gl.live354=job;
    matrixWorker352.execute(job::begin);
   }catch(Exception e){event(ticket,"live354",obj("session",ticket,"serial",serial,"state","error","text","实况不可用 · "+e.getMessage()));}
  });
 }
 @JavascriptInterface public void movie352(String action,String json){
  long ticket=epoch;
  movieCommand(()->{
   if(dead||ticket!=epoch||!foreground)return;
   LightPreview gl=view;MovieSession352 m=gl==null?null:gl.movie352;
   try{
    JSONObject spec=new JSONObject(json);if(ticket!=spec.getLong("session"))return;
    if(m!=null){
     if("stop".equals(action))m.stop(null);
     if("frame".equals(action))m.mark();
     if("jpeg".equals(action)&&m.ready&&!m.stopping){
      if(rig==null||rig.group!=null)throw new IOException("请等待上一次抓拍完成");
      for(Lane lane:rig.lanes)if(lane.raw!=null||lane.depth!=null||lane.jpg==null)throw new IOException("当前组合请使用截帧，JPEG 抓拍需有静态流并关闭 RAW 和深度");
      rig.shot(new JSONObject(m.spec.toString()).put("videoSnapshot352",m.uuid));
     }
     return;
    }
    if(!"start".equals(action)||gl==null||rig==null||!rig.active()||rig.lanes.isEmpty()||rig.ready!=rig.lanes.size()||rig.group!=null||gl.live354!=null||gl.trial352!=null)throw new IOException("请确认所有镜头就绪并等待检测结束");
    MovieSession352 job=new MovieSession352(this,rig.lanes.get(0),spec);gl.movie352=job;
    try{job.updateAll();matrixWorker352.execute(job::begin);}catch(Exception e){gl.movie352=null;throw e;}
   }catch(Exception e){
    if(m!=null)note(ticket,"warn",e.toString());
    else event(ticket,"record352",obj("session",ticket,"state","idle","text",e.toString()));
   }
  });
 }
 @JavascriptInterface public void movieList352(){
  long ticket=epoch;if(!visible||storage.isShutdown())return;
  storage.execute(()->{
   JSONArray result=new JSONArray();
   File[] dirs=vault.listFiles(f->f.isDirectory()&&(new File(f,"A.mp4").isFile()||new File(f,"render.mp4").isFile()));
   if(dirs!=null){
    Arrays.sort(dirs,(a,b)->Long.compare(b.lastModified(),a.lastModified()));
    for(File dir:dirs){
     String[] names=dir.list();if(names==null)continue;Arrays.sort(names);
     JSONArray tracks=new JSONArray();
     for(String name:names){
      File file=locate(dir.getName(),name);
      if(file!=null&&file.isFile()&&file.length()>0)tracks.put(obj("file",name,"bytes",file.length()));
     }
     JSONObject entry=obj("id",dir.getName(),"at",dir.lastModified(),"tracks",tracks);
     File state=locate(dir.getName(),"movie.json");
     if(state!=null&&state.length()>0&&state.length()<=8388608)try{
      JSONObject info=new JSONObject(new String(new android.util.AtomicFile(state).readFully(),"UTF-8"));
      entry.put("issue",info.optString("issue","")).put("measurements",info.getJSONArray("tracks"));
     }catch(Exception ignored){}
     result.put(entry);
    }
   }
   event(ticket,"clips352",result);
  });
 }
 @JavascriptInterface public void play352(String key,String name){
  File f=locate(key,name);if(f==null||!f.isFile()||!name.endsWith(".mp4"))return;
  host.runOnUiThread(()->{
   if(!foreground||dead||(!visible&&!name.startsWith("Live"))||view!=null&&view.movie352!=null)return;
   android.app.Dialog box=new android.app.Dialog(host,android.R.style.Theme_Material_NoActionBar_Fullscreen);
   android.widget.VideoView video=new android.widget.VideoView(host);
   android.widget.MediaController controls=new android.widget.MediaController(host);
   video.setMediaController(controls);controls.setAnchorView(video);box.setContentView(video);
   video.setOnErrorListener((p,a,b)->{note(epoch,"warn","回放失败 "+a+" / "+b);box.dismiss();return true;});
   box.setOnDismissListener(d->{controls.hide();video.stopPlayback();});
   if(name.startsWith("Live")){
    android.widget.Button cover=new android.widget.Button(host);
    cover.setText("以当前视频帧另存封面 · 保留高清原片");
    box.addContentView(cover,new FrameLayout.LayoutParams(-2,-2,Gravity.TOP|Gravity.CENTER_HORIZONTAL));
    video.setOnPreparedListener(mp->cover.setText("以当前帧另存 "+mp.getVideoWidth()+" × "+mp.getVideoHeight()+" · 保留高清原片"));
    video.setOnCompletionListener(mp->box.dismiss());
    cover.setOnClickListener(v->{
     video.pause();long time=video.getCurrentPosition()*1000L;box.dismiss();
     storage.execute(()->{
      try{String asset=LiveCover354.extract(f,time);export(key,asset);}
      catch(Exception e){note(-1,"warn","另存封面失败 · "+e.getMessage());}
     });
    });
   }
   box.show();video.setVideoPath(f.getAbsolutePath());video.start();
  });
 }
 final ExecutorService matrixWorker352=Executors.newSingleThreadExecutor();
 @JavascriptInterface public void videoMatrix352(int i,long serial){
  long ticket=epoch;bg.post(()->{
   if(ticket!=epoch||!foreground||rig==null||!rig.active()||i<0||i>=rig.lanes.size()||matrixWorker352.isShutdown())return;
   Lane l=rig.lanes.get(i);LightPreview gl=view;if(gl==null)return;
   CameraCharacteristics c=l.c;Size pv=l.pv;
   JSONObject response=obj("session",ticket,"lane",i,"id",l.cid,"pid",l.pid,"serial",serial);
   matrixWorker352.execute(()->{
    try{response.put("matrix",VideoMatrix352.read(c,pv)).put("timing",arr(gl.textureTimes[i].summary()));}
    catch(Exception e){note(ticket,"warn","未能取得视频流规格 · "+e);}
    event(ticket,"videoMatrix352",response);
   });
  });
 }
 @JavascriptInterface public void testStream352(int i,long serial,String name,int rate){
  long ticket=epoch;bg.post(()->{
   LightPreview gl=view;
   if(ticket!=epoch||gl==null||!foreground||rig==null||!rig.active()||i<0||i>=rig.lanes.size())return;
   EncoderTrial352 prev=gl.trial352;
   if(prev!=null&&prev.serial==serial){prev.stop("已取消");return;}
   Lane l=rig.lanes.get(i);
   boolean ok=false;Range<Integer>[] rates=l.c.get(CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES);
   if(rates!=null)for(Range<Integer> r:rates)if(r.getUpper()==rate)ok=true;
   if(!ok||gl.live354!=null||gl.movie352!=null||prev!=null||rig.group!=null||matrixWorker352.isShutdown()){
    event(ticket,"trial352",obj("session",ticket,"lane",i,"serial",serial,"error","请确认规格，等待原任务结束"));return;
   }
   EncoderTrial352 test=new EncoderTrial352(this,l,serial,name,rate);
   gl.trial352=test;matrixWorker352.execute(test::begin);
   bg.postDelayed(()->{if(gl.trial352==test)test.stop("取景超时");},11000);
  });
 }
 @JavascriptInterface public void shoot(String recipe){
  long ticket=epoch;
  Runnable fire=()->{
   if(ticket!=epoch||rig==null||rig.stopped){note(ticket,"failed","请先恢复取景");return;}
   try{
    if(view!=null&&view.movie352!=null)throw new IOException("请使用录像抓拍");
    rig.shot(new JSONObject(recipe).put("videoSnapshot352",(Object)null));
   }catch(Exception e){note(ticket,"failed",e.toString());}
  };
  // Keep live start, shutter and cancellation in FIFO order even under preview load.
  if(recipe!=null&&recipe.contains("\"liveSerial354\""))movieCommand(fire);else bg.post(fire);
 }
 static Size select(Size[] all,String wanted){
  if(all!=null)for(Size s:all)if(s.toString().equals(wanted))return s;return null;
 }
 static Size stream(Size[] all,Size target){
  double best=Double.MAX_VALUE;Size found=null;
  for(Size s:all){double d=Math.abs(Math.log(area(s)/1300000.))+100*Math.abs(Math.log((double)s.getWidth()/s.getHeight()*target.getHeight()/target.getWidth()))+(area(s)>2200000?12:0);
   if(d<best){best=d;found=s;}}
  return found;
 }
 final class Rig {
  final long id;final List<Lane> lanes=new ArrayList<>();
  boolean stopped,shared;int ready,opened;Group group;
  Rig(long ticket){id=ticket;}
  boolean active(){return !stopped&&id==epoch;}
  void fail(String text){if(!active())return;LightPreview gl=view;if(gl!=null&&gl.movie352!=null)gl.movie352.stop(text);if(gl!=null&&gl.live354!=null)gl.live354.stop(text);release();note(id,"error",text);}
  void release(){
   if(stopped)return;stopped=true;if(group!=null)group.finish();
   for(Lane l:lanes)l.release();
  }
  void open(JSONArray specs,SurfaceTexture[] streams)throws Exception{
   if(specs.length()<1||specs.length()>4)throw new Exception("镜头数量无效");
   for(int i=0;i<specs.length();i++){Lane l=new Lane(this,i);lanes.add(l);l.setup(specs.getJSONObject(i),streams[i]);}
   if(lanes.size()>=2){
    Lane a=lanes.get(0),b=lanes.get(1);Set<String> openIds=new HashSet<>(),sensors=new HashSet<>();
    for(Lane l:lanes){openIds.add(l.cid);if(!sensors.add(l.pid.isEmpty()?l.cid:l.pid))throw new Exception("同一个镜头不能重复使用");}
    shared=openIds.size()==1;
    if(shared){
     if(a.pid.isEmpty()||b.pid.isEmpty()||a.pid.equals(b.pid))throw new Exception("请选择两个不同的物理流");
     for(Lane l:lanes){if(l.pid.isEmpty())throw new Exception("同父并发需要独立物理输出");if(l!=a)a.outputs.addAll(l.outputs);}
    }else{
     boolean announced=false;for(Set<String> k:combinations)if(k.containsAll(openIds))announced=true;
     if(Build.VERSION.SDK_INT<30||openIds.size()!=lanes.size()||!announced)throw new Exception("系统未公布此并发组合");
     Map<String,SessionConfiguration> map=new HashMap<>();for(Lane l:lanes)map.put(l.cid,l.config());
     if(!manager.isConcurrentSessionConfigurationSupported(map))throw new Exception("不支持当前多摄输出组合，请调整各路尺寸");
    }
   }
   for(Lane lane:lanes)if(!shared||lane.index==0)lane.connect();
   bg.postDelayed(()->{if(active()&&ready<lanes.size())fail("相机会话超时，试用兼容尺寸或单摄");},13000);
  }
  void opened()throws Exception{
   if(++opened!=(shared?1:lanes.size()))return;
   for(Lane l:lanes){
    if(shared&&l.index==1)break;
    SessionConfiguration cfg=l.config();
    try{if(!l.device.isSessionConfigurationSupported(cfg))throw new Exception("设备拒绝这个组合，请修改尺寸或关闭 RAW");}catch(UnsupportedOperationException ignored){}
    l.device.createCaptureSession(cfg);
   }
  }
  void shot(JSONObject recipe)throws Exception{
   if(recipe.optLong("session",id)!=id||view==null||view.appliedRevision!=recipe.optLong("geometryRevision",-1))throw new Exception("构图更新中，请稍后拍摄");
   if(!visible||!foreground||host.checkSelfPermission(android.Manifest.permission.CAMERA)!=PackageManager.PERMISSION_GRANTED)throw new Exception("取景已中断，请重新授权或恢复相机");
   if(Build.VERSION.SDK_INT>=29&&host.getSystemService(PowerManager.class).getCurrentThermalStatus()>=PowerManager.THERMAL_STATUS_CRITICAL)throw new Exception("设备温度过高，请降温后重试");
   long minimum=recipe.toString().getBytes("UTF-8").length;
   for(Lane l:lanes){
    minimum+=area(l.still);
    if(l.raw!=null)minimum+=2L*l.raw.getWidth()*l.raw.getHeight();
    if(l.depth!=null)minimum+=2L*l.depth.getWidth()*l.depth.getHeight();
   }
   BatteryManager power=host.getSystemService(BatteryManager.class);
   int battery=power.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
   if(battery>=0&&battery<=5&&!power.isCharging())note(id,"warn","低电量 · 请连接电源，勿在写入完成前退出");
   if(vault.getUsableSpace()<=minimum)throw new IOException("可用空间低于本组预留预算 "+((minimum+1048575)/1048576)+" MB，请释放空间后重试");
   JSONArray frozen=recipe.getJSONObject("geometry").getJSONArray("orientation");
   for(Lane l:lanes)if(frozen.getInt(l.index)!=l.turn)throw new Exception("方向已变化，请确认新取景后拍摄");
   if(group!=null||ready!=lanes.size())throw new Exception("请等待当前照片保存或相机就绪");
   Group g=group=new Group(this,recipe);
   if(recipe.optBoolean("live354")){
    Live354 job=view==null?null:view.live354;
    if(job!=null&&job.serial==recipe.optLong("liveSerial354"))job.shot(g);
    else note(id,"warn","实况已中断，本次只保留照片");
   }
   for(Lane l:lanes){l.clear();l.capture=g;}
   for(Lane l:lanes)if(!shared||l.index==0)try{l.take(g);}catch(Exception e){g.error(l.index,e.toString());if(shared)for(Lane other:lanes)if(other!=l)g.error(other.index,e.toString());}
   if(recipe.has("videoSnapshot352")){
    // A late JPEG must not stop the ongoing stream or invalidate its two encoders.
    bg.postDelayed(()->g.snapshotDeadline(false),30000);
   }else bg.postDelayed(()->{if(group==g){g.finish();fail("本组未完整收到，已保存成功的一路，请重新开启取景");}},16000);
  }
 }
 final class Lane {
  final Rig r;final int index;
  CameraCharacteristics c,parent;String cid,pid;
  String lastActive,confirmedLens351;CameraCharacteristics lastOptics;
  int sensor,display;boolean front;Rect lastCrop;Float resultZoom;
  JSONObject frame(){
   LightPreview a=view;return a==null||r.id!=epoch?null:a.snapshots[index];
  }
  Size still,pv;
  Surface preview;ImageReader jpg,raw,depth;CameraDevice device;CameraCaptureSession session;
  final List<OutputConfiguration> outputs=new ArrayList<>();
  JSONObject settings;int turn;long lastStatus;
  final Map<Long,Image> photos=new HashMap<>(),negatives=new HashMap<>(),depths=new HashMap<>();
  Group capture;TotalCaptureResult total;CaptureResult result;
  Lane(Rig r,int i){this.r=r;index=i;}
  void output(Surface surface){OutputConfiguration o=new OutputConfiguration(surface);if(!pid.isEmpty())o.setPhysicalCameraId(pid);outputs.add(o);}
  boolean clearRegion352(){
   boolean has=settings.has("fx")||settings.has("fy");
   for(String k:new String[]{"fx","fy","uvTurn","focusSeq351"})settings.remove(k);
   return has;
  }
  void setup(JSONObject j,SurfaceTexture texture)throws Exception{
   cid=j.getString("id");pid=j.optString("pid","");c=cameras.get(cid);settings=j.getJSONObject("settings");
   if(c==null||!pid.isEmpty()&&!c.getPhysicalCameraIds().contains(pid))throw new Exception("镜头未开放");
   parent=c;
   if(!pid.isEmpty()){
    if(Build.VERSION.SDK_INT<29)throw new Exception("系统未公开物理流能力，请用逻辑相机");
    c=manager.getCameraCharacteristics(pid);
   }
   StreamConfigurationMap m=c.get(SCALER_STREAM_CONFIGURATION_MAP);
   if(m==null)throw new Exception("未公开此镜头的输出规格");
   still=select(m.getOutputSizes(ImageFormat.JPEG),j.getString("size"));
   if(still==null)still=select(m.getHighResolutionOutputSizes(ImageFormat.JPEG),j.getString("size"));
   if(still==null)throw new Exception("未提供此静态尺寸");
   pv=stream(m.getOutputSizes(SurfaceTexture.class),still);
   if(j.has("stream352")){pv=select(m.getOutputSizes(SurfaceTexture.class),j.getString("stream352"));if(pv==null)throw new IOException("未开放此取景尺寸");}
   texture.setDefaultBufferSize(pv.getWidth(),pv.getHeight());preview=new Surface(texture);output(preview);
   jpg=reader(still,ImageFormat.JPEG);
   if(j.optBoolean("depth")){
    if(!pid.isEmpty()||j.optBoolean("raw")||!Boolean.FALSE.equals(c.get(DEPTH_DEPTH_IS_EXCLUSIVE)))throw new Exception("此模式无法并行采集深度");
    Size[] ds=m.getOutputSizes(ImageFormat.DEPTH16);
    depth=reader(Collections.max(Arrays.asList(ds),Comparator.comparingLong(LightCamera::area)),ImageFormat.DEPTH16);
   }
   if(j.optBoolean("raw")){
    if(r.lanes.size()>1||!has(c.get(REQUEST_AVAILABLE_CAPABILITIES),REQUEST_AVAILABLE_CAPABILITIES_RAW))throw new Exception("此组合不支持 RAW，请保留原镜头或手动关闭 RAW");
    Size[] sizes=m.getOutputSizes(ImageFormat.RAW_SENSOR);
    if(sizes==null||sizes.length==0)throw new Exception("无 RAW 输出");
    raw=reader(Collections.max(Arrays.asList(sizes),Comparator.comparingLong(LightCamera::area)),ImageFormat.RAW_SENSOR);
   }
   sensor=c.get(SENSOR_ORIENTATION);front=c.get(LENS_FACING)==0;display=rotation();
   turn=FrameGeometry.relative(sensor,display,front);settings.remove("fx");settings.remove("fy");
  }
  ImageReader reader(Size s,int format){
   ImageReader z=ImageReader.newInstance(s.getWidth(),s.getHeight(),format,3);output(z.getSurface());
   z.setOnImageAvailableListener(src->{
    try{
     Image f=src.acquireNextImage();if(f==null)return;
     if(!r.active()||capture==null||capture.done){f.close();return;}
     Map<Long,Image> q=format==ImageFormat.JPEG?photos:format==ImageFormat.DEPTH16?depths:negatives;
     if(q.size()>1)drop(q);
     Image old=q.put(f.getTimestamp(),f);if(old!=null)old.close();match();
    }catch(Exception e){if(capture!=null)capture.error(index,e.toString());}
   },bg);return z;
  }
  void drop(Map<Long,Image> m){for(Image im:m.values())im.close();m.clear();}
  void clear(){drop(photos);drop(negatives);drop(depths);total=null;result=null;capture=null;}
  void release(){
   bg.removeCallbacks(publishStatus);pendingStatus=null;
   clear();if(session!=null)session.close();if(device!=null)device.close();
   if(preview!=null)preview.release();
   storage.execute(()->{if(depth!=null)depth.close();if(raw!=null)raw.close();if(jpg!=null)jpg.close();});
  }
  SessionConfiguration config(){return new SessionConfiguration(SessionConfiguration.SESSION_REGULAR,outputs,bg::post,new CameraCaptureSession.StateCallback(){
   public void onConfigured(CameraCaptureSession s){
    if(!r.active()){s.close();return;}session=s;
    try{update();r.ready+=r.shared?r.lanes.size():1;
     if(r.ready==r.lanes.size()){
      JSONArray details=new JSONArray();for(Lane l:r.lanes)details.put(obj("id",l.cid,"pid",l.pid,"turn",l.turn,"preview",l.pv.toString(),"size",l.still.toString(),"raw",l.raw!=null));
      event(r.id,"ready",obj("lanes",details,"session",r.id,"ack347",true,"shared",r.shared,"rotation",rotation()));
     }
    }catch(Exception e){r.fail(e.toString());}
   }
   public void onConfigureFailed(CameraCaptureSession s){s.close();r.fail("静态输出配置失败，请改用兼容尺寸或单摄");}
  });}
  void connect()throws Exception{
   manager.openCamera(cid,new CameraDevice.StateCallback(){
    public void onOpened(CameraDevice d){if(!r.active()){d.close();return;}device=d;try{r.opened();}catch(Exception e){r.fail(e.toString());}}
    public void onDisconnected(CameraDevice d){d.close();r.fail("镜头断开或被其他应用占用");}
    public void onError(CameraDevice d,int code){d.close();r.fail("相机 "+cid+" 打开失败 · "+code);}
   },bg);
  }
  ColorSpaceTransform lastMatrix;
  long request351;
  boolean tracking351(){
   return !r.shared&&pid.isEmpty()&&settings.optBoolean("eye351")&&!settings.optBoolean("mf")&&!settings.optBoolean("hold")
    &&has(c.get(STATISTICS_INFO_AVAILABLE_FACE_DETECT_MODES),2)&&has(c.get(CONTROL_AF_AVAILABLE_MODES),4)&&c.get(CONTROL_MAX_REGIONS_AF)>0;
  }
  JSONArray eyes351(CaptureResult result){
   JSONArray candidates=new JSONArray();
   if(!tracking351()||!Integer.valueOf(2).equals(result.get(CaptureResult.STATISTICS_FACE_DETECT_MODE)))return candidates;
   Face[] faces=result.get(CaptureResult.STATISTICS_FACES);
   Rect roi=result.get(CaptureResult.SCALER_CROP_REGION);
   if(faces==null||roi==null||!Integer.valueOf(4).equals(result.get(CaptureResult.CONTROL_AF_MODE)))return candidates;
   for(Face face:faces){
    if(face.getId()==Face.ID_UNSUPPORTED||face.getScore()<50)continue;
    Point[] pair={face.getLeftEyePosition(),face.getRightEyePosition()};
    for(int side=0;side<2;side++){
     Point p=pair[side];if(p==null||!face.getBounds().contains(p.x,p.y))continue;
     float[] uv=CameraMath351.project(p.x,p.y,roi.left,roi.top,roi.width(),roi.height(),pv.getWidth(),pv.getHeight(),turn);
     if(uv!=null)candidates.put(obj("id",face.getId(),"side",side,"u",uv[0],"v",uv[1],"score",face.getScore()));
    }
   }
   return candidates;
  }
  <T>void set(CaptureRequest.Builder b,CaptureRequest.Key<T> k,T t){if(!pid.isEmpty()&&!r.shared&&parent.getAvailablePhysicalCameraRequestKeys()!=null&&parent.getAvailablePhysicalCameraRequestKeys().contains(k))b.setPhysicalCameraKey(k,t,pid);
   else if(parent.getAvailableCaptureRequestKeys().contains(k))b.set(k,t);}
  long streamPeriod(){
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
  void options(CaptureRequest.Builder b)throws Exception{
   if(Build.VERSION.SDK_INT>=31&&has(parent.get(SCALER_AVAILABLE_ROTATE_AND_CROP_MODES),0))set(b,CaptureRequest.SCALER_ROTATE_AND_CROP,0);
   if(r.shared)return;
   JSONObject p=settings;
   if(tracking351())set(b,CaptureRequest.STATISTICS_FACE_DETECT_MODE,2);
   Rect roi=new Rect(parent.get(SENSOR_INFO_ACTIVE_ARRAY_SIZE));
   float zoom=(float)Math.max(.1,p.optDouble("zoom",1));
   if(!pid.isEmpty())zoom=1;
   else if(Build.VERSION.SDK_INT>=30&&c.get(CONTROL_ZOOM_RATIO_RANGE)!=null)set(b,CaptureRequest.CONTROL_ZOOM_RATIO,c.get(CONTROL_ZOOM_RATIO_RANGE).clamp(zoom));
   else if(zoom>1){roi.inset((int)(roi.width()*(1-1/zoom)*.5),(int)(roi.height()*(1-1/zoom)*.5));set(b,CaptureRequest.SCALER_CROP_REGION,roi);}
   String flash=p.optString("flash");
   if(p.optBoolean("pro")&&has(c.get(REQUEST_AVAILABLE_CAPABILITIES),REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR)){
    set(b,CaptureRequest.CONTROL_AE_MODE,0);
    long exposure=c.get(SENSOR_INFO_EXPOSURE_TIME_RANGE).clamp(p.optLong("ns",10000000));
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
    }
    set(b,CaptureRequest.SENSOR_SENSITIVITY,c.get(SENSOR_INFO_SENSITIVITY_RANGE).clamp(p.optInt("iso",100)));
   }else{
    int ae="auto".equals(flash)?2:"on".equals(flash)?3:1;
    if(has(c.get(CONTROL_AE_AVAILABLE_MODES),ae))set(b,CaptureRequest.CONTROL_AE_MODE,ae);
    Range<Integer> ev=c.get(CONTROL_AE_COMPENSATION_RANGE);if(ev!=null)set(b,CaptureRequest.CONTROL_AE_EXPOSURE_COMPENSATION,ev.clamp(p.optInt("ev",0)));
    if(Boolean.TRUE.equals(c.get(CONTROL_AE_LOCK_AVAILABLE)))set(b,CaptureRequest.CONTROL_AE_LOCK,p.optBoolean("lock"));
   }
   if(Boolean.TRUE.equals(c.get(FLASH_INFO_AVAILABLE))&&"torch".equals(flash))set(b,CaptureRequest.FLASH_MODE,2);
   int band=p.optInt("banding",-1);
   if(!p.optBoolean("pro")&&band>=0&&has(c.get(CONTROL_AE_AVAILABLE_ANTIBANDING_MODES),band))set(b,CaptureRequest.CONTROL_AE_ANTIBANDING_MODE,band);
   int[] af=c.get(CONTROL_AF_AVAILABLE_MODES);
   if(p.optBoolean("mf")&&has(af,0)){
    set(b,CaptureRequest.CONTROL_AF_MODE,0);set(b,CaptureRequest.LENS_FOCUS_DISTANCE,(float)p.optDouble("diopter",0));
   }else{
    boolean single=has(af,1)&&(p.optBoolean("hold")||p.optInt("afMode")==1||!has(af,4)||p.has("fx")&&p.optInt("afMode")!=4);
    if(single||has(af,4))set(b,CaptureRequest.CONTROL_AF_MODE,single?1:4);
   }
    if(p.has("fx")){
     if(!pid.isEmpty()&&parent.getAvailablePhysicalCameraRequestKeys()!=null&&parent.getAvailablePhysicalCameraRequestKeys().contains(CaptureRequest.CONTROL_AF_REGIONS)&&parent.getAvailablePhysicalCameraRequestKeys().contains(CaptureRequest.CONTROL_AE_REGIONS))roi=new Rect(c.get(SENSOR_INFO_ACTIVE_ARRAY_SIZE));
     if(lastCrop!=null&&pid.isEmpty()&&resultZoom!=null&&Math.abs(resultZoom-zoom)<.02)roi.set(lastCrop);
     float[] hit=FrameGeometry.sensor(p.getDouble("fx"),p.getDouble("fy"),p.optInt("uvTurn",-1)==turn?turn:0);
     double[] f=FrameGeometry.stream(roi.width(),roi.height(),(double)pv.getWidth()/pv.getHeight());
     int k=Math.max(8,roi.width()/24);
     int x=(int)(roi.left+roi.width()*(f[0]+hit[0]*f[2])),y=(int)(roi.top+roi.height()*(f[1]+hit[1]*f[3]));
     Rect box=new Rect(x-k,y-k,x+k,y+k);
     if(box.intersect(roi)){
      MeteringRectangle[] mr={new MeteringRectangle(box,950)};
      if(!p.optBoolean("mf")&&c.get(CONTROL_MAX_REGIONS_AF)>0)set(b,CaptureRequest.CONTROL_AF_REGIONS,mr);
      if(!tracking351()&&!p.optBoolean("pro")&&c.get(CONTROL_MAX_REGIONS_AE)>0)set(b,CaptureRequest.CONTROL_AE_REGIONS,mr);
     }
    }
   int wb=p.optInt("wb",1);
   if(has(c.get(CONTROL_AWB_AVAILABLE_MODES),wb)){
    set(b,CaptureRequest.CONTROL_AWB_MODE,wb);
    if(wb==0){
     JSONArray ref=p.optJSONArray("gray351");double[] anchor=null;
     if(ref!=null&&ref.length()==5&&p.optString("grayId351").equals(confirmedLens351)){
      anchor=new double[5];for(int i=0;i<5;i++)anchor[i]=ref.getDouble(i);
     }
     float[] gains=CameraMath351.gains(p.optDouble("kelvin",5200),p.optDouble("bias",0),anchor);
     set(b,CaptureRequest.COLOR_CORRECTION_MODE,0);
     set(b,CaptureRequest.COLOR_CORRECTION_GAINS,new RggbChannelVector(gains[0],gains[1],gains[2],gains[3]));
     if(lastMatrix!=null)set(b,CaptureRequest.COLOR_CORRECTION_TRANSFORM,lastMatrix);
    }
   }
   if(p.has("f"))set(b,CaptureRequest.LENS_APERTURE,(float)p.getDouble("f"));
   if(p.has("ois")&&has(c.get(LENS_INFO_AVAILABLE_OPTICAL_STABILIZATION),p.optInt("ois")))set(b,CaptureRequest.LENS_OPTICAL_STABILIZATION_MODE,p.optInt("ois"));
  }
  void target(CaptureRequest.Builder b,boolean shooting){
   for(Lane l:r.lanes)if(l==this||r.shared){
    if(shooting){b.addTarget(l.jpg.getSurface());if(l.raw!=null)b.addTarget(l.raw.getSurface());if(l.depth!=null)b.addTarget(l.depth.getSurface());}
    else b.addTarget(l.preview);
   }
  }
  JSONObject metadata(CaptureResult res,boolean child){
   String actual=pid.isEmpty()?(Build.VERSION.SDK_INT>=29?res.get(CaptureResult.LOGICAL_MULTI_CAMERA_ACTIVE_PHYSICAL_ID):null):child?pid:null;
   Rect region=res.get(CaptureResult.SCALER_CROP_REGION),active=c.get(SENSOR_INFO_ACTIVE_ARRAY_SIZE);
   Float z=Build.VERSION.SDK_INT>=30?res.get(CaptureResult.CONTROL_ZOOM_RATIO):null;
   if(z==null&&region!=null&&active!=null&&region.width()>0)z=(float)active.width()/region.width();
   lastCrop=region;resultZoom=z;
   // Never use cached optics as proof of lens identity in a later frame.
   confirmedLens351=actual!=null?actual:pid.isEmpty()&&parent.getPhysicalCameraIds().isEmpty()?cid:null;
   CameraCharacteristics oc=c;
   if(Build.VERSION.SDK_INT>=29&&actual!=null&&pid.isEmpty())try{if(!actual.equals(lastActive)){lastOptics=manager.getCameraCharacteristics(actual);lastActive=actual;}oc=lastOptics;}catch(Exception ignored){}
   JSONObject geometry=obj("session",r.id,"logicalId",cid,"requestedPhysical",pid,"activePhysicalId",actual==null?"未知":actual,"facing",c.get(LENS_FACING),"sensor",sensor,"display",display,"pose",pose,"active",String.valueOf(active),"stream",pv.toString(),"jpegRequest",still.toString(),"rawRequest",raw==null?"off":raw.getWidth()+"x"+raw.getHeight(),"frame",frame(),"opticalEstimate",optics(oc,res.get(CaptureResult.LENS_FOCAL_LENGTH)));
   if(region!=null)try{
    geometry.put("cropWidth",region.width()).put("cropHeight",region.height());
    if(active!=null)geometry.put("activeWidth",active.width()).put("activeHeight",active.height()).put("fullActive",active.equals(region));
   }catch(Exception ignored){}
   RggbChannelVector g=res.get(CaptureResult.COLOR_CORRECTION_GAINS);
   Integer steps=res.get(CaptureResult.CONTROL_AE_EXPOSURE_COMPENSATION);
   android.util.Rational step=c.get(CONTROL_AE_COMPENSATION_STEP);
   return obj("camera",cid,"physical",actual,"frameNumber",res.getFrameNumber(),"aeLocked351",res.get(CaptureResult.CONTROL_AE_LOCK),
    "gain351",g==null?null:arr(new float[]{g.getRed(),g.getGreenEven(),g.getGreenOdd(),g.getBlue()}),
    "afRegion351",Arrays.toString(res.get(CaptureResult.CONTROL_AF_REGIONS)),"aeRegion351",Arrays.toString(res.get(CaptureResult.CONTROL_AE_REGIONS)),"noiseMode",res.get(CaptureResult.NOISE_REDUCTION_MODE),"edgeMode",res.get(CaptureResult.EDGE_MODE),"oisMode",res.get(CaptureResult.LENS_OPTICAL_STABILIZATION_MODE),"syncType",parent.get(LOGICAL_MULTI_CAMERA_SENSOR_SYNC_TYPE),"aeMode",res.get(CaptureResult.CONTROL_AE_MODE),"banding",res.get(CaptureResult.CONTROL_AE_ANTIBANDING_MODE),"aeState",res.get(CaptureResult.CONTROL_AE_STATE),
    "evSteps",steps,"ev",steps!=null&&step!=null?steps*step.doubleValue():null,"awbState",res.get(CaptureResult.CONTROL_AWB_STATE),
    "awbLock",res.get(CaptureResult.CONTROL_AWB_LOCK),"colorTransform",String.valueOf(res.get(CaptureResult.COLOR_CORRECTION_TRANSFORM)),"geometry",geometry,"requestedZoom",settings.optDouble("zoom",1),"effectiveZoom",z,"iso",res.get(CaptureResult.SENSOR_SENSITIVITY),"ns",res.get(CaptureResult.SENSOR_EXPOSURE_TIME),
    "aperture",res.get(CaptureResult.LENS_APERTURE),"focal",res.get(CaptureResult.LENS_FOCAL_LENGTH),"wb",res.get(CaptureResult.CONTROL_AWB_MODE),
    "focus",res.get(CaptureResult.LENS_FOCUS_DISTANCE),"afMode",res.get(CaptureResult.CONTROL_AF_MODE),"af",res.get(CaptureResult.CONTROL_AF_STATE),"gains",String.valueOf(res.get(CaptureResult.COLOR_CORRECTION_GAINS)),
    "sensorNs",String.valueOf(res.get(CaptureResult.SENSOR_TIMESTAMP)),"clock",c.get(SENSOR_INFO_TIMESTAMP_SOURCE),"turn",turn,
    "crop",String.valueOf(res.get(CaptureResult.SCALER_CROP_REGION)),"intrinsics",arr(res.get(CaptureResult.LENS_INTRINSIC_CALIBRATION)),
    "pose",arr(c.get(LENS_POSE_ROTATION)),"translation",arr(c.get(LENS_POSE_TRANSLATION)),"distortion",arr(c.get(LENS_DISTORTION)),"depth",depth==null?"none":"see depth0");
  }
  CaptureResult actual(TotalCaptureResult t){CaptureResult p=pid.isEmpty()?null:t.getPhysicalCameraResults().get(pid);return p==null?t:p;}
  // All accesses run on bg. Do not decode a backlog of full Camera2 metadata
  // ahead of JPEG callbacks. Keep the newest result for this repeating request.
  TotalCaptureResult pendingStatus;
  final Runnable publishStatus=()->{
   TotalCaptureResult current=pendingStatus;pendingStatus=null;
   if(current!=null)reportStatus(current);
  };
  final CameraCaptureSession.CaptureCallback status=new CameraCaptureSession.CaptureCallback(){
   public void onCaptureCompleted(CameraCaptureSession s,CaptureRequest rq,TotalCaptureResult t){
    if(!r.active()||session!=s||!Long.valueOf(request351).equals(rq.getTag()))return;
    boolean first=pendingStatus==null;
    pendingStatus=t;
    if(first&&!bg.post(publishStatus))pendingStatus=null;
   }
  };
  void reportStatus(TotalCaptureResult t){
    if(!r.active()||!Long.valueOf(request351).equals(t.getRequest().getTag()))return;
    long now=SystemClock.elapsedRealtime();if(now-lastStatus<(tracking351()?120:225))return;lastStatus=now;
    if(t.get(CaptureResult.COLOR_CORRECTION_TRANSFORM)!=null)lastMatrix=t.get(CaptureResult.COLOR_CORRECTION_TRANSFORM);
    for(Lane l:r.lanes)if(l==Lane.this||r.shared){
     CaptureResult value=l.actual(t);
     MovieSession352 job=view==null?null:view.movie352;
     if(job!=null&&job.lane.r==l.r&&!job.stopping){
      String physical=l.pid.isEmpty()?(Build.VERSION.SDK_INT>=29?value.get(CaptureResult.LOGICAL_MULTI_CAMERA_ACTIVE_PHYSICAL_ID):null):value!=t?l.pid:null;
      Long readout=value.get(CaptureResult.SENSOR_FRAME_DURATION);
      if(readout!=null&&readout>0)job.reportedNs.set(l.index,readout);
      job.opticalSample(l,obj("physical",physical,"focal",value.get(CaptureResult.LENS_FOCAL_LENGTH),"sensorNs",String.valueOf(value.get(CaptureResult.SENSOR_TIMESTAMP))));
      if(!l.tracking351())continue;
     }
     JSONObject meta=l.metadata(value,value!=t);
     event(r.id,"status",obj("lane",l.index,"session",r.id,"meta",meta,
      "turn351",l.turn,"focusSeq351",l.settings.optLong("focusSeq351",0),
      "seq351",l.settings.optLong("seq351",0),"eyes351",l.eyes351(value)));
    }
  }
  CaptureRequest.Builder request(int type)throws CameraAccessException{
   if(pid.isEmpty())return device.createCaptureRequest(type);
   Set<String> ids=new HashSet<>();for(Lane l:r.lanes)if(cid.equals(l.cid)&&!l.pid.isEmpty())ids.add(l.pid);
   return device.createCaptureRequest(type,ids);
  }
  void update()throws Exception{
   MovieSession352 movie=view==null?null:view.movie352;
   CaptureRequest.Builder b=request(movie==null?CameraDevice.TEMPLATE_PREVIEW:CameraDevice.TEMPLATE_RECORD);target(b,false);options(b);
   if(movie!=null&&!settings.optBoolean("pro"))set(b,CaptureRequest.CONTROL_AE_TARGET_FPS_RANGE,movie.ranges.get(index));
   if(settings.optBoolean("releaseAF")&&!r.shared){
    set(b,CaptureRequest.CONTROL_AF_TRIGGER,2);session.capture(b.build(),null,bg);set(b,CaptureRequest.CONTROL_AF_TRIGGER,0);settings.remove("releaseAF");
   }
   if(!settings.optBoolean("mf")&&settings.optBoolean("trigger")&&!r.shared&&has(c.get(CONTROL_AF_AVAILABLE_MODES),1)){
    set(b,CaptureRequest.CONTROL_AF_TRIGGER,1);session.capture(b.build(),null,bg);set(b,CaptureRequest.CONTROL_AF_TRIGGER,0);settings.remove("trigger");
   }
   long serial=request351+1;b.setTag(serial);
   session.setRepeatingRequest(b.build(),status,bg);request351=serial;
  }
  void take(Group g)throws Exception{
   if(!r.active()||!visible||!foreground)throw new IOException("已离开取景，停止提交");
   boolean movie=g.info.getJSONObject("recipe").has("videoSnapshot352");
   CaptureRequest.Builder b=request(movie?CameraDevice.TEMPLATE_VIDEO_SNAPSHOT:CameraDevice.TEMPLATE_STILL_CAPTURE);target(b,true);if(movie)target(b,false);options(b);
   if(movie&&view!=null&&view.movie352!=null&&!settings.optBoolean("pro"))set(b,CaptureRequest.CONTROL_AE_TARGET_FPS_RANGE,view.movie352.ranges.get(index));
   set(b,CaptureRequest.JPEG_ORIENTATION,g.orientation[index]);set(b,CaptureRequest.JPEG_QUALITY,(byte)100);
   session.capture(b.build(),new CameraCaptureSession.CaptureCallback(){
    public void onCaptureBufferLost(CameraCaptureSession s,CaptureRequest rq,Surface surface,long frame){
     if(movie&&g==r.group)for(Lane part:r.lanes)if(surface==part.jpg.getSurface())g.error(part.index,"JPEG 缓冲丢失");
    }
    public void onCaptureSequenceAborted(CameraCaptureSession s,int sequence){
     if(movie&&g==r.group)for(Lane part:r.lanes)if(r.shared||part==Lane.this)g.error(part.index,"JPEG 请求已取消");
    }
    public void onCaptureCompleted(CameraCaptureSession s,CaptureRequest rq,TotalCaptureResult t){
     if(!r.active()||g.done||g!=r.group)return;
     try{for(Lane part:r.lanes)if(r.shared||part==Lane.this)g.info.put("captureCallbackMs"+part.index,SystemClock.elapsedRealtime()-g.started);}catch(JSONException ignored){}
     for(Lane l:r.lanes)if(r.shared||l==Lane.this){l.total=t;l.result=l.actual(t);
      Long sensor=l.result.get(CaptureResult.SENSOR_TIMESTAMP);
      if(sensor!=null&&sensor>0)g.exposureNs[l.index]=sensor;
      l.match();}
    }
    public void onCaptureFailed(CameraCaptureSession s,CaptureRequest q,CaptureFailure fail){
     for(Lane l:r.lanes)if(l==Lane.this||r.shared)g.error(l.index,"静态请求失败 "+fail.getReason());
    }
   },bg);
  }
  Image found(Map<Long,Image> images){
   Image im=images.remove(result.get(CaptureResult.SENSOR_TIMESTAMP));
   return im!=null?im:images.remove(total.get(CaptureResult.SENSOR_TIMESTAMP));
  }
  JSONObject rawBins(Image im,CaptureResult t)throws Exception{
   Integer cf=c.get(SENSOR_INFO_COLOR_FILTER_ARRANGEMENT);
   if(cf==null||cf<0||cf>3)return null;
   String pattern=new String[]{"RGGB","GRBG","GBRG","BGGR"}[cf];
   Integer white=t.get(CaptureResult.SENSOR_DYNAMIC_WHITE_LEVEL);if(white==null)white=c.get(SENSOR_INFO_WHITE_LEVEL);
   Rect src=c.get(SENSOR_INFO_PRE_CORRECTION_ACTIVE_ARRAY_SIZE);Size px=c.get(SENSOR_INFO_PIXEL_ARRAY_SIZE);
   if(src==null||white==null||px==null||im.getWidth()!=px.getWidth()||im.getHeight()!=px.getHeight())return null;
   float[] black=t.get(CaptureResult.SENSOR_DYNAMIC_BLACK_LEVEL);
   if(black==null){BlackLevelPattern bp=c.get(SENSOR_BLACK_LEVEL_PATTERN);if(bp==null)return null;
    black=new float[4];for(int k=0;k<4;k++)black[k]=bp.getOffsetForIndex(k%2,k/2);}
   for(float v:black)if(!(v<white))return null;
   Image.Plane plane=im.getPlanes()[0];
   long[][] bins=PhotoMeter.mosaic(plane.getBuffer().duplicate().order(java.nio.ByteOrder.nativeOrder()),plane.getRowStride(),plane.getPixelStride(),src.left,src.top,src.right,src.bottom,black,white);
   JSONArray data=new JSONArray();for(long[] channel:bins)data.put(arr(channel));
   return obj("pattern",pattern,"black",arr(black),"white",white,"active",src.toString(),"bins",data);
  }
  void match(){
   Group g=capture;if(g==null||g.done||result==null)return;
   Image jpeg=found(photos),dng=found(negatives),z=found(depths);if(jpeg==null&&dng==null&&z==null)return;
   if(jpeg!=null)g.writes[index].begin();
   final CaptureResult t=result;final JSONObject m=metadata(result,result!=total);
   final int shot=g.orientation[index];
   JSONObject savedLane=g.info.optJSONObject("recipe").optJSONArray("lanes").optJSONObject(index);
   JSONObject state=savedLane==null?null:savedLane.optJSONObject("colorState");
   if(state!=null)try{m.put("captureSnapshotId",state.optString("captureSnapshotId")).put("algorithmVersion",state.optString("algorithmVersion"))
    .put("sourceFormat","JPEG").put("calibration","NOT_RUN");}catch(Exception ignored){}
   final JSONObject metadataForRaw=dng!=null?metadata(t,result!=total):null;
   storage.execute(()->{
    if(jpeg!=null)try{
     long time=jpeg.getTimestamp();ByteBuffer bytes=jpeg.getPlanes()[0].getBuffer();
     File dest=g.file(index,"jpg");File part=new File(dest+".tmp");
     try(FileOutputStream out=new FileOutputStream(part)){while(bytes.hasRemaining())out.getChannel().write(bytes);out.getFD().sync();}
     BitmapFactory.Options info=new BitmapFactory.Options();info.inJustDecodeBounds=true;BitmapFactory.decodeFile(part.getPath(),info);
     if(info.outWidth<1||info.outHeight<1||!part.renameTo(dest))throw new IOException("JPEG 写入失败");
     try{m.put("exifOrientation",new android.media.ExifInterface(dest.getPath()).getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION,0));}catch(Exception ignored){}
     m.put("decoderColorSpace",info.outColorSpace==null?"unknown":info.outColorSpace.getName());
     m.put("shotTurn",shot).put("width",info.outWidth).put("height",info.outHeight).put("jpeg",dest.getName()).put("bytes",dest.length()).put("assetId",UUID.randomUUID().toString()).put("jpegNs",String.valueOf(time));
     if(g.snapshot)bg.postAtFrontOfQueue(()->g.saved(index,m,time));
     else bg.post(()->g.saved(index,m,time));
    }catch(Exception e){bg.post(()->g.error(index,e.toString()));}finally{jpeg.close();}
    if(dng!=null)try(DngCreator writer=new DngCreator(c,t)){
     File dest=g.file(index,"dng"),part=new File(dest+".tmp");
     try(FileOutputStream out=new FileOutputStream(part)){
      if(!pid.isEmpty()&&!m.has("physical"))throw new IOException("缺少物理 RAW 元数据");
      writer.setOrientation(new int[]{1,6,3,8}[shot/90]);writer.writeImage(out,dng);
     }
     if(part.length()==0||!part.renameTo(dest))throw new IOException();
     JSONObject stats=obj("w",dng.getWidth(),"h",dng.getHeight(),"turn",shot,"timestamp",Long.toString(dng.getTimestamp()),"sourceFormat","RAW_SENSOR","captureSnapshotId",m.optString("captureSnapshotId"),"captureResult",metadataForRaw);
     try{stats.put("bayer",rawBins(dng,t));}catch(Exception ignored){}
     bg.post(()->{g.extra("rawInfo"+index,stats);g.extra("raw"+index,dest.getName());});
    }catch(Exception e){bg.post(()->g.extra("rawError"+index,e.toString()));}finally{dng.close();}
    if(z!=null)try{
     Image.Plane plane=z.getPlanes()[0];ByteBuffer src=plane.getBuffer().order(java.nio.ByteOrder.nativeOrder());
     int w=z.getWidth(),h=z.getHeight(),stride=plane.getRowStride(),step=plane.getPixelStride(),valid=0;
     File dest=g.file(index,"depth16"),part=new File(dest+".tmp");
     try(DataOutputStream out=new DataOutputStream(new BufferedOutputStream(new FileOutputStream(part)))){
      for(int y=0;y<h;y++)for(int x=0;x<w;x++){
       int v=src.getShort(src.position()+y*stride+x*step)&65535;
       out.writeByte(v);out.writeByte(v>>>8);
       if((v&8191)>0&&(v>>>13)!=1)valid++;
      }
     }
     if(!part.renameTo(dest))throw new IOException("深度文件写入失败");
     JSONObject dm=obj("format","DEPTH16_LE","width",w,"height",h,"validSamples",valid,"unit","mm","timestamp",String.valueOf(z.getTimestamp()),"registration","unverified","turn",shot,"file",dest.getName());
     bg.post(()->g.extra("depth"+index,dm));
    }catch(Exception e){bg.post(()->g.extra("depthError"+index,e.toString()));}finally{z.close();}
   });
  }
 }
 final class Group {
  final String uuid=UUID.randomUUID().toString();
  final Rig r;final File folder=new File(vault,uuid);
  final long started=SystemClock.elapsedRealtime();
  final JSONObject info;final JSONObject[] photo=new JSONObject[4];final long[] clock=new long[4],exposureNs=new long[4];
  final boolean[] failed=new boolean[4];boolean done;
  final int[] orientation=new int[4];
  final boolean snapshot;
  final SnapshotWrite366[] writes=new SnapshotWrite366[4];
  void snapshotDeadline(boolean finalCheck){
   if(r.group!=this||done)return;
   boolean waiting=false;
   for(Lane lane:r.lanes){
    int i=lane.index;
    if(photo[i]==null&&!failed[i]){
     if(writes[i].defer(finalCheck)){waiting=true;continue;}
     writes[i].expire();
     error(i,info.has("captureCallbackMs"+i)?"JPEG 图像或写入超时":"JPEG 请求超时");
    }
    if(lane.capture==this)lane.clear();
   }
   if(waiting&&!done)bg.postDelayed(()->snapshotDeadline(true),SnapshotWrite366.GRACE_MS);
  }
  Group(Rig rig,JSONObject recipe)throws Exception{
   snapshot=recipe.has("videoSnapshot352");
   for(int i=0;i<writes.length;i++)writes[i]=new SnapshotWrite366();
   r=rig;if(!folder.mkdir())throw new IOException("无法建立原片目录");
   int device=pose<0?rotation():pose;
   if(recipe.getJSONObject("layout").optDouble("aspect",0)>0)device=rotation();
   JSONArray frozen=new JSONArray();
   for(Lane l:r.lanes){
    orientation[l.index]=FrameGeometry.relative(l.sensor,device,l.front);
    if(r.shared&&orientation[l.index]!=orientation[0])throw new IOException("物理镜头方向冲突，无法共用 JPEG 方向");
    frozen.put(obj("turn",orientation[l.index],"previewTurn",l.turn,"frame",l.frame()));
   }
   info=obj("devicePose",device,"frames",frozen,"captureGroupId",uuid,"time",System.currentTimeMillis(),"model",Build.MODEL,"recipe",recipe,"count",r.lanes.size(),"shared",r.shared,"complete",false);
   persist();
  }
  File file(int lane,String ext){return new File(folder,"ABCD".charAt(lane)+"."+ext);}
  void persist(){persist(false);}
  void persist(boolean notifySaved){
   if(storage.isShutdown())return;
   String json=info.toString();
   storage.execute(()->{
    try{
     android.util.AtomicFile f=new android.util.AtomicFile(new File(folder,"meta.json"));FileOutputStream o=f.startWrite();
     try{o.write(json.getBytes("UTF-8"));f.finishWrite(o);}catch(Exception e){f.failWrite(o);throw e;}
     if(notifySaved){JSONObject result=new JSONObject(json);if(result.getJSONObject("recipe").has("videoSnapshot352"))note(r.id,"warn",result.optBoolean("complete")?"JPEG 已保存至拍摄记录":result.optString("error0","部分 JPEG 未取得，成功的原片保留")+"，请改用视频截帧");else event(r.id,"saved",result);}
    }catch(Exception e){note(r.id,notifySaved?"failed":"warn","配方未写入，请检查存储空间 · 已写入的原片保留");}
   });
  }
  void error(int i,String message){if(done)return;failed[i]=true;extra("error"+i,message);}
  void extra(String key,Object value){try{info.put(key,value);}catch(Exception ignored){}persist();check();}
  void saved(int i,JSONObject m,long stamp){
   boolean recovered=false;
   if(snapshot){
    if(photo[i]!=null)return;
    if(done||failed[i]){
     // The result belongs to this group, even if a different shot now owns the rig.
     if(!writes[i].recover(exposureNs[i],stamp,m.optLong("sensorNs",-1),
           m.optLong("bytes",0),file(i,"jpg").length(),m.optInt("width"),m.optInt("height")))return;
     failed[i]=false;recovered=true;
     try{info.put("previousError"+i,info.remove("error"+i)).put("lateJpeg"+i,true);}catch(JSONException ignored){}
    }
   }
   photo[i]=m;clock[i]=stamp;
   if(recovered&&done){
    try{
     info.put(String.valueOf("ABCD".charAt(i)),m).put("saveMs"+i,SystemClock.elapsedRealtime()-started);
     for(Lane lane:r.lanes)if(failed[lane.index]||photo[lane.index]==null){persist();return;}
     info.put("complete",true).put("elapsedMs",SystemClock.elapsedRealtime()-started);
     persist(true);
    }catch(JSONException ignored){}
    return;
   }
   try{info.put("saveMs"+i,SystemClock.elapsedRealtime()-started);}catch(Exception ignored){}
   extra(String.valueOf("ABCD".charAt(i)),m);
  }
  void check(){
   if(done)return;
   for(Lane l:r.lanes){int i=l.index;if(!failed[i]&&(photo[i]==null||l.raw!=null&&!info.has("raw"+i)&&!info.has("rawError"+i)||l.depth!=null&&!info.has("depth"+i)&&!info.has("depthError"+i)))return;}
   finish();
  }
  void finish(){
   if(done)return;done=true;r.group=null;
   boolean complete=true;
   for(Lane l:r.lanes)if(photo[l.index]==null||l.raw!=null&&!info.has("raw"+l.index)||l.depth!=null&&!info.has("depth"+l.index))complete=false;
   try{
    info.put("complete",complete).put("elapsedMs",SystemClock.elapsedRealtime()-started);
    if(photo[0]!=null&&photo[1]!=null){
     long min=Long.MAX_VALUE,max=0;boolean common=complete;
     for(Lane l:r.lanes){int i=l.index;common&=photo[i]!=null&&photo[i].optInt("clock")==1;min=Math.min(min,clock[i]);max=Math.max(max,clock[i]);}
     if(common&&!r.shared)info.put("deltaMs",(max-min)/1e6);
     info.put("sync",r.shared?"共用逻辑请求 · 同步待验证":common?"并发请求 · 可比时基，非严格同步":"时基不可比");
    }
   }catch(Exception ignored){}
   persist(true);
  }
 }
 // Only a private derivative in an existing group may be written. Never replace originals.
 private File part347;
 private FileOutputStream stream347;
 private void discard347(){
  try{if(stream347!=null)stream347.close();}catch(IOException ignored){}
  if(part347!=null)part347.delete();
  stream347=null;part347=null;
 }
 @JavascriptInterface public synchronized boolean merge347(String group,String chunk,int width,int height){
  File dest=locate(group,"merged.jpg");
  if(dest==null||!dest.getParentFile().isDirectory()||dest.exists())return false;
  File part=new File(dest+".part");
  try{
   if(width==-1){discard347();return true;}
   if(width==-2){
    discard347();if(dead||!visible)return false;
    part347=part;stream347=new FileOutputStream(part);return true;
   }
   if(!part.equals(part347)||stream347==null||dead||!visible)throw new IOException();
   if(width==0){
    if(chunk==null||chunk.length()>131072||stream347.getChannel().position()>256L*1024*1024)throw new IOException();
    stream347.write(Base64.decode(chunk,Base64.NO_WRAP));return true;
   }
   stream347.getFD().sync();stream347.close();
   BitmapFactory.Options opts=new BitmapFactory.Options();opts.inJustDecodeBounds=true;
   BitmapFactory.decodeFile(part.getPath(),opts);
   if(width!=opts.outWidth||height!=opts.outHeight||!"image/jpeg".equals(opts.outMimeType)||!part.renameTo(dest))throw new IOException();
   stream347=null;part347=null;
   if(!storage.isShutdown())storage.execute(()->{
    try{Live354.pack(dest.getParentFile());}catch(Exception e){note(-1,"warn","实况封装未完成 · "+e.getMessage());}
   });
   return true;
  }catch(Exception e){discard347();return false;}
 }
 File locate(String key,String file){
  if(key==null||file==null||!key.matches("[0-9a-f-]{36}")||!file.matches("Live(?:[ABCD]|Mix)[.]mp4|Motion(?:[ABCD]|Mix)[.]MP[.]jpg|Cover(?:[ABCD]|Mix)-[0-9]+[.]MP[.]jpg|live[.]json|[ABCD][.]mp4|render[.]mp4|movie[.]json|(?:source[BCD]?|still)[0-9]{1,2}[.]jpg|merged[.]jpg|[ABCD]\\.(jpg|dng|depth16)|meta\\.json"))return null;
  return new File(new File(vault,key),file);
 }
 WebResourceResponse read(String url){
  try{String[] parts=url.substring(PREFIX.length()).split("/");if(parts.length==2){
   if(parts[1].matches("[ABCD]_[0-9]{1,5}_[0-9]{1,5}[.]png")){
    String[] slice=parts[1].replace(".png","").split("_");
    File source=locate(parts[0],slice[0]+".jpg");
    int top=Integer.parseInt(slice[1]),height=Integer.parseInt(slice[2]);
    if(source!=null&&source.isFile()&&height>0){
     BitmapRegionDecoder rd=BitmapRegionDecoder.newInstance(source.getPath(),false);
     try{
      int w=rd.getWidth();
      if((long)w*height<=6000000&&top+height<=rd.getHeight()){
       BitmapFactory.Options o=new BitmapFactory.Options();o.inPreferredColorSpace=ColorSpace.get(ColorSpace.Named.SRGB);
       Bitmap b=rd.decodeRegion(new Rect(0,top,w,top+height),o);
       try{
        ByteArrayOutputStream buf=new ByteArrayOutputStream();
        if(b.compress(Bitmap.CompressFormat.PNG,100,buf))return new WebResourceResponse("image/png",null,new ByteArrayInputStream(buf.toByteArray()));
       }finally{b.recycle();}
      }
     }finally{rd.recycle();}
    }
   }
   if(parts[1].matches("(merged|[ABCD])[.]thumb[.]jpg")){
    File src=locate(parts[0],parts[1].split("[.]")[0]+".jpg");
    if(src!=null&&src.isFile()){
     File small=new File(host.getCacheDir(),parts[0]+parts[1]);
     synchronized(vault){if(!small.exists())thumb(src,small);}
     if(small.exists())return new WebResourceResponse("image/jpeg",null,new FileInputStream(small));
    }
   }
   File f=locate(parts[0],parts[1]);if(f!=null&&f.isFile())return new WebResourceResponse(url.endsWith("jpg")?"image/jpeg":url.endsWith("json")?"application/json":"application/octet-stream",null,new FileInputStream(f));
  }}catch(Exception ignored){}
  return new WebResourceResponse("text/plain","utf-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
 }
 @JavascriptInterface public void copyCameraInfo(String info){
  if(info==null||info.length()>256000||!visible)return;
  host.runOnUiThread(()->{if(!visible)return;host.getSystemService(android.content.ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("光屿相机诊断",info));note(epoch,"warn","镜头诊断已复制");});
 }
 static void thumb(File src,File out){
  try{
   BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;BitmapFactory.decodeFile(src.getPath(),o);
   o.inJustDecodeBounds=false;o.inSampleSize=1;
   while(Math.max(o.outWidth,o.outHeight)/o.inSampleSize>384)o.inSampleSize*=2;
   Bitmap bmp=BitmapFactory.decodeFile(src.getPath(),o);if(bmp==null)return;
   int code=new android.media.ExifInterface(src.getPath()).getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION,1);int angle=code==6?90:code==8?270:code==3?180:0;
   if(angle!=0){Matrix m=new Matrix();m.postRotate(angle);Bitmap upright=Bitmap.createBitmap(bmp,0,0,bmp.getWidth(),bmp.getHeight(),m,true);if(upright!=bmp)bmp.recycle();bmp=upright;}
   File tmp=new File(out+".tmp");try(FileOutputStream file=new FileOutputStream(tmp)){if(!bmp.compress(Bitmap.CompressFormat.JPEG,86,file))return;}finally{bmp.recycle();}
   tmp.renameTo(out);
  }catch(Exception ignored){}
 }
 @JavascriptInterface public void album(){
  storage.execute(()->{
   File[] folders=vault.listFiles();JSONArray items=new JSONArray();
   if(folders!=null){
    Arrays.sort(folders,(l,r)->Long.compare(r.lastModified(),l.lastModified()));
    for(File folder:folders){
     try{
      File m=new File(folder,"meta.json");
      JSONObject meta=m.exists()?new JSONObject(new String(new android.util.AtomicFile(m).readFully(),"UTF-8")):new JSONObject();
      boolean haveSource=false;
      for(char lane : "ABCD".toCharArray())if(new File(folder,lane+".jpg").isFile()||new File(folder,lane+".dng").isFile()){haveSource=true;break;}
      if(!haveSource)continue;
      File result=new File(folder,"merged.jpg");
      BitmapFactory.Options dim=new BitmapFactory.Options();dim.inJustDecodeBounds=true;
      if(result.isFile())BitmapFactory.decodeFile(result.getPath(),dim);
      JSONObject spec=meta.optJSONObject("recipe");JSONObject layout=spec==null?null:spec.optJSONObject("layout");
      JSONArray assets=new JSONArray();
      for(String tag:new String[]{"Mix","A","B","C","D"})for(String asset:new String[]{"Live"+tag+".mp4","Motion"+tag+".MP.jpg"})
       if(new File(folder,asset).isFile())assets.put(asset);
      items.put(obj("id",folder.getName(),"motions",assets,"layout",layout==null?"":layout.optString("mode",""),"merged",dim.outWidth>0,"pixels",dim.outWidth+" × "+dim.outHeight,"time",meta.optLong("time",folder.lastModified()),"complete",meta.optBoolean("complete"),"count",meta.optInt("count",1)));
     }catch(Exception ignored){}
    }
   }
   event(-1,"album",items);
  });
 }
 @JavascriptInterface public void export(String id,String name){host.runOnUiThread(()->{
  File file=locate(id,name);
  if(file==null||!file.exists()||exporting!=null){note(-1,"warn","文件不可用或正在保存");return;}
  exporting=file;
  try{
   host.startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
    .setType(name.endsWith("mp4")?"video/mp4":name.endsWith("jpg")?"image/jpeg":name.endsWith("dng")?"image/x-adobe-dng":name.endsWith("depth16")?"application/octet-stream":"application/json")
    .putExtra(Intent.EXTRA_TITLE,"GY-"+id.substring(0,8)+"-"+name),344);
  }catch(Exception e){exporting=null;note(-1,"warn","无法启动文件保存");}
 });}
 void exported(Uri u){
  File f=exporting;exporting=null;if(f==null||u==null||!"content".equals(u.getScheme()))return;
  storage.execute(()->{
   try(InputStream in=new FileInputStream(f);OutputStream out=host.getContentResolver().openOutputStream(u,"wt")){
    byte[] buf=new byte[65536];int k;while((k=in.read(buf))!=-1)out.write(buf,0,k);out.flush();note(-1,"warn","已复制原始文件");
   }catch(Exception e){note(-1,"warn","导出失败，原件保留");}
  });
 }
}

// Access only on the camera handler. A deadline cannot promote an unreceived JPEG.
final class SnapshotWrite366 {
 static final long GRACE_MS=10000L;
 private boolean matched,expired,accepted;
 void begin(){if(!expired)matched=true;}
 boolean defer(boolean finalCheck){return matched&&!expired&&!finalCheck;}
 void expire(){expired=true;}
 boolean recover(long exposure,long jpeg,long sensor,long bytes,long written,int width,int height){
  if(!matched||!expired||accepted||exposure<=0||jpeg!=exposure||sensor!=jpeg||
     bytes<=0||bytes!=written||width<=0||height<=0)return false;
  accepted=true;
  return true;
 }
}
