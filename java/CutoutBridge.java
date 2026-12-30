package studio.lut.printlab;
import android.app.Activity;
import android.app.AlertDialog;
import android.text.InputType;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.EditText;
import java.io.*;
import java.net.URL;
import java.util.UUID;
import javax.net.ssl.HttpsURLConnection;

// Single user-confirmed request, no WebView network access or persisted credential.
public final class CutoutBridge {
 private final Activity host;private final WebView page;
 private volatile int job;
 private boolean sealed,closed;
 private byte[] input,response;
 private int offset;
 private volatile HttpsURLConnection live;
 private AlertDialog dialog;
 private volatile WebNode node;
 void theme345(){WebNode n=node;if(n!=null&&!n.closed)n.theme345();}
 private byte[] stage;private int written;
 @JavascriptInterface public synchronized boolean stage73(int id,int length){
  if(closed||job!=id||id<1||node==null||!node.reframing||length<1||length>22000000)return false;
  stage=new byte[length];written=0;return true;
 }
 @JavascriptInterface public synchronized boolean write73(int id,int pos,String b64){
  if(closed||job!=id||node==null||!node.reframing||stage==null||pos!=written||b64==null||b64.length()>131072)return false;
  try{
   byte[] b=Base64.decode(b64,Base64.NO_WRAP);if(b.length==0||b.length>stage.length-written)return false;
   System.arraycopy(b,0,stage,written,b.length);written+=b.length;return true;
  }catch(IllegalArgumentException e){return false;}
 }
 @JavascriptInterface public synchronized boolean commit73(int id,int w,int h){
  WebNode n=node;
  if(closed||job!=id||n==null||!n.reframing||stage==null||written!=stage.length||w<1||h<1||w>4096||h>4096)return false;
  android.graphics.BitmapFactory.Options o=new android.graphics.BitmapFactory.Options();o.inJustDecodeBounds=true;
  android.graphics.BitmapFactory.decodeByteArray(stage,0,written,o);
  if(o.outWidth!=w||o.outHeight!=h||!"image/jpeg".equals(o.outMimeType))return false;
  byte[] image=stage;stage=null;
  host.runOnUiThread(()->{if(node==n&&job==id&&n.reframing)n.replaceCrop(image,w,h);});return true;
 }
 @JavascriptInterface public synchronized void finishCrop73(int id,boolean applied){
  if(closed||job!=id||node==null)return;stage=null;liveRevision=previousRevision=0;
  host.runOnUiThread(()->{if(node!=null&&job==id)node.finishCrop(applied);});
 }
 private String tool69="";
 @JavascriptInterface public synchronized boolean search70(int id,String provider,String text,int w,int h){
  if(closed||job!=0||id<1||w<1||h<1||w>100000||h>100000)return false;
  final String url=BrowseRules.search70(provider,text);
  if(url==null)return false;
  job=id;sealed=true;input=response=null;tool69="";
  host.runOnUiThread(()->{
   if(job!=id||host.isDestroyed()||host.isFinishing())return;
   try{node=new WebNode(host,page,null,false,false,provider,(code,b)->{node=null;done(id,code,b);},url,w,h,id);}
   catch(Exception|LinkageError e){done(id,-3,null);}
  });
  return true;
 }
 @JavascriptInterface public synchronized boolean webTools69(String provider){
  if(closed||job!=0||provider==null||BrowseRules.url69(provider).isEmpty())return false;
  webOptions68(false,true);tool69=provider;return true;
 }
 private boolean canva68,auto68;
 @JavascriptInterface public synchronized void webOptions68(boolean canva,boolean auto){
  if(closed||job!=0)return;
  tool69="";canva68=canva;auto68=auto;
  host.runOnUiThread(()->{if(!host.isFinishing()&&!host.isDestroyed())WebNode.warm(host);});
 }
 @JavascriptInterface public synchronized boolean placement75(int id,String value){
  if(closed||job!=id||node==null||value==null||value.length()>640)return false;
  if(!validPlacement(value))return false;node.cropBinding=value;return true;
 }
 private boolean validPlacement(String value){
  if(value==null||value.length()>640)return false;
  try{org.json.JSONObject o=new org.json.JSONObject(value);org.json.JSONArray rect=o.getJSONArray("rect");if(rect.length()!=4||o.getString("key").length()>320)return false;
   for(int i=0;i<4;i++){double v=rect.getDouble(i);if(!Double.isFinite(v)||v<0||v>100000||(i>=2&&v<=0))return false;}
   if(!java.util.Arrays.asList("cover","contain","stretch").contains(o.getString("fit")))return false;
   return true;
  }catch(Exception e){return false;}
 }
 private int liveRevision,previousRevision;
 @JavascriptInterface public synchronized boolean beginLive76(int id,int rev){
  WebNode n=node;if(closed||job!=id||n==null||!n.reframing||!n.liveLens||rev<=previousRevision)return false;
  liveRevision=previousRevision=rev;stage=null;written=0;host.runOnUiThread(()->{if(node==n&&job==id)n.invalidateLive(rev);});return true;
 }
 @JavascriptInterface public synchronized boolean live76(int id,int rev,int width,int height,String meta){
  WebNode n=node;
  if(closed||job!=id||n==null||!n.reframing||!n.liveLens||rev<=0||rev!=liveRevision||stage==null||written!=stage.length||!validPlacement(meta)||width<1||height<1||width>4096||height>4096)return false;
  android.graphics.BitmapFactory.Options o=new android.graphics.BitmapFactory.Options();o.inJustDecodeBounds=true;
  android.graphics.BitmapFactory.decodeByteArray(stage,0,written,o);
  if(o.outWidth!=width||o.outHeight!=height||!"image/jpeg".equals(o.outMimeType))return false;
  try{
   org.json.JSONObject m=new org.json.JSONObject(meta),original=new org.json.JSONObject(n.cropBinding);
   if(m.getInt("revision")!=rev||!m.getString("key").equals(original.getString("key")))return false;
   org.json.JSONArray r=m.getJSONArray("rect");
   double x=r.getDouble(2),y=r.getDouble(3);
   if(Math.abs(x*height-y*width)>Math.max(x,y)*1.5)return false;
  }catch(Exception invalid){return false;}
  liveRevision=0;
  byte[] bytes=stage;stage=null;
  host.runOnUiThread(()->{if(node==n&&job==id)n.commitLive(rev,bytes,width,height,meta);});return true;
 }
 @JavascriptInterface public String piece72(int id,int index,int pos){
  WebNode n=node;return n!=null&&id==job?n.piece(index,pos):"";
 }
 @JavascriptInterface public void ack72(int id,boolean ok,String text){
  host.runOnUiThread(()->{if(node!=null&&job==id)node.ack(ok,text);});
 }
 void nodePause(){if(node!=null)node.session.pause();}
 void nodeResume(){if(node!=null)node.session.resume();}
 void chromeReturned(){if(node!=null)node.session.returned();}
 void fileChosen(int code,android.net.Uri u){if(node!=null)node.lens.picked(code,u);}
 void saved(android.net.Uri u){if(node!=null)node.saved(u);}
 void imported(android.content.Intent data){if(node!=null)node.imported(data);}
 boolean back(){return node!=null&&node.back();}
 @JavascriptInterface public synchronized boolean panel(int id,String type){
  if(closed||id<1||job!=id)return false;
  if("SYNC_INTERNAL_WEBVIEW_PANEL".equals(type)){
   host.runOnUiThread(()->{if(job==id&&node!=null)node.show();});return true;
  }
  if(!"OPEN_INTERNAL_WEBVIEW_PANEL".equals(type)||sealed||input==null||offset!=input.length)return false;
  sealed=true;byte[] jpeg=input;input=null;final String provider=tool69;tool69="";
  host.runOnUiThread(()->{
   if(job!=id||host.isDestroyed()||host.isFinishing())return;
   try{node=new WebNode(host,page,jpeg,canva68,auto68,provider,(code,b)->{node=null;done(id,code,b);},null,0,0,id);}
   catch(Exception|LinkageError e){done(id,-3,null);}
  });
  return true;
 }
 CutoutBridge(Activity a,WebView w){host=a;page=w;}
 @JavascriptInterface public synchronized boolean begin(int id,int length){
  if(closed||id<1||job!=0||length<1||length>22000000)return false;
  input=new byte[length];offset=0;job=id;sealed=false;return true;
 }
 @JavascriptInterface public synchronized boolean part(int id,String data){
  if(job!=id||id<1||sealed||input==null||data==null||data.length()>131072)return false;
  try{
   byte[] b=Base64.decode(data,Base64.NO_WRAP);
   if(offset+b.length>input.length)return false;
   System.arraycopy(b,0,input,offset,b.length);offset+=b.length;return true;
  }catch(IllegalArgumentException e){return false;}
 }
 @JavascriptInterface public synchronized String take(int id,int pos){
  if(id!=job||id<1||response==null||pos<0||pos>=response.length)return "";
  return Base64.encodeToString(response,pos,Math.min(98304,response.length-pos),Base64.NO_WRAP);
 }
 @JavascriptInterface public synchronized boolean ask(int id){
  if(id!=job||id<1||sealed||input==null||offset!=input.length)return false;
  sealed=true;
  host.runOnUiThread(()->{
   if(job!=id||host.isFinishing()||host.isDestroyed())return;
   EditText key=new EditText(host);key.setSingleLine(true);
   key.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
   key.setImportantForAutofill(EditText.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
   key.setSaveEnabled(false);key.setHint("remove.bg API Key");
   dialog=new AlertDialog.Builder(host).setTitle("上传人物裁片到 remove.bg？")
    .setMessage("使用个人 API Key 发送一张 JPEG 到 api.remove.bg。高清处理可能消耗 1 个额度，密钥仅本次使用。请确认有权上传。")
    .setView(key).setNegativeButton("取消",(d,x)->done(id,-1,null))
    .setOnCancelListener(d->done(id,-1,null)).setPositiveButton("确认上传",null).create();
   dialog.setOnShowListener(d->dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
    String token=key.getText().toString().trim();
    if(!token.matches("[!-~]{1,256}")){key.setError("请输入有效密钥");return;}
    key.getText().clear();d.dismiss();
    synchronized(this){
     if(job!=id||input==null)return;
     byte[] photo=input;input=null;
     new Thread(()->submit(id,photo,token),"cutout65").start();
    }
   }));
   dialog.setOnDismissListener(d->{if(dialog==d)dialog=null;});
   dialog.show();
  });return true;
 }
 private static String field(String boundary,String name,String value){
  return "--"+boundary+"\r\nContent-Disposition: form-data; name=\""+name+"\"\r\n\r\n"+value+"\r\n";
 }
 private void submit(int id,byte[] b,String key){
  HttpsURLConnection conn=null;
  try{
   String boundary="Lut"+UUID.randomUUID();
   byte[] start=(field(boundary,"type","person")+field(boundary,"size","full")+field(boundary,"format","webp")+
    field(boundary,"channels","rgba")+field(boundary,"crop","false")+
    "--"+boundary+"\r\nContent-Disposition: form-data; name=\"image_file\"; filename=\"crop.jpg\"\r\nContent-Type: image/jpeg\r\n\r\n").getBytes("US-ASCII");
   byte[] end=("\r\n--"+boundary+"--\r\n").getBytes("US-ASCII");
   conn=(HttpsURLConnection)new URL("https://api.remove.bg/v1.0/removebg").openConnection();
   synchronized(this){if(job!=id)return;live=conn;}
   conn.setInstanceFollowRedirects(false);conn.setUseCaches(false);
   conn.setConnectTimeout(15000);conn.setReadTimeout(90000);conn.setDoOutput(true);
   conn.setRequestMethod("POST");conn.setRequestProperty("X-Api-Key",key);
   conn.setRequestProperty("Content-Type","multipart/form-data; boundary="+boundary);
   conn.setFixedLengthStreamingMode(start.length+b.length+end.length);
   if(job!=id)return;
   try(OutputStream os=conn.getOutputStream()){os.write(start);os.write(b);os.write(end);}
   int code=conn.getResponseCode();
   if(code!=200){done(id,code,null);return;}
   try(InputStream in=conn.getInputStream();ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
    byte[] buf=new byte[32768];int n;
    while((n=in.read(buf))>=0){
     if(job!=id)return;
     if(bytes.size()+n>33554432)throw new IOException();
     bytes.write(buf,0,n);
    }
    done(id,200,bytes.toByteArray());
   }
  }catch(Exception e){done(id,-2,null);}
  finally{if(conn!=null)conn.disconnect();synchronized(this){if(live==conn)live=null;}}
 }
 private synchronized void done(int id,int code,byte[] data){
  if(job!=id||closed)return;
  if(code!=200)job=0;input=null;response=data;int length=data==null?0:data.length;
  host.runOnUiThread(()->{
   if((code!=200||job==id)&&!host.isDestroyed())page.evaluateJavascript("window.return65&&return65("+id+","+code+","+length+")",null);
  });
 }
 @JavascriptInterface public synchronized void cancel(int id){
  if(job!=id||id<1)return;
  job=0;stage=null;input=response=null;sealed=false;
  liveRevision=previousRevision=0;final WebNode previous=node;final HttpsURLConnection conn=live;live=null;
  if(conn!=null)new Thread(conn::disconnect).start();
  host.runOnUiThread(()->{if(dialog!=null&&job==0)dialog.dismiss();if(previous!=null){previous.dispose();if(node==previous)node=null;}});
 }
 synchronized void close(){closed=true;cancel(job);}
}
