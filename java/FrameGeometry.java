package studio.lut.printlab;

/** Top-left upright crop -> sensor buffer -> OES. SurfaceTexture includes
 * a producer axis permutation on many camera streams, in addition to crop.
 * Factor that permutation out before applying the desired orientation once. */
final class FrameGeometry {
 static int relative(int sensor,int display,boolean front){
  return (sensor+(front?display:-display)+360)%360;
 }
 static final float[][] UV={{1,0,0,1,0,0},{0,-1,1,0,0,1},{-1,0,0,-1,1,1},{0,1,-1,0,1,0}};
 static float[] sensor(double x,double y,int rotation){
  float[] u=UV[rotation/90];
  return new float[]{(float)(u[0]*x+u[2]*y+u[4]),(float)(u[1]*x+u[3]*y+u[5])};
 }
 static void build(float[] st,int turn,float[] out){
  // M = ST * inverse(normalized producer basis) * upright-to-sensor.
  // Retain the stream translation, inset and per-axis scales (including
  // half texel crops). Handle continuous non-axis-aligned transforms via
  // the documented GL-coordinate mapping, rather than fitting a bounding box.
  float a=st[0],b=st[1],c=st[4],d=st[5],x=st[12],y=st[13];
  if(Math.abs(a*d-b*c)<1e-10)throw new IllegalArgumentException("empty ST");
  if((Math.abs(a)+Math.abs(d)<1e-5)||(Math.abs(c)+Math.abs(b)<1e-5)){
   x+=Math.min(0,a)+Math.min(0,c);y+=Math.min(0,b)+Math.min(0,d);
   a=Math.abs(a)+Math.abs(c);d=Math.abs(b)+Math.abs(d);b=c=0;
  }else{x+=c;y+=d;c=-c;d=-d;}
  float[] u=UV[turn/90];
  out[0]=a*u[0]+c*u[1];out[1]=b*u[0]+d*u[1];
  out[4]=a*u[2]+c*u[3];out[5]=b*u[2]+d*u[3];
  out[12]=x+a*u[4]+c*u[5];out[13]=y+b*u[4]+d*u[5];out[10]=out[15]=1;
 }
 static double[] stream(double w,double h,double aspect){
  double u=Math.min(1,aspect*h/w),v=Math.min(1,w/(aspect*h));
  return new double[]{(1-u)/2,(1-v)/2,u,v};
 }
}
