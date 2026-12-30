
/** Single producer, single consumer. PCM stays in memory until overflow.
 * The unlinked spill file lives only for the lifetime of this recorder. */
final class PcmSpool362 implements Closeable {
 private final File parent;
 private final ArrayDeque<byte[]> ram=new ArrayDeque<>();
 private final int memoryLimit,diskLimit;
 private RandomAccessFile disk;
 private static final int STRIDE=4098;
 private int head,tail,count;
 private boolean closed;
 private long spilled;
 PcmSpool362(File dir,int memory,int slots){
  if(memory<1||slots<1)throw new IllegalArgumentException();
  parent=dir;memoryLimit=memory;diskLimit=slots;
 }
 private void open()throws IOException{
  if(disk!=null)return;
  File f=File.createTempFile("audio-", ".part",parent);
  try{
   disk=new RandomAccessFile(f,"rw");
   if(!f.delete())throw new IOException("无法创建私有音频缓冲");
  }catch(IOException ex){
   if(disk!=null)disk.close();
   disk=null;f.delete();throw ex;
  }
 }
 synchronized int size(){return ram.size()+count;}
 synchronized boolean isEmpty(){return ram.isEmpty()&&count==0;}
 synchronized long spillCount(){return spilled;}
 synchronized boolean offer(byte[] b)throws IOException{
  if(closed)throw new IOException("录音缓冲已关闭");
  if(b.length==0||b.length>4096||(b.length&1)!=0)throw new IllegalArgumentException("PCM16");
  if(count==0&&ram.size()<memoryLimit)ram.addLast(b);
  else{
   if(count==diskLimit)return false;
   if((spilled&63)==0&&parent.getUsableSpace()<67108864L)throw new IOException("音频临时空间不足");
   open();disk.seek((long)tail*STRIDE);disk.writeShort(b.length);disk.write(b);
   tail=(tail+1)%diskLimit;count++;spilled++;
  }
  notifyAll();return true;
 }
 synchronized byte[] poll()throws IOException{
  if(!ram.isEmpty()){
   if(count>0){
    byte[] next=readDisk();
    byte[] out=ram.removeFirst();ram.addLast(next);return out;
   }
   return ram.removeFirst();
  }
  return readDisk();
 }
 private byte[] readDisk()throws IOException{
  if(count==0)return null;
  disk.seek((long)head*STRIDE);
  int len=disk.readUnsignedShort();
  if(len<2||len>4096||(len&1)!=0)throw new IOException("PCM16 块长度错误");
  byte[] b=new byte[len];disk.readFully(b);
  head=(head+1)%diskLimit;count--;return b;
 }
 synchronized byte[] poll(int waitMs)throws IOException,InterruptedException{
  if(!closed&&isEmpty())wait(waitMs);
  return poll();
 }
 public synchronized void close()throws IOException{
  closed=true;ram.clear();count=0;notifyAll();
  if(disk!=null){disk.close();disk=null;}
 }
}
