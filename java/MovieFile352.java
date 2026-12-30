package studio.lut.printlab;
import android.media.*;
import java.io.*;
import java.util.*;
import java.nio.*;
import org.json.*;

/** A single video and optional AAC stream. The output name is published only after muxer.stop. */
final class MovieFile352 implements SurfaceEncoder352.Output {
 interface Listener { void closed(MovieFile352 track,String failure); }
 private final Listener listener;
 private final File temp;
 final File file;
 final boolean sound;
 private final MediaMuxer mux;
 private int video=-1,audio=-1;
 private boolean started,ended;
 private long zero=-1,queuedBytes;
 private int frames,keys,packets;
 private volatile long micEpoch,oldestMicNs;
 boolean coversStart(long epoch){return !sound||AudioClock354.covers(oldestMicNs,epoch);}
 private volatile long lastSourceUs=-1;
 private volatile int frameRate;
 private final java.util.concurrent.CountDownLatch recording=new java.util.concurrent.CountDownLatch(1);
 private long vLast=-1,aLast=-1,aFirst=-1;
 private volatile boolean stop;
 private volatile String problem;
 private AudioRecord recorder;
 private MediaCodec aac;
 private AacTiming355 timing;
 private Thread reader;
 private String format;
 private final ArrayList<Packet> early=new ArrayList<>();
 private static final class Packet {
  final byte[] data;final boolean image;final int flags;final long pts;
  Packet(boolean v,ByteBuffer b,long stamp,int f){
   image=v;flags=f;pts=stamp;data=new byte[b.remaining()];b.get(data);
  }
 }
 MovieFile352(File path,boolean enable,Listener cb)throws IOException{
  file=path;temp=new File(file+".pending");sound=enable;listener=cb;
  pcm=new PcmSpool362(path.getParentFile(),MEMORY_BLOCKS,SPILL_BLOCKS);
  if(temp.exists()||file.exists())throw new IOException("拒绝覆盖已存在的视频");
  mux=new MediaMuxer(temp.getPath(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
  if(enable)try{
   int min=AudioRecord.getMinBufferSize(48000,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
   if(min<=0)throw new IOException("未提供 48 kHz 录音");
   recorder=new AudioRecord(MediaRecorder.AudioSource.CAMCORDER,48000,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,AudioClock354.bufferBytes(min));
   if(recorder.getState()!=AudioRecord.STATE_INITIALIZED)throw new IOException("录音初始化失败");
   MediaFormat f=MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC,48000,1);
   f.setInteger(MediaFormat.KEY_BIT_RATE,128000);
   f.setInteger(MediaFormat.KEY_AAC_PROFILE,MediaCodecInfo.CodecProfileLevel.AACObjectLC);
   aac=MediaCodec.createEncoderByType(f.getString(MediaFormat.KEY_MIME));timing=new AacTiming355(aac.getName());aac.configure(f,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);aac.start();
  }catch(Exception e){releaseMic();mux.release();temp.delete();throw new IOException("无法启用麦克风或 AAC",e);}
 }
 private void releaseMic(){
  if(recorder!=null)try{recorder.release();}catch(Exception ignored){}
  if(aac!=null){try{aac.stop();}catch(Exception ignored){}try{aac.release();}catch(Exception ignored){}}
 }
 void warmAudio()throws IOException,InterruptedException{
  if(!sound)return;
  beginAudio(0L);
  if(!recording.await(4,java.util.concurrent.TimeUnit.SECONDS)||problem!=null||stop)throw new IOException(problem==null?"麦克风未就绪":problem);
 }
 void videoTime(long stampUs,int fps){lastSourceUs=stampUs;frameRate=fps;}
 synchronized void beginAudio(long epoch){
  if(!sound||stop)return;
  micEpoch=epoch;if(reader!=null)return;
  reader=new Thread(this::pump,"GY-AAC");reader.start();
 }
 synchronized void stopAudio(){
  stop=true;
  if(recorder!=null)try{recorder.stop();}catch(RuntimeException ignored){}
 }
 // 750 full blocks stay in RAM. Slow codecs may spill up to 8192 more.
 private static final int MEMORY_BLOCKS=(32*48000+2047)/2048;
 private static final int SPILL_BLOCKS=8192,PCM_LIMIT=MEMORY_BLOCKS+SPILL_BLOCKS;
 private final PcmSpool362 pcm;
 boolean backlogged(){return sound&&pcm.size()>=48;}
 private int pcmPeak,largestWrite;
 String audioProblem(){return problem;}
 private volatile boolean inputDone;
 private volatile long audioStartUs;
 private int gaps;
 private long peakIntervalUs,intervalWarnings;
 private boolean hwAnchor,signal;
 private final PcmSignal367 inputSignal=new PcmSignal367();
 private final AudioClock354 clock=new AudioClock354();
 private int captureGaps;
 private long gapFrames,sourceFrames;
 static final class Block{
  final long sample; final byte[] data;
  Block(long t,byte[] d){sample=t;data=d;}
 }
 private void offer(byte[] bytes)throws IOException{
  if(!pcm.offer(bytes))throw new IOException("音频队列超限");
  pcmPeak=Math.max(pcmPeak,pcm.size());
 }
 private void hole(long size)throws IOException{
  if(size<=0)return;
  if(size>384000)throw new IOException("录音中断超过 8 秒");
  inputSignal.breakRun();captureGaps++;
  while(size>0){int n=(int)Math.min(2048,size);offer(new byte[n*2]);size-=n;gapFrames+=n;}
 }
 private final ArrayDeque<Packet> futureAudio=new ArrayDeque<>();
 // Microphone and codec can run ahead of a delayed image. Commit only AAC packets
 // covered by a video frame that has actually arrived from the encoder.
 private void commitAudio() throws IOException{
  long boundary=vLast+1000000L/Math.max(1,frameRate);
  while(vLast>=0&&!futureAudio.isEmpty()&&futureAudio.peekFirst().pts<boundary){
   Packet p=futureAudio.removeFirst();
   if(aFirst<0)aFirst=p.pts;else if(p.pts-aLast>43000)gaps++;
   aLast=p.pts;
   put(false,ByteBuffer.wrap(p.data),p.pts,p.flags);
  }
 }
 private void capture(){
  try{
   android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO);
   synchronized(this){
    if(stop)return;recorder.startRecording();
    if(recorder.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING)throw new IOException("麦克风未启动");
   }
   AudioTimestamp hw=new AudioTimestamp();ArrayDeque<Block> recent=new ArrayDeque<>();
   int capacity=recorder.getBufferSizeInFrames();long next=-1;
   while(!stop){
    byte[] bytes=new byte[4096];int n=recorder.read(bytes,0,bytes.length,AudioRecord.READ_BLOCKING);
    if(n<=0||(n&1)!=0){if(stop)break;throw new IOException("录音读取异常 "+n);}
    boolean ok=recorder.getTimestamp(hw,AudioTimestamp.TIMEBASE_MONOTONIC)==AudioRecord.SUCCESS;
    clock.push(System.nanoTime(),n/2,ok?hw.framePosition:-1,hw.nanoTime,capacity);
    hwAnchor=clock.anchors>0;
    recent.addLast(new Block(clock.position-n/2,n==bytes.length?bytes:Arrays.copyOf(bytes,n)));
    while(recent.size()>1&&(clock.position-recent.peekFirst().sample>96000||recent.size()>128))recent.removeFirst();
    oldestMicNs=clock.base+AudioClock354.nanos(recent.getFirst().sample);
    recording.countDown();
    long origin=micEpoch;if(origin==0)continue;
    long zeroFrame=AudioClock354.frames(origin-clock.base);
    while(!recent.isEmpty()){
     Block v=recent.removeFirst();long begin=v.sample-zeroFrame;
     int skip=(int)Math.min(v.data.length/2,Math.max(0,-begin));if(skip*2==v.data.length)continue;
     begin+=skip;
     if(next<0){audioStartUs=AudioClock354.nanos(begin)/1000;next=begin;}
     hole(begin-next);
     byte[] data=skip==0?v.data:Arrays.copyOfRange(v.data,skip*2,v.data.length);
     offer(data);
     // Measure accepted, trimmed microphone samples only, excluding padding and synthetic gaps.
     inputSignal.push(data);signal=inputSignal.peak>0;sourceFrames+=data.length/2;next=begin+data.length/2;
    }
   }
  }catch(Exception ex){problem="录音中断 · "+ex;}
  finally{inputDone=true;recording.countDown();}
 }
 private void pump(){
  Thread source=new Thread(this::capture,"GY-PCM");
  source.start();
  try{
   // Favor codec delivery over UI work, below the microphone thread.
   try{android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_MORE_FAVORABLE);}catch(SecurityException ignored){}
   long samples=0,limit=0,inactive=0;
   MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
   boolean eos=false;
   int drainFrames=Math.max(0,timing.frames);
   long sourceEnd=Long.MAX_VALUE;
   byte[] chunk=null;int offset=0;
   while(true){
    if(stop&&limit==0){long now=System.nanoTime();limit=now+Math.min(600L,120L+pcm.size()/3L)*1000000000L;inactive=now+15000000000L;}
    if(limit!=0&&System.nanoTime()>Math.min(limit,inactive))throw new IOException("音轨结束超时");
    if(!eos){
     if(chunk==null){chunk=pcm.poll(5);offset=0;}
     if(chunk!=null||inputDone&&pcm.isEmpty()){
      int n=aac.dequeueInputBuffer(5000);
      if(n>=0){
       ByteBuffer b=aac.getInputBuffer(n);b.clear();
       long pts=audioStartUs+samples*1000000L/48000;
       int size=chunk==null?0:Math.min(chunk.length-offset,b.capacity())&~1;
       if(stop&&lastSourceUs>=0){
        long remain=lastSourceUs+1000000L/Math.max(1,frameRate)-pts;
        size=(int)Math.min(size,Math.max(0,remain*48000/1000000)*2);
       }
       if(size==0){
        // Flush encoder lookahead, never extend the recorded sample timeline.
        if(sourceEnd==Long.MAX_VALUE)sourceEnd=pts;
        int pad=Math.min(b.capacity()/2,drainFrames);
        for(int j=0;j<pad;j++)b.putShort((short)0);
        drainFrames-=pad;size=pad*2;eos=pad==0;
       }
       else{
        b.put(chunk,offset,size);offset+=size;
        if(offset==chunk.length)chunk=null;
        // Amortize binder trips under load without waiting for another block.
        int budget=Math.min(16384,b.capacity()&~1);
        if(stop&&lastSourceUs>=0){
         long left=lastSourceUs+1000000L/Math.max(1,frameRate)-pts;
         budget=(int)Math.min(budget,Math.max(0,left*48000/1000000)*2);
        }
        while(size<budget){
         if(chunk==null){chunk=pcm.poll();offset=0;if(chunk==null)break;}
         int take=Math.min(budget-size,chunk.length-offset);
         b.put(chunk,offset,take);size+=take;offset+=take;
         if(offset==chunk.length)chunk=null;
        }
        largestWrite=Math.max(largestWrite,size/2);
       }
       aac.queueInputBuffer(n,0,size,pts,eos?MediaCodec.BUFFER_FLAG_END_OF_STREAM:0);
       samples+=size/2;
      }
     }
    }
    // Drain all available output before reading again, including both AAC units per 4096-byte input.
    while(true){
     int n=aac.dequeueOutputBuffer(info,eos?5000:0);
     if(n==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){MediaFormat output=aac.getOutputFormat();timing.prepare(output);add(false,output);continue;}
     if(n<0)break;
     if(limit!=0)inactive=System.nanoTime()+15000000000L;
     try{
      if(info.size>0&&(info.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
       long corrected=timing.next(info.presentationTimeUs,audioStartUs);
       // A padded buffer can still carry EOS.
       if(corrected>=0&&corrected<sourceEnd&&(!stop||lastSourceUs<0||corrected<=lastSourceUs+1000000L/Math.max(1,frameRate))){
        ByteBuffer buf=aac.getOutputBuffer(n);buf.position(info.offset);buf.limit(info.offset+info.size);
        enqueue(false,buf,corrected,info.flags);
       }
      }
      if((info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)return;
     }finally{aac.releaseOutputBuffer(n,false);}
    }
   }
  }catch(Exception e){problem="录音中断 · "+e;}finally{stopAudio();try{source.join(1000);}catch(InterruptedException ex){Thread.currentThread().interrupt();}recording.countDown();}
 }
 public void format(MediaFormat f)throws Exception{format=f.toString();add(true,f);}
 private synchronized void add(boolean image,MediaFormat f)throws IOException{
  if(started||ended)throw new IOException("编码格式中途变化");
  if(image)video=mux.addTrack(f);else audio=mux.addTrack(f);
  if(video<0||sound&&audio<0)return;
  mux.start();started=true;
  for(Packet p:early)put(p.image,ByteBuffer.wrap(p.data),p.pts,p.flags);
  early.clear();commitAudio();
 }
 public void sample(ByteBuffer data,MediaCodec.BufferInfo m)throws Exception{
  // The session stops at a common frame boundary. Drain already submitted
  // video in both encoders, even if the microphone has just failed.
  if(zero<0){if((m.flags&MediaCodec.BUFFER_FLAG_KEY_FRAME)==0)return;zero=m.presentationTimeUs;}
  enqueue(true,data,m.presentationTimeUs-zero,m.flags);
 }
 private synchronized void enqueue(boolean image,ByteBuffer b,long pts,int flags)throws IOException{
  if(ended||pts<0||pts<=(image?vLast:aLast))throw new IOException("流已关闭或时间戳未递增");
  if(!image){
   if(futureAudio.size()>=640||!futureAudio.isEmpty()&&pts<=futureAudio.peekLast().pts)throw new IOException("音频等待视频超限或时间戳异常");
   futureAudio.addLast(new Packet(false,b,pts,flags));if(started)commitAudio();return;
  }
  if(vLast>=0){
   long delta=pts-vLast;peakIntervalUs=Math.max(peakIntervalUs,delta);
   if(frameRate>0&&delta>1500000L/frameRate)intervalWarnings++;
  }
  vLast=pts;
  if(!started){
   queuedBytes+=b.remaining();if(queuedBytes>16*1024*1024||early.size()>=256)throw new IOException("未收到完整的轨道格式");
   early.add(new Packet(image,b,pts,flags));return;
  }
  put(image,b,pts,flags);commitAudio();
 }
 private void put(boolean image,ByteBuffer b,long pts,int flags)throws IOException{
  if((frames+packets)%64==0&&temp.getParentFile().getUsableSpace()<33554432L)throw new IOException("可用空间不足");
  MediaCodec.BufferInfo m=new MediaCodec.BufferInfo();m.set(b.position(),b.remaining(),pts,flags);
  mux.writeSampleData(image?video:audio,b,m);
  if(image){frames++;if((flags&MediaCodec.BUFFER_FLAG_KEY_FRAME)!=0)keys++;}else packets++;
 }
 public void end(String error){
  stopAudio();
  if(reader!=null)try{reader.join(602000);if(reader.isAlive())error="音频编码超时";}catch(InterruptedException e){Thread.currentThread().interrupt();error="封装中断";}
  boolean closed=false;
  synchronized(this){
   if(ended)return;ended=true;
   if(started)try{
    if(frames>0&&frameRate>0){
     // Explicit terminal duration avoids stretching the last frame after irregular camera delivery.
     MediaCodec.BufferInfo end=new MediaCodec.BufferInfo();
     end.set(0,0,vLast+1000000L/frameRate,MediaCodec.BUFFER_FLAG_END_OF_STREAM);
     mux.writeSampleData(video,ByteBuffer.allocateDirect(1),end);
    }
    mux.stop();closed=true;}catch(RuntimeException ex){error="视频容器写入失败";}
   try{mux.release();}catch(RuntimeException ignored){}
  }
  try{pcm.close();}catch(IOException ex){if(error==null)error="释放录音缓存失败";}
  releaseMic();if(error==null)error=problem;
  if(!closed||frames<2||keys==0||sound&&packets==0){if(error==null)error="媒体数据不足";temp.delete();}
  else if(!temp.renameTo(file))error="视频提交失败";
  else if(error==null&&sound&&captureGaps>0)error="已保留视频，录音输入有缺口，采集期间静音补位 "+gapFrames/48+" ms";
  else if(error==null&&sound&&!signal)error="录音输入全静音";
  else if(error==null&&sound&&(gaps>0||aFirst>150000||Math.abs(endDelta())>50000))error="已保留片段，音视频首尾偏差超限，请核对同步";
  else if(error==null&&sound&&timing.frames<0)error="已保存，尚未测得本机 AAC 编码延迟，请核对同步";
  listener.closed(this,error);
 }
 private long endDelta(){return aLast+1024000000L/48000-vLast-1000000L/Math.max(1,frameRate);}
 JSONObject report()throws JSONException{
  return new JSONObject().put("file",file.getName()).put("frames",frames).put("bytes",file.length()).put("keyframes",keys).put("audioPackets",packets).put("audioGaps",gaps).put("aacPrimingFrames",timing==null?null:timing.frames)
   .put("hardwareAudioAnchor",hwAnchor).put("audioClockReads",clock.anchors).put("audioTimestampFallbacks",clock.invalid)
   .put("pcmPeakBlocks",pcmPeak).put("pcmLimitBlocks",PCM_LIMIT).put("pcmRamBlocks",MEMORY_BLOCKS).put("pcmSpilledBlocks",pcm.spillCount()).put("largestAudioWriteFrames",largestWrite).put("audioCaptureGaps",captureGaps).put("audioMissingFrames",gapFrames).put("sourcePcmFrames",sourceFrames)
   .put("inputZeroFrames",inputSignal.zeros).put("inputMaxZeroFrames",inputSignal.longest)
   .put("inputPeak16",inputSignal.peak).put("inputRate",48000)
   .put("nonzeroInput",signal).put("audioEndDeltaUs",sound&&packets>0?endDelta():null).put("clockMaxLagUs",AudioClock354.nanos(clock.peak)/1000).put("maxFrameIntervalUs",peakIntervalUs).put("intervalsOver1p5",intervalWarnings).put("targetFps",frameRate).put("format",format).put("firstTimeUs",Long.toString(zero)).put("lastUs",vLast).put("audioFirstUs",aFirst).put("audioLastUs",aLast).put("fps",vLast<=0?0:(frames-1)*1e6/vLast);
 }
}

/** Single producer, single consumer. PCM stays in memory until overflow.
 * The unlinked spill file lives only for the lifetime of this recorder. */
final class PcmSpool362 implements Closeable {
 private final File parent;
 private final ArrayDeque<byte[]> ram=new ArrayDeque<>();
 private final int memoryLimit,diskLimit;
 private RandomAccessFile disk;
 private static final int STRIDE=4098;
 private int head,tail,count;
 private boolean closed;
 private long spilled;
 PcmSpool362(File dir,int memory,int slots){
  if(memory<1||slots<1)throw new IllegalArgumentException();
  parent=dir;memoryLimit=memory;diskLimit=slots;
 }
 private void open()throws IOException{
  if(disk!=null)return;
  File f=File.createTempFile("audio-", ".part",parent);
  try{
   disk=new RandomAccessFile(f,"rw");
   if(!f.delete())throw new IOException("无法创建私有音频缓冲");
  }catch(IOException ex){
   if(disk!=null)disk.close();
   disk=null;f.delete();throw ex;
  }
 }
 synchronized int size(){return ram.size()+count;}
 synchronized boolean isEmpty(){return ram.isEmpty()&&count==0;}
 synchronized long spillCount(){return spilled;}
 synchronized boolean offer(byte[] b)throws IOException{
  if(closed)throw new IOException("录音缓冲已关闭");
  if(b.length==0||b.length>4096||(b.length&1)!=0)throw new IllegalArgumentException("PCM16");
  if(count==0&&ram.size()<memoryLimit)ram.addLast(b);
  else{
   if(count==diskLimit)return false;
   if((spilled&63)==0&&parent.getUsableSpace()<67108864L)throw new IOException("音频临时空间不足");
   open();disk.seek((long)tail*STRIDE);disk.writeShort(b.length);disk.write(b);
   tail=(tail+1)%diskLimit;count++;spilled++;
  }
  notifyAll();return true;
 }
 synchronized byte[] poll()throws IOException{
  if(!ram.isEmpty()){
   if(count>0){
    byte[] next=readDisk();
    byte[] out=ram.removeFirst();ram.addLast(next);return out;
   }
   return ram.removeFirst();
  }
  return readDisk();
 }
 private byte[] readDisk()throws IOException{
  if(count==0)return null;
  disk.seek((long)head*STRIDE);
  int len=disk.readUnsignedShort();
  if(len<2||len>4096||(len&1)!=0)throw new IOException("PCM16 块长度错误");
  byte[] b=new byte[len];disk.readFully(b);
  head=(head+1)%diskLimit;count--;return b;
 }
 synchronized byte[] poll(int waitMs)throws IOException,InterruptedException{
  if(!closed&&isEmpty())wait(waitMs);
  return poll();
 }
 public synchronized void close()throws IOException{
  closed=true;ram.clear();count=0;notifyAll();
  if(disk!=null){disk.close();disk=null;}
 }
}

// Mono PCM16 little-endian. No retained samples and no allocation on the capture thread.
final class PcmSignal367 {
 long zeros,longest;
 int peak;
 private long run;
 void breakRun(){run=0;}
 void push(byte[] b){
  if((b.length&1)!=0)throw new IllegalArgumentException("PCM16");
  long z=zeros,r=run,m=longest;
  int p=peak;
  for(int i=0;i<b.length;i+=2){
   int sample=(b[i]&255)|(b[i+1]<<8);
   if(sample==0){z++;r++;if(r>m)m=r;}
   else{r=0;int a=Math.abs(sample);if(a>p)p=a;}
  }
  zeros=z;run=r;longest=m;peak=p;
 }
}
