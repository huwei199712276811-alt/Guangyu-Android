package studio.lut.printlab;

import android.app.*;
import android.content.*;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.SystemClock;
import android.webkit.*;
import java.io.*;
import java.util.*;
import java.util.function.Consumer;

// One foreground file request at a time. Only the platform chooser can deliver a Pinterest file.
final class LensFlow {
 final WebNode n;
 SearchTask task;
 long nextLive;
 int rebinds;
 boolean selecting;
 void mark(String code){if(task!=null)n.trace.stage(task.taskId,code);}
 void begin(WebView v){
  page=v;since=SystemClock.elapsedRealtime();
  task=new SearchTask(n,v,n.session.tabs.get(v).epoch);key=task.taskId;
  n.trace.begin(task,v);n.board.begin(v,key,task.binding);
 }
 void background(){
  if(task==null||selecting)return;
  mark("PAUSED");cancel();
 }
 void history(WebView v,String u){
  if(!active(v)||task==null)return;
  n.trace.put("navClass",NodePolicy.nav(u));
  if(!NodePolicy.lensObserve(u)||(!delivered&&pending!=null&&!NodePolicy.sameEntry(expected,u)))stop("页面已变更，已停止本次供图");
 }
 boolean allowed(){return page!=null&&n.allowed(page,page.getUrl())&&
   (task==null?Objects.equals(expected,page.getUrl()):NodePolicy.sameEntry(expected,page.getUrl()));}
 void failure(String code,String message){if(task!=null)n.trace.error(task.taskId,code);stop(message);}

 final String js;
 WebView page;
 String key;
 int run;
 boolean delivered,observing,manual,explicitSearch,supplying;
 String snapshot="";
 Uri issued; int document; long lastResult; boolean matched,preview,submitted;
 long since;
 String last="";
 ValueCallback<Uri[]> pending;
 AlertDialog dialog;
 String expected;
 int request,serial;
 LensFlow(WebNode n){this.n=n;js="("+WebNode.resource(n.a,"lens74.js")+")";}
 boolean active(WebView p){return p!=null&&p==page;}
 boolean ok(int rev){return rev==run&&!n.closed&&page!=null&&n.current==page&&(!n.reframing||n.liveLens&&page==n.liveTab)&&n.pages.contains(page);}
 void gone(WebView p){if(active(p)){key=null;mark("RENDERER_GONE");cancel();}}
 void cancel(){
  ++run;document++;rebinds=0;task=null;selecting=false;
  if(issued!=null){if(issued.equals(n.crop))n.crop=null;CropProvider.later(issued,delivered?120000:0);issued=null;}
  matched=preview=submitted=false;lastResult=0;
  WebView old=page;page=null;
  if(dialog!=null){dialog.dismiss();dialog=null;}
  ValueCallback<Uri[]> cb=pending;pending=null;request=0;
  if(cb!=null)cb.onReceiveValue(null);
  if(!n.closed&&old!=null&&key!=null&&n.pages.contains(old)&&NodePolicy.lensObserve(old.getUrl()))old.evaluateJavascript(js+"('stop','"+key+"',0,1)",null);
  defer345=false;key=null;observing=delivered=manual=explicitSearch=supplying=false;snapshot="";last="";
 }
 void navigation(WebView v,String url){
  if(!active(v))return;
  if(task!=null)n.trace.put("navClass",NodePolicy.nav(url));
  if(!(delivered?NodePolicy.lensObserve(url):NodePolicy.lensPage(url)) ){
   failure(NodePolicy.sensitive(url)?"AUTH_REQUIRED":"CANCELLED",NodePolicy.sensitive(url)?"登录或认证中断 · 完成后重新导入":"已离开 Pinterest 搜图页面");return;
  }
  if(pending!=null){
   // A new document cannot inherit a file callback. A same-document history update never comes here.
   boolean retry=explicitSearch&&task!=null&&NodePolicy.sameEntry(expected,url);
   mark("CANCELLED_DOCUMENT");cancel();
   if(retry)n.say("页面已重建，请点导入图片重试");return;
  }
  document++;
  if(task!=null)n.trace.put("documentEpoch",n.session.tabs.get(v).epoch);
  if(delivered){n.session.event("搜索结果导航 · 保留本次任务");schedule(run,550);}
  else scheduleSeek(run,0,420);
 }
 void scheduleSeek(int rev,int tries,long delay){int doc=document;n.ui.postDelayed(()->{if(doc==document)seek(rev,tries);},delay);}
 void schedule(int rev,long delay){int doc=document;n.ui.postDelayed(()->{if(doc==document)poll(rev);},delay);}
 boolean route(){return delivered?NodePolicy.lensObserve(page.getUrl()):NodePolicy.lensPage(page.getUrl());}
 void status(String text){
  if(!text.equals(last)){last=text;n.message(text);n.board.status(text);n.session.event(text);}
 }
 void stop(String s){cancel();n.say(s);n.board.status(s);n.session.event(s);}
 void start(WebView v){
  if(n.session.off||n.closed||n.mode==2||n.jpeg==null||n.current!=v)return;
  if(n.trace.cooldown>SystemClock.elapsedRealtime()){n.say("站点限流，请稍后重试");return;}
  long remaining=nextLive-SystemClock.elapsedRealtime();
  if(n.liveLens&&remaining>0){
   final int ticket=++n.uploadTicket;
   n.message("已更新选框 · 等待上次提交间隔");
   n.ui.postDelayed(()->{if(ticket==n.uploadTicket&&n.liveLens&&n.liveTab==v&&NodePolicy.lensPage(v.getUrl()))start(v);},remaining);
   return;
  }
  mark("SUPERSEDED");cancel();if(n.layers&&n.cropBinding.isEmpty()){n.say("请等待当前裁片与照片关联后再试");return;}n.collectBtn.setText("取图");explicitSearch=true;n.uploadTicket++;begin(v);status("1/4 等待 Pinterest 搜索页");int rev=run;seek(rev,0);
  n.ui.postDelayed(()->{if(ok(rev)&&!delivered&&pending==null)failure("HANDOFF_REQUIRED","Lens 未响应 · 可手动点击搜索栏相机或打开诊断");},22500);
 }
 void evaluate(String op,int rev,Consumer<String> out){
  if(!ok(rev)||!route())return;int doc=document;
  final SearchTask job=task;if(job==null)return;
  double ratio=(double)job.width/job.height;
  page.evaluateJavascript(js+"('"+op+"','"+key+"',"+job.byteLength+","+ratio+","+
   org.json.JSONObject.quote("arm".equals(op)?job.assetHash:"")+")",r->{
   if(ok(rev)&&doc==document&&route())out.accept(n.decode(r));
  });
 }
 void seek(int rev,int attempt){
  if(!ok(rev)||pending!=null||observing||delivered)return;
  if(n.session.off){cancel();return;}
  String u=page.getUrl();
  if(SystemClock.elapsedRealtime()-since>20000){failure("HANDOFF_REQUIRED","请点站内搜索栏 → 相机 → 选择图片，再选使用裁片");return;}
  if(u==null||u.equals("about:blank")||page.getProgress()<20){scheduleSeek(rev,attempt+1,450);return;}
  if(!NodePolicy.lensPage(u)){stop("当前页不支持 Lens · 请登录后回 Pinterest 首页重试");return;}
  evaluate("seek",rev,s->{
   if(pending!=null||observing||delivered)return;
   evaluate("counts",rev,count->{if(count.matches("[0-9]+/[0-9]+/[0-9]+"))n.trace.put("entryCandidates",count);});
   if("input".equals(s)||"clicked".equals(s))mark("P02_LENS_OPEN");
   switch(s){
    case "login":failure("AUTH_REQUIRED","请先在站内登录 · 登录后点导入图片");return;
    case "guest":if(attempt>=5){failure("AUTH_REQUIRED","访客页未显示 Lens · 请先登录，再点导入图片");return;}break;
    case "ambiguous":status("入口不唯一 · 请点搜索栏内的 Lens");break;
    case "clicked":status("1/4 已点 Lens · 等待文件选择器");break;
    case "input":status("已定位图片框 · 若未弹窗，请点网页上传按钮");break;
    case "loading":break;
    default:status("1/4 已加载 · 正在查找搜索栏 Lens");
   }
   scheduleSeek(rev,attempt+1,attempt<6?420:950);
  });
 }
 boolean choose(WebView p,ValueCallback<Uri[]> cb,WebChromeClient.FileChooserParams opt){
  String url=p.getUrl();boolean pin=NodePolicy.lensPage(url);
  if(pin&&n.trace.cooldown>SystemClock.elapsedRealtime()){cb.onReceiveValue(null);n.say("站点限流，稍后再试");return true;}
  if((n.mode==2&&!(pin&&active(p)&&task!=null&&explicitSearch&&!delivered))||n.session.off||!n.allowed(p,url)||n.isPP(url)||NodePolicy.sensitive(url)||"pinterest".equals(BrowseRules.site(url))&&!pin||
    (opt.getMode()!=0&&opt.getMode()!=1)||!NodePolicy.jpeg(opt.getAcceptTypes())){
   cb.onReceiveValue(null);n.say("请从支持的网站图片搜索或修图入口上传 JPEG");return true;
  }
  if(pending!=null){cb.onReceiveValue(null);return true;}
  if(!active(p)||delivered){
   cancel();if(pin)begin(p);else page=p;
  }
  if(pin){mark("P03_FILE_REQUEST");n.trace.inc(key,"chooseEvent",1);}

  n.uploadTicket++;expected=url;pending=cb;
  final int rev=run;
  if(pin)status("2/4 网页已请求文件 · 正在核对 Lens");
  if(pin){
   if(opt.getMode()!=WebChromeClient.FileChooserParams.MODE_OPEN){failure("HANDOFF_REQUIRED","请选择单图上传入口");return true;}
   if(opt.isCaptureEnabled()){failure("CAPTURE_ONLY","请使用选择图片，勿使用拍照入口");return true;}
   final boolean automatic=explicitSearch&&opt.getMode()==WebChromeClient.FileChooserParams.MODE_OPEN;
   evaluate("blocked",rev,source->{
    if(pending!=cb)return;
    if("blocked".equals(source)){failure("BLOCKED_INPUT","已拒绝非搜图文件框");return;}
    if(!automatic){showConfirm(rev,url,true);return;}

   evaluate("claim",rev,s->{if(!ok(rev)||pending!=cb||dialog!=null)return;if("claimed".equals(s))supply(rev,null);else showConfirm(rev,url,pin);});
   });
   n.ui.postDelayed(()->{if(ok(rev)&&pending==cb&&!observing&&!supplying&&dialog==null)showConfirm(rev,url,pin);},2500);
   return true;
  }
  showConfirm(rev,url,pin);return true;
 }
 boolean defer345;
 void resume345(){if(defer345){defer345=false;if(pending!=null&&page==n.current&&allowed())showConfirm(run,expected,NodePolicy.lensPage(expected));}}
 void showConfirm(int rev,String url,boolean pin){
  if(!ok(rev)||pending==null||dialog!=null||supplying||selecting)return;
  if(n.mode==2){defer345=true;status("请展开网页确认上传");return;}
  dialog=new AlertDialog.Builder(n.a).setTitle(pin?"Pinterest · 确认 Lens 上传":"确认图片上传")
   .setMessage("当前页面 "+BrowseRules.name(url)+" 请求图片。仅确认当前搜索裁片，或手动选文件。")
   .setNegativeButton("取消",(d,i)->{if(ok(rev))stop("已取消，未提供文件");}).setOnCancelListener(d->{if(ok(rev))stop("已取消，未提供文件");})
   .setNeutralButton("手机文件",(d,i)->{if(ok(rev))pick();})
   .setPositiveButton("使用裁片",(d,i)->{if(ok(rev))supply(rev,null);}).show();
 }
 void pick(){
  selecting=true;request=1000+(serial++%30000);
  try{n.a.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),request);}
  catch(Exception e){stop("无可用文件选择器，请改用当前裁片");}
 }
 void picked(int code,Uri uri){
  if(request==0||request!=code||pending==null)return;
  request=0;selecting=false;
  if(uri==null||!"content".equals(uri.getScheme())||uri.getAuthority()==null||uri.getAuthority().contains(n.a.getPackageName())){stop("未选择可用图片");return;}
  manual=true;supply(run,uri);
 }
 void supply(int rev,Uri chosen){
  if(supplying)return; supplying=true;
  byte[] image=n.jpeg;
  if(!ok(rev)||!allowed()){cancel();return;}
  n.fileIO.execute(()->{
   try{
    Uri u=chosen==null?CropProvider.publish(n.a,image):chosen;
    ContentResolver resolver=n.a.getContentResolver();
    String type=resolver.getType(u);
    if(chosen==null){
     try(android.database.Cursor c=resolver.query(u,new String[]{"_display_name","_size"},null,null,null)){
      if(c==null||!c.moveToFirst()||!"selection.jpg".equals(c.getString(0))||c.getLong(1)!=image.length)throw new IOException();
     }
    }
    if(type==null||!type.matches("image/(png|webp|jpeg|jpg)"))throw new IOException();
    BitmapFactory.Options b=new BitmapFactory.Options();b.inJustDecodeBounds=true;
    byte[] data=SearchTask.read(resolver.openInputStream(u),32*1024*1024);
    BitmapFactory.decodeByteArray(data,0,data.length,b);
    if(b.outWidth<1||b.outHeight<1||(long)b.outWidth*b.outHeight>64000000L||!type.equals(b.outMimeType))throw new IOException();
    if(chosen==null&&(!Arrays.equals(data,image)||data.length<4||data[0]!=(byte)255||data[1]!=(byte)216))throw new IOException();
    String hash=SearchTask.digest(data);
    n.ui.post(()->{
     if(!ok(rev)){if(chosen==null)CropProvider.release(u);return;}
     if(chosen==null)issued=u;
     if(n.jpeg!=image||!allowed()||task!=null&&!task.binding.equals(n.cropBinding)){stop("页面或裁片已变更，未发送");return;}
     if(!manual)n.crop=u;
     if(task==null){deliver(rev,u,false);return;}
     if(!manual&&(task.width!=b.outWidth||task.height!=b.outHeight)){failure("SIZE_MISMATCH","图片尺寸已变化，请重试");return;}
     task=new SearchTask(task,u,manual,type,b.outWidth,b.outHeight,data.length,hash);
     final String id=task.taskId;
     if(!manual){
      java.lang.ref.WeakReference<WebNode> owner=new java.lang.ref.WeakReference<>(n);
      CropProvider.monitor(u,()->{WebNode host=owner.get();if(host!=null&&!host.closed)host.ui.post(()->host.trace.inc(id,"uriReadCount",1));});
     }
     else n.board.binding="{\"manual\":true}";
     n.trace.image(task);n.trace.put("uriReadable",true);mark("P04_URI_READY");
     observing=true;
     evaluate("arm",rev,s->{
      if(!observing)return;
      if(!"armed".equals(s)){observing=false;deliver(rev,u,false);return;}
      evaluate("snapshot",rev,ss->{if(observing){snapshot=ss;observing=false;deliver(rev,u,true);}});
     });
     n.ui.postDelayed(()->{if(ok(rev)&&observing){observing=false;deliver(rev,u,false);}},2400);
    });
   }catch(Exception e){n.ui.post(()->{if(ok(rev))failure("URI_INVALID","图片读取失败 · 请选有效 JPEG、PNG 或 WebP");});}
  });
 }
 void deliver(int rev,Uri u,boolean watch){
  if(!ok(rev)||pending==null)return;
  if(!allowed()||task!=null&&!task.manual&&!task.binding.equals(n.cropBinding)){stop("页面或裁片已变化，未发送");return;}
  ValueCallback<Uri[]> cb=pending;pending=null;delivered=true;since=SystemClock.elapsedRealtime();
  if(task!=null)nextLive=since+2500;
  mark("FILE_HANDOFF");
  cb.onReceiveValue(new Uri[]{u});
  if(!ok(rev))return;
  if(task==null){cancel();return;}
  n.trace.put("armed",watch);
  status((manual?"手机选图":"裁片")+"已交付，待网页确认");
  n.ui.postDelayed(()->{if(ok(rev)&&n.board.count()==0)failure("RESULT_UNCONFIRMED","网站未确认本次搜索，请检查网页或打开诊断");},46000);
  n.ui.postDelayed(()->{if(ok(rev))cancel();},89000);
  schedule(rev,180);
 }
 void poll(int rev){
  if(!ok(rev)||!delivered)return;
  if(n.session.off){cancel();return;}
  long elapsed=SystemClock.elapsedRealtime()-since;
  if(!route()){stop("网页已跳转 · 请核对登录与搜索页面");return;}
  if(n.board.count()>0&&(elapsed>88000||n.board.count()>=80)){cancel();return;}
  if(elapsed>44000&&n.board.count()==0){failure("RESULT_UNCONFIRMED",!matched&&!preview?"未确认网站接收图片 · 请点网页 Lens 再试":submitted?"已提交但未见新图片 · 请检查结果区":"未能确认提交 · 请检查网页搜索按钮");return;}
  if(!matched)evaluate("digest",rev,x->{
   if(x.matches("match|checking|mismatch|unavailable|pending|unknown")){
    n.trace.put("fileEvidence",x);
    if("match".equals(x)){matched=true;mark("P05_FILE_MATCH");}
   }
  });
  evaluate("watch",rev,s->{
   switch(s){
    case "mismatch":failure("FILE_MISMATCH","网页选中的图片与本次文件不符");return;
    case "results":
     if(lastResult==0)mark("P07_SEARCH_RESULT_CONFIRMED");
     evaluate("seen",rev,x->{if(x.matches("[0-9]{1,4}"))n.trace.put("resultsSeen",Integer.parseInt(x));});
     matched=preview=submitted=true;
     evaluate("rows",rev,raw->{
      if(!ok(rev))return;
      n.board.add(key,raw);int count=n.board.count();
      if(count>0){if(lastResult==0){
       lastResult=SystemClock.elapsedRealtime();mark("ROWS_VALIDATED");
       if(!n.reframing&&n.mode!=2)n.board.show(false);else if(n.mode==2){n.restoreBoard345=true;n.badge345();}
      }
      n.message("网页结果 "+count+" 张 · 点结果查看缩略图");}
      else status("已发现结果区域，等待可用图片");
      schedule(rev,count>0?1850:750);
     });return;
    case "empty":if(n.board.count()>0){cancel();return;}failure("NO_RESULTS_CONFIRMED","本次搜索无结果 · 请更换裁切");return;
    case "login":failure("AUTH_REQUIRED","登录或验证受阻 · 请先完成站内登录");return;
    case "offline":failure("NETWORK_ERROR","网络异常 · 连接恢复后重试");return;
    case "rejected":failure("UPLOAD_REJECTED","网站拒绝图片 · 请检查登录或缩小裁片");return;
    case "preview":
     if(!preview)mark("P05_PREVIEW");matched=preview=true;status("3/4 已接收预览 · 正在搜索");
     if(explicitSearch&&!submitted)evaluate("advance",rev,step->{if("submitted".equals(step)){submitted=true;mark("P06_SEARCH_SUBMITTED");status("3/4 已提交 · 等待新图片");}});
     break;
    case "changed":if(!matched)mark("P05_FILE_MATCH");matched=true;status("网站已选择对应文件 · 等待 Lens 接收");break;
    case "lost":
     if(snapshot.isEmpty()||!snapshot.startsWith("{")){
      // Late arm cannot establish ownership of existing pins. Keep checking, never claim them.
      status("已交付，等待网页证据 · 可在原网页核对");
      evaluate("arm",rev,v->{if("armed".equals(v))evaluate("snapshot",rev,z->snapshot=z);});
      schedule(rev,1100);return;
     }
     if(++rebinds>9){failure("RESULT_UNCONFIRMED","未确认查询归属，保留网页供核对");return;}
     if(page.getProgress()<35){schedule(rev,550);return;}
     int doc=document;
     page.evaluateJavascript(js+"('resume','"+key+"',"+task.byteLength+","+((double)task.width/task.height)+","+org.json.JSONObject.quote(snapshot)+","+matched+","+preview+","+submitted+")",out->{
      if(!ok(rev)||document!=doc)return;
      if(!"armed".equals(n.decode(out)))status("结果页未确认 · 等待视觉搜索信息");
      schedule(rev,600);
     });return;
   }
   schedule(rev,850);
  });
 }
}
