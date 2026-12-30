package studio.lut.printlab;
import java.io.*;
import java.nio.charset.StandardCharsets;
/** Merge directory into standard XMP and preserve JPEG scan, EXIF and MP4 bytes. */
final class MotionPhoto354 {
 static final String XMP="http://ns.adobe.com/xap/1.0/\0";
 private static void copy(InputStream in,OutputStream out)throws IOException{
  byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1)out.write(buf,0,n);
 }
 static void write(File photo,File movie,File dest,long cover)throws IOException{
  if(cover<0||movie.length()<12||dest.exists())throw new IOException("文件或封面时刻无效");
  String d="<rdf:Description rdf:about='' xmlns:Camera='http://ns.google.com/photos/1.0/camera/' xmlns:Container='http://ns.google.com/photos/1.0/container/' xmlns:Item='http://ns.google.com/photos/1.0/container/item/' Camera:MotionPhoto='1' Camera:MotionPhotoVersion='1' Camera:MotionPhotoPresentationTimestampUs='"+cover+"'><Container:Directory><rdf:Seq><rdf:li rdf:parseType='Resource'><Container:Item Item:Mime='image/jpeg' Item:Semantic='Primary'/></rdf:li><rdf:li rdf:parseType='Resource'><Container:Item Item:Mime='video/mp4' Item:Semantic='MotionPhoto' Item:Length='"+movie.length()+"'/></rdf:li></rdf:Seq></Container:Directory></rdf:Description>";
  File tmp=File.createTempFile("live",".part",dest.getParentFile());
  try{
   try(DataInputStream in=new DataInputStream(new BufferedInputStream(new FileInputStream(photo)));
       DataOutputStream out=new DataOutputStream(new BufferedOutputStream(new FileOutputStream(tmp)));
       FileInputStream video=new FileInputStream(movie)){
    if(in.readUnsignedShort()!=0xffd8)throw new IOException("无效 JPEG");
    out.writeShort(0xffd8);boolean found=false;
    while(true){
     if(in.readUnsignedByte()!=255)throw new IOException("错误的 JPEG 标记");
     int m;do{m=in.readUnsignedByte();}while(m==255);
     if(m==218){
      if(!found)app(out,XMP+"<x:xmpmeta xmlns:x='adobe:ns:meta/'><rdf:RDF xmlns:rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#'>"+d+"</rdf:RDF></x:xmpmeta>");
      out.writeShort(0xffda);copy(in,out);copy(video,out);break;
     }
     int len=in.readUnsignedShort();if(len<2||m==217)throw new IOException("无效 JPEG 段");
     byte[] b=new byte[len-2];in.readFully(b);
     if(m==225){
      String xml=new String(b,StandardCharsets.UTF_8);
      if(xml.startsWith(XMP)){
       int p=xml.lastIndexOf("</rdf:RDF>");
       if(found||p<0||xml.contains("MotionPhoto")||xml.contains("Container:Directory"))throw new IOException("现有 XMP 不可合并，保留独立文件");
       app(out,xml.substring(0,p)+d+xml.substring(p));found=true;continue;
      }
     }
     out.writeShort(0xff00|m);out.writeShort(len);out.write(b);
    }
   }
   if(dest.exists()||!tmp.renameTo(dest))throw new IOException("封装写入失败");
  }finally{tmp.delete();}
 }
 private static void app(DataOutputStream out,String s)throws IOException{
  byte[] b=s.getBytes(StandardCharsets.UTF_8);if(b.length>65533)throw new IOException("XMP 过大");
  out.writeShort(0xffe1);out.writeShort(b.length+2);out.write(b);
 }
}
