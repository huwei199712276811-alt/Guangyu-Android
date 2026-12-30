package studio.lut.printlab;
import android.app.Activity;
import android.os.*;
import android.util.*;
import android.widget.FrameLayout;
import org.json.*;
public class Probe extends Activity{
 LightCamera camera;
 boolean applied,marked,stop,ended,jpegReturned;
 JSONObject spec;
 long id;
 public void onCreate(Bundle b){
  super.onCreate(b);FrameLayout f=new FrameLayout(this);setContentView(f,new android.view.ViewGroup.LayoutParams(160,220));
  new Thread(()->{VideoMatrix352.list();runOnUiThread(()->{camera=new LightCamera(this,this,f);camera.start();});}).start();
 }
 public void setBackgroundColor(int c){}
 public boolean performHapticFeedback(int i){return false;}
 public void post(Runnable r){runOnUiThread(r);}
 static void log(String text){Log.i("RealCam352",text);}
 void nativeEvent(String type,Object data){
  try{
   if(type.equals("status")&&((JSONObject)data).optJSONObject("meta")!=null&&((JSONObject)data).optJSONObject("meta").optLong("frameNumber")%30==0)log("actual "+((JSONObject)data).optJSONObject("meta"));if(type.equals("meter")||type.equals("status")||type.equals("bins")||type.equals("level"))return;
   JSONObject d=(JSONObject)data;
   log(type+" "+d.toString().substring(0,Math.min(200,d.toString().length())));
   if(type.equals("matrix")){
    JSONObject lens=d.getJSONArray("camera").getJSONObject(0);
    JSONArray sizes=lens.getJSONArray("jpeg");Object size=sizes.get(0);
    for(int i=0;i<sizes.length();i++)if(sizes.getString(i).equals("640x480"))size=sizes.get(i);
    camera.configure(new JSONArray().put(LightCamera.obj("id",lens.getString("id"),"size",size,"stream352","160x120","settings",LightCamera.obj("pro",true,"iso",100,"ns",250000000))).toString());
   }
   if(type.equals("ready")){
    JSONObject l=d.getJSONArray("lanes").getJSONObject(0);id=d.getLong("session");
    byte[] cube=new byte[33*33*33*4];
    for(int k=0;k<cube.length;k+=4){int i=k/4;cube[k]=(byte)(i%33*255/32);cube[k+1]=(byte)((32-i/33%33)*255/32);cube[k+2]=(byte)(i/1089*255/32);cube[k+3]=-1;}
    camera.grade(0,Base64.encodeToString(cube,Base64.NO_WRAP));
    int turn=l.getInt("turn");JSONArray box=new JSONArray("[0,0,0,1,1,0,0,1,1,0,0,0,0,1,0,0,0,3,0,0,0,0,0]").put(9,turn/90);
    camera.layout(new JSONArray().put(box).toString());
    spec=LightCamera.obj("sound",true,"lanes",d.getJSONArray("lanes"),"layout",new JSONObject(),"geometry",LightCamera.obj("orientation",new JSONArray().put(turn)),"session",id,"geometryRevision",3,"fps",15,"codec","c2.android.avc.encoder","bps",500000,"w",turn%180==0?160:120,"h",turn%180==0?120:160,"sourceBox",box,"outputBox",box);
   }
   if(type.equals("applied")&&!applied){applied=true;
     camera.view.queueEvent(new Runnable(){
      final long start=SystemClock.elapsedRealtime();
      public void run(){
       if(camera.view==null)return;
       if(camera.view.valid[0]&&camera.view.lastStamp[0]>0){
        log("first preview before recording "+camera.view.lastStamp[0]);camera.movie352("start",spec.toString());
       }else if(SystemClock.elapsedRealtime()-start<30000){
        new Handler(Looper.getMainLooper()).postDelayed(()->{if(camera.view!=null)camera.view.queueEvent(this);},250);
       }else log("DONE preview timeout");
      }
     });}
   if(type.equals("warn")&&d.optString("text").contains("JPEG")){
    jpegReturned=true;if(ended)finish();
   }
   if(type.equals("record352")){
    if(d.getString("state").equals("idle")){log("DONE "+d);ended=true;if(!marked||jpegReturned)finish();else new Handler(Looper.getMainLooper()).postDelayed(this::finish,35000);return;}
    if(d.optLong("timeMs")>800&&!marked){marked=true;camera.movie352("frame",spec.toString());camera.movie352("jpeg",spec.toString());}
    if(d.optLong("timeMs")>7000&&(jpegReturned||d.optLong("timeMs")>35000)&&!stop){stop=true;camera.movie352("stop",spec.toString());}
   }
  }catch(Exception e){Log.e("RealCam352","failed",e);}
 }
 protected void onPause(){if(camera!=null)camera.stop(true);super.onPause();}
 protected void onDestroy(){if(camera!=null)camera.destroy();super.onDestroy();}
}
