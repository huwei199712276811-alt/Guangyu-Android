package studio.lut.printlab;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;
import android.app.*;
import android.widget.*;
import android.view.*;
import android.webkit.WebView;
final class Downloads354 {
 final WebNode n;
 final LinkedList<Job> jobs=new LinkedList<>();
 final ExecutorService pool=Executors.newFixedThreadPool(2);
 Downloads354(WebNode web){n=web;}
 class Job {
  final String token,binding;
  final Transfer354 transfer;
  volatile String state;
  boolean active;
  Job(String u,String ua,String k,String b){
   token=k;binding=b;
   transfer=new Transfer354(u,ua,new File(n.a.getCacheDir(),"gy-"+UUID.randomUUID()+".part"),WebNode.MAX);
  }
  void start(){
   active=true;state="等待";transfer.cancelled=false;
   pool.execute(()->{
    boolean ok=false;
    try{
     state="下载中";transfer.receive(target->(HttpsURLConnection)target.openConnection());
     transfer.check();state="校验中";
     synchronized(n){
      transfer.check();
      try(InputStream data=new FileInputStream(transfer.file)){n.saveImage(data,token);}
     }
     ok=true;state="已完成";
    }catch(Exception e){
     state=transfer.cancelled?"已取消":e instanceof java.net.SocketTimeoutException?"连接超时":e instanceof javax.net.ssl.SSLException?"安全连接失败":e.getClass()==IOException.class&&e.getMessage()!=null&&!e.getMessage().contains("/")?e.getMessage():"传输失败或图片无效";
    }finally{
     if(ok||n.closed||transfer.cancelled)transfer.file.delete();
     boolean success=ok;
     n.ui.post(()->{
      active=false;
      if(!success&&!n.closed){n.inFlight.remove(token);n.downloadBinding.remove(token);n.board.saved(token,false);n.say(state+" · 在下载队列中重试");}
     });
    }
   });
  }
  void cancel(){
   if(!active||"校验中".equals(state))return;
   transfer.cancel();
   HttpsURLConnection c=transfer.connection;
   if(c!=null)new Thread(c::disconnect,"GY-cancel").start();
  }
  void retry(){
   if(active||n.inFlight.size()>=5||!n.inFlight.add(token)){n.say("任务正在运行或队列已满");return;}
   if(!binding.isEmpty())n.downloadBinding.put(token,binding);
   start();
  }
 }
 void enqueue(WebView web,String url,String token,String binding){
  while(jobs.size()>=16){
   Iterator<Job> it=jobs.descendingIterator();
   while(it.hasNext()){Job j=it.next();if(!j.active){j.transfer.file.delete();it.remove();break;}}
  }
  Job j=new Job(url,web.getSettings().getUserAgentString(),token,binding);jobs.addFirst(j);j.start();
 }
 void close(){
  for(Job j:jobs){j.cancel();j.transfer.file.delete();}
  pool.shutdownNow();jobs.clear();
 }
 void show(){
  ScrollView scroll=new ScrollView(n.a);LinearLayout box=new LinearLayout(n.a);box.setOrientation(LinearLayout.VERTICAL);scroll.addView(box);
  AlertDialog dlg=new AlertDialog.Builder(n.a).setTitle("图片下载队列").setView(scroll).setPositiveButton("返回网页",null).setNeutralButton("素材栏",(d,i)->n.shelf()).show();
  if(jobs.isEmpty()){TextView empty=new TextView(n.a);empty.setText("  暂无 HTTPS 下载任务");box.addView(empty);}
  for(Job j:jobs){
   Button b=new Button(n.a);box.addView(b,-1,-2);b.setAllCaps(false);
   b.setOnClickListener(v->{if(j.active)j.cancel();else if(!"已完成".equals(j.state))j.retry();});
   new Runnable(){public void run(){
    if(!dlg.isShowing()||n.closed)return;
    Transfer354 t=j.transfer;b.setText(BrowseRules.name(t.url)+" · "+j.state+"\n"+(t.bytes/1024)+" KiB"+(t.total>0?" / "+t.total/1024+" KiB":"")+(j.active?" · 取消":"已完成".equals(j.state)?"":" · 重试"));
    b.setEnabled(!"已完成".equals(j.state)&&!"校验中".equals(j.state));n.ui.postDelayed(this,450);
   }}.run();
  }
 }
}
