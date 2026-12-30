package studio.lut.printlab;
import android.app.*;
import android.content.*;
import android.webkit.*;
import android.os.*;
import android.widget.*;
import java.util.*;
import org.json.*;

// Only app-controlled codes and numbers. Never record page text, URL, hashes or session data.
final class LensTrace {
 final WebNode n;
 final LinkedHashMap<String,LinkedHashMap<String,Object>> jobs=new LinkedHashMap<>();
 final HashMap<String,Long> times=new HashMap<>();
 String current="",fixture="未运行";
 long cooldown;
 LensTrace(WebNode node){n=node;}
 void begin(SearchTask t,WebView v){
  if(jobs.size()>=12){String oldest=jobs.keySet().iterator().next();jobs.remove(oldest);times.remove(oldest);}
  current=t.taskId;times.put(current,t.createdAt);jobs.put(current,new LinkedHashMap<>());
  put("taskId",current);put("cropRev",t.cropRev);put("live",n.liveLens);
  NodeSession.Tab tab=n.session.tabs.get(v);
  put("layout",tab!=null&&tab.desktop?"desktop":"mobile");put("documentEpoch",t.documentEpoch);
  put("viewportW",v.getWidth());put("viewportH",v.getHeight());put("visible",v.isShown());
  put("navClass",NodePolicy.nav(v.getUrl()));image(t);
  for(String s:new String[]{"chooseEvent","uriReadCount","rowsAccepted","thumbsOk","thumbsFailed","assetSaved","layersCreated"})put(s,0);
  stage("P01_CROP_READY");
 }
 void image(SearchTask t){put("width",t.width);put("height",t.height);put("bytes",t.byteLength);put("mime",t.mime);put("source",t.manual?"manual":"crop");}
 void put(String k,Object v){put(current,k,v);}
 void put(String id,String k,Object v){Map<String,Object> j=jobs.get(id);if(j!=null)j.put(k,v);}
 void inc(String id,String k,int delta){
  Map<String,Object> j=jobs.get(id);if(j!=null)j.put(k,((Number)j.getOrDefault(k,0)).intValue()+delta);
 }
 void stage(String code){stage(current,code);}
 void stage(String id,String code){
  Map<String,Object> j=jobs.get(id);if(j==null)return;
  long ms=SystemClock.elapsedRealtime()-times.get(id);
  j.put("observedStage",code);j.put("durationMs",ms);j.putIfAbsent(code+"_ms",ms);
 }
 void error(String code){error(current,code);}
 void error(String id,String code){put(id,"errorCode",code);stage(id,code);}
 void http(WebView v,WebResourceRequest r,int code){
  if(v!=n.current||!NodePolicy.lensObserve(v.getUrl()))return;
  String u=r.getUrl().toString();
  String kind=r.isForMainFrame()?"document":NodePolicy.cdn(u)?"cdn":u.matches("(?i).*\\.m?js(\\?.*)?")?"script":r.getMethod().equals("POST")?"post":"other";
  put(kind+"Status",code);inc(current,kind+"Errors",1);
  if(code==429&&(kind.equals("post")||kind.equals("document")))cooldown=SystemClock.elapsedRealtime()+60000;
 }
 String report(){
  android.content.pm.PackageInfo p=WebView.getCurrentWebViewPackage();
  JSONObject r=new JSONObject();
  try{r.put("appVersion","3.4.5").put("androidApi",Build.VERSION.SDK_INT).put("webView",p==null?"unknown":p.versionName)
    .put("networkType","unknown").put("localFileFixture",fixture).put("tasks",new JSONArray(jobs.values()));
    return r.toString(2);
  }catch(Exception e){return "诊断生成失败";}
 }
 void show(){
  String text=report();
  TextView label=new TextView(n.a);label.setPadding(n.dp(18),n.dp(8),n.dp(18),n.dp(8));label.setTextIsSelectable(true);
  label.setText("按时间排列，最后一项为最近任务。URI 打开次数不能证明网站搜索成功。仅复制下方内容，不含图片、网址、账号或凭据。\n"+text);
  ScrollView scroll=new ScrollView(n.a);scroll.addView(label);
  LinearLayout body=new LinearLayout(n.a);body.setOrientation(LinearLayout.VERTICAL);
  Button all=new Button(n.a);all.setText("网页诊断与性能采样");body.addView(all,-1,n.dp(44));
  body.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
  int max=Math.max(n.dp(175),n.root.getHeight()/2);body.setMinimumHeight(max);
  AlertDialog dialog=new AlertDialog.Builder(n.a).setTitle("Pinterest 搜图诊断 · 3.4.5").setView(body)
   .setPositiveButton("复制诊断",(d,i)->{n.a.getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("搜图诊断",text));n.say("已复制脱敏诊断");})
   .setNeutralButton("文件自检",(d,i)->LensProbe.open(n))
   .setNegativeButton("重试裁片",(d,i)->n.pinSearch()).show();
  all.setOnClickListener(v->{dialog.dismiss();n.session.general();});
 }
}
