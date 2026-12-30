from pathlib import Path
d=Path('tests/364/before')
def edit(name,changes):
 p=Path('java')/(name+'.java')
 s=(d/p.name).read_text()
 for a,b in changes:
  assert s.count(a)==1,a
  s=s.replace(a,b)
 p.write_text(s)
edit('MotionRing354', [(' final int budget;', ''' // A single shutter may outlive the rolling buffer during JPEG/RAW writes.
 // Keep encoded units by reference only. A different JPEG stamp forces a new lookup.
 static final class Pin {
  private long stamp;
  private List<Unit> pinned;
  List<Unit> get(MotionRing354 ring,long exposureNs){
   if(exposureNs<=0)throw new IllegalArgumentException("缺少曝光时间");
   if(pinned==null||stamp!=exposureNs){
    pinned=null;stamp=exposureNs;
    List<Unit> frames=ring.window(exposureNs/1000);
    if(frames!=null)pinned=Collections.unmodifiableList(frames);
   }
   return pinned;
  }
 }
 final int budget;''')])
edit('LightCamera', [
 ('l.total=t;l.result=l.actual(t);l.match();', '''l.total=t;l.result=l.actual(t);
      Long sensor=l.result.get(CaptureResult.SENSOR_TIMESTAMP);
      if(sensor!=null&&sensor>0)g.exposureNs[l.index]=sensor;
      l.match();'''),
 ('final long[] clock=new long[4];','final long[] clock=new long[4],exposureNs=new long[4];')])
edit('Live354',[
 (' LightCamera.Group shot;', ''' LightCamera.Group shot;
 private MotionRing354.Pin[] pins;
 private byte[] pinnedSound;
 private long audioExposure;
 private void forget(){
  pins=null;pinnedSound=null;audioExposure=0;
 }'''),
 ('  shot=g;until=', '''  forget();pins=new MotionRing354.Pin[tracks.length];
  for(int k=0;k<pins.length;k++)pins[k]=new MotionRing354.Pin();
  shot=g;until='''),
 ('    if(shot.done)freeze(shot);','    freeze(shot);'),
 ('}catch(Exception e){shot=null;warm=false;', '}catch(Exception e){forget();shot=null;warm=false;'),
 ('''  ArrayList<List<MotionRing354.Unit>> windows=new ArrayList<>();byte[] audio=null;
  for(Track t:tracks){
   if(g.clock[t.index]<=0)throw new IOException("缺少真实曝光时间");
   List<MotionRing354.Unit> units=t.ring.window(g.clock[t.index]/1000);if(units==null)return;
   windows.add(units);
   if(sound!=null&&t==tracks[tracks.length-1]){
    audio=sound.slice(units.get(0).pts,units.get(units.size()-1).pts+1000000/fps);if(audio==null)return;
   }
  }
  byte[] pcm=audio;writing=true;shot=null;warm=false;status("saving","实况写入中");''','''  // Camera callbacks and check() are serialized on the owner's background handler.
  // Pin each lane as soon as post-roll is complete, even if another lane is still waiting.
  ArrayList<List<MotionRing354.Unit>> windows=new ArrayList<>();
  for(int k=0;k<tracks.length;k++){
   Track t=tracks[k];
   long stamp=g.clock[t.index]>0?g.clock[t.index]:g.exposureNs[t.index];
   if(g.done&&(g.clock[t.index]<=0||g.photo[t.index]==null))throw new IOException("未取得对应的静态原片");
   if(stamp<=0)continue;
   List<MotionRing354.Unit> units;
   try{units=pins[k].get(t.ring,stamp);}
   catch(IllegalStateException stale){
    if(g.clock[t.index]<=0)continue;
    throw stale;
   }
   if(units==null)continue;
   windows.add(units);
   if(sound!=null&&k==tracks.length-1&&(pinnedSound==null||audioExposure!=stamp)){
    pinnedSound=null;
    try{
     pinnedSound=sound.slice(units.get(0).pts,units.get(units.size()-1).pts+1000000/fps);
    }catch(IOException stale){
     if(g.clock[t.index]>0)throw stale;
    }
    audioExposure=stamp;
   }
  }
  if(!g.done||windows.size()!=tracks.length||sound!=null&&pinnedSound==null||!active())return;
  byte[] pcm=pinnedSound;forget();writing=true;shot=null;warm=false;status("saving","实况写入中");''')])
