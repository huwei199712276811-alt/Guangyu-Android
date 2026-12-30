package studio.lut.printlab;
public class PeriodTest {
 static void eq(long a,long b){if(a!=b)throw new AssertionError(a+" != "+b);}
 public static void main(String[] args){
  eq(PreviewTiming351.period(15,0,250000000,0),250000000);
  eq(PreviewTiming351.period(15,0,33333333,0),66666667);
  eq(PreviewTiming351.period(30,41000000,8333333,0),41000000);
  eq(PreviewTiming351.period(30,0,10000000,33333333),33333333);
  int i=0;
  for(int fps:new int[]{15,24,25,30,48,50,60,90,120,240})
   for(long streams:new long[]{0,8333333,16666667,33333334,66000000,120000000})
    for(long exp:new long[]{1000,10000000,16666667,40000000,250000000,1000000000}){
     long p=PreviewTiming351.period(fps,streams,exp,1000000000);
     if(p*fps<1000000000L||p<exp||p<streams)throw new AssertionError();
     if((p-1)*fps>=1000000000L&&p>exp&&p>streams)throw new AssertionError();
     i++;
    }
  try{PreviewTiming351.period(0,0,0,0);throw new AssertionError();}catch(IllegalArgumentException expected){}
  try{PreviewTiming351.period(60,70000000,0,60000000);throw new AssertionError();}catch(IllegalArgumentException expected){}
  System.out.println("PASS "+i+" frame-period combinations, 4 edge cases and 2 invalid inputs");
 }
}
