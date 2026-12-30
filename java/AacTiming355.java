package studio.lut.printlab;
import android.media.*;
import android.os.SystemClock;
import java.io.*;
import java.nio.*;
import java.util.*;

/** AAC-LC, 48 kHz, mono, 128 kbit/s only. Probe a separate codec with
 * synthetic PCM, never a microphone. Only compensate reproducible whole AUs. */
final class AacTiming355 {
 private static final int BLOCK=1024, RATE=48000;
 private static final Map<String,Integer> cache=new HashMap<>();
 private static final class Packet {
  final byte[] data;
  Packet(byte[] b){data=b;}
 }
 private static MediaFormat format(){
  MediaFormat f=MediaFormat.createAudioFormat("audio/mp4a-latm",RATE,1);
  f.setInteger(MediaFormat.KEY_AAC_PROFILE,MediaCodecInfo.CodecProfileLevel.AACObjectLC);
  f.setInteger(MediaFormat.KEY_BIT_RATE,128000);return f;
 }
 private static void run(MediaCodec c,boolean encode,MediaFormat f,List<Packet> input,List<Packet> output,long deadline)throws Exception{
  MediaCodec.BufferInfo m=new MediaCodec.BufferInfo();boolean sent=false;
  int i=0;
  c.configure(f,null,null,encode?MediaCodec.CONFIGURE_FLAG_ENCODE:0);c.start();
  while(SystemClock.elapsedRealtime()<deadline&&!Thread.currentThread().isInterrupted()){
   int idx=sent?-1:c.dequeueInputBuffer(3000);
   if(idx>=0){
    ByteBuffer dst=c.getInputBuffer(idx);dst.clear();sent=i==input.size();
    if(!sent)dst.put(input.get(i).data);
    c.queueInputBuffer(idx,0,dst.position(),i*1024000000L/RATE,sent?MediaCodec.BUFFER_FLAG_END_OF_STREAM:0);i++;
   }
   idx=c.dequeueOutputBuffer(m,3000);
   if(idx==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED&&!encode){
    MediaFormat actual=c.getOutputFormat();
    if(actual.getInteger(MediaFormat.KEY_CHANNEL_COUNT)!=1||actual.getInteger(MediaFormat.KEY_SAMPLE_RATE)!=RATE||
       actual.containsKey(MediaFormat.KEY_PCM_ENCODING)&&actual.getInteger(MediaFormat.KEY_PCM_ENCODING)!=AudioFormat.ENCODING_PCM_16BIT)
     throw new IOException("AAC 格式不同");
   }
   if(idx<0)continue;
   try{
    if(m.size>0&&(m.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
     if(m.size>65536||output.size()>64)throw new IOException("AAC 探针返回异常");
     byte[] bytes=new byte[m.size];ByteBuffer src=c.getOutputBuffer(idx);
     src.position(m.offset);src.get(bytes);output.add(new Packet(bytes));
    }
   }finally{c.releaseOutputBuffer(idx,false);}
   if((m.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)return;
  }
  throw new IOException("AAC 探针超时");
 }
 static int detect(short[] pcm){
  int first=-1,second=-1,prev=-10000;
  for(int i=0;i<pcm.length;i++){
   if(Math.abs((int)pcm[i])<6000)continue;
   if(i-prev>512){
    if(first<0)first=i;else if(second<0)second=i;else return -1;
   }
   prev=i;
  }
  int shift=Math.round((first-2048)/(float)BLOCK)*BLOCK;
  return first>=0&&second>=0&&shift>=0&&shift<=4096&&Math.abs(first-2048-shift)<=8&&Math.abs(second-7168-shift)<=8?shift:-1;
 }
 private static int measure(String name)throws Exception{
  long deadline=SystemClock.elapsedRealtime()+60000;
  List<Packet> input=new ArrayList<>(),encoded=new ArrayList<>(),decoded=new ArrayList<>();
  for(int k=0;k<11;k++){
   ByteBuffer b=ByteBuffer.allocate(BLOCK*2).order(ByteOrder.LITTLE_ENDIAN);
   if(k==2||k==7)for(int j=0;j<384;j++)b.putShort((short)(j%48<24?14000:-14000));
   input.add(new Packet(b.array()));
  }
  MediaFormat fmt=MediaFormat.createAudioFormat("audio/mp4a-latm",RATE,1);
  MediaCodec enc=MediaCodec.createByCodecName(name);
  try{
   run(enc,true,format(),input,encoded,deadline);
   ByteBuffer csd=enc.getOutputFormat().getByteBuffer("csd-0").duplicate();
   byte[] bytes=new byte[csd.remaining()];csd.get(bytes);fmt.setByteBuffer("csd-0",ByteBuffer.wrap(bytes));
  }finally{enc.release();}
  MediaCodec dec=MediaCodec.createDecoderByType("audio/mp4a-latm");
  try{run(dec,false,fmt,encoded,decoded,deadline);}finally{dec.release();}
  ByteArrayOutputStream all=new ByteArrayOutputStream();
  for(Packet packet:decoded)all.write(packet.data);
  ShortBuffer s=ByteBuffer.wrap(all.toByteArray()).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer();
  short[] samples=new short[s.remaining()];s.get(samples);return detect(samples);
 }
 private static boolean pending;
 static synchronized void prepareAsync(){
  if(pending||!cache.isEmpty())return;
  pending=true;
  new Thread(()->{
   try{
    String name=new MediaCodecList(MediaCodecList.REGULAR_CODECS).findEncoderForFormat(format());
    if(name==null)return;
    int result=measure(name);
    android.util.Log.i("GY-AAC","probe "+name+" frames="+result);
    synchronized(AacTiming355.class){if(result>=0)cache.put(name,result);}
   }catch(Exception failure){android.util.Log.w("GY-AAC","unverified AAC delay",failure);}
   finally{synchronized(AacTiming355.class){pending=false;AacTiming355.class.notifyAll();}}
  },"GY-AAC-calibration").start();
 }
 static synchronized boolean ready(){return !pending;}
 final int frames;
 private long packet;
 AacTiming355(String name){
  synchronized(AacTiming355.class){Integer measured=cache.get(name);frames=measured==null?-1:measured;}
 }
 long next(long pts,long first){
  if(frames<=0)return pts;
  long sample=packet++*BLOCK-frames;
  return sample<0?-1:first+sample*1000000L/RATE;
 }
 void prepare(MediaFormat out){
  if(frames>0&&out.containsKey("encoder-delay"))out.setInteger("encoder-delay",0);
 }
}
