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
 static void info(String msg){Log.i("GYfive357",msg);}
 public void onCreate(Bundle b){
  super.onCreate(b);new Thread(()->{
   EGLDisplay d=eglGetDisplay(EGL_DEFAULT_DISPLAY);int[] n=new int[2];
   try{
    if(!eglInitialize(d,n,0,n,1))throw new Exception("init");
    EGLConfig[] cfg=new EGLConfig[1];
    int[] attrs={EGL_RENDERABLE_TYPE,EGL_OPENGL_ES2_BIT,EGL_SURFACE_TYPE,EGL_WINDOW_BIT|EGL_PBUFFER_BIT,EGL_RED_SIZE,8,EGL_GREEN_SIZE,8,EGL_BLUE_SIZE,8,EGL_NONE};
    if(!eglChooseConfig(d,attrs,0,cfg,0,1,n,0)||n[0]<1)throw new Exception("config");
    EGLContext c=eglCreateContext(d,cfg[0],EGL_NO_CONTEXT,new int[]{EGL_CONTEXT_CLIENT_VERSION,2,EGL_NONE},0);
    EGLSurface s=eglCreatePbufferSurface(d,cfg[0],new int[]{EGL_WIDTH,64,EGL_HEIGHT,64,EGL_NONE},0);
    if(!eglMakeCurrent(d,s,s,c))throw new Exception("bind");

    VideoMatrix352.Encoder enc=null;
    for(VideoMatrix352.Encoder x:VideoMatrix352.list())
     if(x.mime.endsWith("avc")&&x.instances>=5&&x.accepts(160,120,25)){enc=x;break;}
    if(enc==null)throw new Exception("no AVC x5");
    CountDownLatch done=new CountDownLatch(5);
    SurfaceEncoder352[] e=new SurfaceEncoder352[5];
    MovieFile352[] out=new MovieFile352[5];
    JSONObject[] reports=new JSONObject[5];
    JSONArray lanes=new JSONArray();
    long epoch=System.nanoTime();
    try{
     for(int i=0;i<5;i++){
      final int k=i;
      if(i<4)lanes.put(new JSONObject().put("turn",0).put("preview","160x120"));
      out[i]=new MovieFile352(new java.io.File(getFilesDir(),i==4?"render.mp4":"ABCD".charAt(i)+".mp4"),false,(file,error)->{
       try{reports[k]=file.report();info("track "+k+" issue="+error);}
       catch(Exception ex){Log.e("GYfive357","report",ex);}finally{done.countDown();}
      });
      e[i]=new SurfaceEncoder352(enc,160,120,25,400000,out[i]);
     }
     for(int j=0;j<12;j++)for(int i=0;i<5;i++){
      long t=epoch+40000000L*j;out[i].videoTime((t-epoch)/1000,25);
      final int k=i,frame=j;
      if(!e[i].frame(t,()->{
       GLES20.glEnable(GLES20.GL_SCISSOR_TEST);
       for(int q=0;q<4;q++){
        GLES20.glScissor((q%2)*80,(q/2)*60,80,60);
        int lane=k==4?q:k;
        GLES20.glClearColor(.12f+.7f*(lane%2),.12f+.7f*(lane/2),.06f+.07f*frame,1);
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
       }
       GLES20.glDisable(GLES20.GL_SCISSOR_TEST);
      }))throw new Exception("frame rejected "+k+"/"+frame);
      if(!eglGetCurrentSurface(EGL_DRAW).equals(s))throw new Exception("restore");
     }
    }finally{for(SurfaceEncoder352 x:e)if(x!=null){x.releaseWindow();x.finish(null);}}
    if(!done.await(180,TimeUnit.SECONDS))throw new Exception("timeout");
    JSONArray tracks=new JSONArray();for(JSONObject row:reports)tracks.put(row);
    JSONObject spec=new JSONObject().put("lanes",lanes).put("fps",25).put("w",160).put("h",120);
    JSONObject data=new JSONObject().put("id","synthetic-5-encoders").put("tracks",tracks).put("marksUs",new JSONArray())
     .put("firstNs",epoch).put("lastNs",epoch+440000000L).put("request",spec).put("submittedPairs",12);
    java.nio.file.Files.write(new java.io.File(getFilesDir(),"movie.json").toPath(),data.toString().getBytes("UTF-8"));
    info("elapsedMs="+(System.nanoTime()-epoch)/1000000);
    info("DONE");eglMakeCurrent(d,EGL_NO_SURFACE,EGL_NO_SURFACE,EGL_NO_CONTEXT);eglDestroySurface(d,s);eglDestroyContext(d,c);
   }catch(Exception e){Log.e("GYfive357","failed",e);}
   finally{eglTerminate(d);runOnUiThread(this::finish);}
  }).start();
 }
}
