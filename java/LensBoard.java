package studio.lut.printlab;

import android.graphics.*;
import android.view.*;
import android.widget.*;
import android.webkit.WebView;
import org.json.*;
import java.util.*;
import java.util.concurrent.*;
import java.io.*;
import javax.net.ssl.HttpsURLConnection;

// Only validated result rows cross the WebView boundary. No page scripts or file bridge on this view.
final class LensBoard extends BaseAdapter {
 final WebNode n;
 final LinearLayout panel;
 final GridView grid;
 final TextView title,save;
 final ThreadPoolExecutor thumbs=new ThreadPoolExecutor(2,2,10,TimeUnit.SECONDS,new ArrayBlockingQueue<Runnable>(20),new ThreadPoolExecutor.AbortPolicy());
 final ArrayList<Hit> items=new ArrayList<>();
 final Set<String> urls=new HashSet<>(),pins=new HashSet<>();
 final Set<Hit> checked=new LinkedHashSet<>();
 final android.util.LruCache<String,Bitmap> memory=new android.util.LruCache<String,Bitmap>(4194304){
  protected int sizeOf(String key,Bitmap b){return b.getAllocationByteCount();}
 };
 static final class Hit{
  final String url,small,meta; boolean loading,shown,saved; String error="";
  Hit(String u,String s,String m){url=u;small=s;meta=m;}
 }
 WebView source;
 String request="",binding="";
 volatile int epoch;
 boolean live;
 long created;
 LensBoard(WebNode host){
  n=host;panel=new LinearLayout(n.a);panel.setOrientation(LinearLayout.VERTICAL);panel.setBackground(n.bg(0xfa111b28,18));panel.setElevation(n.dp(18));panel.setClickable(true);
  LinearLayout top=new LinearLayout(n.a);panel.addView(top,-1,n.dp(48));
  title=n.btn(top,"本次搜图",2.7f,false,this::readStatus);title.setContentDescription("本次搜图");
  save=n.btn(top,"加入素材",1.65f,true,this::saveChecked);
  n.btn(top,"×",.7f,false,this::hide);
  grid=new GridView(n.a);grid.setNumColumns(3);grid.setAdapter(this);grid.setVerticalSpacing(n.dp(5));grid.setHorizontalSpacing(n.dp(5));grid.setPadding(n.dp(6),0,n.dp(6),n.dp(6));
  grid.setOnItemClickListener((p,v,pos,id)->{if(pos>=items.size())return;Hit hit=items.get(pos);if(!hit.error.isEmpty()){hit.error="";notifyDataSetChanged();update();return;}if(!checked.remove(hit)){if(checked.size()>=5){n.say("一次最多下载 5 张，可分批加入素材");return;}checked.add(hit);}mark((ImageView)((FrameLayout)v).getChildAt(0),hit);update();});
  panel.addView(grid,new LinearLayout.LayoutParams(-1,0,1));panel.setVisibility(View.GONE);
  n.root.addView(panel);thumbs.allowCoreThreadTimeOut(true);
 }
 void layout(){
  if(panel.getVisibility()!=0)return;
  int h=n.root.getHeight()-n.root.getPaddingTop()-n.root.getPaddingBottom();
  int height=(int)(h*(live?.345:.54));
  if(panel.getLayoutParams().height!=height)panel.setLayoutParams(new FrameLayout.LayoutParams(-1,height,Gravity.BOTTOM));
 }
 void show(boolean editing){live=editing;panel.setVisibility(View.VISIBLE);panel.bringToFront();layout();update();}
 void hide(){live=false;panel.setVisibility(View.GONE);}
 void reset(){epoch++;thumbs.getQueue().clear();request="";source=null;items.clear();urls.clear();pins.clear();checked.clear();notifyDataSetChanged();hide();update();}
 void begin(WebView v,String key,String roi){
  reset();request=key;binding=roi;source=v;created=System.currentTimeMillis();
  status("等待 Lens 入口");
 }
 void readStatus(){n.say(title.getContentDescription().toString());}
 void status(String s){title.setText(s);title.setContentDescription(s);}
 void update(){if(n.mode==2)n.badge345();
  save.setText("加入素材 "+checked.size());save.setEnabled(!checked.isEmpty());
  if(items.isEmpty())return;
  int ok=0,failed=0,saved=0;
  for(Hit h:items){if(h.shown)ok++;if(!h.error.isEmpty())failed++;if(h.saved)saved++;}
  title.setTextSize(11);title.setSingleLine(false);title.setMaxLines(2);
  status("Pinterest · "+items.size()+" 张 · 已存 "+saved+"\n已显示 "+ok+" · 失败 "+failed);
  n.trace.put(request,"thumbsOk",ok);n.trace.put(request,"thumbsFailed",failed);
 }
 static boolean safe(String url){return NodePolicy.cdn(url);}
 static String token(String meta,String fallback){
  try{JSONObject m=new JSONObject(meta);return "pin:"+m.getString("searchId")+":"+m.getString("assetId");}
  catch(Exception e){return fallback;}
 }
 void saved(String token,boolean success){
  if(!token.startsWith("pin:"))return;
  String id=token.split(":")[1];
  if(success){n.trace.inc(id,"assetSaved",1);n.trace.stage(id,"P09_ASSET_SAVED");}
  else n.trace.error(id,"ASSET_DOWNLOAD_FAILED");
  if(!request.equals(id))return;
  for(Hit h:items)if(token.equals(token(h.meta,h.url))){
   if(success){h.saved=true;checked.remove(h);}
   else if(checked.size()<5)checked.add(h);
   break;
  }
  notifyDataSetChanged();update();
 }
 void add(String key,String text){
  if(!request.equals(key)||source!=n.current||n.closed)return;
  int before=items.size();
  try{
   JSONArray rows=new JSONArray(text);
   for(int j=0;j<rows.length()&&j<80&&items.size()<80;j++){
    JSONArray r=rows.optJSONArray(j);if(r==null)continue;
    String u=r.optString(0),pin=r.optString(3),small=r.optString(4);
    if(!safe(u)||!pin.matches("[0-9]{1,30}")||urls.contains(u)||pins.contains(pin))continue;
    JSONObject m=binding.isEmpty()?new JSONObject():new JSONObject(binding);
    if(r.optInt(1)<1||r.optInt(2)<1)continue;
    m.put("assetId",UUID.randomUUID().toString()).put("width",r.optInt(1)).put("height",r.optInt(2)).put("observedAt",System.currentTimeMillis());
    m.put("pin",pin).put("source","https://www.pinterest.com/pin/"+pin+"/").put("searchId",key).put("time",created);
    items.add(new Hit(u,safe(small)?small:u,m.toString()));urls.add(u);pins.add(pin);
   }
  }catch(JSONException invalid){n.trace.error(key,"ROWS_INVALID");}
  if(items.size()!=before){n.trace.put(key,"rowsAccepted",items.size());notifyDataSetChanged();n.collectBtn.setText("结果 "+items.size());update();}
 }
 void saveChecked(){
  if(n.closed||n.current!=source||checked.isEmpty())return;
  for(Iterator<Hit> it=checked.iterator();it.hasNext();){
   Hit r=it.next();if(n.inFlight.size()>=5||n.inFlight.contains(token(r.meta,r.url)))continue;
   n.download(source,r.url,r.meta);it.remove();
  }
  if(!checked.isEmpty())n.say("下载繁忙，未提交的图片仍选中，请稍后再点加入素材");
  notifyDataSetChanged();update();
 }
 int count(){return items.size();}
 public int getCount(){return items.size();}
 public Object getItem(int i){return items.get(i);}
 public long getItemId(int i){return i;}
 void mark(ImageView img,Hit hit){img.setBackground(n.bg(checked.contains(hit)?0xffbfff62:0xff253142,10));TextView tick=(TextView)((FrameLayout)img.getParent()).getChildAt(2);tick.setVisibility(checked.contains(hit)?0:8);img.setContentDescription(checked.contains(hit)?"已选素材":"选择素材");}
 public View getView(int i,View recycled,ViewGroup parent){
  FrameLayout tile=(FrameLayout)recycled;
  if(tile==null){
   tile=new FrameLayout(n.a);tile.setLayoutParams(new AbsListView.LayoutParams(-1,n.dp(104)));
   ImageView img=new ImageView(n.a);img.setScaleType(ImageView.ScaleType.FIT_CENTER);
   int pad=n.dp(4);img.setPadding(pad,pad,pad,pad);tile.addView(img,-1,-1);
   TextView msg=new TextView(n.a);msg.setGravity(Gravity.CENTER);msg.setTextSize(11);msg.setTextColor(Color.WHITE);tile.addView(msg,-1,-1);
   TextView tick=new TextView(n.a);tick.setGravity(Gravity.CENTER);tick.setText("✓");tick.setTextColor(0xff101419);tick.setBackground(n.bg(0xffbfff62,12));
   tile.addView(tick,new FrameLayout.LayoutParams(n.dp(24),n.dp(24),Gravity.TOP|Gravity.END));
  }
  ImageView img=(ImageView)tile.getChildAt(0);TextView msg=(TextView)tile.getChildAt(1);
  Hit r=items.get(i);mark(img,r);Bitmap cached=memory.get(r.small);
  if(img.getTag()!=r||img.getDrawable()==null){img.setTag(r);img.setImageBitmap(cached);}
  if(img.getDrawable()!=null){
   msg.setText(r.saved?"✓ 已加入素材":"");msg.setBackgroundColor(r.saved?0x80101419:0);
   if(!r.shown)img.post(()->shown(img,r));
  }else{
   if(!r.loading&&r.error.isEmpty())load(r,epoch);
   msg.setBackgroundColor(0x99101419);msg.setText(r.error.isEmpty()?"正在加载…":"⚠ "+r.error+"\n点按重试");
  }
  return tile;
 }
 void shown(ImageView img,Hit r){
  if(r.shown||!items.contains(r)||img.getTag()!=r||img.getDrawable()==null||!img.getGlobalVisibleRect(new Rect()))return;
  r.shown=true;n.trace.stage(request,"P08_THUMBS_VISIBLE");update();
 }
 void load(Hit hit,int ticket){
  hit.loading=true;
  try{thumbs.execute(()->{
   if(ticket!=epoch)return;
   try{
    Bitmap b=memory.get(hit.small);
    if(b==null)b=preview(hit.small);
    final Bitmap ready=b;
    n.ui.post(()->{
     if(n.closed||epoch!=ticket)return;
     memory.put(hit.small,ready);hit.loading=false;
     notifyDataSetChanged();
    });
   }catch(Exception failure){
    String code=failure instanceof java.net.SocketTimeoutException?"TIMEOUT":failure instanceof PreviewError?failure.getMessage():"NETWORK_ERROR";
    n.ui.post(()->{
     if(n.closed||epoch!=ticket)return;
     hit.loading=false;hit.error=code;n.trace.error(request,code);
     notifyDataSetChanged();update();
    });
   }
  });}catch(RejectedExecutionException full){
   hit.loading=false;hit.error="队列已满";n.trace.error(request,"QUEUE_FULL");n.ui.post(this::update);
  }
 }
 static class PreviewError extends IOException{PreviewError(String code){super(code);}}
 Bitmap preview(String u)throws Exception{
  for(int hop=0;hop<3;hop++){
   if(!safe(u))throw new PreviewError("REDIRECT_BLOCKED");
   HttpsURLConnection c=(HttpsURLConnection)new java.net.URL(u).openConnection();
   try{
    c.setInstanceFollowRedirects(false);c.setConnectTimeout(6000);c.setReadTimeout(8000);
    int code=c.getResponseCode();
    if(code>=300&&code<400){
     String path=c.getHeaderField("Location");
     if(path==null)throw new PreviewError("REDIRECT_INVALID");
     u=new java.net.URL(c.getURL(),path).toString();continue;
    }
    if(code!=200)throw new PreviewError("HTTP_"+code);
    if(c.getContentLengthLong()>4194304)throw new PreviewError("LIMIT_4MB");
    if(c.getContentType()==null||!c.getContentType().toLowerCase(Locale.ROOT).startsWith("image/"))throw new PreviewError("NOT_IMAGE");
    try(InputStream in=c.getInputStream();ByteArrayOutputStream buf=new ByteArrayOutputStream()){
     byte[] data=new byte[16384];int k;while((k=in.read(data))!=-1){if(buf.size()+k>4194304)throw new PreviewError("LIMIT_4MB");buf.write(data,0,k);}
     data=buf.toByteArray();BitmapFactory.Options opt=new BitmapFactory.Options();opt.inJustDecodeBounds=true;
     BitmapFactory.decodeByteArray(data,0,data.length,opt);
     if(opt.outWidth<1||opt.outHeight<1)throw new PreviewError("DECODE_ERROR");
     if(Math.max(opt.outWidth,opt.outHeight)>16384)throw new PreviewError("SIZE_LIMIT");
     opt.inJustDecodeBounds=false;opt.inSampleSize=1;while(Math.max(opt.outWidth,opt.outHeight)/opt.inSampleSize>360)opt.inSampleSize*=2;
     Bitmap bitmap=BitmapFactory.decodeByteArray(data,0,data.length,opt);
     if(bitmap==null)throw new PreviewError("DECODE_ERROR");return bitmap;
    }
   }finally{c.disconnect();}
  }
  throw new PreviewError("REDIRECT_LIMIT");
 }
 void close(){epoch++;thumbs.shutdownNow();memory.evictAll();n.root.removeView(panel);}
}
