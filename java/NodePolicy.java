package studio.lut.printlab;
import java.net.URI;
import java.util.Locale;

// Persistent data is intentionally much narrower than what may be navigated.
final class NodePolicy {
 static boolean sensitive(String url){
  URI u=BrowseRules.parse(url);
  if(u==null||BrowseRules.auth(url))return true;
  String h=u.getHost().toLowerCase(Locale.ROOT),p=u.getPath().toLowerCase(Locale.ROOT);
  return h.matches("(accounts?|login|id|auth|signin|oauth|sso|identity)\\..*")
   ||p.matches(".*(sign[-_]?in|login|logout|auth|callback|sso|session|token|password|verify|challenge|reset|recover|checkout|private|invite|connect|redirect|payment|settings|register|signup|consent|authorize|magic[-_]?link).*")
   ||u.getQuery()!=null&&u.getQuery().toLowerCase(Locale.ROOT).matches(".*(?:^|&)(?:code|state|access_token|token|ticket|password|key|client_id|redirect_uri|id_token|auth|signature|session)=.*");
 }
 static String history(String url){
  if(sensitive(url))return null;
  URI u=BrowseRules.parse(url);
  String host=BrowseRules.name(url).toLowerCase(Locale.ROOT);
  if(host.endsWith(".invalid")||host.length()>160)return null;
  String path=u.getRawPath();
  // Do not store arbitrary path parameters, query strings, fragments, account IDs or titles.
  if(!path.matches("/(?:[a-z]{2}(?:-[A-Za-z]{2})?/)?(?:search(?:/pins)?|images|imghp|visualsearch|explore|e|features/remove-background|upload|pin/[0-9]{4,24})/?"))path="/";
  return "https://"+host+path;
 }
 static boolean lensPage(String url){
  return "pinterest".equals(BrowseRules.site(url))&&!sensitive(url)&&safeFragment(url)
   &&BrowseRules.parse(url).getRawPath().matches("(?:/(?:[a-z]{2}(?:-[A-Za-z]{2})?/)?)?(?:(?:search(?:/(?:pins|visual|lens|visual_search))?|lens|visual-search|explore|today)/?)?");
 }
 static boolean safeFragment(String url){
  String f=BrowseRules.parse(url).getFragment();
  return f==null||!f.toLowerCase(Locale.ROOT).matches(".*(token|password|auth|login|code=|settings|signup|challenge|profile|create.pin).*");
 }
 static boolean lensObserve(String url){
  if(lensPage(url))return true;
  if(!"pinterest".equals(BrowseRules.site(url))||sensitive(url)||!safeFragment(url))return false;
  return BrowseRules.parse(url).getRawPath().matches("/(?:[a-z]{2}(?:-[A-Za-z]{2})?/)?(?:search/(?:visual-search|visual_search|lens|visual)|lens|visual-search)/[0-9a-zA-Z_-]{1,100}/?");
 }
 static boolean cdn(String url){
  URI u=BrowseRules.parse(url);
  return u!=null&&url.length()<=4096&&(u.getPort()==-1||u.getPort()==443)&&u.getRawFragment()==null
   &&u.getHost().toLowerCase(Locale.ROOT).matches("(?:[a-z0-9-]+[.])+pinimg[.]com")&&u.getRawPath().length()>1;
 }
 static boolean sameEntry(String a,String b){
  if(!lensPage(a)||!lensPage(b))return false;
  URI x=BrowseRules.parse(a),y=BrowseRules.parse(b);
  return x.getHost().equalsIgnoreCase(y.getHost())&&x.getRawPath().replaceFirst("/$","").equals(y.getRawPath().replaceFirst("/$",""));
 }
 static String nav(String url){
  if(sensitive(url))return "AUTH";
  if(lensPage(url))return "ENTRY";
  if(lensObserve(url))return "OBSERVE_ONLY";
  return "OTHER";
 }
 static boolean jpeg(String[] types){
  if(types==null||types.length==0)return true;
  for(String item:types)if(item!=null)for(String raw:item.split(",")){
   String t=raw.trim().toLowerCase(Locale.ROOT);
   if(t.matches("image/(jpeg|jpg|\\*)|\\.jpe?g|\\*/\\*|"))return true;
  }
  return false;
 }
}
