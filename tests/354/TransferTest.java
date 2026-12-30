package studio.lut.printlab;
import java.io.*;
import javax.net.ssl.*;
import java.net.*;
import java.nio.file.Files;
import java.util.*;
class TransferTest {
 static class Mock extends HttpsURLConnection {
  int status;byte[] content;String range,tag;
  Mock(URL url,int code,String chunk,String validator,String span){super(url);status=code;content=chunk.getBytes();range=span;tag=validator;}
  public int getResponseCode(){return status;}
  public long getContentLengthLong(){return status==200?6:content.length;}
  public String getHeaderField(String k){return "ETag".equals(k)?tag:"Content-Range".equals(k)?range:null;}
  public String getContentType(){return "image/jpeg";}
  public InputStream getInputStream(){return new ByteArrayInputStream(content);}
  public void connect(){}public void disconnect(){}public boolean usingProxy(){return false;}
  public String getCipherSuite(){return "";}
  public java.security.cert.Certificate[] getLocalCertificates(){return null;}
  public java.security.cert.Certificate[] getServerCertificates(){return null;}
 }
 static void ok(boolean value){if(!value)throw new AssertionError();}
 public static void main(String[] args)throws Exception{
  String v="\"revision-1\"";File p=File.createTempFile("gy3","part");
  try{
   Transfer354 t=new Transfer354("https://example.org/a","unit",p,32);
   for(int i=0;i<3;i++){
    try{t.receive(u->new Mock(u,200,"abc",v,null));throw new AssertionError();}catch(EOFException expected){}
    ok(p.length()==3);
    Mock m=new Mock(new URL(t.url),206,"def",i==0?"bad":v,i==1?"bytes 2-4/6":"bytes 3-5/6");
    try{t.receive(u->m);ok(i==2);}catch(IOException expected){ok(i<2);}
    ok("bytes=3-".equals(m.getRequestProperty("Range"))&&v.equals(m.getRequestProperty("If-Range")));
    ok(m.getRequestProperty("Cookie")==null&&!m.getInstanceFollowRedirects());
   }
   ok("abcdef".equals(new String(Files.readAllBytes(p.toPath()))));
   t.receive(u->new Mock(u,200,"uvwxyz",v,null));ok("uvwxyz".equals(new String(Files.readAllBytes(p.toPath()))));
   t.cancel();
   try{t.receive(u->{throw new AssertionError();});throw new AssertionError();}catch(InterruptedIOException expected){}
   ok(NodePolicy.history("https://accounts.google.com/login?token=x")==null);
   ok("https://www.pinterest.com/pin/123456/".equals(NodePolicy.history("https://www.pinterest.com/pin/123456/?a=b#fragment")));
   System.out.println("PASS partial, validators, range, full replacement, cancellation, no cookie, safe bookmark path");
  }finally{p.delete();}
 }
}
