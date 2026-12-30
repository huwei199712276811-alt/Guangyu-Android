package studio.lut.printlab;

import ai.onnxruntime.*;
import java.nio.*;
import java.security.*;
import java.util.*;

// No Android UI work in this class. Inputs are oriented sRGB pixels from the
// exact bitmap being edited. Each invocation owns at most one model session.
public final class LocalVision {
 static final String[] HASH={"9a98d6daf3d926869ab8cc4c2ed7374a2bc23b889bb7ca3b0915d15e3c4756bb","fcf51f1b230362b28690bb9d1809bf0431f29cad20534e3f589bd7285547f20d"};
 static final float[] MU={.485f,.456f,.406f}, SD={.229f,.224f,.225f};
 static void check(int model,ByteBuffer bytes) throws Exception{
  MessageDigest hash=MessageDigest.getInstance("SHA-256");
  hash.update(bytes.duplicate());
  StringBuilder s=new StringBuilder();
  for(byte b:hash.digest())s.append(String.format(Locale.ROOT,"%02x",b&255));
  if(!HASH[model].contentEquals(s))throw new SecurityException("asset verification failed");
 }
 private volatile boolean stopped;
 private OrtSession.RunOptions current;
 long elapsed;
 synchronized void cancel(){
  stopped=true;
  if(current!=null)try{current.setTerminate(true);}catch(Exception ignored){}
 }
 byte[] run(int id,ByteBuffer model,byte[] rgb,int w,int h) throws Exception{
  if(id<0||id>1||w<14||w>512||h<14||h>512||rgb.length!=3*w*h ||
    (id==0?(w!=512||h!=512):(w%14!=0||h%14!=0)))throw new IllegalArgumentException();
  check(id,model);
  if(stopped)throw new InterruptedException();
  int size=w*h;
  FloatBuffer in=ByteBuffer.allocateDirect(size*12).order(ByteOrder.nativeOrder()).asFloatBuffer();
  for(int c=0;c<3;c++)for(int i=0;i<size;i++)in.put(((rgb[i*3+c]&255)/255f-MU[c])/SD[c]);
  ((Buffer)in).rewind();
  OrtEnvironment env=OrtEnvironment.getEnvironment();
  try(OrtSession.SessionOptions opt=new OrtSession.SessionOptions()){
   opt.setInterOpNumThreads(1);opt.setIntraOpNumThreads(Math.min(3,Runtime.getRuntime().availableProcessors()));
   opt.setCPUArenaAllocator(false);opt.setMemoryPatternOptimization(false);
   try(OrtSession session=env.createSession(model,opt);
       OnnxTensor input=OnnxTensor.createTensor(env,in,new long[]{1,3,h,w});
       OrtSession.RunOptions run=new OrtSession.RunOptions()){
    synchronized(this){if(stopped)throw new InterruptedException();current=run;}
    long start=System.nanoTime();
    try(OrtSession.Result output=session.run(Collections.singletonMap("pixel_values",input),run)){
     elapsed=(System.nanoTime()-start)/1000000;
     if(stopped)throw new InterruptedException();
     OnnxTensor t=(OnnxTensor)output.get(0);
     long[] dims=t.getInfo().getShape();
     if(!Arrays.equals(dims,id==0?new long[]{1,150,128,128}:new long[]{1,h,w}))throw new IllegalStateException("shape");
     FloatBuffer values=t.getFloatBuffer();
     return id==0?categories(values):depth(values);
    } finally {synchronized(this){current=null;}}
   }
  }
 }
 // ADE20K groups, independent of RGB and foreground matting.
 static byte[] categories(FloatBuffer logits){
  final int n=128*128;
  byte[] out=new byte[3*n],lut=new byte[150];
  lut[12]=1;
  for(int c:new int[]{4,9,17,66,72})lut[c]=2;
  for(int c:new int[]{15,19,20,23,30,32,38,69,76,80,83,87,93,98,102,127})lut[c]=3;
  float[] v=new float[150];
  for(int i=0;i<n;i++){
   float max=-Float.MAX_VALUE;
   for(int c=0;c<150;c++){v[c]=logits.get(c*n+i);max=Math.max(max,v[c]);}
   double total=0,person=0,plant=0,item=0;
   for(int c=0;c<150;c++){
    double q=Math.exp(v[c]-max);total+=q;
    if(lut[c]==1)person+=q;else if(lut[c]==2)plant+=q;else if(lut[c]==3)item+=q;
   }
   if(!Double.isFinite(total)||total<=0)throw new IllegalArgumentException("logits");
   out[i]=(byte)Math.round(255*person/total);out[i+n]=(byte)Math.round(255*plant/total);out[i+2*n]=(byte)Math.round(255*item/total);
  }
  return out;
 }
 static byte[] depth(FloatBuffer depths){
  int n=depths.remaining();float[] d=new float[n];depths.get(d);
  for(float x:d)if(!Float.isFinite(x))throw new IllegalArgumentException("depth");
  float[] sorted=d.clone();Arrays.sort(sorted);
  float lo=sorted[n/50],hi=sorted[n-1-n/50];
  if(hi-lo<1e-5)throw new IllegalArgumentException("flat");
  byte[] result=new byte[n];
  for(int i=0;i<n;i++)result[i]=(byte)Math.min(255,Math.max(0,Math.round(255*(d[i]-lo)/(hi-lo))));
  return result;
 }
}
