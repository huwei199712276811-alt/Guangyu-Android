package studio.lut.printlab;
import java.util.*;
import java.io.*;
import java.util.concurrent.atomic.AtomicReference;
public final class QueueCheck{
 static byte[] block(int i){
  byte[] d=new byte[i%3==0?4096:2*(i%2048+1)];
  new Random(i).nextBytes(d);return d;
 }
 static void check(boolean c){if(!c)throw new AssertionError();}
 public static void main(String[] args)throws Exception{
  File root=new File(args[0]);check(root.isDirectory());
  PcmSpool362 s=new PcmSpool362(root,750,8192);
  for(int i=0;i<8942;i++)check(s.offer(block(i)));
  check(s.spillCount()==8192&&s.size()==8942&&!s.offer(block(8942))&&root.list().length==0);
  for(int i=0;i<23000;i++){
   check(Arrays.equals(s.poll(),block(i)));
   check(s.offer(block(8942+i)));
  }
  for(int i=23000;i<31942;i++)check(Arrays.equals(s.poll(),block(i)));
  check(s.isEmpty()&&s.poll(1)==null&&s.spillCount()==31192);s.close();
  try{s.offer(block(0));throw new Error();}catch(IOException expected){}
  System.out.println("PASS 31942 FIFO blocks, 31192 spilled, full rejection, ring wrap, drain, no visible temp file");
  PcmSpool362 q=new PcmSpool362(root,4,81);
  AtomicReference<Throwable> error=new AtomicReference<>();
  Thread p=new Thread(()->{try{
   for(int i=0;i<8500;i++){byte[] b=block(i);while(!q.offer(b))Thread.sleep(1);}
  }catch(Throwable x){error.set(x);}});
  for(int k:new int[]{0,1,4097,4098}){
   try{q.offer(new byte[k]);throw new Error();}catch(IllegalArgumentException expected){}
  }
  p.start();Thread.sleep(10);
  for(int i=0;i<8500;i++)check(Arrays.equals(q.poll(2500),block(i)));
  p.join(2000);check(!p.isAlive()&&error.get()==null&&q.isEmpty());q.close();
  check(root.list().length==0);
  System.out.println("PASS concurrent producer+consumer, exact byte equality over 8500 blocks; 4 invalid lengths rejected");
 }
}
