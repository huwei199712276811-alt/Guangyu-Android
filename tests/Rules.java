package studio.lut.printlab;
public class Rules{
 public static void main(String[] args){
  for(String k:new String[]{"photopea","pixlr","lens","yandex","bing","pinterest"}){
   String url=BrowseRules.url69(k);assert BrowseRules.landing(url)&&k.equals(BrowseRules.site(url));
   String h=BrowseRules.name(url);
   assert !BrowseRules.canSend("https://"+h+".invalid/")&&!BrowseRules.canSend("https://"+h+":444/")&&!BrowseRules.landing("https://"+h+"/login");
  }
  assert BrowseRules.landing("https://www.pinterest.com/search/pins/?q=blue");
  assert !BrowseRules.landing("https://www.pinterest.com/pin-creation-tool/")&&!BrowseRules.landing("https://www.pinterest.com/settings/");
  assert !BrowseRules.canSend("https://i.pinimg.com/")&&!BrowseRules.canSend("https://www.pinterest.com.evil.org/");
  for(String k:new String[]{"pinterest","bing","yandex","unsplash"}){
   String url=BrowseRules.search70(k,"天空 & #x+");
   assert url!=null&&url.startsWith("https://")&&url.endsWith("%E5%A4%A9%E7%A9%BA%20%26%20%23x%2B"):url;
  }
  assert BrowseRules.search70("pinterest","   ")==null;
  assert BrowseRules.search70("other","foo")==null;
  assert BrowseRules.search70("web","http://example.org/")==null;
  assert BrowseRules.search70("web","https://bad@www.pinterest.com/")==null;
  assert BrowseRules.search70("web","example.org").equals("https://example.org");
  assert BrowseRules.canBrowse("https://accounts.example.com/login");
  assert BrowseRules.input("example.com/login").equals("https://example.com/login");
  assert BrowseRules.landing(BrowseRules.HOME)&&BrowseRules.landing(BrowseRules.CANVA);
  assert BrowseRules.landing("https://canva.cn/features/remove-background/?x=y");
  assert !BrowseRules.landing("https://www.canva.cn/login")&&!BrowseRules.landing("https://www.canva.cn/features/remove-background/../");
  assert !BrowseRules.canSend("https://www.canva.cn.example.net/")&&!BrowseRules.canSend("https://www.canva.cn:8443/");
  assert BrowseRules.canSend(BrowseRules.HOME);
  assert BrowseRules.canSend("https://remove.bg:443/zh/upload");
  for(String url:new String[]{"https://www.remove.bg.foreign.invalid/","https://sub.remove.bg","https://www.remove.bg:444/","https://example.com","https://www.remove.bg@host.invalid/","https://host.invalid@remove.bg/","about:blank"})assert !BrowseRules.canSend(url);
  for(String url:new String[]{"file:///x","data:text/plain,test","http://remove.bg/","javascript:alert(1)","intent://test","https://user@example.com","https://remove.bg\\@evil.com"})assert !BrowseRules.canBrowse(url)&&!BrowseRules.canSend(url);
  assert BrowseRules.aspect(1920,1677,1920.0/1677);
  assert BrowseRules.aspect(960,839,1920.0/1677);
  assert !BrowseRules.aspect(4097,4097,1);
  assert !BrowseRules.aspect(200,200,1.5);
  assert !BrowseRules.aspect(0,0,1.5);
  for(String u:new String[]{"https://accounts.google.com/o/oauth2","https://www.pinterest.com/login/","https://www.pinterest.com/settings/account","https://www.google.com/accounts","https://www.google.com/imghp/../login"})assert !BrowseRules.canSend(u):u;
  assert BrowseRules.googleLogin("https://accounts.google.com/signin/v2");
  assert !BrowseRules.googleLogin("https://accounts.google.com.invalid/");
  assert BrowseRules.canSend("https://www.google.com/imghp?hl=zh");
  System.out.println("PASS navigation, exact upload hosts and ports, scheme/credential rejection, dimensions and ROI aspect");
 }
}
