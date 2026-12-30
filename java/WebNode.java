package studio.lut.printlab;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.*;
import android.text.TextUtils;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;
import org.json.JSONArray;

final class WebNode {
 interface Listener {void finish(int code,byte[] data);}
 final NodeSession session;
 final LensTrace trace=new LensTrace(this);
 final LinearLayout nav,liveBar;
 final LinkedHashSet<File> lastSelection=new LinkedHashSet<>();
 final Map<String,Integer> sendingTasks=new HashMap<>();
 final LensFlow lens; final LensBoard board; TextView liveButton; int cropRev; WebView liveTab;
 final TextView previous,forward,reload;
 boolean scheduled;
 void nextFrame(){
  if(scheduled)return;
  scheduled=true;
  pane.postOnAnimation(()->{scheduled=false;layout();});
 }
 final Activity a;final WebView editor; final FrameLayout root,deck;final LinearLayout pane,head,bar;
 final TextView address,badge,hint,pin,modeBtn,tabs,grip,collectBtn;final ProgressBar progress;
 final ArrayList<WebView> pages=new ArrayList<>();
 final Listener callback;final int id;volatile byte[] jpeg;final String home;String size;
 final boolean layers; final File folder;final SharedPreferences prefs;
 final ExecutorService fileIO=Executors.newSingleThreadExecutor();final ExecutorService io=Executors.newSingleThreadExecutor();final Handler ui=new Handler(Looper.getMainLooper());
 final Downloads354 downloads=new Downloads354(this);
 final Set<String> inFlight=new HashSet<>();
 volatile String cropBinding="";
 final java.util.concurrent.ConcurrentHashMap<String,String> downloadBinding=new java.util.concurrent.ConcurrentHashMap<>(); volatile boolean closed;volatile boolean liveLens;boolean simple,busy;int x,y,w,h,mode,restore;
 WebView current; volatile Uri crop;long generation;int uploadTicket;
 final View.OnLayoutChangeListener resize=(v,l,t,r,b,ol,ot,or,ob)->layout();
 static void warm(Activity a){WebView.getCurrentWebViewPackage();}
 WebNode(Activity host,WebView local,byte[] data,boolean canva,boolean auto,String provider,Listener cb,String start,int W,int H,int job){
  a=host;script="("+resource(host,"transfer73.js")+")";editor=local;root=(FrameLayout)local.getParent();callback=cb;jpeg=data;id=job;
  layers=start!=null||!BrowseRules.url69(provider).isEmpty();
  home=start!=null?start:layers?BrowseRules.url69(provider):canva?BrowseRules.CANVA:BrowseRules.HOME;
  BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;
  if(data!=null){BitmapFactory.decodeByteArray(data,0,data.length,o);W=o.outWidth;H=o.outHeight;}
  size=W+" × "+H;
  folder=new File(a.getFilesDir(),"web-shelf");folder.mkdirs();
  prefs=a.getSharedPreferences("node72",0);
  x=prefs.getInt("x",dp(10));y=prefs.getInt("y",dp(60));w=prefs.getInt("w",dp(315));h=prefs.getInt("h",dp(445));
  pane=new LinearLayout(a);pane.setOrientation(LinearLayout.VERTICAL);pane.setBackground(bg(0xf7121c29,15));pane.setClipToOutline(true);pane.setClickable(true);pane.setElevation(dp(12));pane.setPadding(dp(3),dp(3),dp(3),dp(3));
  session=new NodeSession(this);lens=new LensFlow(this);board=new LensBoard(this);
  head=row();grip=btn(head,"⠿",.8f,false,()->toggle());drag(grip,false);grip.setContentDescription("拖动网页窗口");
  address=btn(head,"网页节点",3.5f,false,this::address);address.setTextSize(12);
  tabs=btn(head,"1",.8f,false,this::listTabs);
  modeBtn=btn(head,"浮窗",1.2f,false,this::toggle);btn(head,"收起",1.2f,false,this::mini);btn(head,"×",.86f,false,this::closeTab).setContentDescription("关闭网页");
  progress=new ProgressBar(a,null,android.R.attr.progressBarStyleHorizontal);progress.setProgressTintList(android.content.res.ColorStateList.valueOf(0xffbfff62));pane.addView(progress,-1,dp(2));
  hint=new TextView(a);hint.setTextColor(0xffc4d5df);hint.setTextSize(11);hint.setGravity(Gravity.CENTER);hint.setSingleLine();hint.setEllipsize(TextUtils.TruncateAt.END);pane.addView(hint,-1,dp(24));
  deck=new FrameLayout(a);pane.addView(deck,new LinearLayout.LayoutParams(-1,0,1));
  nav=row();
  previous=btn(nav,"后退",1,false,()->{if(current.canGoBack())current.goBack();});
  forward=btn(nav,"前进",1,false,()->{if(current.canGoForward())current.goForward();});
  reload=btn(nav,"刷新",1,false,session::refresh);
  btn(nav,"历史",1,false,session::history);
  btn(nav,"账号",1,false,session::accounts);
  btn(nav,"诊断",1,false,session::diagnose);
  if(data!=null&&layers)liveButton=btn(nav,"实时",1,false,()->{
   if(!NodePolicy.lensObserve(current.getUrl())){say("请先打开 Pinterest 搜索页");return;}
   new AlertDialog.Builder(a).setTitle("实时以图搜图").setMessage("开启后，移动裁切框并松手 450 毫秒会把该裁片发给 Pinterest。点完成即停止实时发送。").setNegativeButton("取消",null).setPositiveButton("开启",(d,i)->{
    if(!closed&&!busy&&!reframing&&NodePolicy.lensObserve(current.getUrl())){liveLens=true;liveTab=current;reframe();}
   }).show();
  });
  bar=row();
  btn(bar,"菜单",1.2f,false,this::menu);
  if(data!=null){
   btn(bar,"导入图片",2f,true,()->{if(NodePolicy.lensObserve(current.getUrl()))pinSearch();else if(allowed(current,current.getUrl()))confirm(current,false,false);else importOptions();});
   if(layers)btn(bar,"改裁切",1.55f,false,this::reframe);
  }
  collectBtn=btn(bar,"取图",1.16f,false,this::collect);
  collectBtn.setOnLongClickListener(v->{collectPage();return true;});
  badge=btn(bar,"素材",1.62f,false,this::shelf);
  drag(btn(bar,"◢",.62f,false,this::toggle),true);
  liveBar=row();
  btn(liveBar,"返回",1,false,()->{if(current.canGoBack())current.goBack();});
  btn(liveBar,"结果",1.25f,true,()->{if(board.count()>0)board.show(true);else say("等待网站确认，暂未取得本次图片");});
  btn(liveBar,"诊断",1,false,trace::show);
  btn(liveBar,"完成",1,false,()->editor.evaluateJavascript("window.closeLive76?.("+id+")",null));
  hint.setOnClickListener(v->{if(session.issue())session.recover();else if(isPP(current.getUrl()))exportPP();else if(jpeg!=null)importOptions();});
  pin=button("网页",false,this::show);pin.setSingleLine(false);pin.setMaxLines(2);pin.setElevation(dp(14));drag(pin,false);
  theme345();root.addView(pane);root.addView(pin);root.addOnLayoutChangeListener(resize);layout();counts();
  open(home,false);message(jpeg==null?"长按图片或下载到素材 · 未上传原图":"裁片 "+size+" · 上传可重复使用");
  if(layers)editor.evaluateJavascript("window.started72&&started72("+id+")",null);
  if(auto&&jpeg!=null&&!"pinterest".equals(provider))confirm(current,false,true);
 }
 int dp(float v){return Math.round(v*a.getResources().getDisplayMetrics().density);}
 GradientDrawable bg(int c,int radius){GradientDrawable b=new GradientDrawable();b.setColor(c);b.setCornerRadius(dp(radius));return b;}
 LinearLayout row(){LinearLayout v=new LinearLayout(a);v.setGravity(Gravity.CENTER_VERTICAL);pane.addView(v,-1,dp(48));return v;}
 TextView button(String label,boolean primary,Runnable task){
  TextView t=new TextView(a);t.setText(label);t.setTextSize(13);t.setAutoSizeTextTypeUniformWithConfiguration(9,13,1,android.util.TypedValue.COMPLEX_UNIT_SP);t.setGravity(Gravity.CENTER);t.setTextColor(primary?0xff10201b:0xffeef4fb);
  t.setTag(primary);skin345(t,primary);t.setSingleLine();t.setEllipsize(TextUtils.TruncateAt.END);
  t.setOnClickListener(v->task.run());return t;
 }
 TextView btn(LinearLayout row,String s,float weight,boolean primary,Runnable r){
  TextView t=button(s,primary,r);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(48),weight);lp.setMargins(dp(1.5f),0,dp(1.5f),0);row.addView(t,lp);return t;
 }
 boolean light345,restoreBoard345;
 int shelf345;
 void skin345(TextView t,boolean main){
  int ink=main?0xff13220e:light345?0xff172630:0xffe8edf1;
  t.setTextColor(new android.content.res.ColorStateList(new int[][]{{-android.R.attr.state_enabled},{}},new int[]{ink&0x65ffffff,ink}));
  GradientDrawable g=bg(main?0xffbfff62:light345?0xe6f5f9fc:0xda202a34,12);
  g.setStroke(Math.max(1,dp(.75f)),light345?0x2813202c:0x33ffffff);
  t.setBackground(new android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(main||light345?0x40244033:0x47ffffff),g,null));
 }
 void theme345(){
  light345=(a.getResources().getConfiguration().uiMode&48)==16;
  pane.setBackground(bg(light345?0xf5dae3eb:0xf4101419,18));
  hint.setTextColor(light345?0xff243444:0xffe8edf1);
  for(LinearLayout r:new LinearLayout[]{head,nav,bar,liveBar,(LinearLayout)board.panel.getChildAt(0)})
   for(int i=0;i<r.getChildCount();i++){TextView t=(TextView)r.getChildAt(i);skin345(t,Boolean.TRUE.equals(t.getTag()));}
  skin345(pin,false);board.panel.setBackground(bg(light345?0xf6dbe4ec:0xf5202a34,18));
 }
 void badge345(){
  if(pin==null)return;
  String source=current==null?"网页":siteName(current.getUrl());
  String s=hint.getText().toString();
  String state=lens.defer345?"待确认":s.contains("失败")||s.contains("未确认")||s.contains("限流")||s.contains("未见")?"⚠ 请检查":board.count()>0?"结果 "+board.count():lens.task!=null?"搜图中":"素材 "+shelf345;
  pin.setText(source.replaceFirst("^www[.]","")+"\n"+state);pin.setContentDescription(source+" · "+state+" · "+s);
 }
 void enter345(View t,int ms){
  t.animate().cancel();t.setAlpha(1);
  if(!android.animation.ValueAnimator.areAnimatorsEnabled()||a.getSystemService(PowerManager.class).isPowerSaveMode())return;
  t.setAlpha(.66f);t.animate().alpha(1).setDuration(ms).setInterpolator(new android.view.animation.PathInterpolator(.2f,.75f,.25f,1)).start();
 }
 void message(String s){if(!closed){hint.setText(s);hint.setContentDescription(s);if(mode==2)badge345();}}
 void say(String s){message(s);if(!closed)Toast.makeText(a,s,Toast.LENGTH_SHORT).show();}
 void drag(View v,boolean scale){
  v.setOnTouchListener(new View.OnTouchListener(){float u,t;int l,b;boolean moved;
   public boolean onTouch(View q,MotionEvent e){
    switch(e.getActionMasked()){
     case 0:u=e.getRawX();t=e.getRawY();moved=false;l=scale?w:x;b=scale?h:y;break;
     case 2:int dx=Math.round(e.getRawX()-u),dy=Math.round(e.getRawY()-t);
      if(!moved&&Math.abs(dx)+Math.abs(dy)<dp(5))break;
      moved=true;if(mode==0){mode=1;if(!scale){l=(int)u-dp(24);b=(int)t-dp(24);}}
      if(scale){w=l+dx;h=b+dy;}else{x=l+dx;y=b+dy;}nextFrame();break;
     case 3:layout();break;
     case 1:if(!moved)q.performClick();else{if(mode==2)x=x<root.getWidth()/2?0:root.getWidth();layout();save();}break;
    }return true;
   }});
 }
 void save(){if(mode==2)return;prefs.edit().putInt("x",x).putInt("y",y).putInt("w",w).putInt("h",h).apply();}
 void layout(){
  if(closed)return;
  int W=root.getWidth()-root.getPaddingLeft()-root.getPaddingRight(),H=root.getHeight()-root.getPaddingTop()-root.getPaddingBottom();
  if(W<1||H<1)return;board.layout();
  boolean split=reframing&&liveLens&&mode!=2;
  head.setVisibility(split?8:0);nav.setVisibility(split?8:0);bar.setVisibility(split?8:0);liveBar.setVisibility(split?0:8);
  w=Math.max(dp(300),Math.min(W,w));h=Math.max(dp(292),Math.min(H,h));
  int cw=mode==0?W:Math.min(W,mode==2?dp(98):w),ch=mode==0?H:Math.min(H,mode==2?dp(52):h);
  if(split){cw=W;ch=(int)(H*.36f);}else if(mode!=0){x=Math.max(0,Math.min(x,W-cw));y=Math.max(0,Math.min(y,H-ch));}
  View active=mode==2?pin:pane;
  pin.setVisibility(mode==2?0:8);pane.setVisibility(reframing&&!liveLens||mode==2?View.INVISIBLE:View.VISIBLE);
  ViewGroup.LayoutParams old=active.getLayoutParams();
  if(old==null||old.width!=cw||old.height!=ch)active.setLayoutParams(new FrameLayout.LayoutParams(cw,ch,Gravity.TOP|Gravity.LEFT));
  active.setTranslationX(split||mode==0?0:x);active.setTranslationY(split?H-ch:mode==0?0:y);
  String label=mode==1?"全屏":"浮窗";
  if(!label.contentEquals(modeBtn.getText()))modeBtn.setText(label);
  hint.setVisibility(simple&&!split?8:0);
 }
 void mini(){if(mode!=2){restoreBoard345=board.panel.getVisibility()==0;board.hide();save();restore=mode;mode=2;x=0;layout();badge345();enter345(pin,180);editor.requestFocus();}}
 void show(){if(mode==2){mode=restore;x=prefs.getInt("x",dp(10));y=prefs.getInt("y",dp(54));layout();enter345(pane,200);lens.resume345();if(restoreBoard345&&board.count()>0)board.show(liveLens&&reframing);restoreBoard345=false;}}
 void toggle(){mode=mode==1?0:1;layout();enter345(pane,mode==1?160:220);save();}
 boolean back(){if(board.panel.getVisibility()==0){board.hide();return true;}if(reframing||mode==2)return false;if(current.canGoBack())current.goBack();else if(session.parent(current)!=null)closeTab();else mini();return true;}
 void dispose(){if(closed)return;lens.cancel();board.close();fileIO.shutdownNow();closed=true;downloads.close();session.save();session.tabs.clear();ui.removeCallbacksAndMessages(null);io.shutdownNow();root.removeOnLayoutChangeListener(resize);root.removeView(pane);root.removeView(pin);deck.removeAllViews();for(WebView v:pages)v.destroy();pages.clear();}
 void end(){dispose();callback.finish(-1,null);}
 void select(WebView v){
  if(!pages.contains(v)||closed)return;
  if(current!=v){if(lens.task!=null||board.count()>0){lens.mark("TAB_CHANGED");say("切换标签已停止搜图，已下载素材保留");}if(liveLens)editor.evaluateJavascript("window.closeLive76?.("+id+")",null);lens.cancel();board.reset();uploadTicket++;generation++;}
  current=v;collectBtn.setText(isPP((String)v.getTag())?"取回":"取图");for(WebView p:pages)p.setVisibility(p==v?0:View.INVISIBLE);tabs.setText(""+pages.size());address.setText(siteName(v.getUrl()));progress.setProgress(v.getProgress()==100?0:v.getProgress());
  session.nav();if(!lens.active(v))message(session.issue()?session.tabs.get(v).problem:session.ready(v.getUrl()));
 }
 void listTabs(){
  ArrayList<String> names=new ArrayList<>();for(WebView p:pages)names.add((p==current?"●  ":"")+siteName(p.getUrl()));
  names.add("＋ 新标签页");names.add("关闭当前标签");
  new AlertDialog.Builder(a).setTitle("保留中的网页").setItems(names.toArray(new String[0]),(d,i)->{
   if(i<pages.size())select(pages.get(i));else if(i==pages.size())open(home,false);
   else closeTab();
  }).show();
 }
 void address(){
  EditText text=new EditText(a);text.setSingleLine();text.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);text.setText(NodePolicy.sensitive(external(current.getUrl()))?session.fallback(current):external(current.getUrl()));text.selectAll();
  new AlertDialog.Builder(a).setTitle("网址 · 在新标签中打开").setView(text).setNeutralButton("Chrome",(d,i)->{String u=BrowseRules.input(text.getText().toString());if(u!=null)chrome(u);}).setPositiveButton("打开",(d,i)->{String u=BrowseRules.input(text.getText().toString());if(u!=null)open(u,false);else say("请输入 HTTPS 地址");}).setNegativeButton("取消",null).show();
 }
 void mode354(String url,boolean desktop){
  if(BrowseRules.parse(url)==null||NodePolicy.sensitive(url)){say("请从公开网页切换布局");return;}
  if(pages.size()>=6){say("请先关闭不用的标签");return;}
  prefs.edit().putBoolean("desktop354."+BrowseRules.name(url),desktop).apply();open(url,desktop,null,!desktop);
 }
 void marks354(String url){
  String safe=NodePolicy.history(url);
  ArrayList<String> list=new ArrayList<>(prefs.getStringSet("marks354",Collections.emptySet()));
  Collections.sort(list);
  AlertDialog.Builder dialog=new AlertDialog.Builder(a).setTitle("书签 · 只保存站点及公开路径").setNegativeButton("返回",null);
  dialog.setItems(list.toArray(new String[0]),(d,i)->open(list.get(i),false));
  if(safe!=null)dialog.setPositiveButton(list.contains(safe)?"移除当前书签":"收藏当前站点",(d,i)->{
   if(!list.remove(safe)){if(list.size()>=100){say("书签已满");return;}list.add(safe);}
   prefs.edit().putStringSet("marks354",new HashSet<>(list)).apply();say(safe);
  });
  dialog.show();
 }
 void search354(){
  EditText q=new EditText(a);q.setSingleLine();q.setHint("输入关键词");q.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
  String[] ids={"pinterest","bing","yandex","unsplash"};
  new AlertDialog.Builder(a).setTitle("选择图片搜索站点").setView(q).setItems(new String[]{"Pinterest","Bing","Yandex","Unsplash"},(d,i)->{
   String url=BrowseRules.search70(ids[i],q.getText().toString());if(url!=null)open(url,false);else say("请输入 1 至 240 个字符");
  }).setNegativeButton("取消",null).show();
 }
 void menu(){
  String url=current.getUrl();if(!BrowseRules.canBrowse(url))url=home;final String u=NodePolicy.sensitive(external(url))?session.fallback(current):external(url);
  new AlertDialog.Builder(a).setTitle("网页节点 · "+size).setItems(new String[]{"pinterest".equals(siteId(current.getUrl()))?"通过 Lens 上传裁片":"当前裁片粘贴到网页","网页下载图层管理","读取可见大图","切换简洁显示","浮窗 / 全屏","以桌面布局新开标签","使用 Chrome 打开网址","新标签打开首页","重新加载当前页…","结束网页任务…","从手机下载目录导入多张","复制当前裁片到系统剪贴板","更多导入方式 / 切换搜图站","前进","取回 Photopea PNG","网页异常恢复","在新标签使用手机布局","下载队列与重试","书签与收藏","搜索图片"},(d,i)->{
   switch(i){
    case 8:session.refresh();break;case 15:session.recover();break;case 16:mode354(u,false);break;
    case 17:downloads.show();break;
    case 18:marks354(u);break;
    case 19:search354();break;case 12:importOptions();break;case 13:if(current.canGoForward())current.goForward();break;case 14:if(isPP(current.getUrl()))exportPP();else say("请切换至 Photopea");break;case 0:confirm(current,true,false);break;case 1:shelf();break;case 2:read();break;
    case 3:simple=!simple;layout();break;case 4:toggle();break;case 5:mode354(u,true);break;
    case 6:chrome(u);break;
    case 7:open(home,false);break;case 10:importFiles();break;case 11:copyCrop();break;
    default:new AlertDialog.Builder(a).setMessage("网页中未保存的操作可能丢失，已下载的素材会保留。").setPositiveButton("结束",(p,n)->end()).setNegativeButton("返回",null).show();
   }
  }).show();
 }
 void chrome(String u){
  u=external(u);
  if(BrowseRules.parse(u)==null){say("请先打开 HTTPS 网页");return;}
  if(NodePolicy.sensitive(u))u=session.fallback(current);
  Intent i=new Intent(Intent.ACTION_VIEW,Uri.parse(u)).setPackage("com.android.chrome");
  Bundle options=new Bundle();options.putBinder("android.support.customtabs.extra.SESSION",null);
  options.putInt("android.support.customtabs.extra.TOOLBAR_COLOR",0xff182031);
  options.putInt("androidx.browser.customtabs.extra.INITIAL_ACTIVITY_HEIGHT_PX",Math.round(root.getHeight()*.82f));
  i.putExtras(options);
  try{session.returning=current;a.startActivityForResult(i,74);}
  catch(ActivityNotFoundException|SecurityException e){session.returning=null;say("未安装或已停用 Chrome · 可选择站内邮箱登录");}
 }
 void copyCrop(){
  if(jpeg==null){say("本次没有裁片");return;}final byte[] chosen=jpeg;
  new AlertDialog.Builder(a).setMessage("复制 JPEG 到系统剪贴板？在其他应用粘贴可能会分享照片。结束网页任务后裁片链接失效。")
   .setNegativeButton("取消",null).setPositiveButton("复制",(d,i)->io.execute(()->{
    try{
     if(closed||jpeg!=chosen)return;Uri u=crop!=null?crop:CropProvider.publish(a,chosen);
     ui.post(()->{if(closed||jpeg!=chosen)return;crop=u;
      try{ClipData clip=ClipData.newUri(a.getContentResolver(),"当前裁片",u);
       android.os.PersistableBundle flags=new android.os.PersistableBundle();flags.putBoolean("android.content.extra.IS_SENSITIVE",true);
       clip.getDescription().setExtras(flags);
       a.getSystemService(ClipboardManager.class).setPrimaryClip(clip);say("已复制 · 请到支持图片粘贴的输入框");
      }catch(Exception e){say("设备不支持复制，请点传裁片");}
     });
    }catch(Exception e){ui.post(()->say("无法复制裁片"));}
   })).show();
 }
 void importFiles(){
  try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);a.startActivityForResult(i,72);}
  catch(Exception e){say("未找到文件管理器");}
 }
 void imported(Intent i){
  if(i==null||closed)return;
  Set<Uri> items=new LinkedHashSet<>();if(i.getData()!=null)items.add(i.getData());
  ClipData c=i.getClipData();if(c!=null)for(int j=0;j<c.getItemCount()&&items.size()<12;j++)items.add(c.getItemAt(j).getUri());
  for(Uri u:items){
   if(u==null||!"content".equals(u.getScheme()))continue;
   io.execute(()->{try(InputStream in=a.getContentResolver().openInputStream(u)){saveImage(in,"local");}catch(Exception e){fail("local");}});
  }
 }
 void open(String url,boolean desktop){open(url,desktop,null,false);}
 void open(String url,boolean desktop,WebView parent,boolean mobile){
  if(closed||!BrowseRules.canBrowse(url))return;
  if(pages.size()>=6){say("已打开 6 页，请先关闭不用的标签");return;}
  final String dest=url.equals(BrowseRules.url69("photopea"))?PP:url;
  WebView v=new WebView(a);v.setTag(dest);WebSettings s=v.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSafeBrowsingEnabled(true);s.setBuiltInZoomControls(true);s.setDisplayZoomControls(false);s.setUseWideViewPort(true);s.setLoadWithOverviewMode(true);
  boolean wide=desktop||(!mobile&&prefs.getBoolean("desktop354."+BrowseRules.name(url),jpeg!=null&&"pinterest".equals(BrowseRules.site(url))));
  session.attach(v,parent,wide);
  if(wide)s.setUserAgentString(s.getUserAgentString().replaceFirst("\\(Linux[^)]*\\)","(X11; Linux x86_64)").replace(" Mobile "," "));
  v.setWebViewClient(new WebViewClient(){
   public WebResourceResponse shouldInterceptRequest(WebView page,WebResourceRequest req){
    if(isPP(req.getUrl().toString())&&req.isForMainFrame()){
     try{return new WebResourceResponse("text/html","UTF-8",a.getAssets().open("photopea73.html"));}
     catch(IOException e){return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));}
    }
    return null;
   }
   public boolean shouldOverrideUrlLoading(WebView page,WebResourceRequest req){
    String u=req.getUrl().toString();
    if(req.isForMainFrame()&&BrowseRules.googleLogin(u)){session.blocked(page);return true;}
    if(!BrowseRules.canBrowse(u)){
     if(req.isForMainFrame())session.problem(page,"无法打开外部协议 · 请使用站内登录或安全标签");
     return true;
    }
    return false;
   }
   public void onPageStarted(WebView p,String u,Bitmap icon){
    if(!pages.contains(p))return;
    if(BrowseRules.googleLogin(u)){p.stopLoading();if(lens.active(p)){lens.mark("AUTH_REQUIRED");lens.cancel();}session.blocked(p);return;}
    if(current==p){generation++;address.setText(siteName(u));}
    session.start(p,u);
   }
   public void doUpdateVisitedHistory(WebView p,String u,boolean reload){
    if(!pages.contains(p))return;
    if(p==current){address.setText(siteName(u));session.nav();}
    if(!session.tabs.get(p).loading)lens.history(p,u);
    if(!session.tabs.get(p).loading&&session.tabs.get(p).problem==null)session.remember(p,u);
   }
   public void onPageFinished(WebView p,String u){if(!pages.contains(p))return;if(current==p)address.setText(siteName(p.getUrl()));session.finish(p,u);}
   public void onReceivedError(WebView p,WebResourceRequest r,WebResourceError e){
    trace.http(p,r,e.getErrorCode());
    if(!r.isForMainFrame())return;
    if(lens.active(p))lens.failure("NETWORK_ERROR","网络异常 · 搜图已停止");
    int code=e.getErrorCode();
    String reason=code==ERROR_HOST_LOOKUP?"域名解析失败":code==ERROR_TIMEOUT?"连接超时":code==ERROR_CONNECT?"连接失败":code==ERROR_FAILED_SSL_HANDSHAKE?"安全连接失败":"网页加载失败";
    session.problem(p,reason+" ("+code+") · 点此恢复");
   }
   public void onReceivedHttpError(WebView p,WebResourceRequest r,WebResourceResponse res){
    trace.http(p,r,res.getStatusCode());
    if(!r.isForMainFrame())return;int code=res.getStatusCode();if(lens.active(p))lens.failure("HTTP_"+code,code==401||code==403?"登录或授权受阻":"网络异常 · HTTP "+code);
    session.problem(p,"HTTP "+code+(code==401?" · 需重新登录":code==403?" · 网站拒绝访问":code==429?" · 请稍后再试":" · 点此恢复"));
   }
   public boolean onRenderProcessGone(WebView p,RenderProcessGoneDetail d){session.remove(p,true);return true;}
  });
  v.setWebChromeClient(new WebChromeClient(){
   public boolean onConsoleMessage(ConsoleMessage e){
    if(v==current&&lens.task!=null&&e.messageLevel()==ConsoleMessage.MessageLevel.ERROR)trace.inc(trace.current,"scriptErrors",1);
    return true;
   }
   public void onProgressChanged(WebView p,int n){if(p==current)progress.setProgress(n==100?0:n);}
   public boolean onCreateWindow(WebView caller,boolean dialog,boolean gesture,Message msg){
    if(!gesture||caller!=current||closed||mode==2||reframing||pages.size()>=6||!(msg.obj instanceof WebView.WebViewTransport)){
     if(caller==current)say("弹窗未打开 · 请直接点击登录，最多保留 6 页");return false;
    }
    open("about:blank",false,caller,true);
    if(current==caller)return false;
    ((WebView.WebViewTransport)msg.obj).setWebView(current);msg.sendToTarget();
    session.event("站内新窗口 · 保留原页");return true;
   }
   public void onCloseWindow(WebView p){if(session.parent(p)!=null)session.remove(p,false);}
   public boolean onShowFileChooser(WebView p,ValueCallback<Uri[]> cb,FileChooserParams opts){
    return lens.choose(p,cb,opts);
   }
  });
  v.setDownloadListener((u,ua,disp,type,n)->{
   if(closed||current!=v)return;
   if(u.startsWith("blob:")||u.startsWith("data:image/")||BrowseRules.name(u).equals(siteName(v.getUrl())))download(v,u);
   else new AlertDialog.Builder(a).setTitle("下载图片到素材面板").setMessage(BrowseRules.name(u)).setNegativeButton("取消",null).setPositiveButton("下载",(d,i)->download(v,u)).show();
  });
  v.setOnLongClickListener(q->{WebView.HitTestResult r=v.getHitTestResult();if(r==null||r.getExtra()==null||!(r.getType()==5||r.getType()==8))return false;
   new AlertDialog.Builder(a).setTitle("图片素材").setItems(new String[]{"下载到网页图层管理","查看已下载素材"},(d,i)->{if(i==0)download(v,r.getExtra());else shelf();}).show();return true;});
  pages.add(v);deck.addView(v,-1,-1);select(v);if(parent==null)v.loadUrl(dest);
 }
 static final String PP="https://photopea.lut.invalid/editor";
 final String script;
 volatile boolean reframing;
 boolean isPP(String u){return PP.equals(u);}
 String siteName(String u){return isPP(u)?"www.photopea.com":BrowseRules.name(u);}
 String external(String u){return isPP(u)?BrowseRules.url69("photopea"):u;}
 String siteId(String u){return isPP(u)?"photopea":BrowseRules.site(u);}
 static String resource(Activity host,String name){
  try(InputStream in=host.getAssets().open(name);ByteArrayOutputStream out=new ByteArrayOutputStream()){
   byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1)out.write(b,0,n);
   return out.toString("UTF-8");
  }catch(Exception e){throw new IllegalStateException(e);}
 }
 void closeTab(){
  if(busy||reframing){say("请先完成当前操作");return;}
  final WebView target=current;
  new AlertDialog.Builder(a).setTitle(pages.size()>1?"关闭当前网页？":"关闭网页节点？")
   .setMessage("未保存的网页编辑会丢失，已经下载的素材和图层保留。")
   .setNegativeButton("取消",null).setNeutralButton("仅收起",(d,i)->mini())
   .setPositiveButton("关闭",(d,i)->{
    if(closed||!pages.contains(target))return;
    if(pages.size()==1){end();return;}
    session.remove(target,false);
   }).show();
 }
 void reframe(){
  if(!layers||jpeg==null||closed||busy||reframing){say("请从网页节点或以图搜图打开裁片");return;}
  lens.cancel();board.hide();uploadTicket++;generation++;reframing=true;layout();
  if(liveLens){board.reset();message("移动框选区域 · 松手后搜索");}
  editor.requestFocus();
  editor.evaluateJavascript("window.recrop73&&recrop73("+id+","+liveLens+")",v->{
   if(!closed&&reframing&&!"true".equals(v)){finishCrop(false);say("请回到原照片并关闭其他编辑面板");}
  });
 }
 void replaceCrop(byte[] data,int width,int height){
  generation++;uploadTicket++;crop=null;board.reset();collectBtn.setText("取图");jpeg=data;size=width+" × "+height;
 }
 void invalidateLive(int rev){
  if(closed||!liveLens||!reframing||rev<=cropRev)return;
  cropRev=rev;uploadTicket++;lens.mark("SUPERSEDED");lens.cancel();board.reset();message("等待松手 · 已停止上次搜图");
 }
 void commitLive(int rev,byte[] image,int width,int height,String meta){
  if(closed||!liveLens||!reframing||cropRev!=rev||current!=liveTab)return;
  replaceCrop(image,width,height);cropBinding=meta;
  pinSearch();
 }
 void finishCrop(boolean applied){
  boolean wasLive=liveLens;
  if(wasLive){uploadTicket++;if(!lens.delivered)lens.cancel();board.hide();liveLens=false;liveTab=null;cropRev=0;}
  reframing=false;layout();message((applied?"已替换 · ":"保留原裁片 · ")+size+(wasLive?" · 实时已关闭":" · 点导入图片发送"));
 }
 boolean allowed(WebView v,String u){
  return !closed&&(!reframing||liveLens&&v==liveTab&&NodePolicy.lensPage(u))&&jpeg!=null&&v==current&&u!=null&&u.equals(v.getUrl())&&(isPP(u)||BrowseRules.canSend(u)&&!NodePolicy.sensitive(u));
 }
 void shareImage(){
  if(jpeg==null)return;
  byte[] src=jpeg;
  io.execute(()->{
   try{
    if(closed||src!=jpeg)return;
    Uri uri=crop!=null?crop:CropProvider.publish(a,src);
    ui.post(()->{if(closed||jpeg!=src)return;crop=uri;
     try{
      Intent send=new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM,uri);
      send.setClipData(ClipData.newUri(a.getContentResolver(),"selection.jpg",uri));
      send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
      a.startActivity(Intent.createChooser(send,"使用当前裁片 · 选择识图应用"));
     }catch(Exception e){say("没有可用的图片接收应用");}
    });
   }catch(Exception e){ui.post(()->say("分享失败，请保存裁片后从相册选取"));}
  });
 }
 void importOptions(){
  if(jpeg==null){importFiles();return;}
  String url=current.getUrl();
  String note=BrowseRules.auth(url)?"当前是登录页，裁片未发送。可以返回搜图站或用 Chrome 登录。":isPP(url)?"Photopea 将从当前裁片新建文档。":"选择当前网站的导入方式。切换搜图站会保留当前页。";
  new AlertDialog.Builder(a).setTitle("导入图片  ·  "+size)
   .setItems(new String[]{isPP(url)?"导入到 Photopea":"自动导入当前裁片","pinterest".equals(siteId(url))?"Lens 文件上传（推荐）":"粘贴裁片到网页","分享给手机识图应用","保存裁片到手机…","用 Yandex 搜图","用 Bing 搜图","用 Google Lens 搜图","用 Pinterest 搜图","复制图片到系统剪贴板","用 Chrome 打开网站"},(d,i)->{
    switch(i){
     case 0:confirm(current,false,false);break;case 1:confirm(current,true,false);break;
     case 2:shareImage();break;case 3:saveCrop();break;
     case 8:copyCrop();break;case 9:chrome(BrowseRules.auth(url)?external(home):external(url));break;
     default:String dest=BrowseRules.url69(new String[]{"yandex","bing","lens","pinterest"}[i-4]);
      if(pages.size()>=6){say("请先关闭不用的标签");return;}
      open(dest,false);confirm(current,false,true);
    }
   }).setNegativeButton("取消",null).show();
  message(note);
 }
 byte[] toSave;
 void saveCrop(){
  try{toSave=jpeg;a.startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/jpeg").putExtra(Intent.EXTRA_TITLE,"selection-"+id+".jpg"),73);}
  catch(Exception e){toSave=null;say("无法打开系统保存窗口");}
 }
 void saved(Uri u){
  byte[] data=toSave;toSave=null;if(u==null||data==null||closed||!"content".equals(u.getScheme()))return;
  io.execute(()->{try(OutputStream s=a.getContentResolver().openOutputStream(u,"w")){s.write(data);ui.post(()->say("已保存 JPEG，可在网站或识图应用选择"));}catch(Exception e){ui.post(()->say("保存未完成"));}});
 }
 void pinSearch(){
  if(closed||session.off||mode==2||current==null||jpeg==null||reframing&&!liveLens)return;
  WebView v=current;
  if(NodePolicy.lensPage(v.getUrl())){lens.start(v);return;}
  if(!NodePolicy.lensObserve(v.getUrl())){say("请先登录并回到 Pinterest 首页或搜索页");return;}
  lens.cancel();int ticket=++uploadTicket;
  WebBackForwardList hist=v.copyBackForwardList();int pos=hist.getCurrentIndex();
  if(pos>0&&NodePolicy.lensPage(hist.getItemAtIndex(pos-1).getUrl()))v.goBack();
  else v.loadUrl(BrowseRules.url69("pinterest"));
  message("返回可上传的 Pinterest 入口");waitEntry(v,ticket,0);
 }
 void waitEntry(WebView v,int ticket,int step){
  ui.postDelayed(()->{
   if(closed||ticket!=uploadTicket||session.off||mode==2||current!=v)return;
   if(NodePolicy.lensPage(v.getUrl())&&!session.tabs.get(v).loading){lens.start(v);return;}
   if(step>=32||v.getUrl()!=null&&!"about:blank".equals(v.getUrl())&&NodePolicy.sensitive(v.getUrl())){say("入口未就绪，请完成登录后再次导入");return;}
   waitEntry(v,ticket,step+1);
  },350);
 }
 void confirm(WebView v,boolean paste,boolean initial){
  if(jpeg==null){say("无图搜索未提供裁片");return;}
  String u=initial?(String)v.getTag():v.getUrl();
  if(u==null||u.isEmpty())u=(String)v.getTag();
  if(!isPP(u)&&(!BrowseRules.canSend(u)||NodePolicy.sensitive(u))){unavailable(v,u);return;}
  if("pinterest".equals(BrowseRules.site(u))){
   if(initial&&!NodePolicy.lensPage(v.getUrl()))waitEntry(v,++uploadTicket,0);else pinSearch();return;
  }
  final String name=siteName(u);final byte[] src=jpeg;
  new AlertDialog.Builder(a).setTitle(isPP(u)?"导入 Photopea":paste?"粘贴当前裁片":"导入图片")
   .setMessage("仅向 "+name+" 提供当前 "+size+" JPEG。请确认有权发送。")
   .setNegativeButton("取消",null).setPositiveButton("确认",(d,i)->{
     if(!closed&&v==current&&jpeg==src)attempt(v,name,paste,++uploadTicket,0,false);
   }).show();
 }
 void unavailable(WebView v,String u){
  if(closed||current!=v)return;
  boolean login=BrowseRules.auth(u);
  new AlertDialog.Builder(a).setTitle(login?"登录页不会接收裁片":"当前页没有可用的上传入口")
   .setMessage(login?"请回到搜图站，或用 Chrome 在站内登录。Chrome 与浮窗的登录状态独立。":"可点网页里的相机或文件按钮使用原裁片。也可分享给手机识图应用，或改用其他搜图站。")
   .setPositiveButton("更多方式",(d,i)->importOptions()).setNegativeButton("返回",null)
   .setNeutralButton(login?"打开 Chrome":"分享裁片",(d,i)->{if(login)chrome(external((String)v.getTag()));else shareImage();}).show();
 }
 String invoke(String site,String op,String key,boolean trigger){
  return script.trim()+"("+JSONObject.quote(site)+","+JSONObject.quote(op)+","+JSONObject.quote(key)+","+trigger+")";
 }
 void attempt(WebView v,String name,boolean paste,int ticket,int step,boolean triggered){
  if(closed||ticket!=uploadTicket||v!=current||reframing)return;
  String u=v.getUrl();
  if(u==null||u.equals("about:blank")||v.getProgress()<15){
   if(step>=48){say("网页还没准备好，裁片仍保留");return;}
   ui.postDelayed(()->attempt(v,name,paste,ticket,step+1,triggered),380);return;
  }
  if(!allowed(v,u)||!name.equals(siteName(u))){unavailable(v,u);return;}
  String site=siteId(u),op=paste?"paste":"file";
  if("pinterest".equals(site)||NodePolicy.sensitive(u)){unavailable(v,u);return;}
  if("photopea".equals(site)&&!isPP(u)){say("请从网页节点打开 Photopea 编辑器");return;}
  message(isPP(u)?"正在等待 Photopea 编辑器就绪…":"正在定位 "+name+" 的图片入口…");
  v.evaluateJavascript(invoke(site,op,"",!triggered),reply->{
   if(ticket!=uploadTicket||closed||v!=current)return;
   String status=decode(reply);
   if("ready".equals(status)&&allowed(v,u)){
    push(v,u,generation,ticket,UUID.randomUUID().toString().replace("-",""),op,0);return;
   }
   if("ambiguous".equals(status)){say("有多个图片入口，请点对应的站内上传按钮");return;}
   if(step>=6&&!"pinterest".equals(site)&&"dropzone".equals(status)&&allowed(v,u)){
    push(v,u,generation,ticket,UUID.randomUUID().toString().replace("-",""),"drop",0);return;
   }
   if(step>=(isPP(u)?80:22)){
    if(isPP(u)){say("Photopea 尚未就绪，稍后点导入图片重试");return;}
    unavailable(v,v.getUrl());return;
   }
   ui.postDelayed(()->attempt(v,name,paste,ticket,step+1,triggered||"triggered".equals(status)),420);
  });
 }
 void push(WebView v,String url,long seq,int ticket,String key,String op,int pos){
  if("pinterest".equals(siteId(url))||!allowed(v,url)||seq!=generation||ticket!=uploadTicket)return;
  String guard="(()=>{if(location.origin!=="+JSONObject.quote("https://"+BrowseRules.name(url))+")return false;";
  String k="window['"+key+"']";
  if(pos<jpeg.length){
   int len=Math.min(98304,jpeg.length-pos);String part=Base64.encodeToString(jpeg,pos,len,Base64.NO_WRAP);
   if(pos==0)message("正在导入 "+size+" …");
   v.evaluateJavascript(guard+(pos==0?k+"=[];":"")+"if(!Array.isArray("+k+"))return false;"+k+".push('"+part+"');return true})()",r->{
    if("true".equals(r))push(v,url,seq,ticket,key,op,pos+len);
    else if(ticket==uploadTicket)say("当前页面已变化，未完成导入");
   });return;
  }
  v.evaluateJavascript(guard+"try{return "+invoke(siteId(url),op,key,false)+"}catch(e){return 'failed'}})()",r->{
   if(ticket!=uploadTicket||!allowed(v,url))return;
   switch(decode(r)){
    case "opening":watchPP(v,false,0);return;
    case "filled":message("裁片已填入文件框 · 请核对网站搜索结果");return;
    case "pasted":case "dropped":message("网页已接收事件，请确认图片是否显示");return;
    default:unavailable(v,url);
   }
  });
 }
 void exportPP(){
  WebView v=current;if(!isPP(v.getUrl()))return;
  v.evaluateJavascript("window.pp73&&pp73.save()",r->{if("true".equals(r))watchPP(v,true,0);else say("请等待 Photopea 就绪后再取回");});
 }
 void watchPP(WebView v,boolean exporting,int step){
  if(closed||!pages.contains(v)||!isPP(v.getUrl()))return;
  v.evaluateJavascript("window.pp73&&pp73.result()",r->{
   if(closed||!pages.contains(v))return;
   String s=decode(r);
   if(s.startsWith("blob:")){download(v,s);return;}
   if("loaded".equals(s)){message("Photopea 已处理裁片 · 点取回保存 PNG");return;}
   if("empty".equals(s)||step>=140){say("未收到有效结果，请检查文档或改用网页导出");return;}
   ui.postDelayed(()->watchPP(v,exporting,step+1),400);
  });
 }
 void collect(){
  if(current==board.source&&board.count()>0){board.show(false);return;}
  collectPage();
 }
 void collectPage(){
  WebView v=current;String origin=v.getUrl();
  if(isPP(origin)){exportPP();return;}
  if(BrowseRules.auth(origin)||BrowseRules.parse(origin)==null){say("请先打开图片搜索结果页");return;}
  java.util.function.Consumer<String> showResults=raw->{
   if(closed||v!=current||!origin.equals(v.getUrl()))return;
   try{
    JSONArray list=new JSONArray(raw);
    ArrayList<String> urls=new ArrayList<>();StringBuilder markup=new StringBuilder("<meta name=viewport content='width=device-width,initial-scale=1'><style>body{background:#141924;color:#e3eaf3;font:13px system-ui;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}a{position:relative;text-align:center;background:#232c37;border:2px solid transparent;border-radius:12px;overflow:hidden;color:inherit;text-decoration:none;padding:4px}img{object-fit:contain;width:100%;height:126px;display:block}a.active{color:#c4fa58;border-color:#c4fa58}i{position:absolute;top:7px;right:7px;border-radius:9px;background:#c4fa58;color:#101612;padding:2px 6px;font-style:normal}i:empty{display:none}</style>");
    for(int j=0;j<list.length()&&urls.size()<36;j++){
     JSONArray r=list.getJSONArray(j);String u=r.getString(0);
     if(u.length()>4096||BrowseRules.parse(u)==null||urls.contains(u))continue;
     markup.append("<a id='t").append(urls.size()).append("' href='https://select.lut.invalid/").append(urls.size()).append("'><img loading='lazy' referrerpolicy='no-referrer' src=\"").append(TextUtils.htmlEncode(u)).append("\"><i></i>").append(r.getInt(1)).append(" × ").append(r.getInt(2)).append("</a>");
     urls.add(u);
    }
    if(urls.isEmpty()){say("没有可用图片，请滚动加载后再试，或使用网站下载");return;}
    WebView grid=new WebView(a);grid.setBackgroundColor(0xff141924);
    WebSettings s=grid.getSettings();s.setAllowContentAccess(false);s.setAllowFileAccess(false);s.setJavaScriptEnabled(true);
    LinkedHashSet<Integer> selection=new LinkedHashSet<>();
    AlertDialog dlg=new AlertDialog.Builder(a).setTitle("网页图片 · "+urls.size()).setView(grid).setNegativeButton("取消",null).setPositiveButton("加入素材",null).create();
    grid.setWebViewClient(new WebViewClient(){
     public boolean shouldOverrideUrlLoading(WebView page,WebResourceRequest req){
      Uri uri=req.getUrl();if(!"select.lut.invalid".equals(uri.getHost())||!req.isForMainFrame())return true;
      try{
       int pos=Integer.parseInt(uri.getLastPathSegment());if(pos<0||pos>=urls.size())return true;
       if(!selection.remove(pos)){
        if(selection.size()>=5){say("每次最多选择 5 张");return true;}
        selection.add(pos);
       }
       String js="(()=>{const a="+selection.toString()+";document.querySelectorAll('a').forEach((t,i)=>{let n=a.indexOf(i);t.classList.toggle('active',n>=0);t.querySelector('i').textContent=n<0?'':n+1})})()";
       grid.evaluateJavascript(js,null);dlg.getButton(-1).setText("加入素材 "+selection.size());
      }catch(Exception ignored){}
      return true;
     }
    });
    dlg.setOnDismissListener(d->{grid.stopLoading();grid.destroy();});
    dlg.show();dlg.getWindow().setLayout(Math.min(root.getWidth(),dp(550)),Math.round(root.getHeight()*.82f));
    grid.loadDataWithBaseURL("https://select.lut.invalid/",markup.toString(),"text/html","UTF-8",null);
    dlg.getButton(-1).setOnClickListener(b->{
     if(selection.isEmpty())return;
     if(selection.size()+inFlight.size()>5){say("请等待当前下载完成");return;}
     dlg.dismiss();for(int i:selection)download(v,urls.get(i));
    });
   }catch(Exception e){say("读取失败，可长按单张原图添加");}
  };
  v.evaluateJavascript(resource(a,"collect73.js"),showResults::accept);
 }
 void read(){
  if(isPP(current.getUrl())){exportPP();return;}
  WebView v=current;
  v.evaluateJavascript("(()=>{let a=[...document.images,...document.querySelectorAll('canvas')].filter(e=>{let r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>110&&r.height>100}).sort((a,b)=>b.width*b.height-a.width*a.height);let t=a[0];if(!t)return '';if(t.currentSrc)return t.currentSrc;window.__nodeRead=1;t.toBlob(b=>window.__nodeRead=b?URL.createObjectURL(b):'');return 'wait'})()",r->{
   if("\"wait\"".equals(r))pollCanvas(v,18);else download(v,decode(r));});
 }
 String decode(String data){try{return new JSONArray("["+data+"]").getString(0);}catch(Exception e){return "";}}
 void pollCanvas(WebView v,int n){if(closed||!pages.contains(v))return;ui.postDelayed(()->{if(!closed&&pages.contains(v))v.evaluateJavascript("window.__nodeRead",s->{if("1".equals(s)&&n>0)pollCanvas(v,n-1);else download(v,decode(s));});},250);}
 static final int MAX=33554432;
 void download(WebView v,String url){download(v,url,cropBinding);}
 void download(WebView v,String url,String binding){
  if(closed||!pages.contains(v))return;
  if(url==null||url.length()==0||inFlight.size()>=5){say("未找到图片或队列繁忙");return;}
  String token=LensBoard.safe(url)?LensBoard.token(binding,url):url;
  if(!inFlight.add(token)){message("该素材正在下载");return;}
  if(!binding.isEmpty())downloadBinding.put(token,binding);
  message("正在下载到素材面板…");
  if(url.startsWith("blob:")){
   String key="__download"+UUID.randomUUID().toString().replace("-","");
   v.evaluateJavascript("(()=>{let k='"+key+"';window[k]='';fetch("+JSONObject.quote(url)+").then(r=>r.blob()).then(b=>{if(b.size>"+MAX+")throw Error();let f=new FileReader;f.onload=()=>window[k]=f.result.split(',')[1];f.readAsDataURL(b)}).catch(()=>window[k]='!')})()",r->poll(v,key,url,new StringBuilder(),100));return;
  }
  if(url.startsWith("data:image/")&&url.contains(";base64,")&&url.length()<45000000){binary(url,url.substring(url.indexOf(',')+1));return;}
  if(BrowseRules.parse(url)==null){fail(url);return;}
  downloads.enqueue(v,url,token,binding);
 }
 void poll(WebView v,String k,String url,StringBuilder b,int left){
  if(closed)return;if(!pages.contains(v)||left<0||b.length()>45000000){fail(url);return;}
  v.evaluateJavascript("(()=>{let s=window."+k+";if(!s)return s===''?'wait':'!';let t=s.slice("+b.length()+","+ (b.length()+131072)+");if(!t)delete window."+k+";return t})()",r->{
   if(closed)return;String s=decode(r);
   if(s.equals("wait")){ui.postDelayed(()->poll(v,k,url,b,left-1),160);return;}
   if(s.isEmpty())binary(url,b.toString());else if(s.equals("!")||s.equals("null"))fail(url);
   else{b.append(s);poll(v,k,url,b,left);}
  });
 }
 void binary(String url,String data){if(!closed)io.execute(()->{try(InputStream in=new android.util.Base64InputStream(new ByteArrayInputStream(data.getBytes("US-ASCII")),Base64.DEFAULT)){saveImage(in,url);}catch(Exception ex){fail(url);}});}
 void fail(String url){downloadBinding.remove(url);ui.post(()->{inFlight.remove(url);board.saved(url,false);say("未取得有效图片，请尝试网站下载或长按原图");});}
 File[] entries(){
  File[] files=folder.listFiles((d,n)->n.matches("[0-9]+[.]img"));if(files==null)return new File[0];
  Arrays.sort(files,(f,g)->g.getName().compareTo(f.getName()));return files;
 }
 void counts(){int n=entries().length;badge.setText("素材 "+n);shelf345=n;badge345();}
 synchronized void saveImage(InputStream in,String url)throws IOException{
  File f=File.createTempFile("node",".tmp",folder);
  try{
   long total=0;File[] list=entries();for(File p:list)total+=p.length();
   if(list.length>=64||total>=268435456L)throw new IOException("素材库已满");
   try(OutputStream out=new FileOutputStream(f)){
    byte[] buffer=new byte[65536];int amount=0,n;
    while((n=in.read(buffer))!=-1){if(closed||(amount+=n)>MAX||total+amount>268435456L)throw new IOException();out.write(buffer,0,n);}
   }
   BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;BitmapFactory.decodeFile(f.getPath(),o);
   if(o.outWidth<1||o.outHeight<1||Math.max(o.outWidth,o.outHeight)>4096||!Arrays.asList("image/png","image/jpeg","image/webp").contains(o.outMimeType))throw new IOException();
   o.inJustDecodeBounds=false;o.inSampleSize=Math.max(1,Math.max(o.outWidth,o.outHeight)/128);Bitmap t=BitmapFactory.decodeFile(f.getPath(),o);if(t==null)throw new IOException();t.recycle();
   String binding=downloadBinding.get(url);
   for(File old:list)if(old.length()==f.length()&&sameBytes354(old,f)){
    File meta=new File(old+".roi");
    if(binding==null?!meta.exists():meta.isFile()&&meta.length()<1048576&&binding.equals(new String(java.nio.file.Files.readAllBytes(meta.toPath()),"UTF-8"))){
     downloadBinding.remove(url);ui.post(()->{if(!closed){inFlight.remove(url);board.saved(url,true);counts();say("该图片已在素材栏，保留原尺寸");}});return;
    }
   }
   long number=System.currentTimeMillis();File dest;do{dest=new File(folder,(number++)+".img");}while(dest.exists());
   
   downloadBinding.remove(url);if(binding!=null){try(FileOutputStream out=new FileOutputStream(new File(dest.getPath()+".roi"))){out.write(binding.getBytes("UTF-8"));}}
   File source=new File(dest+".origin");
   try{
    if(BrowseRules.parse(url)!=null)java.nio.file.Files.write(source.toPath(),BrowseRules.name(url).getBytes("UTF-8"));
    if(!f.renameTo(dest))throw new IOException("无法写入素材");
   }catch(IOException e){new File(dest+".roi").delete();source.delete();throw e;}
   ui.post(()->{if(!closed){inFlight.remove(url);board.saved(url,true);counts();say("已保存 · 点素材可多选发送");}});
  }finally{f.delete();}
 }
 volatile Map<Integer,byte[]> pending=Collections.emptyMap();
 String piece(int index,int pos){
  byte[] b=pending.get(index);
  if(b==null||pos<0||pos>=b.length)return "";
  return Base64.encodeToString(b,pos,Math.min(98304,b.length-pos),Base64.NO_WRAP);
 }
 static boolean sameBytes354(File a,File b)throws IOException{
  if(a.length()!=b.length())return false;
  try(DataInputStream x=new DataInputStream(new FileInputStream(a));DataInputStream y=new DataInputStream(new FileInputStream(b))){
   byte[] p=new byte[16384],q=new byte[16384];long remain=a.length();
   while(remain>0){int k=(int)Math.min(p.length,remain);x.readFully(p,0,k);y.readFully(q,0,k);if(!Arrays.equals(p,q))return false;remain-=k;}return true;
  }
 }
 String origin354(File image){
  File f=new File(image+".origin");
  try{if(f.length()>0&&f.length()<256)return new String(java.nio.file.Files.readAllBytes(f.toPath()),"UTF-8")+" · ";}catch(IOException ignored){}
  return "";
 }
 void shelf(){
  File[] list=entries();if(list.length==0){new AlertDialog.Builder(a).setTitle("网页下载图层").setMessage("下载或长按网页图片即可加入，也可从 Chrome 下载目录多选导入。").setPositiveButton("导入下载",(d,i)->importFiles()).setNegativeButton("返回",null).show();return;}
  LinearLayout box=new LinearLayout(a);box.setOrientation(LinearLayout.VERTICAL);box.setPadding(dp(14),dp(6),dp(14),dp(6));
  TextView info=new TextView(a);info.setText(layers?"按勾选顺序逐张建层，最后一张在最上。\n按原裁切框回贴。手机另选图搜出的素材整图居中，旧素材使用当前框选。":"选择一张透明图作为抠图结果");box.addView(info);
  lastSelection.retainAll(Arrays.asList(list));
  LinkedHashSet<File> chosen=new LinkedHashSet<>(lastSelection);
  ScrollView scroll=new ScrollView(a);LinearLayout rows=new LinearLayout(a);rows.setOrientation(LinearLayout.VERTICAL);scroll.addView(rows);box.addView(scroll,-1,Math.min(dp(330),Math.max(dp(112),root.getHeight()/2)));
  box.addView(button("＋ 从手机导入下载",false,()->{importFiles();}),-1,dp(40));
  CheckBox minimize=new CheckBox(a);minimize.setText("发送后收起网页，立即编辑");if(layers)box.addView(minimize);
  AlertDialog dlg=new AlertDialog.Builder(a).setTitle("网页下载图层  ·  "+list.length).setView(box).setNegativeButton("返回",null).setNeutralButton("移除",null).setPositiveButton(layers?"建层":"使用",null).create();
  for(File f:list){
   LinearLayout line=new LinearLayout(a);rows.addView(line,-1,dp(71));ImageView img=new ImageView(a);line.addView(img,dp(66),dp(66));
   CheckBox ck=new CheckBox(a);line.addView(ck,-1,dp(66));ck.setText("素材 "+(list.length-rows.getChildCount()+1));
   ck.setChecked(chosen.contains(f));ck.setOnCheckedChangeListener((v,on)->{if(on)chosen.add(f);else chosen.remove(f);lastSelection.clear();lastSelection.addAll(chosen);dlg.getButton(-1).setText((layers?"建层 ":"使用 ")+chosen.size());});
   img.setOnClickListener(q->ck.toggle());
   io.execute(()->{
    BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;BitmapFactory.decodeFile(f.getPath(),o);String label=origin354(f)+o.outWidth+" × "+o.outHeight+"\n"+(f.length()+1023)/1024+" KB";
    o.inJustDecodeBounds=false;o.inSampleSize=Math.max(1,Math.max(o.outWidth,o.outHeight)/120);Bitmap b=BitmapFactory.decodeFile(f.getPath(),o);ui.post(()->{if(dlg.isShowing()){ck.setText(label);img.setImageBitmap(b);}});
   });
  }
  box.getChildAt(2).setOnClickListener(v->{dlg.dismiss();importFiles();});
  dlg.show();
  if(!chosen.isEmpty())dlg.getButton(-1).setText((layers?"建层 ":"使用 ")+chosen.size());
  dlg.getButton(-3).setOnClickListener(v->{if(!chosen.isEmpty())new AlertDialog.Builder(a).setMessage("移除 "+chosen.size()+" 张下载？已创建的图层会保留。").setPositiveButton("移除",(d,i)->{for(File f:chosen){f.delete();new File(f+".origin").delete();new File(f.getPath()+".roi").delete();}counts();dlg.dismiss();if(entries().length>0)shelf();}).setNegativeButton("取消",null).show();});
  dlg.getButton(-1).setOnClickListener(v->{
   if(busy||chosen.size()==0||chosen.size()>(layers?12:1)){say(layers?"每次请选择 1 至 12 张":"请选择一张");return;}
   dlg.dismiss();send(chosen,minimize.isChecked());
  });
 }
 void send(Set<File> files,boolean minimize){
  busy=true;message("准备素材…");
  io.execute(()->{
   try{
    Map<Integer,byte[]> data=new LinkedHashMap<>();JSONArray sizes=new JSONArray(),placements=new JSONArray();long total=0;
    for(File f:files){if((total+=f.length())>MAX||closed)throw new IOException();byte[] b=new byte[(int)f.length()];try(DataInputStream in=new DataInputStream(new FileInputStream(f))){in.readFully(b);}data.put(data.size(),b);sizes.put(b.length);File roi=new File(f.getPath()+".roi");JSONObject placement=null;if(roi.isFile()){if(roi.length()>4096)throw new IOException("roi");try(DataInputStream r=new DataInputStream(new FileInputStream(roi))){byte[] meta=new byte[(int)roi.length()];r.readFully(meta);placement=new JSONObject(new String(meta,"UTF-8"));}catch(Exception invalid){throw new IOException("roi");}}placements.put(placement==null?JSONObject.NULL:placement);}
    ui.post(()->{
     if(closed)return;
     if(!layers){dispose();callback.finish(200,data.get(0));return;}
     sendingTasks.clear();
     for(int i=0;i<placements.length();i++){
      JSONObject m=placements.optJSONObject(i);if(m==null)continue;
      String k=m.optString("searchId");if(!k.isEmpty())sendingTasks.put(k,sendingTasks.getOrDefault(k,0)+1);
     }
     pending=data;
     editor.evaluateJavascript("window.receive72&&receive72("+id+","+sizes+","+placements+")",reply->{if(!"true".equals(reply))ack(false,"请回到原照片再发送");});
     follow=minimize;
    });
   }catch(Exception e){ui.post(()->{busy=false;say("roi".equals(e.getMessage())?"素材位置数据损坏，请重新下载":"读取失败或超过 32 MiB，请分批发送");});}
  });
 }
 boolean follow;
 void ack(boolean ok,String info){
  if(closed||!busy)return;busy=false;pending=Collections.emptyMap();
  for(Map.Entry<String,Integer> e:sendingTasks.entrySet()){
   String k=e.getKey();
   if(ok&&info!=null&&info.startsWith("已建 ")){trace.inc(k,"layersCreated",e.getValue());trace.stage(k,"P10_LAYER_CREATED");}
   else if(ok)trace.stage(k,"STAGED");else trace.error(k,"LAYER_REJECTED");
  }
  if(ok)lastSelection.clear();sendingTasks.clear();say(info);if(ok&&follow)mini();
 }
}
