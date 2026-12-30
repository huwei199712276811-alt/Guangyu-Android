package studio.lut.printlab;
import java.util.Arrays;

/** Intervals between freshly submitted frames on the GL thread, not presentation times. */
final class PreviewTiming351 {
 // Camera2 frame periods are in ns. Preserve exposure rather than silently
 // increasing ISO or shortening the user's shutter to satisfy a codec target.
 static long period(int fps,long streams,long exposure,long max){
  if(fps<1||exposure<0||streams<0)throw new IllegalArgumentException("无效录像时序");
  long ns=Math.max((1000000000L+fps-1)/fps,Math.max(streams,exposure));
  if(max>0&&ns>max){
   if(streams>max||exposure>max)throw new IllegalArgumentException("相机帧时长上限与曝光或输出冲突");
   return max;
  }
  return ns;
 }
 private final long[] intervals=new long[240];
 private int n,head;
 private long last;
 synchronized void fresh(long now){
  if(last!=0 && now>last){
   intervals[head]=now-last;head=(head+1)%intervals.length;n=Math.min(n+1,intervals.length);
  }
  last=now;
 }
 // Mean cadence over the last 240 strictly increasing sensor intervals.
 synchronized double rate(){
  long sum=0;for(int i=0;i<n;i++)sum+=intervals[i];
  return sum<=0?0:n*1e9/sum;
 }
 synchronized double[] summary(){
  if(n==0)return new double[0];
  long[] a=Arrays.copyOf(intervals,n);Arrays.sort(a);
  double sum=0;for(long t:a)sum+=t;
  return new double[]{n,a[(n-1)/2]/1e6,a[(int)Math.ceil(.95*n)-1]/1e6,a[n-1]/1e6,n*1e9/sum};
 }
}
