package studio.lut.printlab;
import android.app.*;
import android.graphics.*;
import android.net.Uri;
import android.webkit.*;
import android.os.*;
import java.io.*;
import android.view.ViewGroup;

// User-triggered isolated WebView. No remote site, editor bridge, external URL or user image.
final class LensProbe {
 static void open(WebNode n){
  if(n.closed)return;
  try{
   Bitmap b=Bitmap.createBitmap(64,48,Bitmap.Config.ARGB_8888);
   b.eraseColor(0xff256287);ByteArrayOutputStream out=new ByteArrayOutputStream();
   b.compress(Bitmap.CompressFormat.JPEG,90,out);b.recycle();
   byte[] image=out.toByteArray();String hash=SearchTask.digest(image);
   Uri uri=CropProvider.publish(n.a,image);
   WebView w=new WebView(n.a);
   WebSettings s=w.getSettings();s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setJavaScriptEnabled(true);s.setBlockNetworkLoads(true);
   w.setWebViewClient(new WebViewClient(){
    public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
   });
   AlertDialog dialog=new AlertDialog.Builder(n.a).setTitle("本机文件自检").setView(w).setPositiveButton("查看诊断",(d,i)->n.trace.show()).setNegativeButton("关闭",null).create();
   n.trace.fixture="WAITING";
   w.setWebChromeClient(new WebChromeClient(){
    boolean used;
    public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams opt){
     if(used||!dialog.isShowing()||v!=w||opt.getMode()!=0||!NodePolicy.jpeg(opt.getAcceptTypes())){cb.onReceiveValue(null);return true;}
     used=true;n.trace.fixture="FILE_HANDOFF";cb.onReceiveValue(new Uri[]{uri});return true;
    }
    public void onReceivedTitle(WebView v,String title){
     if(used&&title!=null&&title.matches("PROBE_(OK|MIME|LENGTH|HASH|READ_ERROR)"))n.trace.fixture=title;
    }
   });
   dialog.setOnDismissListener(d->{CropProvider.later(uri,10000);if(w.getParent() instanceof ViewGroup)((ViewGroup)w.getParent()).removeView(w);w.destroy();});
   dialog.show();
   w.loadDataWithBaseURL("https://local-probe.invalid/","<meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{font:16px sans-serif;padding:15px}input{max-width:100%}</style><p>点下方选择文件。系统将自动传递本机生成的蓝色测试图，不联网。</p><input type=file accept='image/jpeg'><p id=msg>等待选择</p><script>function end(c,t){document.title='PROBE_'+c;document.getElementById('msg').textContent=t}document.querySelector('input').onchange=async e=>{try{let f=e.target.files[0];if(f.type!='image/jpeg')return end('MIME','格式不符');if(f.size!="+image.length+")return end('LENGTH','长度不符');let x=await crypto.subtle.digest('SHA-256',await f.arrayBuffer()),h=Array.from(new Uint8Array(x),i=>i.toString(16).padStart(2,'0')).join('');if(h!='"+hash+"')return end('HASH','内容不符');end('OK','通过 · 网页读取到一致的 JPEG，仅表示本机文件桥可用')}catch(e){end('READ_ERROR','读取或校验失败')}}</script>","text/html","UTF-8",null);
  }catch(Exception e){n.trace.fixture="SETUP_ERROR";n.say("无法打开自检");}
 }
}
