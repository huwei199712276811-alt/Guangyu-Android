package studio.lut.printlab;
import android.media.*;
import android.opengl.*;
import android.view.Surface;
import java.nio.ByteBuffer;
import java.io.IOException;
import static android.opengl.EGL14.*;

/** GL thread owns the EGL window. Encoded bytes are consumed on a separate thread. */
final class SurfaceEncoder352 {
 interface Output {
  void format(MediaFormat f)throws Exception;
  void sample(ByteBuffer b,MediaCodec.BufferInfo meta)throws Exception;
  void end(String error);
 }
 final int width,height,fps;
 private final MediaCodec codec;
 private final Surface input;
 private final Output out;
 private EGLDisplay display;
 private EGLSurface window;
 private volatile boolean stop;
 private volatile String error;
 private long first,last,submitted;
 SurfaceEncoder352(VideoMatrix352.Encoder e,int w,int h,int rate,int bps,Output o)throws IOException{
  if(!e.accepts(w,h,rate)||!e.video.getBitrateRange().contains(bps))throw new IOException("编码器不接受当前尺寸、帧率或码率");
  width=w;height=h;fps=rate;out=o;
  MediaFormat fmt=MediaFormat.createVideoFormat(e.mime,w,h);
  fmt.setInteger(MediaFormat.KEY_COLOR_FORMAT,MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
  fmt.setInteger(MediaFormat.KEY_FRAME_RATE,rate);fmt.setInteger(MediaFormat.KEY_BIT_RATE,bps);
  fmt.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL,1);
  fmt.setInteger(MediaFormat.KEY_COLOR_STANDARD,MediaFormat.COLOR_STANDARD_BT709);
  fmt.setInteger(MediaFormat.KEY_COLOR_RANGE,MediaFormat.COLOR_RANGE_LIMITED);
  fmt.setInteger(MediaFormat.KEY_COLOR_TRANSFER,MediaFormat.COLOR_TRANSFER_SDR_VIDEO);
  if(android.os.Build.VERSION.SDK_INT>=29)fmt.setInteger(MediaFormat.KEY_MAX_B_FRAMES,0);
  codec=MediaCodec.createByCodecName(e.info.getName());Surface s=null;
  try{codec.configure(fmt,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);input=s=codec.createInputSurface();codec.start();}
  catch(RuntimeException fail){if(s!=null)s.release();codec.release();throw fail;}
  new Thread(this::drain,"GY-drain").start();
 }
 private void drain(){
  long deadline=0,limit=0;
  try{
   MediaCodec.BufferInfo m=new MediaCodec.BufferInfo();
   while(true){
    if(stop&&limit==0){
     codec.signalEndOfInputStream();
     long now=System.nanoTime();deadline=now+15000000000L;limit=now+120000000000L;
    }
    if(limit>0&&System.nanoTime()>Math.min(deadline,limit))throw new IOException("编码结束超时");
    int k=codec.dequeueOutputBuffer(m,20000);
    if(k==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED)out.format(codec.getOutputFormat());
    if(k<0)continue;
    if(limit>0)deadline=System.nanoTime()+15000000000L;
    try{
     if(m.size>0&&(m.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
      ByteBuffer data=codec.getOutputBuffer(k);if(data==null)throw new IOException("视频帧为空");
      data.position(m.offset);data.limit(m.offset+m.size);out.sample(data,m);
     }
     if((m.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)break;
    }finally{codec.releaseOutputBuffer(k,false);}
   }
  }catch(Exception e){error="编码异常 · "+e;}
  finally{
   stop=true;try{codec.stop();}catch(RuntimeException ignored){}
   try{codec.release();}catch(RuntimeException ignored){}
   input.release();out.end(error);
  }
 }
 boolean frame(long stamp,Runnable draw){
  if(stop)throw new IllegalStateException(error==null?"编码器已停止":error);
  if(stamp<=last)return false;
  if(first==0)first=stamp;
  if(stamp-first+500000L<submitted*1000000000L/fps)return false;
  return pairedFrame(stamp,draw);
 }
 boolean pairedFrame(long stamp,Runnable draw){
  if(stop)throw new IllegalStateException(error==null?"编码器已停止":error);
  if(stamp<=last)return false;
  EGLDisplay d=eglGetCurrentDisplay();EGLContext c=eglGetCurrentContext();
  EGLSurface prior=eglGetCurrentSurface(EGL_DRAW),read=eglGetCurrentSurface(EGL_READ);
  if(window==null){
   int[] id=new int[1],num=new int[1];EGLConfig[] cfg=new EGLConfig[1];
   if(!eglQueryContext(d,c,EGL_CONFIG_ID,id,0)||!eglChooseConfig(d,new int[]{EGL_CONFIG_ID,id[0],EGL_NONE},0,cfg,0,1,num,0)||num[0]<1)throw new IllegalStateException("GL 配置不可用");
   window=eglCreateWindowSurface(d,cfg[0],input,new int[]{EGL_NONE},0);display=d;
  }
  if(window==null||window.equals(EGL_NO_SURFACE)||!eglMakeCurrent(d,window,window,c))throw new IllegalStateException("不能绑定编码窗口");
  try{
   GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER,0);GLES20.glViewport(0,0,width,height);
   GLES20.glClearColor(0,0,0,1);GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
   draw.run();
   if(!EGLExt.eglPresentationTimeANDROID(d,window,stamp)||!eglSwapBuffers(d,window))throw new IllegalStateException("提交视频帧失败");
   last=stamp;submitted++;return true;
  }finally{if(!eglMakeCurrent(d,prior,read,c))throw new IllegalStateException("取景窗口恢复失败");}
 }
 void finish(String why){if(why!=null)error=why;stop=true;}
 void releaseWindow(){if(window!=null&&!window.equals(EGL_NO_SURFACE))eglDestroySurface(display,window);window=null;}
}
