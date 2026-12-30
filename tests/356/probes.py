from pathlib import Path
import subprocess
root=Path('tests/353/manual')
for typ in ['manual-probe','live']:
 d=Path('tests/356')/typ
 v=(root/'Probe.java').read_text()
 v=v.replace('if(type.equals("status"))log','if(type.equals("status")&&((JSONObject)data).optJSONObject("meta")!=null&&((JSONObject)data).optJSONObject("meta").optLong("frameNumber")%30==0)log')
 m=(root/'AndroidManifest.xml').read_text()
 if typ=='manual-probe':
  v=v.replace('applied=true;camera.movie352("start",spec.toString());','''applied=true;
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
     });''')
 else:
  m=m.replace('example.manualcam353','example.live356')
  v=v[:v.index('   if(type.equals("applied")')].replace('RealCam352','GYlive356').replace('250000000','200000000')+'''   if(type.equals("applied")&&!applied){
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
'''
 (d/'Probe.java').write_text(v);(d/'AndroidManifest.xml').write_text(m)
 script=(root/'build.sh').read_text().replace('tests/353/manual',str(d))
 if typ=='live':script=script.replace('build/manual353','build/live353')
 subprocess.run(['bash'],input=script,text=True,check=True)
s=Path('tests/354/avd.sh').read_text().replace('else tag=RealCam352;', 'elif [ "$name" = live ];then tag=GYlive356;app=example.live356;else tag=RealCam352;').replace('>"$out/events.log"', '>"$out/tmp.log";mv "$out/tmp.log" "$out/events.log"')
Path('tests/356/avd.sh').write_text(s)
