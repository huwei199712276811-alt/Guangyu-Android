from pathlib import Path
p=Path('java/LightCamera.java')
s=Path("tests/366/before/LightCamera.java").read_text()
i=s.index('    bg.postDelayed(()->{\n     if(group!=g||g.done)return;')
j=s.index('   }else bg.postDelayed(',i)
s=s[:i]+'''    bg.postDelayed(()->g.snapshotDeadline(false),30000);
'''+s[j:]
s=s.replace('   final CaptureResult t=result;final JSONObject m=metadata','   if(jpeg!=null)g.writes[index].begin();\n   final CaptureResult t=result;final JSONObject m=metadata')
s=s.replace('     bg.post(()->g.saved(index,m,time));','''     if(g.snapshot)bg.postAtFrontOfQueue(()->g.saved(index,m,time));
     else bg.post(()->g.saved(index,m,time));''')
s=s.replace('  Group(Rig rig,JSONObject recipe)throws Exception{','''  final boolean snapshot;
  final SnapshotWrite366[] writes=new SnapshotWrite366[4];
  void snapshotDeadline(boolean finalCheck){
   if(r.group!=this||done)return;
   boolean waiting=false;
   for(Lane lane:r.lanes){
    int i=lane.index;
    if(photo[i]==null&&!failed[i]){
     if(writes[i].defer(finalCheck)){waiting=true;continue;}
     writes[i].expire();
     error(i,info.has("captureCallbackMs"+i)?"JPEG 图像或写入超时":"JPEG 请求超时");
    }
    if(lane.capture==this)lane.clear();
   }
   if(waiting&&!done)bg.postDelayed(()->snapshotDeadline(true),SnapshotWrite366.GRACE_MS);
  }
  Group(Rig rig,JSONObject recipe)throws Exception{
   snapshot=recipe.has("videoSnapshot352");
   for(int i=0;i<writes.length;i++)writes[i]=new SnapshotWrite366();''')
s=s.replace('   photo[i]=m;clock[i]=stamp;', '''   boolean recovered=false;
   if(snapshot){
    if(photo[i]!=null)return;
    if(done||failed[i]){
     // The result belongs to this group, even if a different shot now owns the rig.
     if(!writes[i].recover(exposureNs[i],stamp,m.optLong("sensorNs",-1),
           m.optLong("bytes",0),file(i,"jpg").length(),m.optInt("width"),m.optInt("height")))return;
     failed[i]=false;recovered=true;
     try{info.put("previousError"+i,info.remove("error"+i)).put("lateJpeg"+i,true);}catch(JSONException ignored){}
    }
   }
   photo[i]=m;clock[i]=stamp;
   if(recovered&&done){
    try{
     info.put(String.valueOf("ABCD".charAt(i)),m).put("saveMs"+i,SystemClock.elapsedRealtime()-started);
     for(Lane lane:r.lanes)if(failed[lane.index]||photo[lane.index]==null){persist();return;}
     info.put("complete",true).put("elapsedMs",SystemClock.elapsedRealtime()-started);
     persist(true);
    }catch(JSONException ignored){}
    return;
   }''')
s+='''
// Access only on the camera handler. A deadline cannot promote an unreceived JPEG.
final class SnapshotWrite366 {
 static final long GRACE_MS=10000L;
 private boolean matched,expired,accepted;
 void begin(){if(!expired)matched=true;}
 boolean defer(boolean finalCheck){return matched&&!expired&&!finalCheck;}
 void expire(){expired=true;}
 boolean recover(long exposure,long jpeg,long sensor,long bytes,long written,int width,int height){
  if(!matched||!expired||accepted||exposure<=0||jpeg!=exposure||sensor!=jpeg||
     bytes<=0||bytes!=written||width<=0||height<=0)return false;
  accepted=true;
  return true;
 }
}
'''
p.write_text(s)
