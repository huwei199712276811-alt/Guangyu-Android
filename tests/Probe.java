package studio.lut.printlab;
import java.io.*;import java.nio.*;import java.nio.channels.*;import java.nio.file.*;
public class Probe {
 public static void main(String[] args)throws Exception{
  int id=Integer.parseInt(args[0]),w=Integer.parseInt(args[1]),h=Integer.parseInt(args[2]);
  try(FileChannel ch=FileChannel.open(Paths.get("assets/ai/"+(id==0?"scene":"depth")+".onnx"))){
   LocalVision l=new LocalVision();
   byte[] result=l.run(id,ch.map(FileChannel.MapMode.READ_ONLY,0,ch.size()),Files.readAllBytes(Paths.get(args[3])),w,h);
   Files.write(Paths.get(args[4]),result);System.out.println(l.elapsed);
  }
 }
}
