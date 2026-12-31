package studio.lut.printlab;
import android.app.*;
import android.content.*;
import android.os.*;
import android.webkit.*;
import android.view.accessibility.AccessibilityManager;
import java.io.*;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;
final class Environment345 {
 private final Activity a;private final WebView w;
 private volatile boolean busy,closed,watching;
 private volatile int memoryLevel;
 private PowerManager.OnThermalStatusChangedListener thermal;
 private BroadcastReceiver power;
 private static final String[] C={"30.66,104.07","30.74,107.20","29.31,120.08","30.27,120.16","31.23,121.47","39.90,116.41","23.13,113.26","22.54,114.06","29.56,106.55","30.59,114.30","24.48,118.09","34.34,108.94","22.32,114.17","25.03,121.56","35.68,139.69","1.35,103.82","-33.87,151.21","-36.85,174.76","51.51,-0.13","40.71,-74.01","48.86,2.35","-23.55,-46.63"};
 Environment345(Activity host,WebView editor){a=host;w=editor;}
 @JavascriptInterface public int flags(){
  int f=(a.getResources().getConfiguration().uiMode&48)==16?1:0;
  try{PowerManager p=a.getSystemService(PowerManager.class);
   if(p.isPowerSaveMode()||a.getSystemService(ActivityManager.class).isLowRamDevice()||(Build.VERSION.SDK_INT>=29&&p.getCurrentThermalStatus()>=2))f|=2;
   if(!android.animation.ValueAnimator.areAnimatorsEnabled())f|=4;
   if(a.getSystemService(AccessibilityManager.class).isTouchExplorationEnabled())f|=8;
  }catch(Exception ignored){}return f;
 }
 @JavascriptInterface public synchronized boolean forecast(int i){
  if(closed||busy||i<0||i>=C.length)return false;busy=true;
  new Thread(()->{
   HttpsURLConnection c=null;JSONObject v=new JSONObject();
   try{
    String[] xy=C[i].split(",");
    c=(HttpsURLConnection)new URL("https://api.open-meteo.com/v1/forecast?latitude="+xy[0]+"&longitude="+xy[1]+"&current=weather_code,wind_speed_10m,wind_direction_10m,rain,snowfall&daily=sunrise,sunset&timezone=auto&forecast_days=1&timeformat=unixtime").openConnection();
    c.setConnectTimeout(5500);c.setReadTimeout(7000);c.setInstanceFollowRedirects(false);c.setUseCaches(false);
    if(closed||c.getResponseCode()!=200)throw new IOException();
    ByteArrayOutputStream data=new ByteArrayOutputStream();
    try(InputStream s=c.getInputStream()){byte[] b=new byte[2048];int n;while((n=s.read(b))!=-1){if(closed||data.size()+n>32768)throw new IOException();data.write(b,0,n);}}
    JSONObject result=new JSONObject(data.toString("UTF-8")),now=result.getJSONObject("current"),daily=result.getJSONObject("daily");
    long stamp=now.getLong("time")*1000;
    if(Math.abs(System.currentTimeMillis()-stamp)>2700000)throw new IOException();
    v.put("city",i).put("time",stamp).put("rise",daily.getJSONArray("sunrise").optLong(0,0)*1000)
     .put("set",daily.getJSONArray("sunset").optLong(0,0)*1000).put("offset",result.getInt("utc_offset_seconds"))
     .put("wind",now.optDouble("wind_speed_10m",0)).put("dir",now.optDouble("wind_direction_10m",0))
     .put("rain",now.optDouble("rain",0)).put("snow",now.optDouble("snowfall",0)).put("code",now.getInt("weather_code"));
   }catch(Exception e){v=new JSONObject();}finally{busy=false;if(c!=null)c.disconnect();}
   String json=v.toString();a.runOnUiThread(()->{if(!closed)w.evaluateJavascript("window.forecast345?.("+i+","+json+")",null);});
  },"city-weather").start();return true;
 }
 @JavascriptInterface public String snapshotUI(){
  JSONObject v=new JSONObject();
  try{
   PowerManager p=a.getSystemService(PowerManager.class);
   int thermalNow=Build.VERSION.SDK_INT>=29?p.getCurrentThermalStatus():0;
   boolean low=a.getSystemService(ActivityManager.class).isLowRamDevice()||memoryLevel>=10;
   v.put("thermal",thermalNow);
   v.put("powerSave",p.isPowerSaveMode());
   v.put("lowMemory",low);
   v.put("animatorsOff",!android.animation.ValueAnimator.areAnimatorsEnabled());
   v.put("touchExploration",a.getSystemService(AccessibilityManager.class).isTouchExplorationEnabled());
   v.put("flags",flags());
   v.put("memoryLevel",memoryLevel);
  }catch(Exception ignored){}
  return v.toString();
 }
 void noteMemory(int level){memoryLevel=level;push();}
 void start(){
  if(closed||watching)return;
  watching=true;
  try{
   if(Build.VERSION.SDK_INT>=29){
    PowerManager p=a.getSystemService(PowerManager.class);
    thermal=status->push();
    p.addThermalStatusListener(a.getMainExecutor(),thermal);
   }
  }catch(Exception ignored){}
  try{
   power=new BroadcastReceiver(){public void onReceive(Context c,Intent i){push();}};
   IntentFilter filter=new IntentFilter(PowerManager.ACTION_POWER_SAVE_MODE_CHANGED);
   if(Build.VERSION.SDK_INT>=33)a.registerReceiver(power,filter,Context.RECEIVER_NOT_EXPORTED);
   else a.registerReceiver(power,filter);
  }catch(Exception ignored){power=null;}
  push();
 }
 void stop(){
  if(!watching)return;
  watching=false;
  try{
   if(thermal!=null&&Build.VERSION.SDK_INT>=29)a.getSystemService(PowerManager.class).removeThermalStatusListener(thermal);
  }catch(Exception ignored){}
  thermal=null;
  try{if(power!=null)a.unregisterReceiver(power);}catch(Exception ignored){}
  power=null;
 }
 private void push(){
  if(closed||w==null)return;
  final String json=snapshotUI();
  a.runOnUiThread(()->{
   try{if(!closed&&w!=null)w.evaluateJavascript("window.uiNextEnv&&window.uiNextEnv("+json+")",null);}catch(Exception ignored){}
  });
 }
 void close(){stop();closed=true;}
}
