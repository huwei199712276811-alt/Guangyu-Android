package studio.lut.printlab;
final class WindowTest{
 public static void main(String[] args){
  long cases=0;
  for(long t:new long[]{1000000000L,5678987654321L,9876543210123456L}){
   for(int f=-96000;f<=96000;f++){
    long epoch=t+AudioClock354.nanos(f);
    if(AudioClock354.covers(t,epoch)!=(f>=0))throw new AssertionError();
    cases++;
   }
   if(AudioClock354.covers(t,t-10417)||!AudioClock354.covers(t,t-10416)||AudioClock354.covers(0,t)||AudioClock354.covers(t,0))throw new AssertionError();
  }
  System.out.println("PASS "+cases+" 48 kHz PCM start positions, 12 rounding and invalid edge cases");
 }
}
