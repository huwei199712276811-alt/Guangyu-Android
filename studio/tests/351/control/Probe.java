package example.wvcontrol;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.widget.TextView;
public final class Probe extends Activity {
 public void onCreate(Bundle state){
  super.onCreate(state);
  WebView w=new WebView(this);setContentView(w);
  w.getSettings().setJavaScriptEnabled(true);
  w.setWebViewClient(new WebViewClient(){
   public void onPageFinished(WebView v,String url){android.util.Log.i("Control351","onPageFinished");}
   public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){
    android.util.Log.e("Control351","Lost renderer didCrash="+d.didCrash());
    TextView t=new TextView(Probe.this);t.setText("Empty control: renderer exited");setContentView(t);v.destroy();return true;
   }
  });
  w.loadDataWithBaseURL("https://local.lut.invalid/","<h1>Control OK</h1>","text/html","UTF-8",null);
 }
}
