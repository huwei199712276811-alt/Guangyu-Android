package studio.lut.printlab;

import android.content.res.*;
import android.util.Base64;
import android.webkit.*;
import java.io.*;
import java.nio.*;
import java.nio.channels.*;
import java.util.concurrent.*;

// The activity owns this queue. Never let a stale result overwrite another photo.
public final class PhoneVision {
 private final WebView web;
 private final AssetManager assets;
 private final ExecutorService queue=Executors.newSingleThreadExecutor();
 private int ticket;
 private LocalVision active;
 private boolean closed;
 PhoneVision(WebView web){this.web=web;assets=web.getResources().getAssets();}
 private ByteBuffer open(int k) throws IOException{
  try(AssetFileDescriptor a=assets.openFd(k==0?"ai/scene.onnx":"ai/depth.onnx");
      FileInputStream in=new FileInputStream(a.getFileDescriptor())){
   return in.getChannel().map(FileChannel.MapMode.READ_ONLY,a.getStartOffset(),a.getLength());
  }
 }
 @JavascriptInterface public synchronized boolean start(int seq,int model,int w,int h,String data){
  if(closed||active!=null||seq<1||model<0||model>2||data==null||data.length()>1048576)return false;
  if(model!=2&&(w<14||h<14||w>512||h>512||data.length()!=4*w*h))return false;
  final LocalVision task=new LocalVision();active=task;ticket=seq;
  queue.execute(()->{
   String payload="";int code=0;
   try{
    if(model==2){for(int k=0;k<2;k++)LocalVision.check(k,open(k));}
    else payload=Base64.encodeToString(task.run(model,open(model),Base64.decode(data,Base64.NO_WRAP),w,h),Base64.NO_WRAP);
   }catch(SecurityException e){code=2;}
    catch(OutOfMemoryError e){code=3;}
    catch(LinkageError|Exception e){code=1;}
   final String script="window.lutResult57&&window.lutResult57("+seq+","+code+","+task.elapsed+",'"+payload+"')";
   synchronized(this){if(closed||active!=task)return;active=null;}
   web.post(()->{synchronized(this){if(!closed&&ticket==seq)web.evaluateJavascript(script,null);}});
  });
  return true;
 }
 @JavascriptInterface public synchronized void cancel(int seq){
  if(ticket==seq&&active!=null){active.cancel();active=null;}
 }
 synchronized void shutdown(){closed=true;cancel(ticket);queue.shutdownNow();}
}
