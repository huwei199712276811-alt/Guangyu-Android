package studio.lut.printlab;
import android.app.Activity;
import android.os.Build;
import android.view.HapticFeedbackConstants;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

final class FeedbackUI {
 private final Activity a;
 private final WebView w;
 private long lastTick;
 FeedbackUI(Activity host,WebView editor){a=host;w=editor;}
 @JavascriptInterface public void play(String type){
  if(type==null||w==null)return;
  final String kind=type;
  try{
   w.post(()->{
    try{
     if(a==null||a.isFinishing()||a.isDestroyed()||w==null||!w.isAttachedToWindow())return;
     if("tick".equals(kind)){
      long now=System.currentTimeMillis();
      if(now-lastTick<50)return;
      lastTick=now;
     }
     int code=code(kind);
     if(code<0)return;
     w.performHapticFeedback(code);
    }catch(Exception ignored){}
   });
  }catch(Exception ignored){}
 }
 private static int code(String kind){
  if("tap".equals(kind))return HapticFeedbackConstants.KEYBOARD_TAP;
  if("tick".equals(kind))return HapticFeedbackConstants.CLOCK_TICK;
  if("confirm".equals(kind))return Build.VERSION.SDK_INT>=30?HapticFeedbackConstants.CONFIRM:HapticFeedbackConstants.KEYBOARD_TAP;
  if("warn".equals(kind))return Build.VERSION.SDK_INT>=30?HapticFeedbackConstants.REJECT:HapticFeedbackConstants.LONG_PRESS;
  return -1;
 }
}
