package studio.lut.printlab;
import android.media.*;
import android.os.SystemClock;
import java.io.IOException;
import java.nio.*;
import java.util.*;
/** Foreground-only, explicitly requested sound. No temporary microphone files. */
final class LiveSound354 {
 final Live354 live;
 final AudioClock354 clock=new AudioClock354();
 final byte[] pcm=new byte[48000*8*2];
 volatile boolean closed;
 volatile AudioRecord mic;
 long lo,hi,origin;
 LiveSound354(Live354 job){live=job;}
 void begin(){new Thread(this::pump,"GY-live-mic").start();}
 void close(){
  closed=true;AudioRecord r=mic;
  if(r!=null)try{r.stop();}catch(RuntimeException ignored){}
 }
 void pump(){
  AudioRecord r=null;
  try{
   android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO);
   int min=AudioRecord.getMinBufferSize(48000,16,2);
   if(min<=0)throw new IOException("设备不支持单声道 48 kHz");
   r=new AudioRecord(MediaRecorder.AudioSource.CAMCORDER,48000,16,2,AudioClock354.bufferBytes(min));
   mic=r;
   if(closed||!live.active())return;
   r.startRecording();
   if(r.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING)throw new IOException("未启动");
   AudioTimestamp hw=new AudioTimestamp();byte[] block=new byte[2048];
   while(!closed&&live.active()){
    int n=r.read(block,0,block.length);if(closed)return;
    if(n<=0||(n&1)!=0)throw new IOException("读取失败 "+n);
    boolean valid=r.getTimestamp(hw,AudioTimestamp.TIMEBASE_BOOTTIME)==AudioRecord.SUCCESS;
    long gap=clock.push(SystemClock.elapsedRealtimeNanos(),n/2,valid?hw.framePosition:-1,hw.nanoTime,r.getBufferSizeInFrames());
    synchronized(this){
     origin=clock.base;hi=clock.position*2;
     if(gap>0)lo=hi-n;
     lo=Math.max(lo,hi-pcm.length);
     int k=(int)((hi-n)%pcm.length),take=Math.min(n,pcm.length-k);
     System.arraycopy(block,0,pcm,k,take);System.arraycopy(block,take,pcm,0,n-take);
    }
   }
  }catch(Exception ex){if(!closed)live.stop("实况录音异常 · "+ex.getMessage());}
  finally{mic=null;if(r!=null)r.release();synchronized(this){Arrays.fill(pcm,(byte)0);hi=lo=0;}}
 }
 synchronized boolean warm(){return hi-lo>=144000;}
 synchronized byte[] slice(long startUs,long endUs)throws IOException{
  long from=2*AudioClock354.frames(startUs*1000-origin),to=2*AudioClock354.frames(endUs*1000-origin);
  if(to>hi)return null;
  if(from<lo||to<=from)throw new IOException("麦克风缓存不完整");
  byte[] b=new byte[(int)(to-from)];
  int k=(int)(from%pcm.length),take=Math.min(b.length,pcm.length-k);
  System.arraycopy(pcm,k,b,0,take);System.arraycopy(pcm,0,b,take,b.length-take);return b;
 }
 MediaFormat format;
 int priming=-1;
 final List<MotionRing354.Unit> chunks=new ArrayList<>();
 void encode(byte[] b)throws Exception{
  MediaFormat f=MediaFormat.createAudioFormat("audio/mp4a-latm",48000,1);
  f.setInteger(MediaFormat.KEY_AAC_PROFILE,MediaCodecInfo.CodecProfileLevel.AACObjectLC);
  f.setInteger(MediaFormat.KEY_BIT_RATE,128000);
  MediaCodec c=MediaCodec.createEncoderByType("audio/mp4a-latm");
  try{
   AacTiming355 timing=new AacTiming355(c.getName());priming=timing.frames;
   c.configure(f,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);c.start();
   MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
   int pos=0,flush=Math.max(0,priming)*2;boolean sent=false;long deadline=SystemClock.elapsedRealtime()+30000;
   while(true){
    if(SystemClock.elapsedRealtime()>deadline)throw new IOException("实况声音编码超时");
    int k=sent?-1:c.dequeueInputBuffer(5000);
    if(k>=0){
     ByteBuffer dst=c.getInputBuffer(k);dst.clear();int n=Math.min(2048,Math.min(Math.max(0,b.length-pos),dst.remaining()&~1));
     if(pos<b.length)dst.put(b,pos,n);
     else{
      n=Math.min(2048,Math.min(flush,dst.remaining()&~1));
      for(int j=0;j<n;j+=2)dst.putShort((short)0);
      flush-=n;
     }
     sent=n==0;
     c.queueInputBuffer(k,0,n,AudioClock354.nanos(pos/2)/1000,sent?4:0);pos+=n;
    }
    k=c.dequeueOutputBuffer(info,5000);
    if(k==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){format=c.getOutputFormat();timing.prepare(format);}
    if(k<0)continue;
    long stamp=info.size>0&&(info.flags&2)==0?timing.next(info.presentationTimeUs,0):-1;
    if(stamp>=0&&stamp<AudioClock354.nanos(b.length/2)/1000){
     byte[] data=new byte[info.size];ByteBuffer src=c.getOutputBuffer(k);src.position(info.offset);src.get(data);
     chunks.add(new MotionRing354.Unit(stamp,data,info.flags&1));
    }
    c.releaseOutputBuffer(k,false);if((info.flags&4)!=0)break;
   }
   if(format==null||chunks.isEmpty())throw new IOException("缺少 AAC 轨道");
  }finally{c.release();Arrays.fill(b,(byte)0);}
 }
}
