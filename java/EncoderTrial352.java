package studio.lut.printlab;
import android.media.*;
import java.nio.*;
import org.json.*;
import java.util.concurrent.atomic.AtomicBoolean;

/** Exercise the exact current texture in the foreground, without storing frames or audio. */
final class EncoderTrial352 implements SurfaceEncoder352.Output {
 final LightCamera owner; final LightPreview view;
 final long session,serial;final String name;final int rate,index,turn,width,height;
 final AtomicBoolean done=new AtomicBoolean();
 volatile SurfaceEncoder352 encoder; volatile String problem;
 long start,first,last,bytes;int keys,count;
 EncoderTrial352(LightCamera cam,LightCamera.Lane l,long key,String codec,int fps){
  owner=cam;view=cam.view;session=l.r.id;index=l.index;turn=l.turn;serial=key;name=codec;rate=fps;
  width=turn%180==0?l.pv.getWidth():l.pv.getHeight();height=turn%180==0?l.pv.getHeight():l.pv.getWidth();
 }
 void begin(){
  try{
   VideoMatrix352.Encoder e=null;
   for(VideoMatrix352.Encoder option:VideoMatrix352.list())if(option.info.getName().equals(name)){e=option;break;}
   if(e==null)throw new IllegalStateException("无匹配的编码器");
   int bps=e.video.getBitrateRange().clamp((int)Math.min(100000000L,(long)width*height*rate/8));
   if(done.get())return;
   encoder=new SurfaceEncoder352(e,width,height,rate,bps,this);
   if(done.get()||view.released)encoder.finish("取景结束");
  }catch(Exception ex){end(ex.toString());}
 }
 void feed(JSONArray list){
  SurfaceEncoder352 e=encoder;
  if(e==null||done.get()||view.released||!owner.foreground||!view.valid[index]||!view.graded[index])return;
  try{
   for(int i=0;i<list.length();i++){
    JSONArray box=list.getJSONArray(i);if(box.optInt(0)!=index)continue;
    long t=view.lastStamp[index];if(t<=0)return;
    if(box.optInt(9)*90!=turn||t<start){stop("方向或取景时钟改变");return;}
    if(start==0)start=t;
    if(t-start>=3000000000L){stop(null);return;}
    e.frame(t,()->view.draw(box,3));return;
   }
  }catch(Exception ex){stop(ex.toString());}
 }
 void stop(String reason){
  if(!done.compareAndSet(false,true))return;
  SurfaceEncoder352 e=encoder;
  if(e==null){end(reason==null?"检测已取消":reason);return;}
  view.queueEvent(()->{e.releaseWindow();e.finish(reason);});
  owner.bg.postDelayed(()->e.finish(reason),1500);
 }
 public void format(MediaFormat f){if(f.getInteger("width")!=width||f.getInteger("height")!=height)problem="编码尺寸不匹配";}
 public void sample(ByteBuffer b,MediaCodec.BufferInfo m){
  if(count==0)first=m.presentationTimeUs;else if(m.presentationTimeUs<=last)problem="时间戳未递增";
  last=m.presentationTimeUs;bytes+=b.remaining();count++;
  if((m.flags&MediaCodec.BUFFER_FLAG_KEY_FRAME)!=0)keys++;
 }
 public void end(String reason){
  done.set(true);
  if(reason==null)reason=problem;
  if(reason==null&&(count<2||keys<1||last-first<2000000L))reason="未获得两秒有效编码或关键帧";
  JSONObject data=LightCamera.obj("session",session,"serial",serial,"lane",index,"name",name,"requested",rate,"bytes",bytes,"keys",keys,"count",count,"durationUs",last-first,"fps",last>first?(count-1)*1000000.0/(last-first):0,"error",reason);
  owner.bg.post(()->{
   if(view.trial352!=this)return;
   view.trial352=null;
   if(encoder!=null&&!view.released)view.queueEvent(encoder::releaseWindow);
   owner.event(session,"trial352",data);
  });
 }
}
