package studio.lut.printlab;
import android.media.*;
import android.graphics.Bitmap;
import java.io.*;
final class LiveCover354 {
 static String extract(File movie,long time)throws Exception{
  MediaExtractor x=new MediaExtractor();long pts=-1,best=Long.MAX_VALUE;
  try{
   x.setDataSource(movie.getPath());int v=0;
   while(v<x.getTrackCount()&&!x.getTrackFormat(v).getString("mime").startsWith("video/"))v++;
   if(v==x.getTrackCount())throw new IOException("缺少视频轨道");
   x.selectTrack(v);
   do{
    long p=x.getSampleTime();if(p<0)break;
    long delta=Math.abs(time-p);if(delta<best){best=delta;pts=p;}
    if(p>=time)break;
   }while(x.advance());
  }finally{x.release();}
  if(pts<0)throw new IOException("没有可用帧");
  File dir=movie.getParentFile();
  String name="Cover"+movie.getName().substring(4,movie.getName().indexOf('.'))+"-"+pts+".MP.jpg";
  File out=new File(dir,name);if(out.isFile())return name;
  MediaMetadataRetriever r=new MediaMetadataRetriever();
  File tmp=File.createTempFile("frame",".jpg",dir);
  try{
   r.setDataSource(movie.getPath());
   Bitmap b=r.getFrameAtTime(pts,MediaMetadataRetriever.OPTION_CLOSEST);
   if(b==null)throw new IOException("解码失败");
   try(FileOutputStream f=new FileOutputStream(tmp)){if(!b.compress(Bitmap.CompressFormat.JPEG,98,f))throw new IOException("编码失败");}
   finally{b.recycle();}
   MotionPhoto354.write(tmp,movie,out,pts);
  }finally{r.release();tmp.delete();}
  return name;
 }
}
