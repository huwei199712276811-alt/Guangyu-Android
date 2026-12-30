package studio.lut.printlab;
import android.app.Activity;
import android.os.Bundle;
import android.util.Log;
import android.widget.FrameLayout;
import java.io.*;
import java.nio.file.Files;
import org.json.*;
public class Probe extends Activity {
 LightCamera camera;
 int checks;
 void ok(boolean b){checks++;if(!b)throw new AssertionError("case "+checks);}
 public void setBackgroundColor(int color){}
 public boolean performHapticFeedback(int x){return false;}
 public void post(Runnable r){runOnUiThread(r);}
 void nativeEvent(String type,Object value){Log.i("GY366",type+" "+value);}
 public void onCreate(Bundle b){
  super.onCreate(b);FrameLayout root=new FrameLayout(this);setContentView(root);
  camera=new LightCamera(this,this,root);camera.pose=0;
  camera.bg.post(()->{try{runCases();}catch(Throwable t){Log.e("GY366","FAIL in test",t);}});
 }
 long ts=1230836682963L;
 LightCamera.Group prepare(LightCamera.Rig rig)throws Exception{
  LightCamera.Group g=camera.new Group(rig,LightCamera.obj("layout",new JSONObject(),"videoSnapshot352","replay"));
  for(LightCamera.Lane l:rig.lanes){l.capture=g;g.exposureNs[l.index]=ts;}
  return rig.group=g;
 }
 void send(LightCamera.Group g,int i,long stamp)throws Exception{
  File f=g.file(i,"jpg");
  if(!f.exists())Files.copy(new File(getFilesDir(),"input.jpg").toPath(),f.toPath());
  ok(f.length()==6491);
  g.saved(i,LightCamera.obj("width",640,"height",480,"bytes",6491,"jpegNs",String.valueOf(stamp),"sensorNs",String.valueOf(ts),"jpeg",f.getName()),stamp);
 }
 JSONObject read(LightCamera.Group g)throws Exception{
  return new JSONObject(new String(Files.readAllBytes(new File(g.folder,"meta.json").toPath()),"UTF-8"));
 }
 void runCases()throws Exception{
  LightCamera.Rig r=camera.new Rig(0);r.lanes.add(camera.new Lane(r,0));
  LightCamera.Group a=prepare(r);a.writes[0].begin();a.snapshotDeadline(false);
  ok(!a.done&&r.group==a);send(a,0,ts);ok(a.done&&a.info.getBoolean("complete"));
  LightCamera.Group b=prepare(r);b.writes[0].begin();b.snapshotDeadline(false);b.snapshotDeadline(true);
  ok(b.done&&!b.info.getBoolean("complete"));
  LightCamera.Group c=prepare(r);
  send(b,0,ts+1);ok(!b.info.getBoolean("complete"));send(b,0,ts);
  ok(b.info.getBoolean("complete")&&b.info.getBoolean("lateJpeg0")&&b.info.has("previousError0")&&!b.info.has("error0"));
  ok(r.group==c&&r.lanes.get(0).capture==c);c.snapshotDeadline(false);ok(c.done&&!c.info.getBoolean("complete"));
  r.lanes.add(camera.new Lane(r,1));LightCamera.Group two=prepare(r);
  two.writes[0].begin();two.writes[1].begin();two.snapshotDeadline(true);
  send(two,1,ts);ok(!two.info.getBoolean("complete"));send(two,0,ts);ok(two.info.getBoolean("complete"));
  LightCamera.Group partial=prepare(r);partial.writes[0].begin();partial.snapshotDeadline(true);
  send(partial,0,ts);ok(!partial.info.getBoolean("complete"));
  camera.storage.execute(()->{try{
   ok(read(a).getBoolean("complete"));ok(read(b).getBoolean("complete"));ok(!read(c).getBoolean("complete"));
   ok(read(two).getBoolean("complete"));ok(!read(partial).getBoolean("complete"));
   Log.i("GY366","PASS "+checks+" checks / Android AtomicFile / synthetic callbacks with AV365 JPEG");
  }catch(Throwable t){Log.e("GY366","FAIL storage",t);}});
 }
 protected void onDestroy(){camera.destroy();super.onDestroy();}
}
