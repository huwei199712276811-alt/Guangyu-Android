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
    ByteBuffer pcm=ByteBuffer.allocate(38400*2).order(ByteOrder.LITTLE_ENDIAN);
    for(int base:new int[]{9600,24960,36480})
     for(int i=0;i<600;i++)pcm.putShort(2*(base+i),(short)(i%48<24?14000:-14000));
    LiveSound354 job=new LiveSound354(null);
    job.encode(pcm.array());
    for(byte b:pcm.array())if(b!=0)throw new IOException("PCM still present");
    Log.i("GYliveAAC","priming "+job.priming+" chunks "+job.chunks.size()+" PCM scrubbed");
    File src=new File(getFilesDir(),"in.mp4");
    try(InputStream in=getAssets().open("flash.mp4");OutputStream dst=new FileOutputStream(src)){
     byte[] data=new byte[4096];int size;while((size=in.read(data))>0)dst.write(data,0,size);
    }
    MediaExtractor ex=new MediaExtractor();ex.setDataSource(src.toString());
    MediaMuxer mux=new MediaMuxer(new File(getFilesDir(),"marker.mp4").toString(),0);
    try{
     int i=0;while(!ex.getTrackFormat(i).getString("mime").startsWith("video/"))i++;
     ex.selectTrack(i);int v=mux.addTrack(ex.getTrackFormat(i)),a=mux.addTrack(job.format);
     mux.start();int j=0;ByteBuffer data=ByteBuffer.allocate(1048576);
     while(ex.getSampleTime()>=0){
      long t=ex.getSampleTime();
      while(j<job.chunks.size()&&job.chunks.get(j).pts<t)Live354.write(mux,a,job.chunks.get(j++),0);
      data.clear();int n=ex.readSampleData(data,0);if(n<0)break;
      MediaCodec.BufferInfo b=new MediaCodec.BufferInfo();b.set(0,n,t,ex.getSampleFlags()&1);
      mux.writeSampleData(v,data,b);ex.advance();
     }
     while(j<job.chunks.size())Live354.write(mux,a,job.chunks.get(j++),0);
     mux.stop();
    }finally{mux.release();ex.release();}
    Log.i("GYliveAAC","DONE");
   }catch(Throwable e){Log.e("GYliveAAC","failure",e);}
   finally{runOnUiThread(this::finish);}
  }).start();
 }
}
