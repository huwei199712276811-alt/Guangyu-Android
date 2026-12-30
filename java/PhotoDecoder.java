package studio.lut.printlab;
import android.graphics.Bitmap;
import android.graphics.ColorSpace;
import android.graphics.ImageDecoder;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.*;

// No caller-supplied paths or URIs. Only a selected File's bytes can be decoded.
public final class PhotoDecoder {
 File cache;
 private File src,png;
 private BufferedOutputStream sink;
 private BufferedInputStream reader;
 private int count,expected,phase;
 private long generation;
 @JavascriptInterface public synchronized boolean begin(int bytes){
  if(phase!=0 || bytes<12 || bytes>128*1024*1024)return false;
  try{
   src=File.createTempFile("decode-",".src",cache);
   png=File.createTempFile("decode-",".png",cache);
   sink=new BufferedOutputStream(new FileOutputStream(src));count=0;expected=bytes;phase=1;return true;
  }catch(IOException e){reset();return false;}
 }
 @JavascriptInterface public synchronized boolean write(String text){
  if(phase!=1||text==null||text.length()>262144)return false;
  try{
   byte[] bytes=Base64.decode(text,Base64.NO_WRAP);
   count+=bytes.length;if(count>expected)return false;
   sink.write(bytes);return true;
  }catch(Exception e){return false;}
 }
 @JavascriptInterface public synchronized boolean convert(){
  if(phase!=1||count!=expected)return false;
  try{sink.close();sink=null;}catch(IOException e){return false;}
  final File input=src,output=png;
  final long tag=generation;
  phase=2;
  new Thread(()->{
   Bitmap b=null;boolean success=false;
   try(BufferedOutputStream out=new BufferedOutputStream(new FileOutputStream(output))){
    b=ImageDecoder.decodeBitmap(ImageDecoder.createSource(input),(decoder,info,source)->{
     long n=(long)info.getSize().getWidth()*info.getSize().getHeight();
     if(n<=0||n>50000000L || n*4>Runtime.getRuntime().maxMemory()*3/5)throw new IllegalArgumentException("image too large");
     decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
     decoder.setTargetColorSpace(ColorSpace.get(ColorSpace.Named.SRGB));
    });
    success=b.compress(Bitmap.CompressFormat.PNG,100,out);
   }catch(OutOfMemoryError|Exception e){success=false;}
   finally{if(b!=null)b.recycle();input.delete();}
   synchronized(PhotoDecoder.this){
    if(tag!=generation){output.delete();return;}
    phase=-1;
    if(success&&output.length()>0&&output.length()<=256L*1024*1024){
     try{reader=new BufferedInputStream(new FileInputStream(output));phase=3;}catch(IOException ignored){}
    }
   }
  },"PhotoDecode").start();return true;
 }
 @JavascriptInterface public synchronized long size(){
  return phase==2?0:phase==3?png.length():-1;
 }
 @JavascriptInterface public synchronized String read(){
  if(phase!=3)return "";
  try{
   byte[] a=new byte[196608];int n=reader.read(a);
   return n<=0?"":Base64.encodeToString(a,0,n,Base64.NO_WRAP);
  }catch(IOException e){return "";}
 }
 @JavascriptInterface public synchronized void reset(){
  generation++;phase=0;
  if(sink!=null)try{sink.close();}catch(IOException ignored){}
  if(reader!=null)try{reader.close();}catch(IOException ignored){}
  if(src!=null)src.delete();if(png!=null)png.delete();
  reader=null;sink=null;src=null;png=null;
 }
}
