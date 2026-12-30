package studio.lut.printlab;
import java.io.*;
import java.util.regex.*;
import javax.net.ssl.HttpsURLConnection;
import java.net.URL;
/** User-selected HTTPS image. Partial bytes belong to one exact resource and strong ETag. */
final class Transfer354 {
 interface Connect { HttpsURLConnection open(URL target)throws IOException; }
 final String url,ua;
 final File file;
 final int cap;
 private String validator,resource;
 volatile long bytes,total=-1;
 volatile boolean cancelled;
 volatile HttpsURLConnection connection;
 Transfer354(String path,String agent,File cache,int max){
  url=path;ua=agent;file=cache;cap=max;
 }
 void cancel(){cancelled=true;}
 void check()throws IOException{if(cancelled||Thread.currentThread().isInterrupted())throw new InterruptedIOException("已取消");}
 void receive(Connect factory)throws IOException{
  String u=url;
  for(int step=0;step<6;step++){
   check();
   if(BrowseRules.parse(u)==null||NodePolicy.cdn(url)&&!NodePolicy.cdn(u))throw new IOException("不支持的下载来源");
   URL target=new URL(u);HttpsURLConnection c=factory.open(target);connection=c;
   try{
    c.setConnectTimeout(10000);c.setReadTimeout(18000);c.setInstanceFollowRedirects(false);
    c.setRequestProperty("User-Agent",ua);c.setRequestProperty("Accept-Encoding","identity");
    long at=file.length();
    boolean resume=at>0&&at<cap&&validator!=null&&u.equals(resource);
    if(resume){c.setRequestProperty("Range","bytes="+at+"-");c.setRequestProperty("If-Range",validator);}
    int status=c.getResponseCode();check();
    if(status==301||status==302||status==303||status==307||status==308){
     String next=c.getHeaderField("Location");if(next==null)throw new IOException("重定向缺少地址");
     u=new URL(target,next).toString();continue;
    }
    String tag=c.getHeaderField("ETag");
    long len=c.getContentLengthLong();
    if(status==206&&resume){
     Matcher m=Pattern.compile("bytes ([0-9]{1,12})-([0-9]{1,12})/([0-9]{1,12})").matcher(String.valueOf(c.getHeaderField("Content-Range")));
     if(!validator.equals(tag)||!m.matches()||Long.parseLong(m.group(1))!=at||Long.parseLong(m.group(2))+1!=Long.parseLong(m.group(3))||len>=0&&len+at!=Long.parseLong(m.group(3))){
      validator=null;throw new IOException("续传校验失败，下次从头下载");
     }
     total=Long.parseLong(m.group(3));bytes=at;
    }else if(status==200){total=len;bytes=0;resume=false;}
    else{validator=null;throw new IOException("HTTP "+status);}
    if(total>cap||total==0)throw new IOException("素材大小超限或为空");
    String mime=c.getContentType();
    if(mime!=null&&!mime.toLowerCase(java.util.Locale.ROOT).matches("(image/(jpeg|png|webp)|application/octet-stream)(;.*)?"))throw new IOException("响应不是支持的图片");
    try(FileOutputStream out=new FileOutputStream(file,resume)){
     validator=tag!=null&&tag.matches("\"[^\r\n\"]+\"")?tag:null;resource=u;
     try(InputStream in=c.getInputStream()){
      byte[] b=new byte[65536];int n;
      while((n=in.read(b))>=0){
       check();if(bytes+n>cap||total>=0&&bytes+n>total)throw new IOException("响应长度越界");
       out.write(b,0,n);bytes+=n;
      }
      check();if(bytes==0||total>=0&&bytes!=total)throw new EOFException("响应不完整");
     }
    }
    validator=null;return;
   }finally{connection=null;c.disconnect();}
  }
  throw new IOException("重定向次数过多");
 }
}
