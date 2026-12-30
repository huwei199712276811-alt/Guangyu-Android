package studio.lut.printlab;
import android.app.Activity;
import android.os.*;
import android.media.*;
import android.util.Log;
import java.nio.*;
import java.io.*;
public class Probe extends Activity{
 void nativeEvent(String type,Object data){}
 public void setBackgroundColor(int c){}
 public boolean performHapticFeedback(int i){return false;}
 public void post(Runnable r){runOnUiThread(r);}
 public void onCreate(Bundle state){
  super.onCreate(state);new Thread(()->{
   try{
    AacTiming355.prepareAsync();
    long deadline=SystemClock.elapsedRealtime()+75000;
    while(!AacTiming355.ready()&&SystemClock.elapsedRealtime()<deadline)Thread.sleep(20);
    File dir=getFilesDir();
    File src=new File(dir,"input.mp4");
    try(InputStream in=getAssets().open("flash.mp4")){java.nio.file.Files.copy(in,src.toPath());}
    MediaExtractor x=new MediaExtractor();x.setDataSource(src.toString());x.selectTrack(0);
    MotionRing354 ring=new MotionRing354(4000000);
    MediaFormat fmt=x.getTrackFormat(0);
    ByteBuffer data=ByteBuffer.allocate(1048576);
    while(x.getSampleTime()>=0){
     data.clear();int n=x.readSampleData(data,0);if(n<0)break;
     data.position(0);byte[] buf=new byte[n];data.get(buf);
     ring.offer(new MotionRing354.Unit(x.getSampleTime(),buf,x.getSampleFlags()&1),x.getSampleTime());x.advance();
    }
    x.release();
    java.util.List<MotionRing354.Unit> window=ring.window(1600000);
    long start=window.get(0).pts, end=window.get(window.size()-1).pts;
    if(start!=0||end!=3120000||window.size()!=79)throw new IOException("window "+start+" "+end);
    LiveSound354 job=new LiveSound354(null);
    job.origin=1000000000L;
    job.lo=6*96000;job.hi=12*96000;
    ByteBuffer pcm=ByteBuffer.wrap(job.pcm).order(ByteOrder.LITTLE_ENDIAN);
    for(int k:new int[]{8,40,73})
     for(int i=0;i<600;i++)pcm.putShort((7*96000+2*(k*1920+i))%job.pcm.length,(short)(i%48<24?14000:-14000));
    if(job.slice(8000000,14000000)!=null)throw new IOException("incomplete window");
    try{job.slice(6000000,8000000);throw new AssertionError("old data");}catch(IOException expected){}
    byte[] block=job.slice(8000000,8000000+end+40000);job.encode(block);
    for(byte b:block)if(b!=0)throw new IOException("not cleared");
    File video=new File(dir,"LiveA.mp4");MediaMuxer mux=new MediaMuxer(video.getPath(),0);
    try{
     int v=mux.addTrack(fmt),a=mux.addTrack(job.format);mux.start();int j=0;
     for(MotionRing354.Unit u:window){
      while(j<job.chunks.size()&&job.chunks.get(j).pts<u.pts)Live354.write(mux,a,job.chunks.get(j++),0);
      Live354.write(mux,v,u,start);
     }
     while(j<job.chunks.size())Live354.write(mux,a,job.chunks.get(j++),0);
     mux.stop();
    }finally{mux.release();}
    java.nio.file.Files.write(new File(dir,"live.json").toPath(),"{\"A\":{\"coverUs\":1600000}}".getBytes("UTF-8"));
    if(Live354.pack(dir)==null)throw new IOException("missing cover ignored");
    try(InputStream in=getAssets().open("cover.jpg")){java.nio.file.Files.copy(in,new File(dir,"merged.jpg").toPath());}
    if(Live354.pack(dir)!=null||Live354.pack(dir)!=null)throw new IOException("pack failed");
    Log.i("Motion357","DONE window="+window.size()+" priming="+job.priming+" audio="+job.chunks.size());
   }catch(Throwable t){Log.e("Motion357","failed",t);}
   finally{runOnUiThread(this::finish);}
  }).start();
 }
}
