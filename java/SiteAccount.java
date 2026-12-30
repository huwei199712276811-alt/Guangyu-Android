package studio.lut.printlab;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.security.keystore.*;
import android.util.Base64;
import android.view.View;
import android.webkit.WebView;
import android.widget.EditText;
import java.security.KeyStore;
import java.nio.charset.StandardCharsets;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

// Optional user-entered account identifier. Never inspect the DOM or capture login fields.
final class SiteAccount {
 private static final String ALIAS="web-account-id-74";
 private static SecretKey key() throws Exception {
  KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);
  if(store.containsAlias(ALIAS))return (SecretKey)store.getKey(ALIAS,null);
  KeyGenerator gen=KeyGenerator.getInstance("AES","AndroidKeyStore");
  gen.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
   .setKeySize(256).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
  return gen.generateKey();
 }
 static String protect(String site,String text,boolean encrypt)throws Exception {
  Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
  if(encrypt){
   c.init(Cipher.ENCRYPT_MODE,key());c.updateAAD(site.getBytes(StandardCharsets.UTF_8));
   return Base64.encodeToString(c.getIV(),2)+"."+Base64.encodeToString(c.doFinal(text.getBytes(StandardCharsets.UTF_8)),2);
  }
  String[] parts=text.split("\\.");
  c.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(parts[0],2)));
  c.updateAAD(site.getBytes(StandardCharsets.UTF_8));
  return new String(c.doFinal(Base64.decode(parts[1],2)),StandardCharsets.UTF_8);
 }
 static void edit(WebNode n,WebView v){
  String url=n.external(v.getUrl());
  if(BrowseRules.parse(url)==null){n.say("请先打开网站");return;}
  String host=BrowseRules.name(url).toLowerCase(java.util.Locale.ROOT);
  String slot="account."+host;
  SharedPreferences p=n.prefs;
  NodeSession.disk.execute(()->{
   String saved=p.getString(slot,"");String value="";
   try{if(!saved.isEmpty())value=protect(host,saved,false);}catch(Exception e){n.ui.post(()->n.say("账号备注无法解密，可移除或重新保存"));}
   final String prior=value;
   n.ui.post(()->{
    if(n.closed||n.current!=v||!host.equalsIgnoreCase(BrowseRules.name(n.external(v.getUrl()))))return;
    EditText name=new EditText(n.a);name.setSingleLine(true);name.setText(prior);
    name.setHint("账号名称或备注，勿填密码");name.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
    name.setSaveEnabled(false);name.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
    name.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(120)});
    new AlertDialog.Builder(n.a).setTitle("本机账号备注 · "+host)
     .setMessage("每站可保存一条加密备注，仅供本人查看。实际登录由网站与系统密码管理器处理。")
     .setView(name).setNegativeButton("取消",null)
     .setNeutralButton("移除",(d,i)->NodeSession.disk.execute(()->{
      p.edit().remove(slot).apply();n.ui.post(()->n.say("已移除账号备注"));
     }))
     .setPositiveButton("保存",(d,i)->{
      String text=name.getText().toString().trim();
      if(text.isEmpty()){n.say("未填写，保留原备注");return;}
      NodeSession.disk.execute(()->{
       try{
        String data=protect(host,text,true);
        if(!p.edit().putString(slot,data).commit())throw new java.io.IOException();
        n.ui.post(()->n.say("已加密保存本站备注"));
       }catch(Exception ex){n.ui.post(()->n.say("加密保存失败，未写入明文"));}
      });
     }).show();
   });
  });
 }
}
