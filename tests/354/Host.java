package studio.lut.printlab;
import java.io.*;
import java.util.*;
public class Host {
 static void check(boolean ok){if(!ok)throw new AssertionError();}
 static MotionRing354.Unit u(long t,boolean key){return new MotionRing354.Unit(t,new byte[10],key?1:0);}
 public static void main(String[] a)throws Exception{
  MotionRing354 r=new MotionRing354(2000);
  for(int i=0;i<=250;i++)r.offer(u(i*40000L,i%25==0));
  check(r.warm()&&r.bytes<=2000&&r.units.getFirst().key()&&r.units.getFirst().pts>=4000000);
  check(r.window(9000000)==null);
  List<MotionRing354.Unit> w=r.window(8000000);check(w.size()==89&&w.get(0).pts==6000000&&w.get(88).pts==9520000);
  try{r.offer(u(10000000,true));throw new AssertionError();}catch(IllegalArgumentException ok){}
  r.offer(u(11000000,true));for(int i=1;i<=40;i++)r.offer(u(11000000+i*40000L,i%25==0));
  try{r.window(11000000);throw new AssertionError();}catch(IllegalStateException ok){}
  MotionRing354 stale=new MotionRing354(100000);
  for(int i=0;i<=40;i++)stale.offer(u(i*40000L,i%25==0),i*40000L);
  check(stale.current(1900000)&&!stale.current(1900001)&&!stale.current(1599999));
  System.out.println("PASS live readiness expires at >300ms even if video delivery stops");
  MotionRing354 small=new MotionRing354(100);
  for(int i=0;i<1000;i++)small.offer(u(i*40000L,i%25==0));
  check(!small.warm()&&small.bytes<=100);
  System.out.println("PASS keyframe selection / +-1.5 s / wait / stale / gap / memory");
  AudioClock354 c=new AudioClock354();long base=5000000000L;
  for(int i=1;i<=1000;i++){
   long hw=i*960,stamp=base+AudioClock354.nanos(hw);
   check(c.push(stamp+(i==200?200000000L:0),960,hw,stamp,4000)==0);
  }
  check(c.position==960000&&c.anchors==1000);
  for(int i=1001;i<=1002;i++){
   long hw=i*960,stamp=base+AudioClock354.nanos(hw)+250000000L;
   check(c.push(stamp,960,hw,stamp,4000)==(i==1001?0:12000));
  }
  for(long t:new long[]{0,1,-5,1000,1000000,48000L*3600*24*14})check(AudioClock354.frames(AudioClock354.nanos(t))==t);
  System.out.println("PASS 48 kHz / transient stalls / 250ms sustained gap / 14-day clock origin");
  for(int i=1;i<a.length;i++){
   File photo=new File(a[i]),video=new File(a[0]),dest=new File(photo+".MP.jpg");
   MotionPhoto354.write(photo,video,dest,1500000);
   try{MotionPhoto354.write(photo,video,dest,1500000);throw new AssertionError();}catch(IOException ok){}
  }
 }
}
