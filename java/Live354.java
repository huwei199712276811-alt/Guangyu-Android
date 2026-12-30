package studio.lut.printlab;
import android.media.*;
import android.os.*;
import android.hardware.camera2.CameraCharacteristics;
import org.json.*;
import java.nio.ByteBuffer;
import java.io.*;
import java.util.*;
import static studio.lut.printlab.LightCamera.obj;

/** One foreground recipe revision, one bounded ring per output. */
final class Live354 {
 final LightCamera owner;final LightPreview gl;final LightCamera.Rig rig;
 final JSONObject spec;final JSONArray layout;
 final int n,w,h;final long serial,revision;
 final Track[] tracks;final LiveSound354 sound;final long[] prev;
 volatile boolean running,closed;
 volatile boolean warm,writing;long until,peakSkew;int fps;
 LightCamera.Group shot;
 private MotionRing354.Pin[] pins;
 private byte[] pinnedSound;
 private long audioExposure;
 private void forget(){
  pins=null;pinnedSound=null;audioExposure=0;
 }
 final class Track implements SurfaceEncoder352.Output {
  final MotionRing354 ring=new MotionRing354(48*1024*1024/tracks.length);
  final int width,height,index;final String tag;final JSONArray original;
  SurfaceEncoder352 codec;volatile MediaFormat media;int bps;
  Track(int i,boolean mix)throws Exception{
   index=i;tag=mix?"Mix":"ABCD".substring(i,i+1);
   LightCamera.Lane l=rig.lanes.get(i);
   original=!mix&&n>1?new JSONArray(spec.getJSONArray("sourceBox").toString()).put(0,i).put(9,l.turn/90):null;
   width=original==null?w:l.turn%180==0?l.pv.getWidth():l.pv.getHeight();
   height=original==null?h:l.turn%180==0?l.pv.getHeight():l.pv.getWidth();
  }
  public void format(MediaFormat f){media=f;}
  public void sample(ByteBuffer b,MediaCodec.BufferInfo info){
   if(closed)return;
   byte[] data=new byte[info.size];b.get(data);
   ring.offer(new MotionRing354.Unit(info.presentationTimeUs,data,info.flags&1),SystemClock.elapsedRealtimeNanos()/1000);
  }
  public void end(String error){if(!closed)stop(error==null?"编码器提前停止":error);}
  void draw(){
   if(original!=null)gl.draw(original,2);
   else for(int i=0;i<n;i++)gl.draw(layout.optJSONArray(i),4);
  }
 }
 Live354(LightCamera camera,JSONObject data)throws Exception{
  owner=camera;gl=camera.view;rig=camera.rig;spec=data;n=rig.lanes.size();serial=data.getLong("serial");
  revision=data.getLong("geometryRevision");layout=data.getJSONArray("outputBoxes");
  w=data.getInt("w");h=data.getInt("h");
  if(n<1||n>4||data.getLong("session")!=rig.id||revision!=gl.appliedRevision||layout.length()!=n||w<2||h<2||w>8192||h>8192||rig.ready!=n||gl.movie352!=null||gl.trial352!=null)throw new IOException("会话或取景尚未就绪");
  sound=data.optBoolean("liveSound")?new LiveSound354(this):null;
  if(sound!=null&&!owner.audioReady352(false))throw new IOException("请授权录音或选择实况静音");
  if(owner.vault.getUsableSpace()<134217728L)throw new IOException("实况剩余空间不足 128 MiB");
  boolean[] seen=new boolean[n];prev=new long[n];tracks=new Track[n>1&&!spec.getJSONObject("layout").optString("mode").equals("separate")?n+1:n];
  for(int i=0;i<n;i++){
   int j=layout.getJSONArray(i).getInt(0);
   if(j<0||j>=n||seen[j]||!gl.graded[j])throw new IOException("构图或色表未就绪");seen[j]=true;
   LightCamera.Lane part=rig.lanes.get(i);
   if((sound!=null||n>1&&!rig.shared)&&!Integer.valueOf(1).equals(part.c.get(CameraCharacteristics.SENSOR_INFO_TIMESTAMP_SOURCE)))throw new IOException("时钟不可比，请改用静音单摄");
   tracks[i]=new Track(i,false);
  }
  if(tracks.length>n)tracks[n]=new Track(0,true);
 }
 boolean active(){return !closed&&owner.foreground&&owner.visible&&!owner.dead&&owner.view==gl&&gl.live354==this&&owner.epoch==rig.id;}
 void status(String state,String msg){owner.event(rig.id,"live354",obj("session",rig.id,"serial",serial,"state",state,"text",msg));}
 void begin(){
  try{
   List<VideoMatrix352.Encoder> list=VideoMatrix352.list();VideoMatrix352.Encoder choice=null;
   pick:for(int rate:new int[]{30,25,24,15})for(VideoMatrix352.Encoder e:list){
    if(e.instances<tracks.length)continue;
    boolean ok=true;for(Track t:tracks)ok&=e.accepts(t.width,t.height,rate);
    if(ok){choice=e;fps=rate;break pick;}
   }
   if(choice==null)throw new IOException("没有支持这些画幅和并发路数的编码器");
   for(Track t:tracks){
    if(!active())return;
    t.bps=choice.video.getBitrateRange().clamp((int)Math.min(24000000,Math.max(1000000,0.14*t.width*t.height*fps)));
    SurfaceEncoder352 c=new SurfaceEncoder352(choice,t.width,t.height,fps,t.bps,t);
    synchronized(this){if(closed){c.finish(null);return;}t.codec=c;}
   }
   if(!active())return;
   if(sound!=null)sound.begin();running=true;
   status("buffer","实况编码已启动，等待连续画面");
   owner.movieCommand(this::check);
   gl.postDelayed(()->owner.movieCommand(()->{
    if(active()&&!warm&&!writing&&shot==null)stop("12 秒内未取得连续实况，请重试。快门仍可保存照片");
   }),12000);
  }catch(Exception e){stop("实况不可用 · "+e.getMessage());}
 }
 void feed(){
  if(!running||!active())return;
  try{
   if(gl.appliedRevision!=revision)throw new IOException("构图变化，请重新缓冲");
   long max=0,min=Long.MAX_VALUE;
   for(int i=0;i<n;i++){
    long t=gl.lastStamp[i];if(!gl.valid[i]||t<=0||t==prev[i])return;
    if(t<prev[i]||spec.getJSONArray("lanes").getJSONObject(i).getInt("turn")!=rig.lanes.get(i).turn)throw new IOException("实况方向或时钟变化");
    min=Math.min(min,t);max=Math.max(max,t);
   }
   if(max-min>1000000000L/fps)return;
   peakSkew=Math.max(peakSkew,max-min);
   System.arraycopy(gl.lastStamp,0,prev,0,n);
   for(Track t:tracks)t.codec.frame(t.original==null?max:prev[t.index],t::draw);
  }catch(Exception e){stop(e.getMessage());}
 }
 boolean continuous(){
  long now=SystemClock.elapsedRealtimeNanos()/1000;
  for(Track t:tracks)if(t.media==null||!t.ring.current(now))return false;
  return sound==null||sound.warm();
 }
 void shot(LightCamera.Group g){
  if(!warm||!continuous()||shot!=null||writing||!active()||gl.appliedRevision!=revision){owner.note(rig.id,"warn","实况未就绪，本次只保存照片");return;}
  forget();pins=new MotionRing354.Pin[tracks.length];
  for(int k=0;k<pins.length;k++)pins[k]=new MotionRing354.Pin();
  shot=g;until=SystemClock.elapsedRealtime()+12000;status("capturing","实况采集中 · 保持构图");
 }
 void check(){
  if(!active()){stop(null);return;}
  try{
   if(Build.VERSION.SDK_INT>=29&&gl.power.getCurrentThermalStatus()>=PowerManager.THERMAL_STATUS_SEVERE){stop("温度过高，暂停实况");return;}
   if(owner.vault.getUsableSpace()<67108864L){stop("可用空间不足，暂停实况");return;}
   if(sound!=null&&!owner.audioReady352(false)){stop("录音授权已关闭");return;}
   if(shot!=null){
    if(SystemClock.elapsedRealtime()>until)throw new IOException("实况缓存超时");
    freeze(shot);
   }else if(!writing){
    boolean ok=continuous();
    if(ok!=warm){warm=ok;status(ok?"ready":"buffer",ok?"实况就绪 · "+w+"×"+h+(sound==null?" 静音":" 有声"):"实况缓冲中");}
   }
  }catch(Exception e){forget();shot=null;warm=false;status("buffer",e.getMessage()+" · 保留已取得照片");}
  if(!closed)gl.postDelayed(()->{if(!closed)owner.movieCommand(this::check);},120);
 }
 void freeze(LightCamera.Group g)throws Exception{
  // Camera callbacks and check() are serialized on the owner's background handler.
  // Pin each lane as soon as post-roll is complete, even if another lane is still waiting.
  ArrayList<List<MotionRing354.Unit>> windows=new ArrayList<>();
  for(int k=0;k<tracks.length;k++){
   Track t=tracks[k];
   long stamp=g.clock[t.index]>0?g.clock[t.index]:g.exposureNs[t.index];
   if(g.done&&(g.clock[t.index]<=0||g.photo[t.index]==null))throw new IOException("未取得对应的静态原片");
   if(stamp<=0)continue;
   List<MotionRing354.Unit> units;
   try{units=pins[k].get(t.ring,stamp);}
   catch(IllegalStateException stale){
    if(g.clock[t.index]<=0)continue;
    throw stale;
   }
   if(units==null)continue;
   windows.add(units);
   if(sound!=null&&k==tracks.length-1&&(pinnedSound==null||audioExposure!=stamp)){
    pinnedSound=null;
    try{
     pinnedSound=sound.slice(units.get(0).pts,units.get(units.size()-1).pts+1000000/fps);
    }catch(IOException stale){
     if(g.clock[t.index]>0)throw stale;
    }
    audioExposure=stamp;
   }
  }
  if(!g.done||windows.size()!=tracks.length||sound!=null&&pinnedSound==null||!active())return;
  byte[] pcm=pinnedSound;forget();writing=true;shot=null;warm=false;status("saving","实况写入中");
  owner.storage.execute(()->{
   try{
    JSONObject meta=obj("id",g.uuid,"revision",revision,"recipe",spec,"sound",sound!=null,"peakSkewNs",peakSkew,"color","requested BT.709 SDR limited");
    LiveSound354 encoded=null;
    if(pcm!=null){encoded=new LiveSound354(this);encoded.encode(pcm);}
    for(int i=0;i<tracks.length;i++)save(g,tracks[i],windows.get(i),i==tracks.length-1?encoded:null,meta);
    File log=new File(g.folder,"live.json");
    try(FileOutputStream out=new FileOutputStream(log)){out.write(meta.toString().getBytes("UTF-8"));out.getFD().sync();}
    String issue=pack(g.folder);
    owner.note(rig.id,"warn",issue!=null?issue:encoded!=null&&encoded.priming<0?"实况已保存，AAC 延迟未校准，请核对同步":"实况片段已保存 · 可在记录中回放");
   }catch(Exception e){owner.note(rig.id,"warn","实况未完整写入 · "+e.getMessage()+"，静态照片保留");}
   finally{owner.bg.post(()->writing=false);}
  });
 }
 static void write(MediaMuxer mux,int track,MotionRing354.Unit u,long base){
  MediaCodec.BufferInfo b=new MediaCodec.BufferInfo();b.set(0,u.data.length,u.pts-base,u.flags);
  mux.writeSampleData(track,ByteBuffer.wrap(u.data),b);
 }
 void save(LightCamera.Group g,Track t,List<MotionRing354.Unit> vs,LiveSound354 audio,JSONObject meta)throws Exception{
  long base=vs.get(0).pts,end=vs.get(vs.size()-1).pts,center=g.clock[t.index]/1000;
  File f=new File(g.folder,"Live"+t.tag+".mp4"),tmp=new File(f+".pending");
  try{
   MediaMuxer mux=new MediaMuxer(tmp.getPath(),0);
   try{
    int v=mux.addTrack(t.media),a=audio==null?-1:mux.addTrack(audio.format);mux.start();
    int j=0;
    for(MotionRing354.Unit u:vs){
     while(a>=0&&j<audio.chunks.size()&&audio.chunks.get(j).pts<u.pts-base)write(mux,a,audio.chunks.get(j++),0);
     write(mux,v,u,base);
    }
    if(a>=0)while(j<audio.chunks.size())write(mux,a,audio.chunks.get(j++),0);
    mux.stop();
   }finally{mux.release();}
   if(f.exists()||!tmp.renameTo(f))throw new IOException("视频写入失败");
   meta.put(t.tag,obj("startUs",base,"coverUs",center-base,"afterUs",end-center,"frames",vs.size(),"fps",(vs.size()-1)*1e6/(end-base),"targetFps",fps,"bps",t.bps,"width",t.width,"height",t.height,"audio",audio!=null,"aacPrimingFrames",audio==null?null:audio.priming,"format",t.media.toString()));
  }finally{tmp.delete();}
 }
 static String pack(File folder)throws Exception{
  File file=new File(folder,"live.json");if(!file.exists())return null;
  JSONObject meta=new JSONObject(new String(java.nio.file.Files.readAllBytes(file.toPath()),"UTF-8"));
  boolean multi=meta.has("B");
  for(String tag:new String[]{"Mix","A","B","C","D"}){
   if(!meta.has(tag))continue;
   File output=new File(folder,"Motion"+tag+".MP.jpg");if(output.exists())continue;
   File cover=new File(folder,tag.equals("Mix")||!multi?"merged.jpg":tag+".jpg");
   if(!cover.exists())return "动态已保存，等待高清合成封面";
   MotionPhoto354.write(cover,new File(folder,"Live"+tag+".mp4"),output,meta.getJSONObject(tag).getLong("coverUs"));
  }
  return null;
 }
 synchronized void stop(String reason){
  if(closed)return;closed=true;
  if(sound!=null)sound.close();
  if(gl.live354==this)gl.live354=null;
  if(reason!=null)status("error",reason);else if(shot!=null)owner.note(rig.id,"warn","实况被中断，保留已取得原片");
  for(Track t:tracks)if(t.codec!=null){
   if(!gl.released)gl.queueEvent(()->{t.codec.releaseWindow();t.codec.finish(null);});
   owner.bg.postDelayed(()->t.codec.finish(null),1600);
  }
 }
}
