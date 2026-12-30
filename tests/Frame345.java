package studio.lut.printlab;
import java.nio.*;
import java.util.*;
final class Frame345 {
 static void eq(double a,double b){if(Math.abs(a-b)>1e-5)throw new AssertionError(a+" != "+b);}
 static void meter(int[] pixels,boolean ramp){
  ByteBuffer data=ByteBuffer.allocate(pixels.length*4+4);
  long[][] expected=new long[4][256];for(int v:pixels){
   int r=v>>16&255,g=v>>8&255,b=v&255;
   data.putInt(v<<8|255);expected[0][r]++;expected[1][g]++;expected[2][b]++;
   expected[3][(int)Math.floor((r*0.2126+g*0.7152+b*0.0722)+.500000001)]++;
  }
  data.putInt(0xfffffe00);data.flip();
  PhotoMeter pm=new PhotoMeter();pm.rgb(data);eq(pm.count,pixels.length);
  if(!Arrays.deepEquals(expected,pm.bins))throw new AssertionError();
  for(long[] h:pm.bins){eq(Arrays.stream(h).sum(),pixels.length);if(ramp)for(long x:h)eq(x,1);}
 }
 public static void main(String[] args){
  int cases=0;
  for(int s=0;s<360;s+=90)for(int d=0;d<360;d+=90)for(boolean f:new boolean[]{true,false}){
   int t=FrameGeometry.relative(s,d,f);eq(t,(360+s+(f?d:-d))%360);
   for(boolean swap:new boolean[]{false,true})for(int signX:new int[]{-1,1})for(int signY:new int[]{-1,1}){
    float[] st=new float[16],out=new float[16];st[swap?4:0]=signX*.8f;st[swap?1:5]=signY*.6f;
    st[12]=signX>0?.1f:.9f;st[13]=signY>0?.2f:.8f;FrameGeometry.build(st,t,out);
    for(float u:new float[]{0,1,.36f})for(float v:new float[]{0,1,.07f}){
     double x=u,y=v;for(int n=0;n<t;n+=90){double a=y;y=1-x;x=a;}
     float[] hit=FrameGeometry.sensor(u,v,t);eq(hit[0],x);eq(hit[1],y);
     eq(out[0]*u+out[4]*v+out[12],.1+.8*x);eq(out[1]*u+out[5]*v+out[13],.2+.6*y);cases++;
    }
   }
  }
  for(double ratio:new double[]{16./9,4./3,1,.5}){double[] a=FrameGeometry.stream(4000,3000,ratio);eq(4000*a[2]/(3000*a[3]),ratio);}
  System.out.println("PASS corners and asymmetric point checks "+cases+" + sensor crops");
  for(int v:new int[]{0,0xffffff,0xff0000,0xff00,0xff,0xffff01}){int[] p=new int[307200];Arrays.fill(p,v);meter(p,false);}
  int[] ramp=new int[256];for(int i=0;i<256;i++)ramp[i]=i*65793;meter(ramp,true);
  for(int i=0;i<256;i++)ramp[i]=(i<<16)|((255-i)<<8)|i/2;meter(ramp,false);
  meter(new int[]{0,0xffffff},false);meter(new int[]{0xfdfdfd,0xfefefe,0xffffff,0xffffff},false);
  System.out.println("PASS 10 RGB8 meter fixtures, Y' 709, transparent excluded; exact counts vs independent CPU calculation");
  ByteBuffer m=ByteBuffer.allocate(6*16).order(ByteOrder.LITTLE_ENDIAN);
  for(int y=0;y<6;y++)for(int x=0;x<6;x++)m.putShort(y*16+x*2,(short)(x%2==0?64:4095));
  long[][] b=PhotoMeter.mosaic(m,16,2,1,1,5,5,new float[]{64,64,64,64},4095);
  for(int j=0;j<4;j++)eq(b[j][j%2*255],4);
  System.out.println("PASS Bayer test, clipped active region, row padding, black and white levels");
 }
}
