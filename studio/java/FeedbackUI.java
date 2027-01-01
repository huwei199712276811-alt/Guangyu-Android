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
 private long lastTick=-1000,lastDetent=-1000,lastClick=-1000,lastHaptic=-1000;
 private volatile boolean paused;
 private volatile int generation;
 private static boolean recent(long now,long previous,long interval){return now>=previous&&now-previous<interval;}
 private boolean available(){
  return !paused&&a!=null&&!a.isFinishing()&&!a.isDestroyed()&&w!=null&&w.isAttachedToWindow()&&w.hasWindowFocus();
 }
 void lifecycle(boolean active){
  paused=!active;
  generation++;
  if(w!=null){
   try{w.evaluateJavascript("window.uiNextLifecycle&&window.uiNextLifecycle("+(active?"true":"false")+")",null);}catch(Exception ignored){}
  }
 }
 FeedbackUI(Activity host,WebView editor){a=host;w=editor;}
 @JavascriptInterface public void play(String type){
  if(type==null||w==null)return;
  final String kind=type;
  try{
   final int requested=generation;
   if(paused)return;
   w.post(()->{
    try{
     if(requested!=generation||!available())return;
     long now=android.os.SystemClock.uptimeMillis();
     if("tick".equals(kind)){
      if(recent(now,lastTick,50))return;
     }else if("detent".equals(kind)){
      if(recent(now,lastDetent,45))return;
     }
     int code=code(kind);
     if(code<0||recent(now,lastHaptic,70))return;
     if("tick".equals(kind))lastTick=now;
     else if("detent".equals(kind))lastDetent=now;
     lastHaptic=now;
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
   final int requested=generation;
   if(paused)return;
   w.post(()->{
    try{
     if(requested!=generation||!available())return;
     long now=android.os.SystemClock.uptimeMillis();
     if(recent(now,lastClick,80))return;
     lastClick=now;
     // Native guard: stay silent while the camera page (html.cam344) is open or the page is hidden.
     w.evaluateJavascript("(function(){var h=document.documentElement,b=document.body;return document.hidden||h.classList.contains('cam344')||h.classList.contains('solid345')||h.classList.contains('still345')||h.classList.contains('uiNext-degraded')||h.classList.contains('busy345')||b.classList.contains('working')||b.classList.contains('old75')||!h.classList.contains('g345')||!!document.getElementById('recordTime352')})()",v->{
      try{
       if(requested!=generation||!"false".equals(v)||!available())return;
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
