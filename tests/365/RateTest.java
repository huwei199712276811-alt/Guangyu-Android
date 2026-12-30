package studio.lut.printlab;
public final class RateTest {
 static void eq(double v,double expected){if(Math.abs(v-expected)>0.000001)throw new AssertionError(v+" vs "+expected);}
 public static void main(String[] args){
  PreviewTiming351 t=new PreviewTiming351();
  eq(t.rate(),0);long n=1000000000L;t.fresh(n);eq(t.rate(),0);
  for(int i=0;i<240;i++){n+=40000000;t.fresh(n);eq(t.rate(),25);}
  for(int i=1;i<=240;i++){n+=250000000;t.fresh(n);eq(t.rate(),240e9/(40000000L*(240-i)+250000000L*i));}
  t.fresh(n);eq(t.rate(),4);
  PreviewTiming351 b=new PreviewTiming351();b.fresh(n);b.fresh(n+4500000000L);
  eq(b.rate(),1/4.5);eq(t.rate(),4);
  System.out.println("PASS empty, first, 240 at 25 fps, 240 at 4 fps with rolling eviction, duplicate, independent lane long gap");
 }
}
