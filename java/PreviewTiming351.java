package studio.lut.printlab;
import java.util.Arrays;

/** Intervals between freshly submitted frames on the GL thread, not presentation times. */
final class PreviewTiming351 {
 private final long[] intervals=new long[240];
 private int n,head;
 private long last;
 synchronized void fresh(long now){
  if(last!=0 && now>last){
   intervals[head]=now-last;head=(head+1)%intervals.length;n=Math.min(n+1,intervals.length);
  }
  last=now;
 }
 synchronized double[] summary(){
  if(n==0)return new double[0];
  long[] a=Arrays.copyOf(intervals,n);Arrays.sort(a);
  double sum=0;for(long t:a)sum+=t;
  return new double[]{n,a[(n-1)/2]/1e6,a[(int)Math.ceil(.95*n)-1]/1e6,a[n-1]/1e6,n*1e9/sum};
 }
}
