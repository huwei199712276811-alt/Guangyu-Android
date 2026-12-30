package studio.lut.printlab;

/** All normalized points are in the unmirrored, upright preview. */
final class CameraMath351 {
 static float[] project(int x,int y,int left,int top,int width,int height,int pw,int ph,int rotation){
  if(width<=0||height<=0||pw<=0||ph<=0||rotation%90!=0)return null;
  double[] f=FrameGeometry.stream(width,height,(double)pw/ph);
  double a=((x-(double)left)/width-f[0])/f[2], b=((y-(double)top)/height-f[1])/f[3];
  if(a<0||b<0||a>1||b>1)return null;
  return FrameGeometry.sensor(a,b,(360-rotation%360)%360);
 }
 static float[] gains(double kelvin,double bias,double[] ref){
  if(!Double.isFinite(kelvin)||!Double.isFinite(bias)||kelvin<2000||kelvin>10000||Math.abs(bias)>60)
   throw new IllegalArgumentException("白平衡值超出有效范围");
  if(ref!=null){
   if(ref.length!=5||ref[0]<2000||ref[0]>10000||!Double.isFinite(ref[0]))throw new IllegalArgumentException("灰卡锚点无效");
   for(int i=1;i<5;i++)if(!Double.isFinite(ref[i])||ref[i]<1||ref[i]>32)throw new IllegalArgumentException("灰卡增益无效");
  }
  float a=(float)Math.pow(kelvin/(ref==null?5200:ref[0]),.64),d=(float)Math.pow(2,bias/100);
  if(ref==null)return new float[]{Math.max(1,2*a*d),1,1,Math.max(1,1.8f/a*d)};
  return new float[]{Math.max(1,(float)ref[1]*a*d),(float)ref[2],(float)ref[3],Math.max(1,(float)ref[4]/a*d)};
 }
}
