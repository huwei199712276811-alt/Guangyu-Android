package studio.lut.printlab;
/** Monotonic timeline in 48 kHz frames. Confirm a gap on two successive reads. */
final class AudioClock354 {
 // Record ring capacity only. Keep blocking reads at 2048/1024 frames.
 // Two seconds at 48 kHz mono PCM16 survives >0.8 s scheduling stalls.
 static int bufferBytes(int minimum){
  if(minimum<=0)throw new IllegalArgumentException("PCM buffer");
  return Math.max(Math.multiplyExact(minimum,4),2*48000*2);
 }
 // Both observations use System.nanoTime. Allow half a 48 kHz sample of rounding.
 static boolean covers(long oldest,long epoch){
  return oldest>0&&epoch>0&&frames(epoch-oldest)>=0;
 }
 static long nanos(long f){return f/48000*1000000000L+f%48000*1000000000L/48000;}
 static long frames(long t){return t/1000000000L*48000+(t%1000000000L*48000+Long.signum(t)*500000000L)/1000000000L;}
 long base=-1,position,read,anchors,invalid,last=-1,lastTime,missing,pending,peak;
 long push(long now,int n,long hw,long time,int capacity){
  if(n<=0||capacity<1)throw new IllegalArgumentException();
  boolean valid=hw>0&&hw>last&&time>lastTime&&time<=now+5000000L&&now-time<1000000000L;
  if(base<0){
   base=now-nanos(n);
   if(valid&&Math.abs(time-nanos(hw)-base)<250000000L)base=time-nanos(hw);
  }
  read+=n;position+=n;
  long lag=frames(now-base)-position;peak=Math.max(peak,lag);
  if(valid){
   anchors++;last=hw;lastTime=time;
   long backlog=Math.max(0,hw-read);read+=Math.max(0,backlog-capacity);
   lag=frames(time-base)-Math.min(backlog,capacity)-position;
  }else{invalid++;lag-=capacity;}
  if(lag<=1440){pending=0;return 0;}
  long hole=Math.min(lag,pending);pending=lag-hole;missing+=hole;position+=hole;return hole;
 }
}
