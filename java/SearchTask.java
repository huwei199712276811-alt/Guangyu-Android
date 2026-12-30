package studio.lut.printlab;

import android.net.Uri;
import android.os.SystemClock;
import android.webkit.WebView;
import java.util.UUID;
import java.security.MessageDigest;
import java.io.*;
import org.json.*;

// Frozen identity of a single request. A navigation never mutates its origin or ROI.
final class SearchTask {
 final String taskId,sourcePhotoId,binding,rectOriginal,mime,assetHash;
 final int cropRev,width,height,byteLength,webViewId,documentEpoch;
 final long createdAt;
 final Uri issuedUri;
 final boolean manual;
 SearchTask(WebNode n,WebView v,int epoch){
  taskId="lut"+UUID.randomUUID().toString().replace("-","");
  createdAt=SystemClock.elapsedRealtime();webViewId=System.identityHashCode(v);documentEpoch=epoch;
  binding=n.cropBinding;
  JSONObject o;try{o=new JSONObject(binding);}catch(Exception e){o=new JSONObject();}
  sourcePhotoId=o.optString("key","");rectOriginal=o.optString("rect","[]");cropRev=o.optInt("revision",n.cropRev);
  String[] size=n.size.split(" × ");
  width=Integer.parseInt(size[0]);height=Integer.parseInt(size[1]);byteLength=n.jpeg.length;
  mime="image/jpeg";issuedUri=null;manual=false;assetHash="";
 }
 SearchTask(SearchTask t,Uri u,boolean hand,String type,int w,int h,int count,String hash){
  taskId=t.taskId;createdAt=t.createdAt;webViewId=t.webViewId;documentEpoch=t.documentEpoch;
  binding=hand?"":t.binding;sourcePhotoId=hand?"":t.sourcePhotoId;rectOriginal=hand?"[]":t.rectOriginal;cropRev=t.cropRev;
  width=w;height=h;byteLength=count;mime=type;issuedUri=u;manual=hand;assetHash=hash;
 }
 static String digest(byte[] input)throws Exception{
  byte[] a=MessageDigest.getInstance("SHA-256").digest(input);
  StringBuilder s=new StringBuilder();for(byte b:a)s.append(Integer.toHexString((b&255)|256).substring(1));
  return s.toString();
 }
 static byte[] read(InputStream stream,int limit)throws IOException{
  try(InputStream in=stream;ByteArrayOutputStream out=new ByteArrayOutputStream()){
   if(in==null)throw new IOException();int k;byte[] buf=new byte[16384];
   while((k=in.read(buf))!=-1){if(out.size()+k>limit)throw new IOException();out.write(buf,0,k);}
   return out.toByteArray();
  }
 }
}
