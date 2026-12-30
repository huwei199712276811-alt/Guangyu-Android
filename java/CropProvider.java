package studio.lut.printlab;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.*;
import java.util.UUID;
import java.util.LinkedHashMap;
import java.util.Iterator;
import java.util.Map;
// Only a freshly confirmed JPEG is exposed. No paths are derived from a caller URI.
public final class CropProvider extends ContentProvider {
 private static final Map<Uri,File> files=new LinkedHashMap<>();
 private static final Map<Uri,Runnable> reads=new LinkedHashMap<>();
 static synchronized void monitor(Uri u,Runnable hit){if(files.containsKey(u))reads.put(u,hit);}
 private static final long TTL=15*60*1000L;
 public boolean onCreate(){
  File[] old=getContext().getCacheDir().listFiles((dir,name)->name.startsWith("selection-")&&name.endsWith(".jpg"));
  if(old!=null)for(File f:old)if(System.currentTimeMillis()-f.lastModified()>TTL)f.delete();
  return true;
 }
 static synchronized void release(Uri key){reads.remove(key);File f=files.remove(key);if(f!=null)f.delete();}
 static void later(Uri u,long delay){new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(()->release(u),delay);}
 static synchronized Uri publish(Context c,byte[] jpeg)throws IOException{
  long now=System.currentTimeMillis();
  Iterator<Map.Entry<Uri,File>> it=files.entrySet().iterator();
  while(it.hasNext()){Map.Entry<Uri,File> entry=it.next();File old=entry.getValue();if(now-old.lastModified()>TTL){reads.remove(entry.getKey());old.delete();it.remove();}}
  if(files.size()>=32)throw new IOException("Too many active crop files");
  File f=File.createTempFile("selection-",".jpg",c.getCacheDir());
  try(FileOutputStream out=new FileOutputStream(f)){out.write(jpeg);}catch(IOException e){f.delete();throw e;}
  Uri token=Uri.parse("content://"+c.getPackageName()+".crop/"+UUID.randomUUID()+"/selection.jpg");
  files.put(token,f);later(token,TTL);return token;
 }
 static synchronized void clear(){for(File f:files.values())f.delete();files.clear();reads.clear();}
 public String getType(Uri u){synchronized(CropProvider.class){return files.containsKey(u)?"image/jpeg":null;}}
 public synchronized ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
  synchronized(CropProvider.class){
   File file=files.get(u);if(file==null||!"r".equals(mode))throw new FileNotFoundException();
   ParcelFileDescriptor fd=ParcelFileDescriptor.open(file,ParcelFileDescriptor.MODE_READ_ONLY);
   Runnable callback=reads.get(u);if(callback!=null)callback.run();
   return fd;
  }
 }
 public Cursor query(Uri u,String[] columns,String s,String[] args,String order){
  synchronized(CropProvider.class){
   File file=files.get(u);if(file==null)return null;
   MatrixCursor m=new MatrixCursor(columns==null?new String[]{"_display_name","_size"}:columns);
   MatrixCursor.RowBuilder row=m.newRow();
   for(String k:m.getColumnNames())row.add("_display_name".equals(k)?"selection.jpg":"_size".equals(k)?Long.valueOf(file.length()):null);
   return m;
  }
 }
 public Uri insert(Uri u,ContentValues v){return null;}
 public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
 public int delete(Uri u,String s,String[] a){return 0;}
}
