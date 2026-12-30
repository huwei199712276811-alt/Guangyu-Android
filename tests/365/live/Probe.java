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
 static void log(String text){Log.i("GYlive356",text);}
 void nativeEvent(String type,Object data){
  try{
   if(type.equals("status")&&((JSONObject)data).optJSONObject("meta")!=null&&((JSONObject)data).optJSONObject("meta").optLong("frameNumber")%30==0)log("actual "+((JSONObject)data).optJSONObject("meta"));if(type.equals("meter")||type.equals("status")||type.equals("bins")||type.equals("level"))return;
   JSONObject d=(JSONObject)data;
   log(type+" "+d.toString().substring(0,Math.min(200,d.toString().length())));
   if(type.equals("matrix")){
    JSONObject lens=d.getJSONArray("camera").getJSONObject(0);
    JSONArray sizes=lens.getJSONArray("jpeg");Object size=sizes.get(0);
    for(int i=0;i<sizes.length();i++)if(sizes.getString(i).equals("640x480"))size=sizes.get(i);
    camera.configure(new JSONArray().put(LightCamera.obj("id",lens.getString("id"),"size",size,"stream352","160x120","settings",LightCamera.obj("pro",true,"iso",100,"ns",200000000))).toString());
   }
   if(type.equals("ready")){
    JSONObject l=d.getJSONArray("lanes").getJSONObject(0);id=d.getLong("session");
    byte[] cube=new byte[33*33*33*4];
    for(int k=0;k<cube.length;k+=4){int i=k/4;cube[k]=(byte)(i%33*255/32);cube[k+1]=(byte)((32-i/33%33)*255/32);cube[k+2]=(byte)(i/1089*255/32);cube[k+3]=-1;}
    camera.grade(0,Base64.encodeToString(cube,Base64.NO_WRAP));
    int turn=l.getInt("turn");JSONArray box=new JSONArray("[0,0,0,1,1,0,0,1,1,0,0,0,0,1,0,0,0,3,0,0,0,0,0]").put(9,turn/90);
    camera.layout(new JSONArray().put(box).toString());
    spec=LightCamera.obj("lanes",d.getJSONArray("lanes"),"layout",new JSONObject(),"geometry",LightCamera.obj("orientation",new JSONArray().put(turn)),"session",id,"geometryRevision",3,"fps",15,"codec","c2.android.avc.encoder","bps",500000,"w",turn%180==0?160:120,"h",turn%180==0?120:160,"sourceBox",box,"outputBox",box);
   }
   if(type.equals("applied")&&!applied){
    applied=true;spec.put("serial",1).put("live354",false).put("liveSerial354",1).put("outputBoxes",new JSONArray().put(spec.getJSONArray("outputBox")));
    camera.live354(spec.toString());
    new Handler(Looper.getMainLooper()).postDelayed(()->{if(!marked){log("buffer not ready at 25s; testing static fallback");trigger();}},25000);
    new Handler(Looper.getMainLooper()).postDelayed(()->{if(!ended){log("DONE timeout");finish();}},100000);
   }
   if(type.equals("live354")&&d.optString("state").equals("ready")&&!marked){spec.put("live354",true);trigger();}
   if(type.equals("saved")){
    String key=d.getString("captureGroupId");
    java.io.File dir=new java.io.File(getFilesDir(),"capture344/"+key);
    byte[] bytes=java.nio.file.Files.readAllBytes(new java.io.File(dir,"A.jpg").toPath());
    boolean ok=camera.merge347(key,"",-2,0);
    for(int i=0;i<bytes.length;i+=49152)
     ok&=camera.merge347(key,Base64.encodeToString(bytes,i,Math.min(49152,bytes.length-i),Base64.NO_WRAP),0,0);
    JSONObject a=d.getJSONObject("A");ok&=camera.merge347(key,"",a.getInt("width"),a.getInt("height"));
    log("cover from actual sensor JPEG via merge347="+ok);
    new Handler(Looper.getMainLooper()).postDelayed(()->{
     log("DONE motion="+new java.io.File(dir,"MotionA.MP.jpg").isFile()+" static="+new java.io.File(dir,"A.jpg").isFile());
     ended=true;finish();
    },16000);
   }
  }catch(Exception e){Log.e("GYlive356","failed",e);}
 }
 void trigger(){marked=true;camera.shoot(spec.toString());}
 protected void onPause(){if(camera!=null)camera.stop(true);super.onPause();}
 protected void onDestroy(){if(camera!=null)camera.destroy();super.onDestroy();}
}
