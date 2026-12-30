package studio.lut.printlab;
import android.app.Activity;
import android.os.Bundle;
import android.hardware.camera2.*;
import android.media.*;
import android.opengl.*;
import android.util.*;
import static android.opengl.EGL14.*;
import java.util.concurrent.*;
import java.nio.*;
import org.json.*;
public final class Probe extends Activity {
 static void info(String msg){Log.i("GYstall357",msg);}
 public void onCreate(Bundle b){
  super.onCreate(b);new Thread(()->{
   EGLDisplay d=eglGetDisplay(EGL_DEFAULT_DISPLAY);int[] n=new int[2];
   try{
    AacTiming355.prepareAsync();
    long wait=android.os.SystemClock.elapsedRealtime()+75000;
    while(!AacTiming355.ready()&&android.os.SystemClock.elapsedRealtime()<wait)Thread.sleep(25);
    CameraManager manager=getSystemService(CameraManager.class);
    for(String id:manager.getCameraIdList()){
     JSONObject m=VideoMatrix352.read(manager.getCameraCharacteristics(id),new Size(320,240));
     info("camera="+id+" sizes="+m.getJSONArray("standard").length()+" codecs="+m.getJSONArray("codecs")+" ranges="+m.getJSONArray("rates"));
    }
    if(!eglInitialize(d,n,0,n,1))throw new Exception("init");
    EGLConfig[] cfg=new EGLConfig[1];
    int[] attrs={EGL_RENDERABLE_TYPE,EGL_OPENGL_ES2_BIT,EGL_SURFACE_TYPE,EGL_WINDOW_BIT|EGL_PBUFFER_BIT,EGL_RED_SIZE,8,EGL_GREEN_SIZE,8,EGL_BLUE_SIZE,8,EGL_NONE};
    if(!eglChooseConfig(d,attrs,0,cfg,0,1,n,0)||n[0]<1)throw new Exception("config");
    EGLContext c=eglCreateContext(d,cfg[0],EGL_NO_CONTEXT,new int[]{EGL_CONTEXT_CLIENT_VERSION,2,EGL_NONE},0);
    EGLSurface s=eglCreatePbufferSurface(d,cfg[0],new int[]{EGL_WIDTH,64,EGL_HEIGHT,64,EGL_NONE},0);
    if(!eglMakeCurrent(d,s,s,c))throw new Exception("bind");
    for(VideoMatrix352.Encoder enc:VideoMatrix352.list()){
     if(!enc.mime.endsWith("avc")||!enc.accepts(320,240,25))continue; for(int size:new int[]{65536,192000}){ MovieFile352.probeSize=size;
     CountDownLatch done=new CountDownLatch(1);
     SurfaceEncoder352 e=null;
     try{
      boolean audio=true;
      MovieFile352 out=new MovieFile352(new java.io.File(getFilesDir(),size+".mp4"),audio,(file,error)->{
       try{info(enc.mime+" issue="+error+" "+file.report());}catch(Exception ex){Log.e("GYstall357","report",ex);}
       done.countDown();
      });
      try{e=new SurfaceEncoder352(enc,320,240,25,500000,out);}catch(Exception failure){out.end("probe init "+failure);throw failure;}
      out.warmAudio();long origin=0;for(int i=0;i<20;i++){Thread.sleep(165);
       final int j=i;long stamp=System.nanoTime();if(origin==0){origin=stamp;out.beginAudio(origin);}out.videoTime((stamp-origin)/1000,25);
       if(!e.frame(stamp,()->{GLES20.glClearColor((j%4)/4f,j/20f,.5f,1);GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);})||e.frame(stamp,()->{}))throw new Exception("timestamp");
       if(!eglGetCurrentSurface(EGL_DRAW).equals(s))throw new Exception("restore");
      }
      Thread.sleep(650);out.stopAudio();
     }finally{if(e!=null){e.releaseWindow();e.finish(null);if(!done.await(250,TimeUnit.SECONDS))throw new Exception("timeout");}}
    }
    }info("DONE");eglMakeCurrent(d,EGL_NO_SURFACE,EGL_NO_SURFACE,EGL_NO_CONTEXT);eglDestroySurface(d,s);eglDestroyContext(d,c);
   }catch(Exception e){Log.e("GYstall357","failed",e);}
   finally{eglTerminate(d);runOnUiThread(this::finish);}
  }).start();
 }
}
