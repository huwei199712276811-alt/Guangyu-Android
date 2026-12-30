package studio.lut.printlab;
import java.nio.ByteBuffer;
final class PhotoMeter {
 final long[][] bins=new long[4][256];
 int count;
 void rgb(ByteBuffer bytes){
  while(bytes.remaining()>=4){
   int r=bytes.get()&255,g=bytes.get()&255,b=bytes.get()&255;
   if(bytes.get()==0)continue;
   bins[0][r]++;bins[1][g]++;bins[2][b]++;
   bins[3][(2126*r+7152*g+722*b+5000)/10000]++;count++;
  }
 }
 // Bayer planes in sensor order, without inferring RGB from a processed preview.
 static long[][] mosaic(ByteBuffer src,int stride,int step,int x0,int y0,int x1,int y1,float[] black,int white){
  long[][] h=new long[4][256];int start=src.position();
  for(int y=y0;y<y1;y++){
   int off=start+y*stride;
   for(int x=x0;x<x1;x++){
    int k=(y&1)*2+(x&1);
    int sample=src.getShort(off+x*step)&65535;
    int n=Math.round((sample-black[k])*255/(white-black[k]));
    h[k][Math.min(255,Math.max(0,n))]++;
   }
  }
  return h;
 }
}
