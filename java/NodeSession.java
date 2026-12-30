package studio.lut.printlab;
import android.app.AlertDialog;
import android.content.*;
import android.webkit.*;
import android.os.*;
import android.view.*;
import android.view.autofill.AutofillManager;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONArray;

final class NodeSession {
 static final ExecutorService disk=Executors.newSingleThreadExecutor();
 final WebNode n;
 final HashMap<WebView,Tab> tabs=new HashMap<>();
 final LinkedList<String> recent=new LinkedList<>(),events=new LinkedList<>();
 WebView returning;
 boolean prompt,off,measuring;
 long lastCrash;
 long last;
 int frames,slow;
 long worst;
 static class Tab {
  WebView opener;
  String safe,problem;
  boolean desktop,loading;
  int epoch;
  long start;
 }
 NodeSession(WebNode host){
  n=host;
  CookieManager.getInstance().setAcceptCookie(true);
  try{
   JSONArray arr=new JSONArray(n.prefs.getString("recent74","[]"));
   for(int i=0;i<arr.length()&&i<50;i++){String u=NodePolicy.history(arr.getString(i));if(u!=null)recent.add(u);}
  }catch(Exception ignored){}
 }
 final Runnable persist=this::flush;
 void flush(){disk.execute(()->{try{CookieManager.getInstance().flush();}catch(RuntimeException e){n.ui.post(()->event("会话写入失败"));}});}
 void save(){n.ui.removeCallbacks(persist);persist.run();}
 void pause(){off=true;n.uploadTicket++;n.lens.background();save();}
 void resume(){off=false;}
 void event(String text){
  if(n.closed)return;
  if(events.size()>=48)events.removeFirst();
  events.add((SystemClock.elapsedRealtime()/1000)+" s  "+text);
 }
 void attach(WebView v,WebView opener,boolean desktop){
  Tab t=new Tab();t.opener=opener;t.desktop=desktop;tabs.put(v,t);
  v.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_YES);
  v.setSaveEnabled(false);
  CookieManager.getInstance().setAcceptThirdPartyCookies(v,false);
  v.getSettings().setSupportMultipleWindows(true);
  v.getSettings().setJavaScriptCanOpenWindowsAutomatically(false);
  if(Build.VERSION.SDK_INT>=29)Watch.install(this,v);
 }
 static class Watch {
  static void install(NodeSession s,WebView v){
   v.setWebViewRenderProcessClient(new WebViewRenderProcessClient(){
    public void onRenderProcessUnresponsive(WebView p,WebViewRenderProcess proc){s.problem(p,"网页无响应 · 点此等待或恢复");}
    public void onRenderProcessResponsive(WebView p,WebViewRenderProcess proc){
     Tab t=s.tabs.get(p);
     if(t!=null&&t.problem!=null&&t.problem.startsWith("网页无响应")){t.problem=null;s.event("网页恢复响应");if(p==s.n.current)s.n.message("已恢复响应 · 保留当前网页");}
    }
   });
  }
 }
 void remember(WebView p,String url){
  Tab t=tabs.get(p);if(t==null)return;
  String u=NodePolicy.history(n.external(url));
  if(u==null)return;
  t.safe=u;
  if(u.equals(recent.peekFirst()))return;
  recent.remove(u);recent.addFirst(u);if(recent.size()>50)recent.removeLast();
  n.prefs.edit().putString("recent74",new JSONArray(recent).toString()).apply();
 }
 void history(){
  String[] list=recent.toArray(new String[0]);
  AlertDialog.Builder d=new AlertDialog.Builder(n.a).setTitle("最近访问 · 仅存站点和部分公开路径");
  if(list.length==0)d.setMessage("暂无浏览记录");
  else d.setItems(list,(a,i)->n.open(list[i],false));
  d.setNegativeButton("返回",null).setNeutralButton("清空列表",(a,i)->{recent.clear();n.prefs.edit().remove("recent74").apply();n.message("已清空列表，站点登录状态保留");}).show();
 }
 void nav(){
  WebView v=n.current;Tab t=tabs.get(v);if(t==null)return;
  n.previous.setEnabled(v.canGoBack());n.forward.setEnabled(v.canGoForward());
  n.previous.setAlpha(v.canGoBack()?1:.42f);n.forward.setAlpha(v.canGoForward()?1:.42f);
  n.reload.setText(t.loading?"停止":"刷新");
 }
 void start(WebView v,String url){
  Tab t=tabs.get(v);if(t==null)return;
  int rev=++t.epoch;t.start=SystemClock.elapsedRealtime();t.problem=null;t.loading=true;
  n.lens.navigation(v,url);
  if(n.current==v){nav();n.message("正在加载网页…");}
  n.ui.postDelayed(()->{if(tabs.get(v)==t&&rev==t.epoch&&t.loading&&t.problem==null)problem(v,"加载超过 18 秒 · 点此恢复或继续等候");},18000);
 }
 void finish(WebView v,String url){
  Tab t=tabs.get(v);if(t==null||!Objects.equals(url,v.getUrl()))return;
  if(t.problem!=null&&t.problem.startsWith("加载超过"))t.problem=null;
  if(t.loading&&t.problem==null){event("主文档完成 "+(SystemClock.elapsedRealtime()-t.start)+" ms");remember(v,url);}
  t.loading=false;
  n.ui.removeCallbacks(persist);n.ui.postDelayed(persist,900);
  if(v!=n.current)return;
  nav();
  if(t.problem!=null)n.message(t.problem);
  else if(BrowseRules.auth(url))n.message("站内登录 · 可用系统自动填充，暂不发送裁片");
  else if(!n.lens.active(v))n.message(ready(url));
 }
 String ready(String url){
  return NodePolicy.lensPage(url)&&n.jpeg!=null?"点搜索框内 Lens 或「导入图片」 · 仅上传当前裁片":n.jpeg==null?"长按图片可暂存 · 未发送照片":"裁片 "+n.size+" · 可重复导入";
 }
 void problem(WebView v,String reason){
  Tab t=tabs.get(v);if(t==null)return;
  t.problem=reason;event(reason);
  if(v==n.current){n.message(reason);nav();}
 }
 boolean issue(){Tab t=tabs.get(n.current);return t!=null&&t.problem!=null;}
 void refresh(){
  WebView v=n.current;Tab t=tabs.get(v);if(t==null)return;
  if(t.loading){v.stopLoading();t.loading=false;problem(v,"已停止加载 · 点此恢复");return;}
  new AlertDialog.Builder(n.a).setTitle("刷新当前网页？").setMessage("可能丢失网页内未保存的内容。其他标签和素材保留。")
   .setPositiveButton("刷新",(d,i)->{if(n.current==v&&tabs.containsKey(v)){n.lens.cancel();v.reload();}})
   .setNegativeButton("取消",null).show();
 }
 void recover(){
  WebView v=n.current;Tab t=tabs.get(v);if(t==null)return;
  new AlertDialog.Builder(n.a).setTitle(t.problem==null?"恢复网页":t.problem).setItems(new String[]{"继续等待，保留当前页","在新标签重新打开站点","停止 / 刷新当前页","查看诊断","关闭当前标签"},(d,i)->{
   if(v!=n.current)return;
   if(i==1)n.open(fallback(v),t.desktop);if(i==2)refresh();if(i==3)diagnose();if(i==4)n.closeTab();
  }).show();
 }
 WebView parent(WebView v){Tab t=tabs.get(v);return t!=null&&tabs.containsKey(t.opener)?t.opener:null;}
 String fallback(WebView v){
  Tab t=tabs.get(v);if(t!=null&&t.safe!=null)return t.safe;
  String url=NodePolicy.history(n.external((String)v.getTag()));if(url==null)url=NodePolicy.history(n.external(n.home));
  if(url!=null)return url;
  java.net.URI original=BrowseRules.parse(n.external(n.home));
  return original==null?"about:blank":"https://"+original.getRawAuthority()+"/";
 }
 void remove(WebView v,boolean crashed){
  Tab t=tabs.get(v);if(t==null||n.closed)return;
  WebView prev=parent(v);String url=fallback(v);int idx=n.pages.indexOf(v);boolean front=v==n.current;
  if(front){if(n.liveLens)n.editor.evaluateJavascript("window.closeLive76?.("+n.id+")",null);n.board.reset();n.uploadTicket++;n.generation++;if(crashed)n.lens.gone(v);else n.lens.cancel();}
  tabs.remove(v);n.pages.remove(v);n.deck.removeView(v);v.destroy();
  for(Tab other:tabs.values())if(other.opener==v)other.opener=null;
  if(returning==v)returning=null;
  save();
  if(n.pages.isEmpty()){n.current=null;if(crashed){
   long now=SystemClock.elapsedRealtime();boolean repeat=lastCrash!=0&&now-lastCrash<30000;lastCrash=now;
   n.open(repeat?"about:blank":url,t.desktop);
   if(repeat)problem(n.current,"连续退出，已暂停自动恢复 · 请打开历史或新标签");
  }else {n.end();return;}}
  else if(front)n.select(prev!=null?prev:n.pages.get(Math.min(idx,n.pages.size()-1)));
  else n.tabs.setText(""+n.pages.size());
  if(crashed){
   event("渲染进程退出");if(issue())return;n.say("网页进程已退出 · 可从历史重开，未保存的网页内容可能丢失");
  }else if(front&&prev!=null)n.message("已返回原标签 · 以网站显示的登录状态为准");
 }
 void blocked(WebView v){
  if(prompt||v!=n.current)return;
  WebView from=parent(v);final WebView original=from==null?v:from;
  prompt=true;
  AlertDialog dialog=new AlertDialog.Builder(n.a).setTitle("此登录方式需要独立浏览器")
   .setMessage("可留在原站选择邮箱登录。也可以在浏览器安全标签中从原站重新发起授权，完成后关闭该标签返回。登录状态由各自浏览器管理，不复制凭据。")
   .setPositiveButton("安全标签",(d,i)->{if(tabs.containsKey(original)){n.select(original);n.chrome(fallback(original));}})
   .setNegativeButton("回原站",(d,i)->{if(tabs.containsKey(original))n.select(original);}).create();
  dialog.setOnDismissListener(d->{prompt=false;if(from!=null&&tabs.containsKey(v)&&tabs.containsKey(from)&&tabs.get(v).safe==null)remove(v,false);});
  dialog.show();
 }
 void returned(){
  WebView v=returning;returning=null;
  if(v==null||!tabs.containsKey(v))return;
  n.show();if(v!=n.current)n.select(v);
  event("独立标签返回 · 未判断登录状态");
  n.message("已回原页 · 登录状态独立，点菜单可再次打开安全标签");
 }
 void accounts(){
  WebView v=n.current;
  boolean enabled=CookieManager.getInstance().acceptThirdPartyCookies(v);
  new AlertDialog.Builder(n.a).setTitle("账号与登录 · "+n.siteName(v.getUrl()))
   .setItems(new String[]{"系统自动填充与登录说明","查看或保存账号备注","使用浏览器安全标签",(enabled?"停用":"启用")+"本标签跨站 Cookie"},(d,i)->{
    if(n.closed||n.current!=v)return;
    if(i==0)autofill();
    if(i==1)SiteAccount.edit(n,v);
    if(i==2)n.chrome(fallback(v));
    if(i==3){
     if(enabled){CookieManager.getInstance().setAcceptThirdPartyCookies(v,false);n.say("已恢复默认限制");return;}
     new AlertDialog.Builder(n.a).setTitle("允许本标签使用第三方 Cookie？")
      .setMessage("仅在信任站点且嵌入登录异常时启用。第三方可能跟踪浏览活动。此开关随标签关闭而重置，已写入的 Cookie 按其有效期保留。")
      .setNegativeButton("取消",null).setPositiveButton("允许",(a,j)->{
       if(tabs.containsKey(v)){CookieManager.getInstance().setAcceptThirdPartyCookies(v,true);n.say("本标签已允许，请重试站内登录");}
      }).show();
    }
   }).setNegativeButton("返回",null).show();
 }
 void autofill(){
  WebView v=n.current;
  new AlertDialog.Builder(n.a).setTitle("账号与会话 · "+n.siteName(v.getUrl()))
   .setMessage("普通登录保留站点允许的有效会话。账号和密码由系统自动填充服务管理。会话过期、网站退出或浏览器切换后可能需要重新登录。")
   .setPositiveButton("请求自动填充",(d,i)->{
    AutofillManager m=n.a.getSystemService(AutofillManager.class);
    if(m!=null&&m.isEnabled()&&n.current==v){v.requestFocus();m.requestAutofill(v);n.message("点网页账号或密码框，选择系统建议");}
    else n.say("请在系统设置中启用密码自动填充");
   }).setNeutralButton("安全标签",(d,i)->n.chrome(fallback(v))).setNegativeButton("返回",null).show();
 }
 void sample(){
  if(measuring)return;
  measuring=true;worst=last=slow=frames=0;
  n.say("请连续滚动、缩放或拖动 10 秒");
  long start=SystemClock.elapsedRealtime();
  Choreographer.getInstance().postFrameCallback(new Choreographer.FrameCallback(){
   public void doFrame(long now){
    if(n.closed||off||n.mode==2){measuring=false;event("采样中断");return;}
    if(last>0){long ms=(now-last)/1000000;worst=Math.max(worst,ms);if(ms>32)slow++;frames++;}
    last=now;
    if(SystemClock.elapsedRealtime()-start<10000){Choreographer.getInstance().postFrameCallback(this);return;}
    measuring=false;String msg="UI 回调间隔 "+frames+" 次，>32ms 有 "+slow+" 次，最长 "+worst+"ms";event(msg);n.say(msg);
   }
  });
 }
 void diagnose(){
  if("pinterest".equals(BrowseRules.site(n.current.getUrl()))||!n.trace.current.isEmpty()&&NodePolicy.sensitive(n.current.getUrl())){n.trace.show();return;}
  general();
 }
 void general(){
  String text="光屿 3.4.5 · Android "+Build.VERSION.SDK_INT+" · WebView "+(WebView.getCurrentWebViewPackage()==null?"?":WebView.getCurrentWebViewPackage().versionName)
   +"\n仅当前节点，时间为开机后秒数。UI 回调不等于网页帧率。\n"+android.text.TextUtils.join("\n",events);
  new AlertDialog.Builder(n.a).setTitle("网页诊断").setMessage(text).setNegativeButton("返回",null)
   .setNeutralButton("采样 10 秒",(d,i)->sample()).setPositiveButton("复制记录",(d,i)->n.a.getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("网页诊断",text))).show();
 }
}
