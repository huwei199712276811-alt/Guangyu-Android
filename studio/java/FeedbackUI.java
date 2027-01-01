package studio.lut.printlab;
import android.app.Activity;
import android.os.Build;
import android.view.HapticFeedbackConstants;
import android.view.SoundEffectConstants;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

final class FeedbackUI {
 private final Activity a;
 private final WebView w;
 private long lastTick,lastDetent,lastClick;
 FeedbackUI(Activity host,WebView editor){a=host;w=editor;}
 @JavascriptInterface public void play(String type){
  if(type==null||w==null)return;
  final String kind=type;
  try{
   w.post(()->{
    try{
     if(a==null||a.isFinishing()||a.isDestroyed()||w==null||!w.isAttachedToWindow()||!w.hasWindowFocus())return;
     long now=System.currentTimeMillis();
     if("tick".equals(kind)){
      if(now-lastTick<50)return;
      lastTick=now;
     }else if("detent".equals(kind)){
      if(now-lastDetent<45)return;
      lastDetent=now;
     }
     int code=code(kind);
     if(code<0)return;
     w.performHapticFeedback(code);
    }catch(Exception ignored){}
   });
  }catch(Exception ignored){}
 }
 /**
  * Editor-only click sound. The page calls this only for non-camera editor taps
  * while idle (never in camera mode, recording, capture, Live Photo buffering or
  * a degraded state). View.playSoundEffect plays the system key-click effect:
  * it follows the system touch-sounds switch, ringer/silent and DND, needs no
  * permission, and never requests or ducks audio focus. Camera shutter sound and
  * every Stage 1 audio path stay untouched.
  */
 @JavascriptInterface public void click(){
  if(w==null)return;
  try{
   w.post(()->{
    try{
     if(a==null||a.isFinishing()||a.isDestroyed()||w==null||!w.isAttachedToWindow()||!w.hasWindowFocus())return;
     long now=System.currentTimeMillis();
     if(now-lastClick<80)return;
     lastClick=now;
     // Native guard: stay silent while the camera page (html.cam344) is open or the page is hidden.
     w.evaluateJavascript("(function(){var h=document.documentElement,b=document.body;return document.hidden||h.classList.contains('cam344')||h.classList.contains('solid345')||h.classList.contains('still345')||h.classList.contains('busy345')||b.classList.contains('working')||b.classList.contains('old75')||!h.classList.contains('g345')||!!document.getElementById('recordTime352')})()",v->{
      try{
       if(!"false".equals(v)||w==null||!w.isAttachedToWindow()||!w.hasWindowFocus())return;
       w.playSoundEffect(SoundEffectConstants.CLICK);
      }catch(Exception ignored){}
     });
    }catch(Exception ignored){}
   });
  }catch(Exception ignored){}
 }
 private static int code(String kind){
  if("tap".equals(kind))return HapticFeedbackConstants.KEYBOARD_TAP;
  if("tick".equals(kind))return HapticFeedbackConstants.CLOCK_TICK;
  if("detent".equals(kind))return Build.VERSION.SDK_INT>=34?HapticFeedbackConstants.SEGMENT_TICK:HapticFeedbackConstants.KEYBOARD_TAP;
  if("confirm".equals(kind))return Build.VERSION.SDK_INT>=30?HapticFeedbackConstants.CONFIRM:HapticFeedbackConstants.KEYBOARD_TAP;
  if("warn".equals(kind))return Build.VERSION.SDK_INT>=30?HapticFeedbackConstants.REJECT:HapticFeedbackConstants.LONG_PRESS;
  return -1;
 }
}
