package studio.lut.printlab;
import java.util.*;
final class PinTest{
 static void add(MotionRing354 r,int i){
  r.offer(new MotionRing354.Unit(40000L*i,new byte[]{(byte)i},(i%25==0?1:0)),i*40000L);
 }
 static void check(boolean value){if(!value)throw new AssertionError();}
 public static void main(String[] args){
  MotionRing354 r=new MotionRing354(65536);
  MotionRing354.Pin pin=new MotionRing354.Pin();
  for(int i=0;i<=100;i++)add(r,i);
  check(pin.get(r,3000000000L)==null);
  for(int i=101;i<=115;i++)add(r,i);
  List<MotionRing354.Unit> saved=pin.get(r,3000000000L);
  check(saved.size()==89&&saved.get(0).pts==1000000&&saved.get(88).pts==4520000);
  try{saved.clear();throw new AssertionError();}catch(UnsupportedOperationException ok){}
  for(int i=116;i<=325;i++)add(r,i);
  try{r.window(3000000L);throw new AssertionError();}catch(IllegalStateException expected){}
  check(pin.get(r,3000000000L)==saved);
  for(int i=0;i<89;i++)check(saved.get(i).data[0]==(byte)(i+25));
  System.out.println("PASS delayed JPEG after 10s. Unpinned ring expired, frozen window keeps 89 units by reference");
  List<MotionRing354.Unit> changed=pin.get(r,11000000000L);
  check(changed!=saved&&changed.get(0).pts==9000000L);
  check(pin.get(r,12500000000L)==null);
  try{pin.get(r,0);throw new AssertionError();}catch(IllegalArgumentException expected){}
  MotionRing354 broken=new MotionRing354(65536);
  for(int i=0;i<125;i++)if(i<73||i>85)add(broken,i);
  try{pin.get(broken,3000000000L);throw new AssertionError();}catch(IllegalStateException expected){}
  System.out.println("PASS changed timestamp reselected, pending post-roll, invalid shutter and gap over 300 ms");
  for(int lanes=1;lanes<=5;lanes++){
   MotionRing354.Pin[] pins=new MotionRing354.Pin[lanes];
   for(int j=0;j<lanes;j++){
    MotionRing354 c=new MotionRing354(65536);pins[j]=new MotionRing354.Pin();
    for(int i=0;i<=120;i++)add(c,i);
    long stamp=3000000000L+10000000L*j;
    List<MotionRing354.Unit> l=pins[j].get(c,stamp);
    for(int i=121;i<=340;i++)add(c,i);
    check(pins[j].get(c,stamp)==l&&l.get(l.size()-1).pts>=stamp/1000+1500000);
   }
  }
  System.out.println("PASS 1..5 independent encoded windows (synthetic, no physical capture)");
 }
}
