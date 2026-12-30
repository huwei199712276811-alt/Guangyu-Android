package studio.lut.printlab;
public class ClockHost {
 static void check(boolean ok){if(!ok)throw new AssertionError();}
 public static void main(String[] args){
  long start=620000000000L;int capacity=AudioClock354.bufferBytes(1920)/2;
  check(capacity==96000&&AudioClock354.bufferBytes(96000)==384000);
  for(int chunk:new int[]{1024,2048}){
   for(int delayMs:new int[]{100,683,840,1500,1950}){
    AudioClock354 c=new AudioClock354();
    for(int j=1;j<800;j++){
     long consumed=(long)j*chunk;
     long recorded=Math.max(consumed,j>=10?10L*chunk+delayMs*48:0);
     long t=start+AudioClock354.nanos(recorded);
     check(c.push(t,chunk,recorded,t,capacity)==0);
    }
    check(c.position==799L*chunk&&c.missing==0);
    System.out.println("PASS queue drains without added silence chunk="+chunk+" lagMs="+delayMs);
   }
   AudioClock354 gap=new AudioClock354();
   for(int j=1;j<=100;j++){
    long frames=(long)j*chunk;
    long stamp=start+AudioClock354.nanos(frames)+(j<10?0:200000000L);
    gap.push(stamp,chunk,frames,stamp,capacity);
   }
   check(gap.missing==9600);
   System.out.println("PASS lost data 200ms still detected at "+chunk);
  }
 }
}
