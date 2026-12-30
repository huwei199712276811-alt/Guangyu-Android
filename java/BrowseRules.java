package studio.lut.printlab;
import java.net.URI;
final class BrowseRules {
 static final String HOME="https://www.remove.bg/zh/upload";
 static final String CANVA="https://www.canva.cn/features/remove-background/";
 static String url69(String k){
  switch(k){
   case "pinterest":return "https://www.pinterest.com/";
   case "photopea":return "https://www.photopea.com/";
   case "pixlr":return "https://pixlr.com/e/";
   case "bing":return "https://www.bing.com/visualsearch";
   case "yandex":return "https://yandex.com/images/";
   case "lens":return "https://www.google.com/imghp";
   default:return "";
  }
 }
 // Text-only browsing never receives an image, even after site navigation.
 static String search70(String provider,String text){
  if(provider==null||text==null||text.trim().isEmpty()||text.length()>240)return null;
  if("web".equals(provider))return input(text);
  String q;
  try{q=java.net.URLEncoder.encode(text.trim(),"UTF-8").replace("+","%20");}
  catch(Exception ex){return null;}
  switch(provider){
   case "pinterest":return "https://www.pinterest.com/search/pins/?q="+q;
   case "bing":return "https://www.bing.com/images/search?q="+q;
   case "yandex":return "https://yandex.com/images/search?text="+q;
   case "unsplash":return "https://unsplash.com/s/photos/"+q;
   default:return null;
  }
 }
 static String site(String url){
  URI u=parse(url);
  if(u==null||(u.getPort()!=-1&&u.getPort()!=443))return "";
  String h=u.getHost().toLowerCase(java.util.Locale.ROOT);
  if(h.equals("www.pinterest.com")||h.equals("pinterest.com"))return "pinterest";
  if(h.equals("www.photopea.com")||h.equals("photopea.com"))return "photopea";
  if(h.equals("pixlr.com")||h.equals("www.pixlr.com"))return "pixlr";
  if(h.equals("www.bing.com")||h.equals("cn.bing.com")||h.equals("bing.com"))return "bing";
  if(h.equals("www.yandex.com")||h.equals("yandex.com"))return "yandex";
  if(h.equals("www.google.com")&&u.getRawPath().matches("/imghp/?"))return "lens";
  if(h.equals("lens.google.com")||h.equals("images.google.com"))return "lens";
  if(h.equals("remove.bg")||h.equals("www.remove.bg"))return "remove";
  if(h.equals("www.canva.cn")||h.equals("canva.cn"))return "canva";
  return "";
 }
 static boolean landing(String url){
  if(!canSend(url))return false;
  String path=parse(url).getRawPath();
  switch(site(url)){
   case "pinterest":return path.isEmpty()||path.equals("/")||path.matches("/search/(pins|visual|lens)/?");
   case "bing":return path.matches("/(visualsearch|images)(/.*)?");
   case "yandex":return path.matches("/images(/.*)?");
   case "lens":if(path.matches("/imghp/?"))return true;case "photopea":return path.isEmpty()||path.equals("/");
   case "pixlr":return path.matches("/([a-z-]+/)?e/?");
  }
  return site(url).equals("canva")?path.matches("/features/remove-background/?"):path.matches("/([a-zA-Z-]{2,8}/)?upload/?");
 }
 static URI parse(String s){
  try{URI u=new URI(s);return "https".equalsIgnoreCase(u.getScheme())&&u.getRawUserInfo()==null&&u.getHost()!=null&&u.getPort()<=65535?u:null;}
  catch(Exception bad){return null;}
 }
 static boolean canBrowse(String s){return parse(s)!=null||"about:blank".equals(s);}
 static boolean googleLogin(String s){return "accounts.google.com".equalsIgnoreCase(name(s));}
 static boolean auth(String s){
  URI u=parse(s);return u!=null&&(googleLogin(s)||u.getPath().toLowerCase(java.util.Locale.ROOT).matches(".*(?:^|/)(?:login|signin|sign-in|register|signup|auth|oauth|oauth2|accounts?|settings|security)(?:/.*)?"));
 }
 static boolean canSend(String s){
  return !site(s).isEmpty()&&!auth(s);
 }
 static String input(String s){s=s.trim();if(!s.contains("://"))s="https://"+s;URI u=parse(s);return u==null?null:u.toASCIIString();}
 static String name(String s){URI u=parse(s);return u==null?"新标签":u.getHost()+(u.getPort()!=-1&&u.getPort()!=443?":"+u.getPort():"");}
 static boolean aspect(int w,int h,double ratio){return w>0&&h>0&&w<=4096&&h<=4096&&Math.abs(w-h*ratio)<=2*Math.max(1,ratio);}
}
