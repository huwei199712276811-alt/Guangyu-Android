package studio.lut.printlab;
public class Policy74 {
 public static void main(String[] args){
  String p="https://www.pinterest.com/";
  for(String tail:new String[]{"","search/pins/?q=tree","search/visual/","search/lens","explore/","lens/"})assert NodePolicy.lensPage(p+tail):tail;
  for(String tail:new String[]{"login/","pin-builder/","settings/","search/pins/?state=123","search/pins/?code=x","pin/1222/","auth/","oauth2/","%6cogin/","search/../login/"})assert !NodePolicy.lensPage(p+tail):tail;
  for(String url:new String[]{"https://www.pinterest.com.evil.org/","https://account@www.pinterest.com/","https://pinterest.com:8443/","http://www.pinterest.com/","https://accounts.google.com/",null})assert !NodePolicy.lensPage(url);
  for(String s:new String[]{"oauth2/callback?code=123","password/reset","?access_token=123","signin/","?client_id=abcd","auth/verify/123","login/?next=xxx","?z=2&state=x"})assert NodePolicy.history(p+s)==null:s;
  assert NodePolicy.history("https://accounts.google.com/")==null;
  assert NodePolicy.history(p+"search/pins/?q=who#xx").equals(p+"search/pins/");
  assert NodePolicy.history(p+"users/secret@example.com").equals(p);
  assert NodePolicy.history(p+"pin/12345/#abc").equals(p+"pin/12345/");
  assert NodePolicy.jpeg(new String[]{"image/png, image/jpeg"});
  assert !NodePolicy.jpeg(new String[]{"image/png","application/pdf","video/*"});
  assert NodePolicy.lensObserve(p+"search/visual-search/a1");
  assert !NodePolicy.lensPage(p+"search/visual-search/a1");
  assert !NodePolicy.lensObserve(p+"search/visual-search/");
  assert NodePolicy.sameEntry(p+"search/pins?q=a",p+"search/pins/?q=b");
  assert !NodePolicy.sameEntry(p,p+"search/pins/?q=b");
  assert !NodePolicy.sameEntry(p,"https://pinterest.com/");
  assert !NodePolicy.sameEntry(p,p+"?token=bad");
  assert !NodePolicy.lensPage(p+"#access_token=bad");
  assert NodePolicy.cdn("https://i.pinimg.com:443/a.jpg");
  for(String url:new String[]{"http://i.pinimg.com/a.jpg","https://i.pinimg.com:444/a.jpg","https://i.pinimg.com.evil.org/a.jpg","https://foo@i.pinimg.com/a.jpg","https://i.pinimg.com/","",null})assert !NodePolicy.cdn(url);
  System.out.println("PASS URL allowlist, login exclusions, history minimization and JPEG filter");
 }
}
