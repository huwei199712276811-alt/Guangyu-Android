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
 private volatile long micEpoch;
 private volatile long lastSourceUs=-1;
 private volatile int frameRate;
 private final java.util.concurrent.CountDownLatch recording=new java.util.concurrent.CountDownLatch(1);
 private long vLast=-1,aLast=-1,aFirst=-1;
 private volatile boolean stop;
 private volatile String problem;
 private AudioRecord recorder;
 private MediaCodec aac;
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
  if(temp.exists()||file.exists())throw new IOException("拒绝覆盖已存在的视频");
  mux=new MediaMuxer(temp.getPath(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
  if(enable)try{
   int min=AudioRecord.getMinBufferSize(48000,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
   if(min<=0)throw new IOException("未提供 48 kHz 录音");
   recorder=new AudioRecord(MediaRecorder.AudioSource.CAMCORDER,48000,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(min*4,65536));
   if(recorder.getState()!=AudioRecord.STATE_INITIALIZED)throw new IOException("录音初始化失败");
   MediaFormat f=MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC,48000,1);
   f.setInteger(MediaFormat.KEY_BIT_RATE,128000);
   f.setInteger(MediaFormat.KEY_AAC_PROFILE,MediaCodecInfo.CodecProfileLevel.AACObjectLC);
   aac=MediaCodec.createEncoderByType(f.getString(MediaFormat.KEY_MIME));aac.configure(f,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);aac.start();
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
 private final java.util.concurrent.ArrayBlockingQueue<byte[]> pcm=new java.util.concurrent.ArrayBlockingQueue<>(256);
 private volatile boolean inputDone;
 private volatile long audioStartUs;
 private int gaps;
 private long peakIntervalUs,intervalWarnings;
 private boolean hwAnchor;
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
   long start=System.nanoTime(),samples=0;
   AudioTimestamp hw=new AudioTimestamp();
   boolean anchored=false,aligned=false;
   // Bounded, transient capture buffer during explicit recording warm-up only.
   ArrayDeque<byte[]> recent=new ArrayDeque<>();
   long recentSamples=0;
   while(!stop){
    byte[] chunk=new byte[4096];
    int count=recorder.read(chunk,0,chunk.length,AudioRecord.READ_BLOCKING);
    if(count<=0){if(stop)break;throw new IOException("输入错误 "+count);}
    if(!anchored){
     if(recorder.getTimestamp(hw,AudioTimestamp.TIMEBASE_MONOTONIC)==AudioRecord.SUCCESS&&hw.framePosition>0){
      long candidate=hw.nanoTime-hw.framePosition*1000000000L/48000;
      if(Math.abs(start-candidate)<500000000L){start=candidate;hwAnchor=true;}
     }
     anchored=true;recording.countDown();
    }
    if((count&1)!=0)throw new IOException("PCM 样本不完整");
    samples+=count/2;
    recent.addLast(count==chunk.length?chunk:Arrays.copyOf(chunk,count));
    recentSamples+=count/2;
    while(recentSamples>96000||recent.size()>128)recentSamples-=recent.removeFirst().length/2;
    long origin=micEpoch;
    if(origin==0)continue;
    while(!recent.isEmpty()){
     long ts=start+(samples-recentSamples)*1000000000L/48000;
     byte[] data=recent.removeFirst();recentSamples-=data.length/2;
     int skip=0;
     if(!aligned){
      if(ts<origin)skip=(int)Math.min(data.length/2,((origin-ts)*48000L+999999999L)/1000000000L);
      if(skip*2>=data.length)continue;
      audioStartUs=Math.max(0,(ts+skip*1000000000L/48000-origin)/1000);aligned=true;
     }
     if(!pcm.offer(skip==0?data:Arrays.copyOfRange(data,skip*2,data.length)))throw new IOException("音频队列超限，已停止");
    }
   }
  }catch(Exception ex){problem="录音中断 · "+ex;}
  finally{inputDone=true;recording.countDown();}
 }
 private void pump(){
  Thread source=new Thread(this::capture,"GY-PCM");
  source.start();
  try{
   long samples=0,limit=0;
   MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
   boolean eos=false;
   byte[] chunk=null;int offset=0;
   while(true){
    if(stop&&limit==0)limit=System.nanoTime()+24000000000L;
    if(limit!=0&&System.nanoTime()>limit)throw new IOException("音轨结束超时");
    if(!eos){
     if(chunk==null){chunk=pcm.poll(5,java.util.concurrent.TimeUnit.MILLISECONDS);offset=0;}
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
       if(size==0)eos=true;
       else{
        b.put(chunk,offset,size);offset+=size;
        if(offset==chunk.length)chunk=null;
       }
       aac.queueInputBuffer(n,0,size,pts,eos?MediaCodec.BUFFER_FLAG_END_OF_STREAM:0);
       samples+=size/2;
      }
     }
    }
    // Drain all available output before reading again, including both AAC units per 4096-byte input.
    while(true){
     int n=aac.dequeueOutputBuffer(info,eos?5000:0);
     if(n==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){add(false,aac.getOutputFormat());continue;}
     if(n<0)break;
     try{
      if(info.size>0&&info.presentationTimeUs>=0&&(info.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
       ByteBuffer buf=aac.getOutputBuffer(n);buf.position(info.offset);buf.limit(info.offset+info.size);
       if(!stop||lastSourceUs<0||info.presentationTimeUs<=lastSourceUs+1000000L/Math.max(1,frameRate))enqueue(false,buf,info.presentationTimeUs,info.flags);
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
  if(problem!=null)throw new IOException(problem);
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
  if(reader!=null)try{reader.join(26000);if(reader.isAlive())error="音频编码超时";}catch(InterruptedException e){Thread.currentThread().interrupt();error="封装中断";}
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
  releaseMic();if(error==null)error=problem;
  if(!closed||frames<2||keys==0||sound&&packets==0){if(error==null)error="媒体数据不足";temp.delete();}
  else if(!temp.renameTo(file))error="视频提交失败";
  else if(error==null&&sound&&(gaps>0||aFirst>150000||Math.abs(vLast-aLast)>200000))error="已保留片段，音视频首尾偏差超限，请核对同步";
  listener.closed(this,error);
 }
 JSONObject report()throws JSONException{
  return new JSONObject().put("file",file.getName()).put("frames",frames).put("bytes",file.length()).put("keyframes",keys).put("audioPackets",packets).put("audioGaps",gaps)
   .put("hardwareAudioAnchor",hwAnchor).put("maxFrameIntervalUs",peakIntervalUs).put("intervalsOver1p5",intervalWarnings).put("targetFps",frameRate).put("format",format).put("firstTimeUs",Long.toString(zero)).put("lastUs",vLast).put("audioFirstUs",aFirst).put("audioLastUs",aLast).put("fps",vLast<=0?0:(frames-1)*1e6/vLast);
 }
}
