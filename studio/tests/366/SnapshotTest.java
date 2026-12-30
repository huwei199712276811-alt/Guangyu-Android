package studio.lut.printlab;
public class SnapshotTest {
 static int cases;
 static void check(boolean ok){if(!ok)throw new AssertionError("failed "+cases);cases++;}
 public static void main(String[] p){
  long exp=Long.parseLong(p[0]),jpeg=Long.parseLong(p[1]),bytes=Long.parseLong(p[2]),delay=Long.parseLong(p[3]);
  SnapshotWrite366 first=new SnapshotWrite366();
  check(!first.defer(false));first.begin();check(first.defer(false)&&delay>0&&delay<SnapshotWrite366.GRACE_MS);
  check(!first.defer(true));check(!first.recover(exp,jpeg,exp,bytes,bytes,640,480));
  first.expire();check(!first.defer(false));
  for(int i=0;i<7;i++)check(!first.recover(i==0?0:exp,i==1?jpeg+1:jpeg,i==2?exp-1:exp,i==3?0:bytes,i==4?bytes-1:bytes,i==5?0:640,i==6?0:480));
  check(first.recover(exp,jpeg,exp,bytes,bytes,640,480));check(!first.recover(exp,jpeg,exp,bytes,bytes,640,480));
  SnapshotWrite366 missing=new SnapshotWrite366();missing.expire();missing.begin();
  check(!missing.recover(exp,jpeg,exp,bytes,bytes,640,480));
  System.out.println("PASS "+cases+" JPEG deadline checks; recorded callback lateness="+delay+" ms. No device claim.");
 }
}
