package studio.lut.printlab;
import java.util.*;
/** Immutable encoded access units, in the sensor's microsecond time base. */
final class MotionRing354 {
 static final long HALF=1500000,MAX_GAP=300000;
 static final class Unit {
  final long pts;final byte[] data;final int flags;
  Unit(long t,byte[] d,int f){pts=t;data=d;flags=f;}
  boolean key(){return (flags&1)!=0;}
 }
 // A single shutter may outlive the rolling buffer during JPEG/RAW writes.
 // Keep encoded units by reference only. A different JPEG stamp forces a new lookup.
 static final class Pin {
  private long stamp;
  private List<Unit> pinned;
  List<Unit> get(MotionRing354 ring,long exposureNs){
   if(exposureNs<=0)throw new IllegalArgumentException("缺少曝光时间");
   if(pinned==null||stamp!=exposureNs){
    pinned=null;stamp=exposureNs;
    List<Unit> frames=ring.window(exposureNs/1000);
    if(frames!=null)pinned=Collections.unmodifiableList(frames);
   }
   return pinned;
  }
 }
 final int budget;
 final ArrayDeque<Unit> units=new ArrayDeque<>();
 int bytes; long last=-1;
 private long receivedUs=-1;
 synchronized boolean current(long nowUs){
  return receivedUs>=0&&nowUs>=receivedUs&&nowUs-receivedUs<=MAX_GAP&&warm();
 }
 synchronized void offer(Unit u,long nowUs){offer(u);receivedUs=nowUs;}
 MotionRing354(int limit){budget=limit;}
 synchronized void offer(Unit u){
  if(u.pts<=last||u.data.length==0||u.data.length>budget)throw new IllegalArgumentException("无效的视频帧或时间戳");
  last=u.pts;units.add(u);bytes+=u.data.length;
  while(!units.isEmpty()&&(units.size()>900||bytes>budget||last-units.peek().pts>6000000||!units.peek().key()))bytes-=units.remove().data.length;
 }
 synchronized boolean warm(){
  if(units.isEmpty())return false;
  long t=last;
  for(Iterator<Unit> it=units.descendingIterator();it.hasNext();){
   Unit u=it.next();if(t-u.pts>MAX_GAP)return false;
   if(u.key()&&last-u.pts>=HALF)return last-u.pts<=2600000;
   t=u.pts;
  }
  return false;
 }
 synchronized List<Unit> window(long exposure){
  if(last<exposure+HALF)return null;
  ArrayList<Unit> out=new ArrayList<>();long prev=0;
  for(Unit u:units){
   if(u.key()&&u.pts<=exposure-HALF)out.clear();
   if(out.isEmpty()&&(!u.key()||u.pts>exposure-HALF||u.pts<exposure-2600000))continue;
   if(!out.isEmpty()&&u.pts-prev>MAX_GAP)out.clear();
   if(out.isEmpty()&&!u.key())continue;
   out.add(u);prev=u.pts;
   if(u.pts>=exposure+HALF)break;
  }
  if(out.isEmpty()||out.get(0).pts>exposure-HALF||prev<exposure+HALF)throw new IllegalStateException("快门前后缓存不足或视频中断超过 300 ms");
  return out;
 }
}
