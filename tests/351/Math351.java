package studio.lut.printlab;
public class Math351 {
 static void close(double a,double b){if(Math.abs(a-b)>.00001)throw new AssertionError(a+" vs "+b);}
 public static void main(String[] args){
  PreviewTiming351 tm=new PreviewTiming351();
  if(tm.summary().length!=0)throw new AssertionError();
  long clock=1;tm.fresh(clock);for(int i=1;i<=360;i++)tm.fresh(clock+=i*1000000L);
  double[] summary=tm.summary();close(summary[0],240);close(summary[1],240);close(summary[2],348);close(summary[3],360);close(summary[4],1000/240.5);
  System.out.println("PASS GL interval ring 360 intervals / last 240 / p50 p95 max fps (arithmetic only)");
  int checked=0;
  for(int rot:new int[]{0,90,180,270})for(int x=0;x<=4000;x+=25)for(int y=0;y<=3000;y+=25){
   float[] p=CameraMath351.project(x+12,y+28,12,28,4000,3000,1920,1080,rot);
   if(y<375||y>2625){if(p!=null)throw new AssertionError();continue;}
   float[] q=FrameGeometry.sensor(p[0],p[1],rot);close(q[0]*1.,x/4000.);close(q[1],(y-375)/2250.);checked++;
  }
  System.out.println("PASS sensor/preview roundtrip "+checked+" points, 4 rotations, crop and offset");
  for(int k=2000;k<=10000;k+=50)for(int t=-60;t<=60;t++){
   float[] g=CameraMath351.gains(k,t,null);
   float a=(float)Math.pow(k/5200.,.64),d=(float)Math.pow(2,t/100.);
   close(g[0],Math.max(1,2*a*d));close(g[3],Math.max(1,1.8f/a*d));close(g[1],1);close(g[2],1);
  }
  double[] ref={5000,2.12,1.02,1,1.74};float[] copy=CameraMath351.gains(5000,0,ref);
  for(int j=0;j<4;j++)close(ref[j+1],copy[j]);
  for(double n:new double[]{-1,Double.NaN,0,Double.POSITIVE_INFINITY,10001})try{CameraMath351.gains(n,0,ref);throw new AssertionError();}catch(IllegalArgumentException ok){}
  System.out.println("PASS 19481 original WB input pairs, calibrated anchor arithmetic and invalid cases. No sensor measurement.");
 }
}
