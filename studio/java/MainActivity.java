package studio.lut.printlab;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.provider.MediaStore;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import android.util.Base64;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
 private static final String PAGE="https://local.lut.invalid/index.html";
 private WebView w;private LightCamera camera;
 @Override public void onTrimMemory(int level){ super.onTrimMemory(level); if(environment!=null)environment.noteMemory(level); if(level>=10 && w!=null) w.post(()->{if(w!=null&&!isDestroyed())w.evaluateJavascript("window.trim75?.()",null);}); }
 private PhoneVision mobile;
 private CutoutBridge cutout;
 private ValueCallback<Uri[]> pick;
 private boolean multi,released351;
 private final PhotoDecoder codec=new PhotoDecoder();
 private final OutputBridge output=new OutputBridge();
 private Environment345 environment;
 private FeedbackUI feedback;
 private void say(String text){runOnUiThread(()->Toast.makeText(this,text,Toast.LENGTH_LONG).show());}
 @Override public void onCreate(Bundle b){
  super.onCreate(b);WebView.setWebContentsDebuggingEnabled(false);codec.cache=getCacheDir();
  FrameLayout box=new FrameLayout(this);
  box.setBackgroundColor(0xff101112);
  w=new WebView(this);
  box.addView(w);
  if(Build.VERSION.SDK_INT>=35)box.setOnApplyWindowInsetsListener((view,insets)->{
   android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
   view.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;
  });
  setContentView(box);
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setBlockNetworkLoads(true);
  s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);
  environment=new Environment345(this,w);w.addJavascriptInterface(environment,"Environment345");
  feedback=new FeedbackUI(this,w);w.addJavascriptInterface(feedback,"FeedbackUI");
  environment.start();
  camera=new LightCamera(this,w,box);w.addJavascriptInterface(camera,"Camera344");
  w.setWebViewClient(new WebViewClient(){
   @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
    if(view!=w)return true;
    w=null;
    box.removeView(view);
    release351(true);
    view.destroy();
    if(isFinishing()||isDestroyed())return true;
    LinearLayout panel=new LinearLayout(MainActivity.this);
    panel.setOrientation(LinearLayout.VERTICAL);panel.setGravity(Gravity.CENTER);
    int pad=(int)(24*getResources().getDisplayMetrics().density);
    panel.setPadding(pad,pad,pad,pad);panel.setBackgroundColor(0xff101112);
    TextView info=new TextView(MainActivity.this);
    android.content.pm.PackageInfo pkg=WebView.getCurrentWebViewPackage();
    info.setText((detail.didCrash()?"画面渲染异常退出":"系统已回收画面渲染进程")+"\n相机已关闭。可重新打开并检查上次保存的工程，未保存的操作可能丢失。若反复出现，请检查系统 WebView 更新。\nWebView "+(pkg==null?"未知":pkg.versionName));
    info.setTextColor(0xfff5f6fa);info.setTextSize(17);info.setPadding(0,0,0,pad);panel.addView(info);
    Button retry=new Button(MainActivity.this);retry.setText("重新打开");
    retry.setOnClickListener(v->{retry.setEnabled(false);recreate();});panel.addView(retry);
    Button exit=new Button(MainActivity.this);exit.setText("退出");exit.setOnClickListener(v->finish());panel.addView(exit);
    box.addView(panel,new FrameLayout.LayoutParams(-1,-1));return true;
   }
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String prefix="https://local.lut.invalid/seg/";
    String url=r.getUrl().toString();
    if(!r.isForMainFrame()&&url.startsWith(LightCamera.PREFIX))return camera.read(url);
    if(!r.isForMainFrame() && (url.equals("https://local.lut.invalid/lab/libraw.wasm")||url.equals("https://local.lut.invalid/lab/photo.wasm")||url.equals("https://local.lut.invalid/lab/materials.bin"))){
     try{return new WebResourceResponse(url.endsWith(".wasm")?"application/wasm":"application/octet-stream",null,getAssets().open("lab/"+r.getUrl().getLastPathSegment()));}catch(IOException ex){say("无法读取光谱资源");}
    }
    if(!r.isForMainFrame() && url.startsWith(prefix)){
     String file=url.substring(prefix.length());
     if(Arrays.asList("vision_bundle.mjs","vision_wasm_internal.js","vision_wasm_internal.wasm","model.tflite","hair.tflite","scene.tflite","face_landmarker.task","magic_touch.tflite").contains(file)){
      String mime=file.endsWith("wasm")?"application/wasm":(file.endsWith("tflite")||file.endsWith(".task"))?"application/octet-stream":"text/javascript";
      try{return new WebResourceResponse(mime,mime.startsWith("text/")?"UTF-8":null,getAssets().open("seg/"+file));}catch(IOException err){say("智能选区资源加载失败");}
     }
    }
    if(PAGE.equals(r.getUrl().toString())&&r.isForMainFrame()){
     try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}
     catch(IOException e){say("未能打开调色界面");}
    }
    return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0]));
   }
  });
  w.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> result,FileChooserParams params){
    if(pick!=null){result.onReceiveValue(null);return true;}
    pick=result;multi=params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE;
    boolean photo=false;
    for(String type:params.getAcceptTypes())if(type.startsWith("image/"))photo=true;
    if(photo&&Build.VERSION.SDK_INT>=33){
     try{
      Intent photos=new Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/*");
      if(multi)photos.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX,Math.min(100,MediaStore.getPickImagesMaxLimit()));
      startActivityForResult(photos,1);return true;
     }catch(ActivityNotFoundException|SecurityException|IllegalArgumentException ignored){}
    }
    if(photo){
     try{
      Intent gallery=new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
      gallery.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,multi);
      startActivityForResult(gallery,1);return true;
     }catch(ActivityNotFoundException|SecurityException ignored){}
    }
    Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(photo?"image/*":"*/*");
    i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,multi);
    try{startActivityForResult(i,1);}catch(Exception e){pick=null;result.onReceiveValue(null);say("无法启动文件选择器，请尝试其他导入方式");}
    return true;
   }
  });
  cutout=new CutoutBridge(this,w);w.addJavascriptInterface(cutout,"Cutout65");
  w.addJavascriptInterface(codec,"PhotoCodec");
  w.addJavascriptInterface(output,"LutFiles");
  mobile=new PhoneVision(w);w.addJavascriptInterface(mobile,"LutVision");
  w.addJavascriptInterface(new ScreenMode(),"StudioScreen");
  w.loadUrl(PAGE);
 }
 @Override protected void onActivityResult(int req,int result,Intent data){
  super.onActivityResult(req,result,data);if(released351)return;
  if(req==344){camera.exported(result==RESULT_OK&&data!=null?data.getData():null);return;}
  if(req==74){if(cutout!=null)cutout.chromeReturned();return;}
  if(req>=1000&&req<31000){if(cutout!=null)cutout.fileChosen(req,result==RESULT_OK&&data!=null?data.getData():null);return;}
  if(req==73){if(cutout!=null)cutout.saved(result==RESULT_OK&&data!=null?data.getData():null);return;}
  if(req==72){if(result==RESULT_OK&&cutout!=null)cutout.imported(data);return;}
  Uri u=result==RESULT_OK&&data!=null?data.getData():null;
  if(req==1&&pick!=null){
   List<Uri> list=new ArrayList<>();
   if(u!=null)list.add(u);
   if(result==RESULT_OK&&data!=null&&data.getClipData()!=null){
    ClipData c=data.getClipData();
    for(int i=0;i<c.getItemCount();i++){
     Uri v=c.getItemAt(i).getUri();if(v!=null&&!list.contains(v))list.add(v);
    }
   }
   list.removeIf(v->!"content".equals(v.getScheme()));
   ValueCallback<Uri[]> cb=pick;pick=null;
   cb.onReceiveValue(list.isEmpty()?null:multi?list.toArray(new Uri[0]):new Uri[]{list.get(0)});
  }else if(req==2){
   if(u==null||!"content".equals(u.getScheme())){output.abort();say("已取消保存");}
   else new Thread(()->output.copyTo(u)).start();
  }
 }
 public final class OutputBridge {
  private File file;
  private OutputStream stream;
  private long size,expected;
  private String name,mime;
  @JavascriptInterface public synchronized boolean begin(String title,long bytes){
   if(file!=null||imageState==1||bytes<=0||bytes>1024L*1024*1024)return false;
   name=title.replaceAll("[^a-zA-Z0-9_.一-龥 -]","_");
   if(name.length()>100)name=name.substring(name.length()-100);
   String n=name.toLowerCase(Locale.ROOT);
   if(n.endsWith(".png"))mime="image/png";
   else if(n.endsWith(".jpg")||n.endsWith(".jpeg")||n.endsWith(".jfif"))mime="image/jpeg";
   else if(n.endsWith(".webp"))mime="image/webp";
   else if(n.endsWith(".avif"))mime="image/avif";
   else if(n.endsWith(".gif"))mime="image/gif";
   else if(n.endsWith(".bmp"))mime="image/bmp";
   else if(n.endsWith(".heic")||n.endsWith(".heif"))mime="image/heif";
   else if(n.endsWith(".cube")||n.endsWith(".lutproject")||n.endsWith(".json")||n.endsWith(".csv")||n.endsWith(".txt")||n.endsWith(".zip"))mime="application/octet-stream";
   else return false;
   try{file=File.createTempFile("lut-",".part",getCacheDir());stream=new BufferedOutputStream(new FileOutputStream(file));size=0;expected=bytes;return true;}
   catch(IOException e){abort();return false;}
  }
  @JavascriptInterface public synchronized boolean chunk(String b64){
   if(stream==null||b64.length()>400000)return false;
   try{byte[] a=Base64.decode(b64,Base64.NO_WRAP);size+=a.length;if(size>expected)throw new IOException();stream.write(a);return true;}
   catch(Exception e){abort();return false;}
  }
  private volatile int imageState;
  @JavascriptInterface public boolean hasAlbum(){return Build.VERSION.SDK_INT>=29;}
  @JavascriptInterface public int albumState(){return imageState;}
  @JavascriptInterface public synchronized boolean saveAlbum(){
   if(!hasAlbum()||stream==null||size!=expected||imageState==1)return false;
   if(!("image/jpeg".equals(mime)||"image/png".equals(mime)||"image/webp".equals(mime)))return false;
   try{stream.close();stream=null;}catch(IOException e){abort();return false;}
   final File ready=file;
   final String label=name,type=mime;
   file=null;imageState=1;
   new Thread(()->{
    ContentResolver content=getApplicationContext().getContentResolver();
    Uri item=null;boolean done=false;
    try{
     ContentValues info=new ContentValues();
     info.put(MediaStore.MediaColumns.DISPLAY_NAME,label);
     info.put(MediaStore.MediaColumns.MIME_TYPE,type);
     info.put(MediaStore.MediaColumns.RELATIVE_PATH,Environment.DIRECTORY_PICTURES+"/光屿调色测试版");
     info.put(MediaStore.MediaColumns.IS_PENDING,1);
     item=content.insert(MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY),info);
     if(item==null)throw new IOException("insert failed");
     try(InputStream in=new FileInputStream(ready);OutputStream out=content.openOutputStream(item,"w")){
      if(out==null)throw new IOException("stream unavailable");
      int count;byte[] data=new byte[65536];
      while((count=in.read(data))!=-1)out.write(data,0,count);
     }
     info.clear();info.put(MediaStore.MediaColumns.IS_PENDING,0);
     done=content.update(item,info,null,null)==1;
    }catch(Exception ignored){}
    finally{
     if(!done&&item!=null)try{content.delete(item,null,null);}catch(Exception ignored){}
     ready.delete();imageState=done?2:-1;
    }
   },"LutPhotoWriter").start();return true;
  }
  @JavascriptInterface public synchronized boolean finish(){
   if(stream==null||size!=expected){abort();return false;}
   try{stream.close();stream=null;}catch(IOException e){abort();return false;}
   runOnUiThread(()->{
    try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,name),2);}
    catch(Exception e){abort();say("无法启动保存窗口");}
   });return true;
  }
  @JavascriptInterface public synchronized void abort(){
   if(stream!=null)try{stream.close();}catch(IOException ignored){}
   stream=null;if(file!=null)file.delete();file=null;
  }
  synchronized void copyTo(Uri u){
   if(file==null){say("导出已中断，请重新导出");return;}
   try{
    try(InputStream in=new FileInputStream(file);OutputStream out=getContentResolver().openOutputStream(u,"wt")){
     byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)out.write(b,0,n);
    }say("保存完成 · "+name);
   }catch(Exception e){say("写入失败，请更换保存位置");}finally{abort();}
  }
 }
 public final class ScreenMode {
  @JavascriptInterface public void immersive(boolean on){
   runOnUiThread(()->{
    if(isDestroyed()||isFinishing())return;
    Window win=getWindow();
    if(Build.VERSION.SDK_INT>=30){
     WindowInsetsController c=win.getInsetsController();
     if(c==null)return;
     if(on){
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      c.hide(WindowInsets.Type.systemBars());
     }else{
      c.show(WindowInsets.Type.systemBars());
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_BARS_BY_SWIPE);
     }
    }else win.getDecorView().setSystemUiVisibility(on?
     View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION:View.SYSTEM_UI_FLAG_VISIBLE);
   });
  }
 }
 @Override public void onConfigurationChanged(android.content.res.Configuration c){
  super.onConfigurationChanged(c);if(released351)return;if(cutout!=null)cutout.theme345();
  if(w!=null)w.evaluateJavascript("window.theme345?.()",null);
 }
 @Override protected void onResume(){super.onResume();if(released351)return;if(environment!=null)environment.start();if(feedback!=null)feedback.lifecycle(true);if(camera!=null)camera.foreground();if(cutout!=null)cutout.nodeResume();}
 public void onRequestPermissionsResult(int code,String[] p,int[] result){super.onRequestPermissionsResult(code,p,result);if(!released351&&code==352)camera.note(-1,"warn",result.length>0&&result[0]==0?"麦克风已授权，请手动开启声音":"仍可静音录像");if(!released351&&code==344)camera.grant(result.length>0&&result[0]==0);}
 @Override protected void onPause(){if(released351){super.onPause();return;}if(feedback!=null)feedback.lifecycle(false);if(environment!=null)environment.stop();if(cutout!=null)cutout.nodePause();if(w!=null)w.evaluateJavascript("if(window.saveSession62)window.saveSession62()",null);camera.stop(true);super.onPause();}
 @Override public void onBackPressed(){if(released351){finish();return;}
  // Only the page knows whether Back dismisses a picker or exits the camera.
  // show() calls Camera344.close() on actual exit.
  if(camera.visible){camera.note(camera.epoch,"back","");return;}
  if(cutout!=null&&cutout.back())return;
  w.evaluateJavascript("window.back31 ? back31() : false",v->{
   if(!released351&&!isFinishing()&&!"true".equals(v))new AlertDialog.Builder(this).setMessage("退出调色？未保存的修改会丢失。").setNegativeButton("继续编辑",null).setPositiveButton("退出",(d,x)->finish()).show();
  });
 }
 private void release351(boolean lost){
  if(released351)return;
  released351=true;
  environment.close();camera.destroy();if(cutout!=null)cutout.close();if(mobile!=null)mobile.shutdown();
  if(!lost&&pick!=null)pick.onReceiveValue(null);
  pick=null;codec.reset();output.abort();
 }
 @Override protected void onDestroy(){
  release351(false);
  if(w!=null){if(w.getParent() instanceof ViewGroup)((ViewGroup)w.getParent()).removeView(w);w.destroy();w=null;}
  super.onDestroy();
 }
}
