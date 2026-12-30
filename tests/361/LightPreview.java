package studio.lut.printlab;
import android.opengl.*;
import android.graphics.SurfaceTexture;
import android.content.Context;
import java.nio.*;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;
import org.json.*;
import static android.opengl.GLES20.*;

// OES surfaces feed only the viewfinder and its small metering pass.
final class LightPreview extends GLSurfaceView implements GLSurfaceView.Renderer {
 volatile long appliedRevision=-1;
 interface Events {void applied(long revision);void ready(SurfaceTexture[] streams);void meter(int lane,byte[] rgb,long time,long frameNs,int dataSpace,long revision);void bins(int i,PhotoMeter data,long stamp,long rev,int mode,int width,int height,long delay);void error(String s);}
 final Events events;
 final SurfaceTexture[] buffers=new SurfaceTexture[4];
 final boolean[] fresh=new boolean[4],valid=new boolean[4],graded=new boolean[4];
 final int[] ids=new int[9];final long[] last=new long[4];
 final float[][] matrix=new float[4][16];
 final float[][] uv=new float[4][16];
 final long[] lastStamp=new long[4],lastMeter=new long[4],statsStamp={Long.MIN_VALUE,Long.MIN_VALUE,Long.MIN_VALUE,Long.MIN_VALUE},hazeStamp={Long.MIN_VALUE,Long.MIN_VALUE,Long.MIN_VALUE,Long.MIN_VALUE};
 final boolean usePbo;final android.os.PowerManager power;long powerCheck;boolean slow;
 final java.util.concurrent.atomic.AtomicBoolean occupied=new java.util.concurrent.atomic.AtomicBoolean();
 final java.util.concurrent.ExecutorService analyzer=java.util.concurrent.Executors.newSingleThreadExecutor();
 final ByteBuffer sample=ByteBuffer.allocateDirect(512*512*4);
 int pbo,sw,sh,mode,lane;long fence,revision,stamp,began;
 volatile JSONObject[] snapshots=new JSONObject[4];
 final FloatBuffer vertices=ByteBuffer.allocateDirect(32).order(ByteOrder.nativeOrder()).asFloatBuffer();
 final ByteBuffer pixels=ByteBuffer.allocateDirect(96*72*4);
 static final int OES=GLES11Ext.GL_TEXTURE_EXTERNAL_OES;
 int w,h,program,meterFbo;
 volatile JSONArray layout=new JSONArray();
 volatile boolean released;
 private final android.os.HandlerThread signalThread=new android.os.HandlerThread("GY-texture");
 private final android.os.Handler frameSignals;
 private final java.util.concurrent.atomic.AtomicLong signals=new java.util.concurrent.atomic.AtomicLong();
 long signalCount(){return signals.get();}
 static final String V="attribute vec2 p;uniform vec4 box;varying vec2 pt;void main(){pt=p;vec2 a=box.xy+p*box.zw;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}";
 static final String F="#extension GL_OES_EGL_image_external : require\nprecision highp float;varying vec2 pt;uniform mat4 tex;uniform samplerExternalOES image;uniform sampler2D grade;uniform vec4 crop,shape,diag;uniform vec2 size;uniform float mirror,style,assist,grain;"+
 "vec3 at(vec2 q){if(mirror>0.5)q.x=1.-q.x;q=crop.xy+q*crop.zw;return texture2D(image,(tex*vec4(q,0.,1.)).xy).rgb;}"+
 "vec3 mapped(vec3 c){vec3 a=clamp(c,0.,1.)*32.;float z=floor(a.b);vec2 t=(vec2(a.r,a.g+z*33.)+.5)/vec2(33.,1089.);return mix(texture2D(grade,t).rgb,texture2D(grade,t+vec2(0.,1./33.)).rgb,fract(a.b));}"+
 "void main(){vec2 v=abs((pt-.5)*size)-size*.5+shape.x;float d=length(max(v,0.))+min(max(v.x,v.y),0.)-shape.x;if(d>0.)discard;vec3 a=at(pt);vec3 c=style>0.5?mapped(a):a;float y=dot(a,vec3(.2126,.7152,.0722));"+
 "c+=grain*(fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.54)-.5)*.36;"+
 "if(diag.y>0.||diag.x>0.){vec3 src=diag.w>.5?c:a;vec3 code=floor(clamp(src,0.,1.)*255.+.5);float hi=max(max(code.r,code.g),code.b),lo=min(min(code.r,code.g),code.b);"+
 "if(diag.x>0.)c=vec3(diag.x==1.?dot(src,vec3(.2126,.7152,.0722)):diag.x==2.?src.r:diag.x==3.?src.g:src.b);"+
 "if(diag.y>0.&&mod(gl_FragCoord.x+gl_FragCoord.y,11.)<5.){if(lo>=diag.y){if(mod(diag.z,2.)>0.)c=vec3(1.,.215686,.341176);}else if(hi<=255.-diag.y){if(mod(floor(diag.z/2.),2.)>0.)c=vec3(.25098,.64706,1.);}else if((hi>=diag.y||lo<=255.-diag.y)&&diag.z>=4.)c=vec3(1.,.72157,.07059);}}"+
 "if((assist==1.||assist==3.)&&mod(gl_FragCoord.x+gl_FragCoord.y,10.)<4.){if(max(max(a.r,a.g),a.b)>.985)c=vec3(1.,.18,.12);else if(y<.018)c=vec3(.08,.48,1.);}"+
 "if(assist>=2.&&length(a-at(pt+1.3/size))>.29)c=vec3(.1,1.,.66);if(d> -shape.y)c=vec3(1.);gl_FragColor=vec4(c,shape.z);}";
 LightPreview(Context c,Events cb){
  super(c);events=cb;signalThread.start();frameSignals=new android.os.Handler(signalThread.getLooper());vertices.put(new float[]{0,0,1,0,0,1,1,1}).position(0);
  power=c.getSystemService(android.os.PowerManager.class);usePbo=c.getSystemService(android.app.ActivityManager.class).getDeviceConfigurationInfo().reqGlEsVersion>=0x30000;setEGLContextClientVersion(usePbo?3:2);setRenderer(this);setRenderMode(RENDERMODE_WHEN_DIRTY);
 }
 int shader(int k,String s){int id=glCreateShader(k);glShaderSource(id,s);glCompileShader(id);int[] ok=new int[1];glGetShaderiv(id,GL_COMPILE_STATUS,ok,0);if(ok[0]==0)throw new IllegalStateException(glGetShaderInfoLog(id));return id;}
 int loc(String k){return glGetUniformLocation(program,k);}
 public void onSurfaceCreated(GL10 gl,EGLConfig cfg){
  try{
   if(program!=0){events.error("GPU 上下文已重建，请重连");return;}
   program=glCreateProgram();glAttachShader(program,shader(GL_VERTEX_SHADER,V));glAttachShader(program,shader(GL_FRAGMENT_SHADER,F));glLinkProgram(program);
   int[] a=new int[1];glGetProgramiv(program,GL_LINK_STATUS,a,0);if(a[0]==0)throw new IllegalStateException();
   glUseProgram(program);int pos=glGetAttribLocation(program,"p");glEnableVertexAttribArray(pos);glVertexAttribPointer(pos,2,GL_FLOAT,false,0,vertices);
   glUniform1i(loc("image"),0);glUniform1i(loc("grade"),1);glGenTextures(ids.length,ids,0);
   for(int i=0;i<9;i++){
    int t=i<4?OES:GL_TEXTURE_2D;glBindTexture(t,ids[i]);
    glTexParameteri(t,GL_TEXTURE_MAG_FILTER,GL_LINEAR);glTexParameteri(t,GL_TEXTURE_MIN_FILTER,GL_LINEAR);
    glTexParameteri(t,GL_TEXTURE_WRAP_S,GL_CLAMP_TO_EDGE);glTexParameteri(t,GL_TEXTURE_WRAP_T,GL_CLAMP_TO_EDGE);
    if(i<4){final int lane=i;SurfaceTexture b=buffers[i]=new SurfaceTexture(ids[i]);b.setOnFrameAvailableListener(st->{
     if(released||st!=buffers[lane])return;
     signals.incrementAndGet();
     synchronized(fresh){if(fresh[lane])return;fresh[lane]=true;}
     requestRender();
    },frameSignals);}
    else glTexImage2D(t,0,GL_RGBA,i==8?512:1,i==8?512:1,0,GL_RGBA,GL_UNSIGNED_BYTE,null);
   }
   glGenFramebuffers(1,a,0);meterFbo=a[0];glBindFramebuffer(GL_FRAMEBUFFER,meterFbo);
   glFramebufferTexture2D(GL_FRAMEBUFFER,GL_COLOR_ATTACHMENT0,GL_TEXTURE_2D,ids[8],0);glBindFramebuffer(GL_FRAMEBUFFER,0);
   if(usePbo){
    glGenBuffers(1,a,0);pbo=a[0];glBindBuffer(GLES30.GL_PIXEL_PACK_BUFFER,pbo);
    glBufferData(GLES30.GL_PIXEL_PACK_BUFFER,512*512*4,null,GLES30.GL_STREAM_READ);
    glBindBuffer(GLES30.GL_PIXEL_PACK_BUFFER,0);
   }
   glEnable(GL_BLEND);glBlendFunc(GL_SRC_ALPHA,GL_ONE_MINUS_SRC_ALPHA);
   if(!released)events.ready(buffers);else free();
  }catch(RuntimeException e){events.error("取景 GPU 初始化失败，请关闭相机再打开");}
 }
 synchronized void free(){
  released=true;
  analyzer.shutdown();
  for(SurfaceTexture t:buffers)if(t!=null){t.setOnFrameAvailableListener(null);t.release();}
  signalThread.quitSafely();
 }
 void lut(int i,byte[] data){
  if(i<0||i>3||data.length!=33*33*33*4)return;
  queueEvent(()->{if(released)return;glActiveTexture(GL_TEXTURE1);glBindTexture(GL_TEXTURE_2D,ids[i+4]);glTexImage2D(GL_TEXTURE_2D,0,GL_RGBA,33,1089,0,GL_RGBA,GL_UNSIGNED_BYTE,ByteBuffer.wrap(data));graded[i]=true;});requestRender();
 }
 public void onSurfaceChanged(GL10 gl,int width,int height){w=width;h=height;}
 float num(JSONArray a,int i){return (float)a.optDouble(i,0);}
 void draw(JSONArray a,int pass){
  boolean meter=pass!=0&&pass!=4;
  int i=a.optInt(0,-1);if(i<0||i>3||!valid[i])return;
  glActiveTexture(GL_TEXTURE0);glBindTexture(OES,ids[i]);glActiveTexture(GL_TEXTURE1);glBindTexture(GL_TEXTURE_2D,ids[i+4]);
  FrameGeometry.build(matrix[i],a.optInt(9)*90,uv[i]);glUniformMatrix4fv(loc("tex"),1,false,uv[i],0);
  float bw=w*num(a,3),bh=h*num(a,4);
  Live354 live=live354;if(pass==4&&live!=null){bw=live.w*num(a,3);bh=live.h*num(a,4);}
  MovieSession352 rec=movie352;if(pass==4&&rec!=null){bw=rec.w*num(a,3);bh=rec.h*num(a,4);}
  glUniform4f(loc("box"),meter?0:num(a,1),meter?0:num(a,2),meter?1:num(a,3),meter?1:num(a,4));
  glUniform4f(loc("crop"),num(a,5),num(a,6),num(a,7),num(a,8));
  glUniform1f(loc("mirror"),num(a,10));
  glUniform1f(loc("style"),(pass==0||pass==3||pass==4)&&graded[i]&&a.optInt(18)==0?1:0);glUniform2f(loc("size"),Math.max(1,bw),Math.max(1,bh));
  glUniform4f(loc("shape"),meter?0:num(a,11)*Math.min(bw,bh),meter?0:num(a,12)*Math.min(bw,bh),meter?1:num(a,13),0);
  glUniform1f(loc("assist"),pass!=0?0:num(a,14));glUniform1f(loc("grain"),(pass==0||pass==3||pass==4)&&a.optInt(18)==0?num(a,15):0);
  if(pass==0)glUniform4f(loc("diag"),num(a,19),num(a,20),num(a,21),num(a,22));else glUniform4f(loc("diag"),0,0,0,0);
  glDrawArrays(GL_TRIANGLE_STRIP,0,4);
 }
 void dispatch(){
  final int i=lane,m=mode,x=sw,y=sh;final long rev=revision,t=stamp,at=began;
  sample.position(0);sample.limit(x*y*4);
  analyzer.execute(()->{try{
   PhotoMeter pm=new PhotoMeter();pm.rgb(sample);
   if(!released)events.bins(i,pm,t,rev,m,x,y,android.os.SystemClock.elapsedRealtime()-at);
  }finally{occupied.set(false);}});
 }
 void poll(){
  if(fence==0)return;
  int status=GLES30.glClientWaitSync(fence,0,0);
  if(status==GLES30.GL_TIMEOUT_EXPIRED)return;
  GLES30.glDeleteSync(fence);fence=0;
  glBindBuffer(GLES30.GL_PIXEL_PACK_BUFFER,pbo);
  ByteBuffer result=(ByteBuffer)GLES30.glMapBufferRange(GLES30.GL_PIXEL_PACK_BUFFER,0,sw*sh*4,GLES30.GL_MAP_READ_BIT);
  if(result!=null){sample.clear();sample.put(result);}
  boolean ok=result!=null&&GLES30.glUnmapBuffer(GLES30.GL_PIXEL_PACK_BUFFER);
  glBindBuffer(GLES30.GL_PIXEL_PACK_BUFFER,0);
  if(ok)dispatch();else{pbo=0;occupied.set(false);}
 }
 void analyze(JSONArray a,int i,long now){
  if(now-powerCheck>5000){powerCheck=now;try{slow=power.isPowerSaveMode()||(android.os.Build.VERSION.SDK_INT>=29&&power.getCurrentThermalStatus()>=2);}catch(RuntimeException ignored){}}
  if(a.optInt(16)==0||statsStamp[i]==lastStamp[i]||now-lastMeter[i]<(slow?280:pbo!=0?100:180)||!occupied.compareAndSet(false,true))return;
  statsStamp[i]=lastStamp[i];lastMeter[i]=now;lane=i;stamp=lastStamp[i];mode=a.optInt(16);revision=a.optLong(17);began=now;
  double ratio=Math.max(.01,w*num(a,3)/Math.max(1,h*num(a,4)));
  double h0=Math.min(Math.sqrt(76800/ratio),Math.min(512,512/ratio));
  sw=Math.max(1,(int)Math.round(h0*ratio));sh=Math.max(1,(int)Math.round(h0));
  glBindFramebuffer(GL_FRAMEBUFFER,meterFbo);glViewport(0,0,sw,sh);draw(a,mode+1);
  if(pbo!=0){
   glBindBuffer(GLES30.GL_PIXEL_PACK_BUFFER,pbo);
   GLES30.glReadPixels(0,0,sw,sh,GL_RGBA,GL_UNSIGNED_BYTE,0);
   fence=GLES30.glFenceSync(GLES30.GL_SYNC_GPU_COMMANDS_COMPLETE,0);
   glBindBuffer(GLES30.GL_PIXEL_PACK_BUFFER,0);
   if(fence==0){pbo=0;occupied.set(false);}
  }else{sample.clear();glReadPixels(0,0,sw,sh,GL_RGBA,GL_UNSIGNED_BYTE,sample);dispatch();}
 }
 volatile Live354 live354;
 volatile MovieSession352 movie352;
 volatile EncoderTrial352 trial352;
 final PreviewTiming351[] textureTimes={new PreviewTiming351(),new PreviewTiming351(),new PreviewTiming351(),new PreviewTiming351()};
 final PreviewTiming351 previewTiming=new PreviewTiming351();
 public void onDrawFrame(GL10 gl){
  if(released||program==0)return;
  try{
   boolean arrived=false;JSONArray list=layout;long now=android.os.SystemClock.elapsedRealtime();
   for(int i=0;i<4;i++){boolean changed;synchronized(fresh){changed=fresh[i];fresh[i]=false;}
    if(changed){arrived=true;glActiveTexture(GL_TEXTURE0);buffers[i].updateTexImage();buffers[i].getTransformMatrix(matrix[i]);lastStamp[i]=buffers[i].getTimestamp();textureTimes[i].fresh(lastStamp[i]);valid[i]=true;}}
   glBindFramebuffer(GL_FRAMEBUFFER,0);glViewport(0,0,w,h);glClearColor(.025f,.028f,.033f,1);glClear(GL_COLOR_BUFFER_BIT);
   for(int j=0;j<list.length();j++)draw(list.getJSONArray(j),0);
   // A second draw for the loupe only. Metering below always uses the original box.
   if(list.length()==1){
    JSONArray a=list.getJSONArray(0),inset=a.optJSONArray(23);
    if(inset!=null){
     JSONArray copy=new JSONArray();copy.put(a.getInt(0));
     for(int j=0;j<8;j++)copy.put(inset.getDouble(j));
     for(int j=9;j<=22;j++)copy.put(a.get(j));
     draw(copy,0);
    }
   }
   if(list.length()>0){
    long rev=list.getJSONArray(0).optLong(17);boolean good=true;
    for(int j=0;j<list.length();j++)good&=valid[list.getJSONArray(j).getInt(0)];
    if(good&&arrived)previewTiming.fresh(System.nanoTime());
    if(good&&rev!=appliedRevision){appliedRevision=rev;events.applied(rev);}
   }
   Live354 live=live354;if(arrived&&live!=null)live.feed();
   EncoderTrial352 test=trial352;if(test!=null&&arrived)test.feed(list);
   MovieSession352 movie=movie352;
   if(movie!=null&&movie.ready&&!movie.stopping){
    if(arrived)movie.feed();
    // Freeze the recorded colour recipe. No histogram, independent white-balance
    // analysis or CPU readback is needed for the locked recording controls.
    return;
   }
   poll();
   for(int j=0;j<list.length();j++){
    JSONArray box=list.getJSONArray(j);int i=box.getInt(0);
    if(!valid[i])continue;
    analyze(box,i,now);
    if(now-last[i]<440||hazeStamp[i]==lastStamp[i])continue;hazeStamp[i]=lastStamp[i];
    JSONObject[] snap=snapshots.clone();
    snap[i]=LightCamera.obj("st",LightCamera.arr(matrix[i]),"sensorMap",LightCamera.arr(uv[i]),"layout",box,"textureNs",Long.toString(lastStamp[i]),"readback",pbo==0?"ES2":"PBO");snapshots=snap;
    last[i]=now;glBindFramebuffer(GL_FRAMEBUFFER,meterFbo);glViewport(0,0,96,72);draw(box,1);
    pixels.clear();glReadPixels(0,0,96,72,GL_RGBA,GL_UNSIGNED_BYTE,pixels);
    byte[] out=new byte[96*72*4];pixels.position(0);pixels.get(out);int space=0;
    if(android.os.Build.VERSION.SDK_INT>=33)try{space=buffers[i].getDataSpace();}catch(RuntimeException ignored){}
    events.meter(i,out,now,lastStamp[i],space,box.optLong(17));
   }
   glBindFramebuffer(GL_FRAMEBUFFER,0);
  }catch(Exception e){if(!released)events.error("取景中断，请重开");}
 }
}
